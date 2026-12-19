/* ============================================================
   ZEUSS BCR — Cloudflare Worker (trycloudflare friendly)
   KV-budget optimizer + Telegram notify + Real accuracy
   ============================================================ */

const FEED_URL = 'https://bcrsexy.onrender.com/api/baccarat';

/* ---------- TTL cache ---------- */
const TTL_TOKEN_CACHE_MS = 5 * 60 * 1000;
const TTL_KEY_CACHE_MS   = 30 * 60 * 1000;
const TTL_KEYS_LIST_MS   = 10 * 60 * 1000;
const TTL_FEED_CACHE_MS  = 4000;
const TTL_DATA_CACHE_MS  = 3500;
const KV_FLUSH_DEBOUNCE_MS = 2500;   // gộp ghi KV
const HIST_MAX = 200;                // giới hạn history/bàn

/* ---------- In-memory ---------- */
const memDb = {
  keys: new Map(),
  tokens: new Map(),
  realStore: new Map(),           // table -> rec (có _dirty, _lastFlush)
  dirtyTables: new Set(),
  flushTimer: null,
  feedCache: { t: 0, list: [] },
  allDataCache: { t: 0, list: null },
  keysListCache: { t: 0, names: null }
};

/* ============================================================
   KV HELPERS — chống hết quota
   ============================================================ */
function getKv(env) {
  return (env && (env.KEYS_KV || env.ZEUSS_KV)) || null;
}
function kvGetJson(env, k, fallback = null) {
  const kv = getKv(env);
  if (!kv) return Promise.resolve(fallback);
  return kv.get(k, { type: 'json' }).then(v => v === null ? fallback : v).catch(() => fallback);
}
function kvPutJson(env, k, val, ttlSec) {
  const kv = getKv(env);
  if (!kv) return Promise.resolve();
  const opts = ttlSec && ttlSec > 0 ? { expirationTtl: Math.max(60, Math.floor(ttlSec)) } : undefined;
  return kv.put(k, JSON.stringify(val), opts).catch(() => {});
}

/* Ghi KV có debounce: nhiều bàn đổi trong 2.5s chỉ ghi 1 lần/bàn */
function markTableDirty(env, tableKey) {
  memDb.dirtyTables.add(String(tableKey).toUpperCase());
  if (memDb.flushTimer) return;
  memDb.flushTimer = setTimeout(() => {
    memDb.flushTimer = null;
    const names = Array.from(memDb.dirtyTables);
    memDb.dirtyTables.clear();
    for (const tk of names) {
      const rec = memDb.realStore.get(tk);
      if (!rec || !rec._dirty) continue;
      const hash = JSON.stringify([rec.shoeId, rec.lastHandCount, rec.pending && rec.pending.round, rec.history.length, rec.history[0] && rec.history[0].van]);
      if (rec._lastFlush === hash) { rec._dirty = false; continue; }
      rec._lastFlush = hash;
      rec._dirty = false;
      // history nén: chỉ giữ các field cần thiết
      const slim = {
        shoeId: rec.shoeId,
        lastHandCount: rec.lastHandCount,
        pending: rec.pending,
        history: rec.history.slice(0, HIST_MAX)
      };
      kvPutJson(env, 'hist:' + tk, slim, 0);
    }
  }, KV_FLUSH_DEBOUNCE_MS);
}

async function loadTableRec(env, tableKey) {
  const key = String(tableKey).toUpperCase();
  let rec = memDb.realStore.get(key);
  if (!rec) {
    const kvRec = await kvGetJson(env, 'hist:' + key, null);
    rec = kvRec || { shoeId: '', lastHandCount: 0, pending: null, history: [], _dirty: false, _lastFlush: '' };
    memDb.realStore.set(key, rec);
  }
  return rec;
}

/* ============================================================
   RATE LIMIT
   ============================================================ */
const rateBuckets = new Map();
function allowRate(req, scope, limit = 30, windowSec = 60) {
  const ip = req.headers.get('CF-Connecting-IP') || req.headers.get('X-Forwarded-For') || '0.0.0.0';
  const k = scope + ':' + ip;
  const now = Date.now();
  const cur = rateBuckets.get(k);
  if (!cur || now > cur.resetAt) {
    rateBuckets.set(k, { count: 1, resetAt: now + windowSec * 1000 });
    return true;
  }
  if (cur.count >= limit) return false;
  cur.count++;
  return true;
}

/* ============================================================
   UTILS
   ============================================================ */
function normalizeHost(raw) {
  return String(raw || '').trim().toLowerCase()
    .replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/:\d+$/, '');
}
function hostMatches(candidate, allowed) {
  const c = normalizeHost(candidate), a = normalizeHost(allowed);
  if (!a || a === '*') return true;
  if (!c) return false;
  return c === a || c.endsWith('.' + a);
}
function randomHex(bytes = 24) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
}
async function sha256Bytes(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return new Uint8Array(buf);
}
async function sha256Hex(text) {
  const bytes = await sha256Bytes(text);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}
function toBase64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
}
async function deriveSessionKeyBytes(token, secret) {
  return sha256Bytes(`${secret}:${token}`);
}
async function encryptAesGcm(obj, token, secret) {
  const keyBytes = await deriveSessionKeyBytes(token, secret);
  const cryptoKey = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['encrypt']);
  const iv = new Uint8Array(12); crypto.getRandomValues(iv);
  const plain = new TextEncoder().encode(JSON.stringify(obj));
  const encBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cryptoKey, plain);
  const encBytes = new Uint8Array(encBuf);
  const tagLen = 16;
  return {
    enc: true, alg: 'AES-256-GCM',
    iv: toBase64(iv),
    tag: toBase64(encBytes.slice(encBytes.length - tagLen)),
    cipher: toBase64(encBytes.slice(0, encBytes.length - tagLen))
  };
}
function corsHeaders(request) {
  const origin = request ? (request.headers.get('Origin') || '*') : '*';
  return {
    'Access-Control-Allow-Origin': origin === 'null' ? '*' : origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Host, X-Forwarded-Host',
    'Vary': 'Origin'
  };
}
function jsonResp(obj, status = 200, request = null) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...corsHeaders(request)
    }
  });
}
function getBearer(req) {
  const auth = String(req.headers.get('Authorization') || '');
  return auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
}

/* ============================================================
   STATELESS TOKEN (HMAC)
   ============================================================ */
async function signHmacHex(secret, payload) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return Array.from(new Uint8Array(sig), b => b.toString(16).padStart(2, '0')).join('');
}
function timingSafeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function createStatelessToken(prefix, dataObj, secret) {
  const payloadB64 = toBase64(new TextEncoder().encode(JSON.stringify(dataObj))).replace(/=+$/, '');
  const sig = await signHmacHex(secret, `${prefix}.${payloadB64}`);
  return `${prefix}.${payloadB64}.${sig}`;
}
async function verifyStatelessToken(prefix, token, secret) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== prefix) return null;
  const [, payloadB64, sig] = parts;
  const expected = await signHmacHex(secret, `${prefix}.${payloadB64}`);
  if (!timingSafeEqualHex(sig, expected)) return null;
  try {
    let b64 = payloadB64.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64), c => c.charCodeAt(0))));
  } catch (_) { return null; }
}
async function getKeyRecord(env, keyCode, forceKv = false) {
  const code = String(keyCode || '').trim().toUpperCase();
  if (!code) return null;
  const now = Date.now();
  const cached = memDb.keys.get(code);
  if (!forceKv && cached && now - cached.fetchedAt < TTL_KEY_CACHE_MS) return cached.rec;
  const kvRec = await kvGetJson(env, 'key:' + code, null);
  if (kvRec) { memDb.keys.set(code, { rec: kvRec, fetchedAt: now }); return kvRec; }
  return cached ? cached.rec : null;
}
async function verifyClientToken(req, env) {
  const tok = getBearer(req);
  if (!tok) return null;
  const secret = (env && env.MASTER_KEY_SECRET) || '';
  if (!secret) return null;
  const rec = await verifyStatelessToken('TOK', tok, secret);
  if (!rec || !rec.key) return null;
  if (Math.floor(Date.now() / 1000) > Number(rec.expiresAt || 0)) return null;
  const cached = memDb.keys.get(String(rec.key).toUpperCase());
  if (cached && cached.rec && cached.rec.revoked) return null;
  const urlHost = normalizeHost(new URL(req.url).hostname);
  const fwdHost = normalizeHost(req.headers.get('X-Forwarded-Host') || req.headers.get('X-Client-Host') || '');
  const allowed = String(rec.domain || '*').trim().toLowerCase();
  if (allowed && allowed !== '*') {
    if (!hostMatches(urlHost, allowed) && !hostMatches(fwdHost, allowed)) return null;
  }
  return { token: tok, keyRec: rec };
}

/* ============================================================
   TELEGRAM NOTIFY — đúng format yêu cầu
   ============================================================ */
async function notifyTelegramKeyActivation(env, request, keyRec, keyCode, isNewDevice, clientHost, webOrigin) {
  const botToken = String((env && (env.TELEGRAM_BOT_TOKEN || env.BOT_TOKEN)) || '').trim();
  const adminId  = String((env && (env.TELEGRAM_ADMIN_ID || env.ADMIN_ID || env.TELEGRAM_CHAT_ID)) || '').trim();
  if (!botToken || !adminId) return;

  const ip = String(request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'Unknown').split(',')[0].trim();
  let ipInfo = ip;
  if (ip && ip !== 'Unknown') {
    try {
      const r = await fetch(`https://ipapi.co/${ip}/json/`, { headers: { 'User-Agent': 'zeuss-bcr/1.0' } });
      if (r.ok) {
        const j = await r.json();
        const city = j.city || ''; const country = j.country_name || '';
        if (city || country) ipInfo = `${ip} (${[city, country].filter(Boolean).join(', ')})`;
      }
    } catch (_) {}
  }

  const ua = String(request.headers.get('User-Agent') || 'Unknown').slice(0, 90);
  const expSec = Number(keyRec.expiresAt || 0);
  const expText = expSec > 0 ? new Date(expSec * 1000).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) : 'Không giới hạn';
  const devUsed = Array.isArray(keyRec.devices) ? keyRec.devices.length : 1;
  const devLimit = Number(keyRec.maxDevices || 1);
  const maskedKey = keyCode.length <= 6 ? keyCode : `${keyCode.slice(0, 3)}***${keyCode.slice(-3)}`;
  const nowVn = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
  const webUrl = webOrigin || `https://${clientHost || 'worker'}`;

  const text = [
    'Kích Hoạt Key Thành Công✅',
    '━━━━━━━━━━━━━━━━━━━━',
    `🔑 Key: <b>${maskedKey}</b> (${isNewDevice ? 'Thiết bị mới' : 'Đăng nhập lại'})`,
    `🌐 Web: <code>${webUrl}</code>`,
    `IP📌: <code>${ipInfo}</code>`,
    `Hạn Sử Dụng 🗓️: <b>${expText}</b>`,
    `Giới Hạn Thiết Bị 💻 : <b>${devUsed}/${devLimit}</b>`,
    `📱 Thiết bị: <code>${ua}</code>`,
    `🕒 Thời gian: ${nowVn}`,
    '🛡️ Trạng thái: <b>ACTIVE • VERIFIED</b>'
  ].join('\n');

  await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: adminId, text, parse_mode: 'HTML', disable_web_page_preview: true })
  }).catch(() => {});
}

/* ============================================================
   UPSTREAM FEED
   ============================================================ */
function normalizeUpstreamList(parsed) {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && Array.isArray(parsed.data)) return parsed.data;
  if (parsed && parsed.data && typeof parsed.data === 'object') {
    return Object.entries(parsed.data).map(([k, v]) => Object.assign({ table: k }, v));
  }
  if (parsed && parsed.tables && Array.isArray(parsed.tables)) return parsed.tables;
  return [];
}
async function fetchUpstreamFeed(env, force = false) {
  const now = Date.now();
  const feedUrl = (env && env.FEED_URL) || FEED_URL;
  if (!force && memDb.feedCache.list.length && now - memDb.feedCache.t < TTL_FEED_CACHE_MS) return memDb.feedCache.list;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${feedUrl}?_t=${now}`, {
      headers: { 'Cache-Control': 'no-store', 'Accept': 'application/json' },
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = await res.json();
    const list = normalizeUpstreamList(parsed).filter(r => r && (r.table || r.name || r.id));
    if (list.length) { memDb.feedCache = { t: now, list }; return list; }
  } catch (_) {}
  return memDb.feedCache.list.length ? memDb.feedCache.list : [];
}
function cleanSides(raw) {
  return String(raw || '').toUpperCase().split('').filter(c => c === 'B' || c === 'P' || c === 'T');
}

/* ============================================================
   THUẬT TOÁN BACCARAT (GIỮ NGUYÊN)
   ============================================================ */
function isStrongPattern(sides, conf) {
  const s = sides.filter(c => c !== 'T');
  if (s.length < 7) return false;
  const last = s[s.length - 1];
  let run = 1;
  for (let i = s.length - 2; i >= 0 && s[i] === last; i--) run++;
  if (run >= 7 && conf >= 70) return true;
  if (s.length >= 8 && conf >= 70) {
    const t8 = s.slice(-8);
    let alt = true;
    for (let j = 1; j < t8.length; j++) if (t8[j] === t8[j - 1]) { alt = false; break; }
    if (alt) return true;
  }
  if (s.length >= 8 && conf >= 72) {
    const t8b = s.slice(-8);
    const isPairRun = t8b[0] === t8b[1] && t8b[2] === t8b[3] && t8b[4] === t8b[5] && t8b[6] === t8b[7]
      && t8b[1] !== t8b[2] && t8b[3] !== t8b[4] && t8b[5] !== t8b[6];
    if (isPairRun) return true;
  }
  return false;
}
function sigMarkov(s, order) {
  if (s.length <= order + 1) return null;
  const last = s.slice(-order).join('');
  let cB = 0, cP = 0;
  for (let i = order; i < s.length; i++) {
    if (s.slice(i - order, i).join('') === last) {
      if (s[i] === 'B') cB++; else if (s[i] === 'P') cP++;
    }
  }
  const tot = cB + cP;
  if (tot < 3) return null;
  return { pick: cB >= cP ? 'B' : 'P', w: Math.min(2, (Math.abs(cB - cP) / tot) * 1.8 + tot * 0.06) };
}
function sigBet(s) {
  if (!s.length) return null;
  const last = s[s.length - 1];
  let n = 1;
  for (let i = s.length - 2; i >= 0 && s[i] === last; i--) n++;
  return { pick: n >= 3 ? (last === 'B' ? 'P' : 'B') : last, w: n >= 4 ? 1.5 : (n >= 3 ? 1.1 : 0.6) };
}
function sigPattern(s, m) {
  if (s.length < m + 3) return null;
  const suf = s.slice(-m).join('');
  let cB = 0, cP = 0, hits = 0;
  for (let i = 0; i + m < s.length; i++) {
    if (s.slice(i, i + m).join('') === suf) {
      if (s[i + m] === 'B') cB++; else if (s[i + m] === 'P') cP++;
      hits++;
    }
  }
  if (hits < 2) return null;
  return { pick: cB >= cP ? 'B' : 'P', w: Math.min(1.6, (Math.abs(cB - cP) / hits) * 1.6 + 0.2) };
}
function sigDrift(s, win) {
  const seg = s.slice(-win);
  if (seg.length < Math.max(8, win * 0.5)) return null;
  let b = 0;
  for (let i = 0; i < seg.length; i++) if (seg[i] === 'B') b++;
  const p = seg.length - b;
  if (b === p) return null;
  return { pick: b > p ? 'P' : 'B', w: Math.min(1.5, Math.abs(b - p) / seg.length * 2) };
}
function predictNextSignal(sides) {
  const s = sides.filter(c => c !== 'T');
  const cands = [];
  const push = x => { if (x && x.w > 0) cands.push(x); };
  push(sigBet(s));
  [2, 3, 4, 5, 6].forEach(m => push(sigPattern(s, m)));
  [1, 2, 3].forEach(o => push(sigMarkov(s, o)));
  [20, 40, 80].forEach(w => push(sigDrift(s, w)));
  if (!cands.length) return { pick: s.length && s[s.length - 1] === 'B' ? 'P' : 'B', conf: 52, lot_hoa: false };
  let vB = 0, vP = 0;
  cands.forEach(c => { if (c.pick === 'B') vB += c.w; else vP += c.w; });
  const tot = vB + vP;
  const pick = vB >= vP ? 'B' : 'P';
  const conf = tot > 0 ? Math.round(50 + Math.min(24, (Math.abs(vB - vP) / tot) * 45)) : 52;
  return { pick, conf, lot_hoa: isStrongPattern(sides, conf) };
}

/* ============================================================
   REAL-TIME RECONCILIATION (không bơm lịch sử giả)
   ============================================================ */
function summarizeHist(rec, sides) {
  let correct = 0, wrong = 0, streak = 0, maxStreak = 0;
  for (let i = rec.history.length - 1; i >= 0; i--) {
    const h = rec.history[i];
    if (h.dung === true) { correct++; streak++; if (streak > maxStreak) maxStreak = streak; }
    else if (h.dung === false) { wrong++; streak = 0; }
  }
  const evaluated = correct + wrong;
  const accuracy = evaluated > 0 ? Math.round((correct / evaluated) * 10000) / 100 : null;
  return {
    seq: sides,
    next: rec.pending,
    hands: rec.history,
    correct, wrong, evaluated,
    ties: sides.filter(c => c === 'T').length,
    accuracy,
    max_win_streak: maxStreak
  };
}

async function buildTableReal(env, tableKey, shoeId, roundNum, sides) {
  const key = String(tableKey).toUpperCase();
  const currentShoe = String(shoeId || '');
  const currentHandCount = sides.length;
  const currentRound = Number(roundNum || currentHandCount || 0);

  const rec = await loadTableRec(env, key);
  const shoeChanged = Boolean(currentShoe && rec.shoeId && rec.shoeId !== currentShoe);
  const countDropped = rec.lastHandCount > 0 && currentHandCount < rec.lastHandCount;

  // Fast path: không đổi gì
  if (!shoeChanged && !countDropped && rec.pending &&
      rec.lastHandCount === currentHandCount) {
    return summarizeHist(rec, sides);
  }

  if (shoeChanged || countDropped) {
    rec.shoeId = currentShoe;
    rec.lastHandCount = currentHandCount;
    rec.pending = null;
    rec.history = [];
    rec._dirty = true;
    markTableDirty(env, key);
  } else if (!rec.shoeId && currentShoe) {
    rec.shoeId = currentShoe;
  }

  // Đối soát pending
  if (rec.pending && currentHandCount > rec.pending.atHandCount) {
    const actualCode = sides[rec.pending.atHandCount];
    if (actualCode === 'B' || actualCode === 'P' || actualCode === 'T') {
      const dung = actualCode === 'T' ? null : (actualCode === rec.pending.pick);
      const entry = {
        shoeId: rec.shoeId || currentShoe || 'S0',
        van: rec.pending.round,
        du_doan: rec.pending.pick === 'B' ? 'BANKER' : 'PLAYER',
        du_doan_code: rec.pending.pick,
        conf: rec.pending.conf,
        lot_hoa: !!rec.pending.lot_hoa,
        ket_qua: actualCode === 'T' ? 'TIE' : (actualCode === 'B' ? 'BANKER' : 'PLAYER'),
        ket_qua_code: actualCode,
        dung
      };
      const idx = rec.history.findIndex(h => String(h.shoeId || '') === String(entry.shoeId) && Number(h.van) === Number(entry.van));
      if (idx >= 0) rec.history[idx] = entry; else rec.history.unshift(entry);
      if (rec.history.length > HIST_MAX) rec.history = rec.history.slice(0, HIST_MAX);
      rec._dirty = true;
      markTableDirty(env, key);
    }
    rec.pending = null;
  }

  rec.lastHandCount = currentHandCount;

  // Chốt kèo mới
  if (currentHandCount > 0 && (!rec.pending || rec.pending.atHandCount !== currentHandCount)) {
    const sig = predictNextSignal(sides);
    rec.pending = {
      round: currentRound + 1,
      atHandCount: currentHandCount,
      pick: sig.pick,
      conf: sig.conf,
      lot_hoa: !!sig.lot_hoa,
      status: 'PENDING',
      status_label: '⏳'
    };
    rec._dirty = true;
    markTableDirty(env, key);
  } else if (rec.pending) {
    rec.pending.lot_hoa = isStrongPattern(sides, rec.pending.conf);
  }

  return summarizeHist(rec, sides);
}

async function buildAllData(env, force = false) {
  const now = Date.now();
  if (!force && memDb.allDataCache.list && now - memDb.allDataCache.t < TTL_DATA_CACHE_MS) return memDb.allDataCache.list;
  const list = await fetchUpstreamFeed(env, force);
  const rows = (list || []).map(row => {
    const tName = String(row.table || row.name || row.id || '').trim();
    if (!tName) return null;
    const seq = cleanSides(row.result || row.seq || row.history || '');
    return { tName, row, seq };
  }).filter(Boolean);

  const builtAll = await Promise.all(rows.map(async ({ tName, row, seq }) => {
    const built = await buildTableReal(env, tName, row.shoeId, row.round, seq);
    return {
      table: tName,
      shoeId: row.shoeId || '',
      round: row.round || String(seq.length),
      result: seq.join(''),
      seq, built
    };
  }));

  memDb.allDataCache = { t: now, list: builtAll };
  return builtAll;
}

/* ============================================================
   HTML: LOGIN + APP (giữ giao diện, bỏ history ảo, hiện --%)
   ============================================================ */
const LOGIN_HTML = `<!doctype html><html lang="vi"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Xác Thực Key</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f7f5f0;font-family:system-ui,-apple-system,sans-serif;padding:16px}
.card{width:100%;max-width:380px;background:#fff;border:3px solid #111;box-shadow:6px 6px 0 #111;padding:24px}
h1{margin:0 0 12px;font-size:20px;letter-spacing:.5px}p{margin:0 0 16px;font-size:13px;color:#444}
input{width:100%;padding:12px;border:2px solid #111;font-size:15px;font-weight:700;text-transform:uppercase;outline:none;margin-bottom:12px}
button{width:100%;padding:12px;border:2px solid #111;background:#ff3b6b;color:#fff;font-weight:800;font-size:15px;cursor:pointer;box-shadow:3px 3px 0 #111}
button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}
.msg{margin-top:12px;font-size:13px;font-weight:600;min-height:18px;color:#d00}
</style></head><body>
<div class="card" id="gate">
<h1>BACCARAT SEXY</h1><p>Nhập key bản quyền để mở giao diện dự đoán.</p>
<input id="keyInput" type="text" placeholder="ZEUSS-XXXX" autocomplete="off">
<button id="btnActivate">KÍCH HOẠT KEY</button>
<div class="msg" id="msg"></div></div>
<script>
const keyInput=document.getElementById('keyInput'),btn=document.getElementById('btnActivate'),msg=document.getElementById('msg');
function getDeviceId(){let id=localStorage.getItem('z_did');if(!id){id='D_'+Math.random().toString(36).slice(2,12);localStorage.setItem('z_did',id);}return id;}
async function loadProtectedApp(token,aesKey){
  const res=await fetch('/app-core',{headers:{'Authorization':'Bearer '+token}});
  if(!res.ok)throw new Error('Không tải được giao diện bảo mật');
  const html=await res.text();
  try{sessionStorage.setItem('z_tok',token);sessionStorage.setItem('z_aes',aesKey);}catch(_){}
  const injected=html.replace('<script>','<script>window.__Z_TOK='+JSON.stringify(token)+';window.__Z_AES='+JSON.stringify(aesKey)+';');
  document.open();document.write(injected);document.close();
}
async function activate(){
  const key=(keyInput.value||'').trim().toUpperCase();
  if(!key){msg.textContent='Vui lòng nhập key';return;}
  msg.style.color='#111';msg.textContent='Đang xác thực key...';
  try{
    let res=await fetch('/g/auth',{method:'POST',headers:{'Content-Type':'application/json','X-Client-Host':location.hostname},body:JSON.stringify({key,deviceId:getDeviceId(),domain:location.hostname})});
    if(res.status===404){res=await fetch('/api/token',{method:'POST',headers:{'Content-Type':'application/json','X-Client-Host':location.hostname},body:JSON.stringify({key,deviceId:getDeviceId(),domain:location.hostname})});}
    const rawText=await res.text();let data={};try{data=rawText?JSON.parse(rawText):{};}catch(_){data={error:rawText||'Phản hồi không hợp lệ'};}
    if(!res.ok||!data.success){msg.style.color='#d00';msg.textContent=data.error||'Key không hợp lệ';return;}
    await loadProtectedApp(data.token,data.aesKey);
  }catch(e){msg.style.color='#d00';msg.textContent=e.message||'Lỗi kết nối';}
}
btn.addEventListener('click',activate);
keyInput.addEventListener('keydown',e=>{if(e.key==='Enter')activate();});
try{sessionStorage.removeItem('z_tok');sessionStorage.removeItem('z_aes');}catch(_){}
</script></body></html>`;

const APP_HTML = `<!doctype html><html lang="vi"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>BACCARAT SEXY - LIVE</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f7f5f0;font-family:system-ui,-apple-system,sans-serif;padding:12px;color:#111}
.hdr{background:#fff;border:3px solid #111;box-shadow:5px 5px 0 #111;padding:14px;margin-bottom:14px}
.hdr h1{margin:0 0 10px;font-size:20px}.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
button,.pill{border:2px solid #111;background:#fff;padding:8px 12px;font-weight:800;font-size:13px;cursor:pointer;box-shadow:3px 3px 0 #111}
.pill.live{background:#dcfce7}.pill.acc{background:#fef3c7}.btn-logout{background:#ffe4e6}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}
.card{background:#fff;border:3px solid #111;box-shadow:4px 4px 0 #111;padding:12px}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
.tb{font-weight:900;font-size:16px}
.pred{display:inline-block;padding:4px 10px;border:2px solid #111;font-weight:900;font-size:13px;color:#fff}
.pred.B{background:#e11d48}.pred.P{background:#2563eb}
.meta{font-size:12px;color:#333;font-weight:700;display:flex;justify-content:space-between;margin-top:6px}
.lot{margin-top:6px;display:inline-block;background:#fde047;border:2px solid #111;padding:2px 6px;font-size:11px;font-weight:800}
.acc-line{margin-top:6px;font-size:12px;font-weight:800;color:#111}
</style></head><body>
<div class="hdr"><h1>BACCARAT SEXY</h1>
<div class="bar">
<span class="pill live" id="statusPill">Đang tải...</span>
<span class="pill acc" id="accPill">Tỷ lệ thật: --% (--/--)</span>
<button id="btnRefresh">↻ LÀM MỚI</button>
<button class="btn-logout" id="btnLogout">THOÁT KEY</button>
</div></div>
<div class="grid" id="grid"></div>
<script>
const tok=window.__Z_TOK||(function(){try{return sessionStorage.getItem('z_tok')||'';}catch(_){return '';}})();
const aesB64=window.__Z_AES||(function(){try{return sessionStorage.getItem('z_aes')||'';}catch(_){return '';}})();
const statusPill=document.getElementById('statusPill'),accPill=document.getElementById('accPill'),grid=document.getElementById('grid');
function b64ToBytes(b64){if(!b64||typeof b64!=='string')return new Uint8Array(0);let s=b64.replace(/-/g,'+').replace(/_/g,'/').replace(/\\s+/g,'');while(s.length%4)s+='=';const bin=atob(s);const out=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);return out;}
async function decPayload(obj){if(!obj||!obj.enc)return obj;if(!aesB64)return {success:false,error:'Thiếu AES key'};const keyBytes=b64ToBytes(aesB64);const iv=b64ToBytes(obj.iv);const tag=b64ToBytes(obj.tag);const cipher=b64ToBytes(obj.cipher);const combined=new Uint8Array(cipher.length+tag.length);combined.set(cipher,0);combined.set(tag,cipher.length);const ck=await crypto.subtle.importKey('raw',keyBytes,{name:'AES-GCM'},false,['decrypt']);const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv},ck,combined);return JSON.parse(new TextDecoder().decode(plain));}
async function fetchEnc(path){const r=await fetch(path,{headers:{'Authorization':'Bearer '+tok}});if(r.status===401){logout();throw new Error('Hết phiên');}const j=await r.json();return decPayload(j);}
function logout(){window.__Z_TOK='';window.__Z_AES='';try{sessionStorage.removeItem('z_tok');sessionStorage.removeItem('z_aes');}catch(_){}location.href='/';}
function fmtAcc(a){return (a==null)?'--%':(Number.isInteger(a)?a+'%':a.toFixed(1).replace('.',',')+'%');}
async function tick(force){
  try{
    const q=force?'?force=1&_t='+Date.now():'?_t='+Date.now();
    const [feed,sum]=await Promise.all([fetchEnc('/api/dudoan'+q),fetchEnc('/api/summary'+q)]);
    const list=(feed&&feed.data)||[];
    statusPill.textContent=list.length+' bàn hoạt động';
    const acc=sum&&typeof sum.avgAcc==='number'?sum.avgAcc:null;
    const ok=sum&&sum.totalCorrect||0,ev=sum&&sum.totalEval||0;
    accPill.textContent='Tỷ lệ thật: '+fmtAcc(acc)+' ('+ok+'/'+ev+')';
    grid.innerHTML=list.map(t=>{
      const isB=t.du_doan==='BANKER';
      const accTxt=(t.evaluated>0)?fmtAcc(t.accuracy):'--%';
      return '<div class="card">'
        +'<div class="top"><span class="tb">Bàn '+t.table+'</span>'
        +'<span class="pred '+(isB?'B':'P')+'">'+t.du_doan+'</span></div>'
        +'<div class="meta"><span>Tin cậy: '+t.confidence+'%</span><span>Ván: '+(t.round||'-')+'</span></div>'
        +'<div class="acc-line">Độ chính xác thật: '+accTxt+' ('+(t.correct||0)+'/'+(t.evaluated||0)+')</div>'
        +(t.lot_hoa?'<span class="lot">Cầu mạnh / Lót Hoà</span>':'')
        +'</div>';
    }).join('');
  }catch(e){statusPill.textContent=(e&&e.message)?e.message:'Lỗi tải dữ liệu';}
}
document.getElementById('btnRefresh').onclick=()=>tick(true);
document.getElementById('btnLogout').onclick=logout;
tick(true);setInterval(()=>tick(false),4500);
</script></body></html>`;

/* ============================================================
   ROUTER
   ============================================================ */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const adminUser = (env && env.ADMIN_USER) || '';
    const adminPass = (env && env.ADMIN_PASS) || '';
    const secret = (env && env.MASTER_KEY_SECRET) || '';
    if (!secret) return jsonResp({ success: false, error: 'MASTER_KEY_SECRET not configured' }, 503, request);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: { ...corsHeaders(request), 'Access-Control-Max-Age': '86400' } });
    }

    if (pathname === '/' || pathname === '/index.html') {
      return new Response(LOGIN_HTML, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
    }

    if (pathname === '/app-core') {
      const auth = await verifyClientToken(request, env);
      if (!auth) return new Response('Unauthorized', { status: 401 });
      const aesKey = toBase64(await deriveSessionKeyBytes(auth.token, secret));
      const bootScript = '<script>window.__Z_TOK=' + JSON.stringify(auth.token) + ';window.__Z_AES=' + JSON.stringify(aesKey) + ';</script>';
      const html = APP_HTML.replace('<script>', bootScript);
      return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
    }

    if (pathname === '/health') {
      const list = await fetchUpstreamFeed(env, false);
      return jsonResp({ status: 'ok', runtime: 'cloudflare-worker', version: 'v16-kv-optimized', kv: !!getKv(env), tables: list.length }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/login') {
      if (!allowRate(request, 'adm_login', 15, 60)) return jsonResp({ success: false, error: 'Quá nhiều lần thử' }, 429, request);
      const body = await request.json().catch(() => ({}));
      if (!adminUser || !adminPass || String(body.username || '').trim() !== adminUser || String(body.password || '') !== adminPass) {
        return jsonResp({ success: false, error: 'Sai tài khoản hoặc mật khẩu admin' }, 401, request);
      }
      const expMs = Date.now() + 12 * 3600 * 1000;
      const adminToken = await createStatelessToken('ADM', { u: adminUser, exp: expMs }, secret);
      return jsonResp({ success: true, adminToken, domain: normalizeHost(url.hostname) }, 200, request);
    }

    if (request.method === 'POST' && (pathname === '/api/token' || pathname === '/auth' || pathname === '/g/auth' || pathname === '/g/token')) {
      if (!allowRate(request, 'token', 45, 60)) return jsonResp({ success: false, error: 'Quá nhiều yêu cầu xác thực' }, 429, request);
      const body = await request.json().catch(() => ({}));
      const keyCode = String(body.key || '').trim().toUpperCase();
      const deviceId = String(body.deviceId || '').trim() || ('ANON_' + randomHex(8));
      const clientHost = normalizeHost(body.domain || request.headers.get('X-Client-Host') || url.hostname);
      const keyRec = await getKeyRecord(env, keyCode, false);
      const nowSec = Math.floor(Date.now() / 1000);
      if (!keyRec || keyRec.revoked) return jsonResp({ success: false, error: 'Key không tồn tại hoặc đã bị thu hồi' }, 404, request);
      if (nowSec > Number(keyRec.expiresAt || 0)) return jsonResp({ success: false, error: 'Key đã hết hạn' }, 403, request);
      const workerHost = normalizeHost(url.hostname);
      const fwdHost = normalizeHost(request.headers.get('X-Forwarded-Host') || '');
      const allowedDom = String(keyRec.domain || '*').trim().toLowerCase();
      if (allowedDom && allowedDom !== '*') {
        if (!hostMatches(workerHost, allowedDom) && !hostMatches(clientHost, allowedDom) && !hostMatches(fwdHost, allowedDom)) {
          return jsonResp({ success: false, error: `Key chỉ áp dụng cho tên miền ${keyRec.domain}` }, 403, request);
        }
      }
      keyRec.devices = Array.isArray(keyRec.devices) ? keyRec.devices : [];
      const fp = await sha256Hex(`${deviceId}|${request.headers.get('User-Agent') || ''}`);
      const isNewDevice = !keyRec.devices.includes(fp);
      if (isNewDevice) {
        if (keyRec.devices.length >= Number(keyRec.maxDevices || 1)) {
          return jsonResp({ success: false, error: `Key đã đạt giới hạn ${keyRec.maxDevices} thiết bị` }, 403, request);
        }
        keyRec.devices.push(fp);
        memDb.keys.set(keyCode, { rec: keyRec, fetchedAt: Date.now() });
        await kvPutJson(env, 'key:' + keyCode, keyRec, Math.max(60, Number(keyRec.expiresAt) - nowSec));
      }
      // Telegram notify
      const webOrigin = `${url.protocol}//${url.host}`;
      if (ctx && typeof ctx.waitUntil === 'function') {
        ctx.waitUntil(notifyTelegramKeyActivation(env, request, keyRec, keyCode, isNewDevice, clientHost, webOrigin));
      } else {
        await notifyTelegramKeyActivation(env, request, keyRec, keyCode, isNewDevice, clientHost, webOrigin);
      }
      const tokRec = { key: keyCode, domain: keyRec.domain || '*', expiresAt: Number(keyRec.expiresAt) };
      const token = await createStatelessToken('TOK', tokRec, secret);
      const aesKey = toBase64(await deriveSessionKeyBytes(token, secret));
      memDb.tokens.set(token, { rec: tokRec, fetchedAt: Date.now() });
      return jsonResp({
        success: true, token, aesKey,
        domain: keyRec.domain, durationDays: keyRec.durationDays,
        maxDevices: keyRec.maxDevices, expiresAt: keyRec.expiresAt
      }, 200, request);
    }

    if (pathname.startsWith('/api/')) {
      const auth = await verifyClientToken(request, env);
      if (!auth) return jsonResp({ success: false, error: 'Unauthorized' }, 401, request);
      const force = url.searchParams.get('force') === '1';
      const allData = await buildAllData(env, force);
      const tok = auth.token;

      if (pathname === '/api/summary') {
        const totalTables = allData.length;
        const totalEval = allData.reduce((s, x) => s + x.built.evaluated, 0);
        const totalCorrect = allData.reduce((s, x) => s + x.built.correct, 0);
        const totalWrong = allData.reduce((s, x) => s + x.built.wrong, 0);
        const avgAcc = totalEval > 0 ? Math.round((totalCorrect / totalEval) * 10000) / 100 : null;
        const strongTables = allData.filter(x => x.built.next && x.built.next.lot_hoa).map(x => x.table);
        return jsonResp(await encryptAesGcm({ success: true, totalTables, totalEval, totalCorrect, totalWrong, avgAcc, strongTables }, tok, secret), 200, request);
      }

      if (pathname === '/api/dudoan') {
        return jsonResp(await encryptAesGcm({
          success: true, source: 'live',
          data: allData.map(x => ({
            table: x.table, result: x.result, shoeId: x.shoeId, round: x.round,
            du_doan: (x.built.next && x.built.next.pick === 'B') ? 'BANKER' : 'PLAYER',
            confidence: x.built.next ? x.built.next.conf : 0,
            lot_hoa: !!(x.built.next && x.built.next.lot_hoa),
            pending_round: x.built.next ? x.built.next.round : null,
            status: 'PENDING', status_label: '⏳',
            accuracy: x.built.accuracy, evaluated: x.built.evaluated,
            correct: x.built.correct, wrong: x.built.wrong
          }))
        }, tok, secret), 200, request);
      }

      if (pathname === '/api/thongke') {
        return jsonResp(await encryptAesGcm({
          data: allData.map(x => ({
            table: x.table, hands: x.built.hands,
            next_prediction: {
              du_doan: (x.built.next && x.built.next.pick === 'B') ? 'BANKER' : 'PLAYER',
              code: x.built.next.pick, conf: x.built.next.conf, lot_hoa: !!x.built.next.lot_hoa
            },
            accuracy: x.built.accuracy, correct: x.built.correct,
            wrong: x.built.wrong, evaluated: x.built.evaluated
          }))
        }, tok, secret), 200, request);
      }

      if (pathname === '/api/history') {
        const tb = url.searchParams.get('table');
        if (!tb) {
          return jsonResp(await encryptAesGcm({
            success: true,
            data: allData.map(x => ({
              table: x.table, hands: x.built.hands,
              next_prediction: {
                du_doan: (x.built.next && x.built.next.pick === 'B') ? 'BANKER' : 'PLAYER',
                code: x.built.next.pick, conf: x.built.next.conf, lot_hoa: !!x.built.next.lot_hoa
              },
              accuracy: x.built.accuracy, correct: x.built.correct,
              wrong: x.built.wrong, evaluated_hands: x.built.evaluated
            }))
          }, tok, secret), 200, request);
        }
        const found = allData.find(x => x.table.toUpperCase() === String(tb).toUpperCase());
        if (!found) return jsonResp(await encryptAesGcm({ success: false, error: 'Không có bàn ' + tb }, tok, secret), 200, request);
        return jsonResp(await encryptAesGcm({
          success: true, table: found.table, hands: found.built.hands,
          next_prediction: {
            du_doan: found.built.next.pick === 'B' ? 'BANKER' : 'PLAYER',
            code: found.built.next.pick, conf: found.built.next.conf, lot_hoa: !!found.built.next.lot_hoa
          },
          accuracy: found.built.accuracy, correct: found.built.correct, wrong: found.built.wrong,
          evaluated_hands: found.built.evaluated,
          max_win_streak: found.built.max_win_streak, ties: found.built.ties
        }, tok, secret), 200, request);
      }
    }

    return new Response('Not Found', { status: 404 });
  }
};

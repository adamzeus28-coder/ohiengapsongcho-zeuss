/**
 * ZEUSS BACCARAT SEXY - DARK RED
 * - Giữ nguyên toàn bộ logic + bảo mật AES-256-GCM & HMAC
 * - BỎ giới hạn 5 phiên — trả đầy đủ hands
 * - Đủ API Admin: Notice, Ban IP (chặn web), List/Revoke/Unrevoke/Reset Devices/Extend Key
 */

const FEED_URL = 'https://bcrsexy.onrender.com/api/baccarat';
const TELEGRAM_BOT_TOKEN_DEFAULT = '9096274918:AAGzGZV9Hwpwtkz-HNuPW0PdxRoTgB02KeY';
const TELEGRAM_ADMIN_ID_DEFAULT  = '6593165942';
const SUPPORT_URL = 'https://t.me/cskhzeuss9';

const WORKER_VERSION = 'v31-black-luxury-tie-admin-full';
const BUILD_TIME = '2026-12-21T10:00:00Z';

const TTL_TOKEN_CACHE_MS = 5 * 60 * 1000;
const TTL_KEY_CACHE_MS   = 30 * 60 * 1000;
const TTL_KEYS_LIST_MS   = 10 * 60 * 1000;
const TTL_IP_CACHE_MS    = 60 * 1000;
const TTL_NOTICE_MS      = 15 * 1000;
const TTL_FEED_CACHE_MS  = 4000;
const TTL_DATA_CACHE_MS  = 3500;

const rateBuckets = new Map();
function allowRate(req, scope, limit = 30, windowSec = 60) {
  const ip = req.headers.get('CF-Connecting-IP') || req.headers.get('X-Forwarded-For') || '0.0.0.0';
  const k = scope + ':' + ip;
  const now = Date.now();
  if (rateBuckets.size > 4096) {
    for (const [key, val] of rateBuckets.entries()) {
      if (!val || now > val.resetAt) rateBuckets.delete(key);
    }
  }
  const cur = rateBuckets.get(k);
  if (!cur || now > cur.resetAt) {
    rateBuckets.set(k, { count: 1, resetAt: now + windowSec * 1000 });
    return true;
  }
  if (cur.count >= limit) return false;
  cur.count++;
  return true;
}

const memDb = {
  keys: new Map(),
  tokens: new Map(),
  realStore: new Map(),
  bannedIps: new Map(),
  ipCacheLoadedAt: 0,
  notice: null,
  noticeLoadedAt: 0,
  feedCache: { t: 0, list: [] },
  allDataCache: { t: 0, list: null },
  keysListCache: { t: 0, names: null }
};

function getKv(env) { return (env && (env.KEYS_KV || env.ZEUSS_KV)) || null; }
function kvGetJson(env, k, fallback = null) {
  const kv = getKv(env);
  if (!kv) return Promise.resolve(fallback);
  return kv.get(k, { type: 'json' }).then(v => (v === null ? fallback : v)).catch(() => fallback);
}
function kvPutJson(env, k, val, ttlSec) {
  const kv = getKv(env);
  if (!kv) return Promise.resolve();
  const opts = ttlSec && ttlSec > 0 ? { expirationTtl: Math.max(60, Math.floor(ttlSec)) } : undefined;
  return kv.put(k, JSON.stringify(val), opts).catch(() => {});
}
function kvDelete(env, k) {
  const kv = getKv(env);
  if (!kv) return Promise.resolve();
  return kv.delete(k).catch(() => {});
}

async function kvListByPrefix(env, prefix) {
  const kv = getKv(env);
  if (!kv) return [];
  const out = [];
  let cursor = undefined;
  do {
    const page = await kv.list({ prefix, cursor });
    for (const item of (page.keys || [])) out.push(item.name);
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return out;
}

async function kvListAllKeys(env, force = false) {
  const now = Date.now();
  if (!force && memDb.keysListCache.names && now - memDb.keysListCache.t < TTL_KEYS_LIST_MS) return memDb.keysListCache.names;
  const kv = getKv(env);
  if (!kv) {
    const names = Array.from(memDb.keys.keys()).map(k => 'key:' + k);
    memDb.keysListCache = { t: now, names };
    return names;
  }
  const out = await kvListByPrefix(env, 'key:');
  memDb.keysListCache = { t: now, names: out };
  return out;
}

function getClientIp(req) {
  return (req.headers.get('CF-Connecting-IP') || req.headers.get('X-Forwarded-For') || '0.0.0.0').split(',')[0].trim();
}
function normalizeIp(raw) {
  return String(raw || '').trim();
}

async function loadNotice(env, force = false) {
  const now = Date.now();
  if (!force && now - memDb.noticeLoadedAt < TTL_NOTICE_MS) return memDb.notice;
  const kvNotice = await kvGetJson(env, 'sys:notice', null);
  memDb.notice = kvNotice || memDb.notice || null;
  memDb.noticeLoadedAt = now;
  return memDb.notice;
}

async function saveNotice(env, noticeObj) {
  memDb.notice = noticeObj;
  memDb.noticeLoadedAt = Date.now();
  if (noticeObj) await kvPutJson(env, 'sys:notice', noticeObj, 0);
  else await kvDelete(env, 'sys:notice');
}

async function listBannedIps(env, force = false) {
  const now = Date.now();
  const kv = getKv(env);
  if (kv && (force || now - memDb.ipCacheLoadedAt > TTL_IP_CACHE_MS)) {
    const names = await kvListByPrefix(env, 'ip:');
    const fresh = new Map();
    for (const name of names) {
      const rec = await kvGetJson(env, name, null);
      if (!rec) continue;
      if (rec.expiresAt && rec.expiresAt > 0 && now > rec.expiresAt) continue;
      fresh.set(rec.ip || name.slice(3), rec);
    }
    memDb.bannedIps = fresh;
    memDb.ipCacheLoadedAt = now;
  }
  const out = [];
  for (const [ip, rec] of memDb.bannedIps.entries()) {
    if (rec && rec.expiresAt && rec.expiresAt > 0 && now > rec.expiresAt) {
      memDb.bannedIps.delete(ip);
      continue;
    }
    out.push(rec || { ip, reason: 'Banned', createdAt: 0, expiresAt: 0 });
  }
  return out;
}

async function isIpBanned(env, ip) {
  const clean = normalizeIp(ip);
  if (!clean || clean === '0.0.0.0') return null;
  const now = Date.now();
  const cached = memDb.bannedIps.get(clean);
  if (cached) {
    if (cached.expiresAt && cached.expiresAt > 0 && now > cached.expiresAt) {
      memDb.bannedIps.delete(clean);
    } else {
      return cached;
    }
  }
  if (now - memDb.ipCacheLoadedAt > TTL_IP_CACHE_MS) {
    await listBannedIps(env, true);
    const after = memDb.bannedIps.get(clean);
    if (after) return after;
  }
  const kvRec = await kvGetJson(env, 'ip:' + clean, null);
  if (kvRec && (!kvRec.expiresAt || kvRec.expiresAt === 0 || now <= kvRec.expiresAt)) {
    memDb.bannedIps.set(clean, kvRec);
    return kvRec;
  }
  return null;
}

function normalizeHost(raw) {
  let s = String(raw || '').trim().toLowerCase();
  s = s.replace('https://', '').replace('http://', '');
  const slash = s.indexOf('/');
  if (slash !== -1) s = s.slice(0, slash);
  const colon = s.indexOf(':');
  if (colon !== -1) s = s.slice(0, colon);
  return s;
}
function hostMatches(candidate, allowed) {
  const c = normalizeHost(candidate);
  const a = normalizeHost(allowed);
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
  const enc = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return new Uint8Array(buf);
}
async function sha256Hex(text) {
  const bytes = await sha256Bytes(text);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}
function toBase64(bytes) {
  const chunkSize = 0x8000;
  let s = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    s += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(s);
}
async function deriveSessionKeyBytes(token, secret) {
  return sha256Bytes(secret + ':' + token);
}
async function encryptAesGcm(obj, token, secret) {
  const keyBytes = await deriveSessionKeyBytes(token, secret);
  const cryptoKey = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['encrypt']);
  const iv = new Uint8Array(12);
  crypto.getRandomValues(iv);
  const plain = new TextEncoder().encode(JSON.stringify(obj));
  const encBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cryptoKey, plain);
  const encBytes = new Uint8Array(encBuf);
  const tagLen = 16;
  const cipherBytes = encBytes.slice(0, encBytes.length - tagLen);
  const tagBytes = encBytes.slice(encBytes.length - tagLen);
  return { enc: true, alg: 'AES-256-GCM', iv: toBase64(iv), tag: toBase64(tagBytes), cipher: toBase64(cipherBytes) };
}
function corsHeaders(request) {
  const origin = request ? (request.headers.get('Origin') || '*') : '*';
  return {
    'Access-Control-Allow-Origin': origin === 'null' ? '*' : origin,
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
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
      'X-Worker-Version': WORKER_VERSION,
      'X-Worker-Build': BUILD_TIME,
      ...corsHeaders(request)
    }
  });
}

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
    const sep = feedUrl.includes('?') ? '&' : '?';
    const res = await fetch(feedUrl + sep + '_t=' + now, {
      headers: { 'Cache-Control': 'no-store', 'Accept': 'application/json' },
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const parsed = await res.json();
    const list = normalizeUpstreamList(parsed).filter(r => r && (r.table || r.name || r.id));
    if (list.length) {
      memDb.feedCache = { t: now, list };
      return list;
    }
  } catch (_) {}
  return memDb.feedCache.list.length ? memDb.feedCache.list : [];
}
function cleanSides(raw) {
  return String(raw || '').toUpperCase().split('').filter(c => c === 'B' || c === 'P' || c === 'T');
}
function ensureTableSeq(tableName, rawSides) {
  return { seq: Array.isArray(rawSides) ? rawSides : [], isFallback: false };
}

/* ================= THUẬT TOÁN DỰ ĐOÁN ENSEMBLE v2 ================= */
function isStrongPattern(sides, conf) {
  const s = sides.filter(c => c !== 'T');
  if (s.length < 7) return false;
  const last = s[s.length - 1];
  let run = 1;
  for (let i = s.length - 2; i >= 0 && s[i] === last; i--) run++;
  if (run >= 6 && conf >= 68) return true;
  if (s.length >= 8 && conf >= 68) {
    const t8 = s.slice(-8);
    let alt = true;
    for (let j = 1; j < t8.length; j++) if (t8[j] === t8[j - 1]) { alt = false; break; }
    if (alt) return true;
  }
  if (s.length >= 8 && conf >= 70) {
    const t8b = s.slice(-8);
    const isPairRun = t8b[0] === t8b[1] && t8b[2] === t8b[3] && t8b[4] === t8b[5] && t8b[6] === t8b[7]
      && t8b[1] !== t8b[2] && t8b[3] !== t8b[4] && t8b[5] !== t8b[6];
    if (isPairRun) return true;
  }
  return false;
}
function sigMarkovRecency(s, order) {
  if (s.length <= order + 1) return null;
  const last = s.slice(-order).join('');
  let wB = 0, wP = 0, hits = 0;
  for (let i = order; i < s.length; i++) {
    if (s.slice(i - order, i).join('') === last) {
      const age = s.length - 1 - i;
      const decay = Math.exp(-age / 28);
      if (s[i] === 'B') wB += decay;
      else if (s[i] === 'P') wP += decay;
      hits++;
    }
  }
  const tot = wB + wP;
  if (hits < 2 || tot < 0.8) return null;
  const pick = wB >= wP ? 'B' : 'P';
  const dominance = Math.abs(wB - wP) / tot;
  return { kind: 'markov', pick, w: Math.min(2.3, dominance * 1.9 + Math.min(0.6, hits * 0.08)) };
}
function sigStreakChop(s) {
  if (!s.length) return null;
  const last = s[s.length - 1];
  let run = 1;
  for (let i = s.length - 2; i >= 0 && s[i] === last; i--) run++;
  let chopLen = 1;
  for (let i = s.length - 1; i >= 1; i--) {
    if (s[i] !== s[i - 1]) chopLen++;
    else break;
  }
  if (chopLen >= 5) return { kind: 'chop', pick: last === 'B' ? 'P' : 'B', w: Math.min(1.8, 0.9 + chopLen * 0.14) };
  if (run >= 5) return { kind: 'streak', pick: last, w: Math.min(1.7, 0.8 + (run - 4) * 0.18) };
  if (run === 3 || run === 4) return { kind: 'streak', pick: last === 'B' ? 'P' : 'B', w: 0.85 };
  return null;
}
function sigPatternRecency(s, m) {
  if (s.length < m + 3) return null;
  const suf = s.slice(-m).join('');
  let wB = 0, wP = 0, hits = 0;
  for (let i = 0; i + m < s.length; i++) {
    if (s.slice(i, i + m).join('') === suf) {
      const age = s.length - 1 - (i + m);
      const decay = Math.exp(-age / 32);
      if (s[i + m] === 'B') wB += decay;
      else if (s[i + m] === 'P') wP += decay;
      hits++;
    }
  }
  if (hits < 2) return null;
  const tot = wB + wP;
  if (tot <= 0) return null;
  return { kind: 'pattern', pick: wB >= wP ? 'B' : 'P', w: Math.min(1.8, (Math.abs(wB - wP) / tot) * 1.5 + 0.25) };
}
function sigDrift(s, win) {
  const seg = s.slice(-win);
  if (seg.length < Math.max(8, win * 0.5)) return null;
  let b = 0;
  for (let i = 0; i < seg.length; i++) if (seg[i] === 'B') b++;
  const p = seg.length - b;
  if (b === p) return null;
  const ratio = Math.abs(b - p) / seg.length;
  const pick = win <= 20 ? (b > p ? 'B' : 'P') : (b > p ? 'P' : 'B');
  return { kind: 'drift', pick, w: Math.min(1.4, ratio * 2.1) };
}
function computeVolatility(s) {
  if (s.length < 6) return 0.5;
  const seg = s.slice(-24);
  let switches = 0;
  for (let i = 1; i < seg.length; i++) if (seg[i] !== seg[i - 1]) switches++;
  return switches / (seg.length - 1);
}
function computeRecentHitBias(history) {
  if (!Array.isArray(history) || history.length < 4) return 0;
  const recent = history.slice(0, 12).filter(h => h && (h.dung === true || h.dung === false));
  if (recent.length < 3) return 0;
  const wins = recent.filter(h => h.dung === true).length;
  return Math.max(-0.15, Math.min(0.15, (wins / recent.length - 0.5) * 0.3));
}

/* ================= THUẬT TOÁN DỰ ĐOÁN HOÀ & LÓT HOÀ ..% ================= */
function computeTieProb(sides) {
  if (!Array.isArray(sides) || sides.length < 4) return 9.5;
  const recent = sides.slice(-30);
  const ties = recent.filter(c => c === 'T').length;
  const empRate = (ties / recent.length) * 100;
  let gap = 0;
  for (let i = sides.length - 1; i >= 0; i--) {
    if (sides[i] === 'T') break;
    gap++;
  }
  const gapBonus = gap >= 18 ? Math.min(14, (gap - 17) * 1.1) : 0;
  const lastTieAdj = gap === 0 ? -4.5 : 0;
  const prob = 9.5 + empRate * 0.45 + gapBonus + lastTieAdj;
  return Math.max(4.5, Math.min(34.5, Math.round(prob * 10) / 10));
}

function predictNextSignal(sides, history = null) {
  const s = sides.filter(c => c !== 'T');
  const cands = [];
  const push = x => { if (x && x.w > 0) cands.push(x); };
  push(sigStreakChop(s));
  [2, 3, 4, 5, 6].forEach(m => push(sigPatternRecency(s, m)));
  [1, 2, 3, 4].forEach(o => push(sigMarkovRecency(s, o)));
  [16, 32, 64].forEach(w => push(sigDrift(s, w)));
  if (!cands.length) {
    const pick = s.length && s[s.length - 1] === 'B' ? 'P' : 'B';
    return { pick, conf: 52, lot_hoa: false };
  }
  let vB = 0, vP = 0;
  for (const c of cands) { if (c.pick === 'B') vB += c.w; else vP += c.w; }
  const tot = vB + vP;
  const pick = vB >= vP ? 'B' : 'P';
  const margin = tot > 0 ? Math.abs(vB - vP) / tot : 0;
  const vol = computeVolatility(s);
  const hitBias = computeRecentHitBias(history);
  const conf = Math.max(50, Math.min(82, Math.round(51 + margin * 38 - (vol - 0.5) * 8 + hitBias * 25)));
  const tieProb = computeTieProb(sides); const isTiePick = tieProb >= 24; return { pick: isTiePick ? 'T' : pick, conf: isTiePick ? Math.max(55, Math.min(80, Math.round(tieProb * 2.1))) : conf, tieProb, lot_hoa: isTiePick || isStrongPattern(sides, conf) };
}

function loadTableHist(tableKey) {
  const key = String(tableKey).toUpperCase();
  let rec = memDb.realStore.get(key);
  if (!rec) {
    rec = { shoeId: '', lastHandCount: 0, lastRound: 0, lastSig: '', pending: null, history: [], lastSettledVan: 0 };
    memDb.realStore.set(key, rec);
  }
  return rec;
}
function summarizeHist(rec, sides) {
  let correct = 0, wrong = 0, streak = 0, maxStreak = 0;
  for (let i = rec.history.length - 1; i >= 0; i--) {
    const h = rec.history[i];
    if (h.dung === true) { correct++; streak++; if (streak > maxStreak) maxStreak = streak; }
    else if (h.dung === false) { wrong++; streak = 0; }
  }
  const evaluated = correct + wrong;
  const accuracy = evaluated > 0 ? Math.round((correct / evaluated) * 10000) / 100 : 0;
  return {
    seq: sides, isFallback: false, next: rec.pending, hands: rec.history,
    correct, wrong, evaluated, ties: sides.filter(c => c === 'T').length,
    accuracy, max_win_streak: maxStreak
  };
}
function buildTableReal(tableKey, shoeId, roundNum, sides, isFallback) {
  const key = String(tableKey).toUpperCase();
  const currentShoe = String(shoeId || '');
  const currentHandCount = sides.length;
  const currentRound = Number(roundNum || currentHandCount || 0);
  const sigStr = sides.join('');
  if (isFallback) {
    const sig = predictNextSignal(sides);
    return {
      seq: sides, isFallback: true,
      next: { round: currentRound + 1, atHandCount: currentHandCount, pick: sig.pick, conf: sig.conf, lot_hoa: !!sig.lot_hoa },
      hands: [], correct: 0, wrong: 0, evaluated: 0,
      ties: sides.filter(c => c === 'T').length, accuracy: 0, max_win_streak: 0
    };
  }
  const rec = loadTableHist(key);
  const shoeChanged = Boolean(currentShoe && rec.shoeId && rec.shoeId !== currentShoe);
  const countDropped = rec.lastHandCount > 0 && currentHandCount < rec.lastHandCount;
  if (!shoeChanged && !countDropped && rec.pending && rec.lastHandCount === currentHandCount && rec.lastSig === sigStr) {
    return summarizeHist(rec, sides);
  }
  if (shoeChanged || countDropped) {
    rec.shoeId = currentShoe; rec.lastHandCount = currentHandCount; rec.lastRound = currentRound;
    rec.lastSig = sigStr; rec.pending = null; rec.history = []; rec.lastSettledVan = currentRound;
  } else if (!rec.shoeId && currentShoe) rec.shoeId = currentShoe;

  if (rec.pending && (!rec.pending.shoeId || !currentShoe || rec.pending.shoeId === currentShoe) && currentHandCount > rec.pending.atHandCount) {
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
        dung, ts: Date.now()
      };
      const idx = rec.history.findIndex(h => String(h.shoeId || '') === String(entry.shoeId) && Number(h.van) === Number(entry.van));
      if (idx >= 0) rec.history[idx] = entry; else rec.history.unshift(entry);
      rec.lastSettledVan = rec.pending.round;
    }
    rec.pending = null;
  }
  rec.lastHandCount = currentHandCount;
  rec.lastRound = currentRound;
  rec.lastSig = sigStr;
  const nextRound = currentRound + 1;
  if (currentHandCount > 0 && (!rec.pending || rec.pending.atHandCount !== currentHandCount)) {
    const sig = predictNextSignal(sides, rec.history);
    rec.pending = {
      shoeId: currentShoe || rec.shoeId || 'S0',
      round: nextRound, atHandCount: currentHandCount,
      pick: sig.pick, conf: sig.conf, lot_hoa: !!sig.lot_hoa,
      status: 'PENDING', status_label: '⏳'
    };
  } else if (rec.pending) {
    rec.pending.status = 'PENDING';
    rec.pending.status_label = '⏳';
    rec.pending.lot_hoa = isStrongPattern(sides, rec.pending.conf);
  }
  memDb.realStore.set(key, rec);
  return summarizeHist(rec, sides);
}
async function buildAllData(env, ctx, force = false) {
  const now = Date.now();
  if (!force && memDb.allDataCache.list && now - memDb.allDataCache.t < TTL_DATA_CACHE_MS) return memDb.allDataCache.list;
  const list = await fetchUpstreamFeed(env, force);
  const rows = (list || []).map(row => {
    const tName = String(row.table || row.name || row.id || '').trim();
    if (!tName) return null;
    const rawSeq = row.result || row.seq || '';
    const { seq, isFallback } = ensureTableSeq(tName, cleanSides(rawSeq));
    return { tName, row, seq, isFallback };
  }).filter(Boolean);
  const builtAll = rows.map(({ tName, row, seq, isFallback }) => {
    const built = buildTableReal(tName, row.shoeId, row.round, seq, isFallback);
    return {
      table: tName, shoeId: row.shoeId || '', round: row.round || String(seq.length),
      result: seq.join(''), seq, isFallback, built
    };
  });
  memDb.allDataCache = { t: now, list: builtAll };
  return builtAll;
}

function getBearer(req) {
  const auth = String(req.headers.get('Authorization') || '');
  return auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
}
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
  const sig = await signHmacHex(secret, prefix + '.' + payloadB64);
  return prefix + '.' + payloadB64 + '.' + sig;
}
async function verifyStatelessToken(prefix, token, secret) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== prefix) return null;
  const payloadB64 = parts[1], sig = parts[2];
  const expected = await signHmacHex(secret, prefix + '.' + payloadB64);
  if (!timingSafeEqualHex(sig, expected)) return null;
  try {
    let b64 = payloadB64.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const jsonStr = new TextDecoder().decode(Uint8Array.from(atob(b64), c => c.charCodeAt(0)));
    return JSON.parse(jsonStr);
  } catch (_) { return null; }
}
async function verifyAdmin(req, env) {
  const tok = getBearer(req);
  if (!tok) return false;
  const secret = (env && env.MASTER_KEY_SECRET) || 'TRYCLOUDFLARE_DEFAULT_SECRET';
  const data = await verifyStatelessToken('ADM', tok, secret);
  if (!data || !data.exp || Date.now() > Number(data.exp)) return false;
  const clientIp = getClientIp(req);
  if (data.ip && data.ip !== '0.0.0.0' && data.ip !== clientIp) return false;
  const whitelist = (env && env.ADMIN_IP_WHITELIST) || '';
  if (whitelist) {
    const allowed = whitelist.split(',').map(x => x.trim()).filter(Boolean);
    if (allowed.length && !allowed.includes(clientIp)) return false;
  }
  return true;
}
async function getKeyRecord(env, keyCode, forceKv = false) {
  const code = String(keyCode || '').trim().toUpperCase();
  if (!code) return null;
  const now = Date.now();
  const cached = memDb.keys.get(code);
  if (!forceKv && cached && now - cached.fetchedAt < TTL_KEY_CACHE_MS) return cached.rec;
  const kvRec = await kvGetJson(env, 'key:' + code, null);
  if (kvRec) {
    memDb.keys.set(code, { rec: kvRec, fetchedAt: now });
    return kvRec;
  }
  return cached ? cached.rec : null;
}
async function verifyClientToken(req, env) {
  const tok = getBearer(req);
  if (!tok) return null;
  const secret = (env && env.MASTER_KEY_SECRET) || 'TRYCLOUDFLARE_DEFAULT_SECRET';
  const rec = await verifyStatelessToken('TOK', tok, secret);
  if (!rec || !rec.key) return null;
  const nowSec = Math.floor(Date.now() / 1000);
  if (rec.expiresAt && rec.expiresAt > 0 && nowSec > Number(rec.expiresAt)) return null;
  const code = String(rec.key).toUpperCase();
  const keyRec = await getKeyRecord(env, code, false);
  if (keyRec && (keyRec.revoked || keyRec.banned)) return null;
  const urlHost = normalizeHost(new URL(req.url).hostname);
  const fwdHost = normalizeHost(req.headers.get('X-Forwarded-Host') || req.headers.get('X-Client-Host') || '');
  const allowed = String(rec.domain || '*').trim().toLowerCase();
  if (allowed && allowed !== '*') {
    if (!hostMatches(urlHost, allowed) && !hostMatches(fwdHost, allowed)) return null;
  }
  return { token: tok, keyRec: rec };
}

function nextPickOf(built) { const p = built && built.next && built.next.pick; return p === 'B' ? 'BANKER' : (p === 'T' ? 'TIE' : 'PLAYER'); }
function nextTieProbOf(built) { return (built && built.next && typeof built.next.tieProb === 'number') ? built.next.tieProb : 0; }
function nextCodeOf(built) { return (built && built.next && built.next.pick) || 'P'; }
function nextConfOf(built) { return (built && built.next && typeof built.next.conf === 'number') ? built.next.conf : 0; }
function nextLotHoaOf(built) { return !!(built && built.next && built.next.lot_hoa); }

async function sendTelegramHtml(env, text, replyMarkup) {
  const botToken = String((env && (env.TELEGRAM_BOT_TOKEN || env.BOT_TOKEN)) || TELEGRAM_BOT_TOKEN_DEFAULT).trim();
  const adminId  = String((env && (env.TELEGRAM_ADMIN_ID || env.ADMIN_ID || env.TELEGRAM_CHAT_ID)) || TELEGRAM_ADMIN_ID_DEFAULT).trim();
  if (!botToken || !adminId) return;
  await fetch('https://api.telegram.org/bot' + botToken + '/sendMessage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: adminId, text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: replyMarkup })
  }).catch(() => {});
}

async function notifyTelegramKeyActivation(env, request, keyRec, keyCode, isNewDevice, clientHost) {
  const expSec = Number(keyRec.expiresAt || 0);
  const forever = !!keyRec.forever;
  const expText = forever ? 'Vĩnh viễn' : (expSec > 0 ? new Date(expSec * 1000).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false }) : 'Không giới hạn');
  const devUsed = Array.isArray(keyRec.devices) ? keyRec.devices.length : 1;
  const devLimit = Number(keyRec.maxDevices || 1);
  const maskedKey = keyCode.length <= 6 ? keyCode : (keyCode.slice(0, 3) + '***' + keyCode.slice(-3));
  const nowVn = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false });
  const reqUrl = new URL(request.url);
  const host = normalizeHost(clientHost || reqUrl.hostname);
  const webUrl = host ? ('https://' + host) : reqUrl.origin;
  const lines = [
    'Kích Hoạt Key Thành Công✅', '━━━━━━━━━━━━━━━━━━━━',
    '🔑 Key: <code>' + maskedKey + '</code> (' + (isNewDevice ? 'Thiết bị mới' : 'Đăng nhập lại') + ')',
    '🌐 Web: <code>' + webUrl + '</code>',
    'Hạn Sử Dụng 🗓️: <b>' + expText + '</b>',
    'Giới Hạn Thiết Bị 💻 : <b>' + devUsed + '/' + devLimit + '</b>',
    '🕒 Thời gian: ' + nowVn, '🛡️ Trạng thái: <b>ACTIVE • VERIFIED</b>'
  ];
  const replyMarkup = { inline_keyboard: [[{ text: '🟢 Mở Web', url: webUrl }, { text: '🔵 Hỗ trợ', url: SUPPORT_URL }]] };
  await sendTelegramHtml(env, lines.join('\n'), replyMarkup);
}

async function notifyTelegramAdminLogin(env, request, adminUser, success, clientIp, ua, extra = {}) {
  const nowVn = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false });
  const reqUrl = new URL(request.url);
  const host = normalizeHost(extra.host || reqUrl.hostname);
  const webUrl = host ? ('https://' + host) : reqUrl.origin;
  const uaLower = String(ua || '').toLowerCase();
  let device = 'Không xác định';
  if (/iphone/.test(uaLower)) device = 'iPhone';
  else if (/ipad/.test(uaLower)) device = 'iPad';
  else if (/android/.test(uaLower)) device = 'Android';
  else if (/windows/.test(uaLower)) device = 'Windows';
  else if (/mac os|macintosh/.test(uaLower)) device = 'macOS';
  else if (/linux/.test(uaLower)) device = 'Linux';
  else if (/cros/.test(uaLower)) device = 'ChromeOS';
  let browser = 'Không xác định';
  if (/edg\//.test(uaLower)) browser = 'Edge';
  else if (/chrome\//.test(uaLower) && !/edg\//.test(uaLower)) browser = 'Chrome';
  else if (/firefox\//.test(uaLower)) browser = 'Firefox';
  else if (/safari\//.test(uaLower) && !/chrome\//.test(uaLower)) browser = 'Safari';
  else if (/opr\//.test(uaLower) || /opera/.test(uaLower)) browser = 'Opera';
  const colo = request.headers.get('CF-IPCountry') || '??';
  const city = request.headers.get('CF-IPCity') || '';
  const region = request.headers.get('CF-Region') || '';
  const locText = [city, region, colo].filter(Boolean).join(', ') || 'Không xác định';
  const lines = success
    ? ['🚨 <b>PHÁT HIỆN ĐĂNG NHẬP TÀI KHOẢN ADMIN</b> 🚨', '━━━━━━━━━━━━━━━━━━━━', '👤 Tài khoản: <b>' + String(adminUser || '').slice(0, 20) + '</b>']
    : ['⚠️ <b>CẢNH BÁO: ĐĂNG NHẬP ADMIN THẤT BẠI</b> ⚠️', '━━━━━━━━━━━━━━━━━━━━', '👤 Tài khoản thử: <b>' + String(adminUser || '').slice(0, 20) + '</b>', '❌ Lý do: <b>Sai mật khẩu</b>'];
  lines.push(
    '🌐 Địa chỉ đăng nhập: <code>' + webUrl + '</code>', '📡 IP: <code>' + clientIp + '</code>',
    '🗺️ Vị trí (Cloudflare): <b>' + locText + '</b>', '📱 Thiết bị: <b>' + device + '</b> · <b>' + browser + '</b>',
    '📋 User-Agent: <code>' + String(ua || '').slice(0, 100) + '</code>', '🕒 Thời gian: ' + nowVn,
    '🔐 Trạng thái: <b>' + (success ? 'LOGIN SUCCESS' : 'LOGIN FAILED') + '</b>'
  );
  const replyMarkup = { inline_keyboard: [[{ text: '🟢 Mở Web', url: webUrl }, { text: '🔵 Hỗ trợ', url: SUPPORT_URL }]] };
  await sendTelegramHtml(env, lines.join('\n'), replyMarkup);
}

async function notifyTelegramDeleteAllKeys(env, request, adminUser, deletedCount, keptCount, keepMode) {
  const nowVn = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false });
  const clientIp = getClientIp(request);
  const reqUrl = new URL(request.url);
  const host = normalizeHost(reqUrl.hostname);
  const webUrl = host ? ('https://' + host) : reqUrl.origin;
  const lines = [
    '🗑️ <b>XOÁ TẤT CẢ KEY THÀNH CÔNG</b> 🗑️', '━━━━━━━━━━━━━━━━━━━━',
    '👤 Admin: <b>' + String(adminUser || '').slice(0, 20) + '</b>', '🌐 Web: <code>' + webUrl + '</code>',
    '📡 IP admin: <code>' + clientIp + '</code>', '🔥 Đã xoá: <b>' + deletedCount + ' key</b>',
    '🛡️ Giữ lại: <b>' + (keptCount || 0) + ' key</b>',
    '⚙️ Chế độ: <b>' + (keepMode === 'keep_forever' ? 'Giữ key vĩnh viễn' : 'Xoá toàn bộ') + '</b>',
    '🕒 Thời gian: ' + nowVn, '⚠️ Trạng thái: <b>PURGED</b>'
  ];
  const replyMarkup = { inline_keyboard: [[{ text: '🟢 Mở Web', url: webUrl }, { text: '🔵 Hỗ trợ', url: SUPPORT_URL }]] };
  await sendTelegramHtml(env, lines.join('\n'), replyMarkup);
}

function serializeKeyItem(k) {
  return {
    key: k.key,
    domain: k.domain,
    durationHours: k.durationHours || Math.round((k.durationDays || 1) * 24),
    durationDays: k.durationDays,
    maxDevices: k.maxDevices,
    devicesCount: (k.devices || []).length,
    expiresAt: k.expiresAt,
    revoked: !!k.revoked,
    banned: !!k.banned,
    forever: !!k.forever
  };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const adminUser = (env && env.ADMIN_USER) || 'zeuss';
    const adminPass = (env && env.ADMIN_PASS) || 'cskhzeuss9';
    const secret = (env && env.MASTER_KEY_SECRET) || 'TRYCLOUDFLARE_DEFAULT_SECRET';

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: Object.assign({}, corsHeaders(request), { 'Access-Control-Max-Age': '86400' }) });
    }

    if (pathname !== '/health' && pathname !== '/version') {
      const clientIp = getClientIp(request);
      const banRec = await isIpBanned(env, clientIp);
      if (banRec) {
        return jsonResp({ success: false, banned: true, error: 'IP của bạn đã bị chặn truy cập', ip: clientIp, reason: banRec.reason || 'Banned' }, 403, request);
      }
    }

    if (pathname === '/version') {
      return jsonResp({
        worker_version: WORKER_VERSION, build_time: BUILD_TIME,
        theme: 'DARK_RED_ZEUSS', algo: 'ensemble-v2-recency-adaptive',
        features: {
          forever_key: true, full_history: true, admin_notice: true,
          ban_ip: true, key_revoke_unrevoke_reset: true, admin_login_notify: true
        }
      }, 200, request);
    }
    if (pathname === '/health') {
      const list = await fetchUpstreamFeed(env, false);
      const notice = await loadNotice(env, false);
      return jsonResp({
        status: 'ok', runtime: 'cloudflare-worker', version: WORKER_VERSION,
        kv: !!getKv(env), tables: list.length, noticeActive: !!(notice && notice.enabled)
      }, 200, request);
    }

    if (request.method === 'GET' && (pathname === '/api/notice' || pathname === '/notice')) {
      const notice = await loadNotice(env, false);
      return jsonResp({ success: true, notice: notice && notice.enabled ? notice : null }, 200, request);
    }

    if (pathname === '/api/admin/notice') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Unauthorized' }, 401, request);
      if (request.method === 'GET') {
        const notice = await loadNotice(env, true);
        return jsonResp({ success: true, notice }, 200, request);
      }
      if (request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const enabled = body.enabled === false ? false : true;
        const message = String(body.message || body.text || '').trim();
        const level = String(body.level || 'info').toLowerCase();
        if (!enabled) {
          await saveNotice(env, null);
          return jsonResp({ success: true, notice: null, message: 'Đã tắt thông báo' }, 200, request);
        }
        if (!message) return jsonResp({ success: false, error: 'Thiếu nội dung thông báo' }, 400, request);
        const notice = { enabled: true, message: message.slice(0, 500), level, updatedAt: Date.now() };
        await saveNotice(env, notice);
        return jsonResp({ success: true, notice }, 200, request);
      }
      if (request.method === 'DELETE') {
        await saveNotice(env, null);
        return jsonResp({ success: true, notice: null }, 200, request);
      }
    }

    if (pathname === '/api/admin/ip' || pathname === '/api/admin/ban-ip' || pathname === '/api/admin/ips') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Unauthorized' }, 401, request);
      if (request.method === 'GET') {
        const force = url.searchParams.get('force') === '1';
        const ips = await listBannedIps(env, force);
        return jsonResp({ success: true, ips, data: ips }, 200, request);
      }
      if (request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const action = String(body.action || 'ban').toLowerCase();
        const ip = normalizeIp(body.ip || body.address || '');
        if (!ip) return jsonResp({ success: false, error: 'IP không hợp lệ' }, 400, request);
        if (action === 'unban' || action === 'remove' || action === 'delete') {
          memDb.bannedIps.delete(ip);
          await kvDelete(env, 'ip:' + ip);
          memDb.ipCacheLoadedAt = 0;
          return jsonResp({ success: true, ip, unbanned: true }, 200, request);
        }
        const hours = Number(body.hours || 0);
        const expiresAt = hours > 0 ? Date.now() + hours * 3600 * 1000 : 0;
        const rec = { ip, reason: String(body.reason || 'Banned by admin').slice(0, 120), createdAt: Date.now(), expiresAt };
        memDb.bannedIps.set(ip, rec);
        memDb.ipCacheLoadedAt = 0;
        const ttlSec = hours > 0 ? Math.max(60, Math.floor(hours * 3600)) : 0;
        await kvPutJson(env, 'ip:' + ip, rec, ttlSec);
        return jsonResp({ success: true, ip, banned: rec }, 200, request);
      }
      if (request.method === 'DELETE') {
        const ip = normalizeIp(url.searchParams.get('ip') || '');
        if (!ip) return jsonResp({ success: false, error: 'Thiếu ip' }, 400, request);
        memDb.bannedIps.delete(ip);
        await kvDelete(env, 'ip:' + ip);
        memDb.ipCacheLoadedAt = 0;
        return jsonResp({ success: true, ip, unbanned: true }, 200, request);
      }
    }

    if (pathname === '/g/feed') {
      const auth = await verifyClientToken(request, env);
      if (!auth) return jsonResp({ success: false, error: 'Unauthorized' }, 401, request);
      const allData = await buildAllData(env, ctx, url.searchParams.get('force') === '1');
      const data = allData.map(x => ({
        table: x.table, result: x.result, round: x.round || String(x.seq.length), shoeId: x.shoeId || '',
        isFallback: !!x.isFallback, du_doan: nextPickOf(x.built), confidence: nextConfOf(x.built),
        lot_hoa: nextLotHoaOf(x.built), tie_prob: nextTieProbOf(x.built), lot_hoa_pct: nextTieProbOf(x.built), roadGrid: null
      }));
      return jsonResp(await encryptAesGcm({ success: true, source: 'live', data }, auth.token, secret), 200, request);
    }
    if (pathname === '/g/metrics') {
      const auth = await verifyClientToken(request, env);
      if (!auth) return jsonResp({ success: false, error: 'Unauthorized' }, 401, request);
      const allData = await buildAllData(env, ctx, url.searchParams.get('force') === '1');
      const data = allData.map(x => ({
        table: x.table, accuracy: x.built.accuracy, correct: x.built.correct, wrong: x.built.wrong, evaluated: x.built.evaluated,
        rankScore: x.built.accuracy,
        next_prediction: { du_doan: nextPickOf(x.built), code: nextCodeOf(x.built), conf: nextConfOf(x.built), tie_prob: nextTieProbOf(x.built), lot_hoa_pct: nextTieProbOf(x.built), lot_hoa: nextLotHoaOf(x.built) },
        hands: x.built.hands, roadGrid: null
      }));
      const totalEval = allData.reduce((s, x) => s + x.built.evaluated, 0);
      const totalCorrect = allData.reduce((s, x) => s + x.built.correct, 0);
      const avgAcc = totalEval > 0 ? Math.round((totalCorrect / totalEval) * 10000) / 100 : 0;
      return jsonResp(await encryptAesGcm({ success: true, totalTables: allData.length, totalEval, totalCorrect, avgAcc, data }, auth.token, secret), 200, request);
    }
    if (pathname === '/g/ledger') {
      const auth = await verifyClientToken(request, env);
      if (!auth) return jsonResp({ success: false, error: 'Unauthorized' }, 401, request);
      const tb = url.searchParams.get('table');
      const allData = await buildAllData(env, ctx, url.searchParams.get('force') === '1');
      if (!tb) return jsonResp(await encryptAesGcm({ success: true, data: allData.map(x => ({ table: x.table, hands: x.built.hands })) }, auth.token, secret), 200, request);
      const found = allData.find(x => x.table.toUpperCase() === String(tb).toUpperCase());
      if (!found) return jsonResp(await encryptAesGcm({ success: false, error: 'Không có bàn ' + tb }, auth.token, secret), 200, request);
      return jsonResp(await encryptAesGcm({
        success: true, table: found.table, hands: found.built.hands,
        next_prediction: { du_doan: nextPickOf(found.built), code: nextCodeOf(found.built), conf: nextConfOf(found.built), lot_hoa: nextLotHoaOf(found.built) },
        accuracy: found.built.accuracy, correct: found.built.correct, wrong: found.built.wrong,
        evaluated_hands: found.built.evaluated, max_win_streak: found.built.max_win_streak, ties: found.built.ties
      }, auth.token, secret), 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/login') {
      if (!allowRate(request, 'adm_login', 10, 60)) return jsonResp({ success: false, error: 'Quá nhiều lần thử' }, 429, request);
      const body = await request.json().catch(() => ({}));
      const inputUser = String(body.username || '').trim();
      const inputPass = String(body.password || '');
      const clientIp = getClientIp(request);
      const ua = request.headers.get('User-Agent') || 'Unknown';
      if (inputUser !== adminUser || inputPass !== adminPass) {
        const notifyFail = notifyTelegramAdminLogin(env, request, inputUser, false, clientIp, ua, { host: url.hostname }).catch(() => {});
        if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(notifyFail);
        return jsonResp({ success: false, error: 'Sai tài khoản hoặc mật khẩu admin' }, 401, request);
      }
      const expMs = Date.now() + 6 * 3600 * 1000;
      const adminToken = await createStatelessToken('ADM', { u: adminUser, exp: expMs, ip: clientIp }, secret);
      const notifyOk = notifyTelegramAdminLogin(env, request, adminUser, true, clientIp, ua, { host: url.hostname }).catch(() => {});
      if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(notifyOk);
      return jsonResp({ success: true, adminToken, domain: normalizeHost(url.hostname) }, 200, request);
    }

    if (request.method === 'GET' && pathname === '/api/admin/keys') {
      if (!allowRate(request, 'adm_keys', 30, 60)) return jsonResp({ success: false, error: 'Quá nhiều yêu cầu' }, 429, request);
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
      const force = url.searchParams.get('force') === '1';
      const names = await kvListAllKeys(env, force);
      const keys = [];
      const seen = new Set();
      for (const name of names) {
        const code = name.slice(4);
        const k = await getKeyRecord(env, code, force);
        if (!k || seen.has(k.key)) continue;
        seen.add(k.key);
        keys.push(serializeKeyItem(k));
      }
      for (const [, entry] of memDb.keys.entries()) {
        const k = entry && entry.rec;
        if (!k || seen.has(k.key)) continue;
        seen.add(k.key);
        keys.push(serializeKeyItem(k));
      }
      return jsonResp({ success: true, kvBound: !!getKv(env), keys }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/keys') {
      if (!allowRate(request, 'adm_create', 20, 60)) return jsonResp({ success: false, error: 'Quá nhiều yêu cầu tạo key' }, 429, request);
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
      const body = await request.json().catch(() => ({}));
      const domain = normalizeHost(body.domain || '*');
      const isForever = body.forever === true;
      const maxDevices = Math.max(1, Math.min(50, Number(body.maxDevices || 1)));
      const customKey = String(body.key || '').trim().toUpperCase();
      let keyCode;
      if (customKey) {
        if (!/^[A-Z0-9\-]{6,24}$/.test(customKey)) return jsonResp({ success: false, error: 'Key custom không hợp lệ (6-24 ký tự)' }, 400, request);
        keyCode = customKey;
      } else {
        keyCode = 'ZEUSS-' + randomHex(4).toUpperCase();
      }
      const nowSec = Math.floor(Date.now() / 1000);
      let durationHours = 24, durationDays = 1, expiresAt = nowSec + 86400, forever = false;
      if (isForever) { forever = true; durationHours = 0; durationDays = 0; expiresAt = 0; }
      else {
        const rawHours = Number(body.durationHours || 0);
        durationHours = rawHours > 0 ? Math.max(1, Math.min(8760, rawHours)) : Math.max(1, Math.min(365, Number(body.durationDays || 1))) * 24;
        durationDays = Math.round((durationHours / 24) * 100) / 100;
        expiresAt = nowSec + Math.floor(durationHours * 3600);
      }
      const rec = {
        key: keyCode, domain: domain || '*', durationHours, durationDays, maxDevices, devices: [],
        expiresAt, revoked: false, banned: false, forever,
        createdBy: getClientIp(request), createdAt: nowSec
      };
      memDb.keys.set(keyCode, { rec, fetchedAt: Date.now() });
      memDb.keysListCache.t = 0; memDb.keysListCache.names = null;
      const kv = getKv(env);
      let kvPersisted = false;
      if (kv) {
        try {
          const kvOpts = forever ? undefined : { expirationTtl: Math.max(60, Math.floor((expiresAt - nowSec) + 60)) };
          await kv.put('key:' + keyCode, JSON.stringify(rec), kvOpts);
          kvPersisted = true;
        } catch (e) {
          return jsonResp({ success: false, error: 'Lỗi ghi KV: ' + (e && e.message ? e.message : 'kv.put failed') }, 500, request);
        }
      }
      return jsonResp({ success: true, kvPersisted, key: rec }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/keys/purge') {
      if (!allowRate(request, 'adm_purge', 3, 300)) return jsonResp({ success: false, error: 'Quá nhiều yêu cầu purge' }, 429, request);
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
      const body = await request.json().catch(() => ({}));
      const confirmWord = String(body.confirm || '').trim().toUpperCase();
      const keepForever = body.keepForever === true;
      if (confirmWord !== 'PURGE-ALL') return jsonResp({ success: false, error: 'Cần xác nhận bằng chữ "PURGE-ALL"' }, 400, request);
      const kv = getKv(env);
      const kvNames = kv ? await kvListByPrefix(env, 'key:') : [];
      let deletedKv = 0, failedKv = 0, keptKv = 0;
      const deletedSet = new Set();
      for (const name of kvNames) {
        const code = name.slice(4);
        const rec = kv ? await kv.get(name, { type: 'json' }).catch(() => null) : null;
        if (keepForever && rec && rec.forever) { keptKv++; continue; }
        try { if (kv) await kv.delete(name); deletedKv++; deletedSet.add(code); } catch (_) { failedKv++; }
      }
      let deletedRam = 0, keptRam = 0;
      for (const [code, entry] of Array.from(memDb.keys.entries())) {
        const rec = entry && entry.rec;
        if (keepForever && rec && rec.forever) { keptRam++; continue; }
        memDb.keys.delete(code); deletedRam++; deletedSet.add(code);
      }
      memDb.keysListCache.t = 0; memDb.keysListCache.names = null;
      memDb.tokens.clear(); memDb.realStore.clear(); memDb.allDataCache.t = 0;
      const notify = notifyTelegramDeleteAllKeys(env, request, adminUser, deletedSet.size, keptKv + keptRam, keepForever ? 'keep_forever' : 'delete_all').catch(() => {});
      if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(notify);
      return jsonResp({
        success: true, deletedUnique: deletedSet.size, deletedFromKv: deletedKv, failedKv,
        deletedFromRam: deletedRam, keptKv, keptRam, totalKvFound: kvNames.length, keepForever,
        message: 'Đã xoá key thành công' + (keepForever ? ' (giữ key vĩnh viễn)' : '')
      }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/keys/revoke') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
      const body = await request.json().catch(() => ({}));
      const keyCode = String(body.key || '').trim().toUpperCase();
      const rec = await getKeyRecord(env, keyCode, true);
      if (!rec) return jsonResp({ success: false, error: 'Không tìm thấy key' }, 404, request);
      rec.revoked = true;
      if (body.banned === true || body.ban === true) rec.banned = true;
      memDb.keys.set(keyCode, { rec, fetchedAt: Date.now() });
      const ttl = rec.forever ? 0 : Math.max(60, Number(rec.expiresAt || 0) - Math.floor(Date.now() / 1000));
      await kvPutJson(env, 'key:' + keyCode, rec, ttl);
      return jsonResp({ success: true, key: serializeKeyItem(rec) }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/keys/unrevoke') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
      const body = await request.json().catch(() => ({}));
      const keyCode = String(body.key || '').trim().toUpperCase();
      const rec = await getKeyRecord(env, keyCode, true);
      if (!rec) return jsonResp({ success: false, error: 'Không tìm thấy key' }, 404, request);
      rec.revoked = false; rec.banned = false;
      memDb.keys.set(keyCode, { rec, fetchedAt: Date.now() });
      const ttl = rec.forever ? 0 : Math.max(60, Number(rec.expiresAt || 0) - Math.floor(Date.now() / 1000));
      await kvPutJson(env, 'key:' + keyCode, rec, ttl);
      return jsonResp({ success: true, key: serializeKeyItem(rec) }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/keys/reset-devices') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
      const body = await request.json().catch(() => ({}));
      const keyCode = String(body.key || '').trim().toUpperCase();
      const rec = await getKeyRecord(env, keyCode, true);
      if (!rec) return jsonResp({ success: false, error: 'Không tìm thấy key' }, 404, request);
      rec.devices = [];
      memDb.keys.set(keyCode, { rec, fetchedAt: Date.now() });
      const ttl = rec.forever ? 0 : Math.max(60, Number(rec.expiresAt || 0) - Math.floor(Date.now() / 1000));
      await kvPutJson(env, 'key:' + keyCode, rec, ttl);
      return jsonResp({ success: true, key: serializeKeyItem(rec) }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/keys/extend') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
      const body = await request.json().catch(() => ({}));
      const keyCode = String(body.key || '').trim().toUpperCase();
      const addHours = Number(body.hours || 0);
      const addSec = addHours > 0 ? Math.max(3600, Math.floor(addHours * 3600)) : Math.max(1, Math.min(365, Number(body.days || 1))) * 86400;
      const rec = await getKeyRecord(env, keyCode, true);
      if (!rec) return jsonResp({ success: false, error: 'Không tìm thấy key' }, 404, request);
      if (rec.forever) return jsonResp({ success: true, key: serializeKeyItem(rec), note: 'Key vĩnh viễn không cần gia hạn' }, 200, request);
      const nowSec = Math.floor(Date.now() / 1000);
      rec.expiresAt = Math.max(nowSec, Number(rec.expiresAt || nowSec)) + addSec;
      rec.durationHours = Number(rec.durationHours || 24) + Math.round(addSec / 3600);
      rec.durationDays = Math.round((rec.durationHours / 24) * 100) / 100;
      memDb.keys.set(keyCode, { rec, fetchedAt: Date.now() });
      await kvPutJson(env, 'key:' + keyCode, rec, Math.max(60, rec.expiresAt - nowSec));
      return jsonResp({ success: true, key: serializeKeyItem(rec) }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/history/reset') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
      memDb.realStore.clear(); memDb.allDataCache.t = 0;
      return jsonResp({ success: true, message: 'Đã xóa lịch sử đối soát' }, 200, request);
    }

    if (request.method === 'POST' && (pathname === '/api/token' || pathname === '/auth' || pathname === '/g/auth' || pathname === '/g/token')) {
      if (!allowRate(request, 'token', 30, 60)) return jsonResp({ success: false, error: 'Quá nhiều yêu cầu xác thực' }, 429, request);
      const body = await request.json().catch(() => ({}));
      const keyCode = String(body.key || '').trim().toUpperCase();
      const deviceId = String(body.deviceId || '').trim() || ('ANON_' + randomHex(8));
      const clientHost = normalizeHost(body.domain || request.headers.get('X-Client-Host') || url.hostname);
      const keyRec = await getKeyRecord(env, keyCode, false);
      const nowSec = Math.floor(Date.now() / 1000);
      if (!keyRec || keyRec.revoked || keyRec.banned) return jsonResp({ success: false, error: 'Key không tồn tại hoặc đã bị thu hồi' }, 404, request);
      if (!keyRec.forever && nowSec > Number(keyRec.expiresAt || 0)) return jsonResp({ success: false, error: 'Key đã hết hạn' }, 403, request);
      const workerHost = normalizeHost(url.hostname);
      const fwdHost = normalizeHost(request.headers.get('X-Forwarded-Host') || '');
      const allowedDom = String(keyRec.domain || '*').trim().toLowerCase();
      if (allowedDom && allowedDom !== '*') {
        if (!hostMatches(workerHost, allowedDom) && !hostMatches(clientHost, allowedDom) && !hostMatches(fwdHost, allowedDom)) {
          return jsonResp({ success: false, error: 'Key chỉ áp dụng cho tên miền ' + keyRec.domain }, 403, request);
        }
      }
      keyRec.devices = Array.isArray(keyRec.devices) ? keyRec.devices : [];
      const fp = await sha256Hex(deviceId + '|' + (request.headers.get('User-Agent') || ''));
      const isNewDevice = !keyRec.devices.includes(fp);
      if (isNewDevice) {
        if (keyRec.devices.length >= Number(keyRec.maxDevices || 1)) {
          return jsonResp({ success: false, error: 'Key đã đạt giới hạn ' + keyRec.maxDevices + ' thiết bị' }, 403, request);
        }
        keyRec.devices.push(fp);
        memDb.keys.set(keyCode, { rec: keyRec, fetchedAt: Date.now() });
        const ttl = keyRec.forever ? 0 : Math.max(60, Number(keyRec.expiresAt) - nowSec);
        await kvPutJson(env, 'key:' + keyCode, keyRec, ttl);
      }
      if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(notifyTelegramKeyActivation(env, request, keyRec, keyCode, isNewDevice, clientHost));
      else await notifyTelegramKeyActivation(env, request, keyRec, keyCode, isNewDevice, clientHost);
      const tokRec = { key: keyCode, domain: keyRec.domain || '*', expiresAt: Number(keyRec.expiresAt || 0), forever: !!keyRec.forever };
      const token = await createStatelessToken('TOK', tokRec, secret);
      const aesKey = toBase64(await deriveSessionKeyBytes(token, secret));
      memDb.tokens.set(token, { rec: tokRec, fetchedAt: Date.now() });
      return jsonResp({
        success: true, token, aesKey, domain: keyRec.domain,
        durationHours: keyRec.durationHours, durationDays: keyRec.durationDays,
        maxDevices: keyRec.maxDevices, expiresAt: keyRec.expiresAt, forever: !!keyRec.forever
      }, 200, request);
    }

    if (pathname === '/feed' || pathname === '/g/feed-legacy') {
      const auth = await verifyClientToken(request, env);
      if (!auth) return jsonResp({ success: false, error: 'Unauthorized' }, 401, request);
      const allData = await buildAllData(env, ctx, url.searchParams.get('force') === '1');
      return jsonResp(await encryptAesGcm({
        success: true, source: 'live',
        data: allData.map(x => ({
          table: x.table, result: x.result, shoeId: x.shoeId, round: x.round, isFallback: !!x.isFallback,
          du_doan: nextPickOf(x.built), confidence: nextConfOf(x.built), lot_hoa: nextLotHoaOf(x.built),
          pending_round: x.built.next ? x.built.next.round : null,
          accuracy: x.built.accuracy, correct: x.built.correct, wrong: x.built.wrong,
          evaluated: x.built.evaluated, max_win_streak: x.built.max_win_streak
        }))
      }, auth.token, secret), 200, request);
    }
    if (pathname === '/metrics' || pathname === '/g/metrics-legacy') {
      const auth = await verifyClientToken(request, env);
      if (!auth) return jsonResp({ success: false, error: 'Unauthorized' }, 401, request);
      const allData = await buildAllData(env, ctx, url.searchParams.get('force') === '1');
      const totalTables = allData.length;
      const totalEval = allData.reduce((s, x) => s + x.built.evaluated, 0);
      const totalCorrect = allData.reduce((s, x) => s + x.built.correct, 0);
      const totalWrong = allData.reduce((s, x) => s + x.built.wrong, 0);
      const avgAcc = totalEval > 0 ? Math.round((totalCorrect / totalEval) * 10000) / 100 : 0;
      const strongTables = allData.filter(x => nextLotHoaOf(x.built)).map(x => x.table);
      return jsonResp(await encryptAesGcm({ success: true, totalTables, totalEval, totalCorrect, totalWrong, avgAcc, strongTables }, auth.token, secret), 200, request);
    }

    if (pathname.startsWith('/api/')) {
      const auth = await verifyClientToken(request, env);
      if (!auth) return jsonResp({ success: false, error: 'Unauthorized' }, 401, request);
      const allData = await buildAllData(env, ctx, url.searchParams.get('force') === '1');
      const tok = auth.token;
      if (pathname === '/api/summary') {
        const totalTables = allData.length;
        const totalEval = allData.reduce((s, x) => s + x.built.evaluated, 0);
        const totalCorrect = allData.reduce((s, x) => s + x.built.correct, 0);
        const totalWrong = allData.reduce((s, x) => s + x.built.wrong, 0);
        const avgAcc = totalEval > 0 ? Math.round((totalCorrect / totalEval) * 10000) / 100 : 0;
        const strongTables = allData.filter(x => nextLotHoaOf(x.built)).map(x => x.table);
        return jsonResp(await encryptAesGcm({ success: true, totalTables, totalEval, totalCorrect, totalWrong, avgAcc, strongTables }, tok, secret), 200, request);
      }
      if (pathname === '/api/dudoan') {
        return jsonResp(await encryptAesGcm({
          success: true, source: 'live',
          data: allData.map(x => ({
            table: x.table, result: x.result, shoeId: x.shoeId, round: x.round, isFallback: !!x.isFallback,
            du_doan: nextPickOf(x.built), confidence: nextConfOf(x.built), lot_hoa: nextLotHoaOf(x.built),
            pending_round: x.built.next ? x.built.next.round : null,
            status: 'PENDING', status_label: '⏳', last_settled: x.built.hands[0] || null,
            accuracy: x.built.accuracy, correct: x.built.correct, wrong: x.built.wrong,
            evaluated: x.built.evaluated, max_win_streak: x.built.max_win_streak, historyCount: x.built.hands.length
          }))
        }, tok, secret), 200, request);
      }
      if (pathname === '/api/thongke') {
        return jsonResp(await encryptAesGcm({
          data: allData.map(x => ({
            table: x.table, hands: x.built.hands,
            next_prediction: { du_doan: nextPickOf(x.built), code: nextCodeOf(x.built), conf: nextConfOf(x.built), tie_prob: nextTieProbOf(x.built), lot_hoa_pct: nextTieProbOf(x.built), lot_hoa: nextLotHoaOf(x.built) },
            accuracy: x.built.accuracy, correct: x.built.correct, wrong: x.built.wrong, evaluated: x.built.evaluated
          }))
        }, tok, secret), 200, request);
      }
      if (pathname === '/api/history') {
        const tb = url.searchParams.get('table');
        if (!tb) return jsonResp(await encryptAesGcm({
          success: true,
          data: allData.map(x => ({
            table: x.table, hands: x.built.hands,
            next_prediction: { du_doan: nextPickOf(x.built), code: nextCodeOf(x.built), conf: nextConfOf(x.built), tie_prob: nextTieProbOf(x.built), lot_hoa_pct: nextTieProbOf(x.built), lot_hoa: nextLotHoaOf(x.built) },
            accuracy: x.built.accuracy, correct: x.built.correct, wrong: x.built.wrong, evaluated_hands: x.built.evaluated
          }))
        }, tok, secret), 200, request);
        const found = allData.find(x => x.table.toUpperCase() === String(tb).toUpperCase());
        if (!found) return jsonResp(await encryptAesGcm({ success: false, error: 'Không có bàn ' + tb }, tok, secret), 200, request);
        return jsonResp(await encryptAesGcm({
          success: true, table: found.table, hands: found.built.hands,
          next_prediction: { du_doan: nextPickOf(found.built), code: nextCodeOf(found.built), conf: nextConfOf(found.built), lot_hoa: nextLotHoaOf(found.built) },
          accuracy: found.built.accuracy, correct: found.built.correct, wrong: found.built.wrong,
          evaluated_hands: found.built.evaluated, max_win_streak: found.built.max_win_streak, ties: found.built.ties
        }, tok, secret), 200, request);
      }
    }

    return jsonResp({ success: false, error: 'Not Found', version: WORKER_VERSION }, 404, request);
  }
};

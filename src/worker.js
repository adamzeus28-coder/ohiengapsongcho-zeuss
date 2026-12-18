const FEED_URL = 'https://bcrsexy.onrender.com/api/baccarat';

const FALLBACK_TABLES = [
  { table: 'C01', shoeId: '101', round: '12', result: 'BBPPBPBBPPB' },
  { table: 'C02', shoeId: '102', round: '14', result: 'PPBBPPBBPPP' },
  { table: 'C03', shoeId: '103', round: '10', result: 'BPBPBPBBPP' },
  { table: 'C04', shoeId: '104', round: '16', result: 'BBBBPPBBPPBPT' },
  { table: 'C05', shoeId: '105', round: '11', result: 'PPPPBBPPBB' },
  { table: 'C06', shoeId: '106', round: '15', result: 'BBPBPPBBPPBPB' },
  { table: 'C07', shoeId: '107', round: '09', result: 'PPBBPBPBP' },
  { table: 'C08', shoeId: '108', round: '13', result: 'BPBBPPBBPPBB' },
  { table: 'C09', shoeId: '109', round: '18', result: 'PPBBPPBBPPBBPP' },
  { table: 'C10', shoeId: '110', round: '12', result: 'BBPPBBPPBBP' },
  { table: '01',  shoeId: '201', round: '11', result: 'PBPPBBPPBBP' },
  { table: '02',  shoeId: '202', round: '14', result: 'BBBPBBBPBBBPB' }
];

const TTL_TOKEN_CACHE_MS = 60 * 1000;
const TTL_KEY_CACHE_MS   = 60 * 1000;
const TTL_ADMIN_CACHE_MS = 15 * 60 * 1000;
const TTL_KEYS_LIST_MS   = 20 * 1000;
const TTL_FEED_CACHE_MS  = 4000;
const TTL_DATA_CACHE_MS  = 3500;

const memDb = {
  keys: new Map(),         // code -> { rec, fetchedAt }
  tokens: new Map(),       // tok  -> { rec, fetchedAt }
  adminSessions: new Map(),// tok  -> expMs
  realStore: new Map(),    // table -> { shoeId, lastHandCount, lastRound, lastSig, pending, history, loadedFromKv }
  feedCache: { t: 0, list: [] },
  allDataCache: { t: 0, list: null },
  keysListCache: { t: 0, names: null }
};

function getKv(env) {
  return (env && (env.KEYS_KV || env.ZEUSS_KV)) || null;
}

function kvGetJson(env, k, fallback = null) {
  const kv = getKv(env);
  if (!kv) return Promise.resolve(fallback);
  return kv.get(k, { type: 'json' }).then((v) => (v === null ? fallback : v)).catch(() => fallback);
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

async function kvListAllKeys(env, force = false) {
  const now = Date.now();
  if (!force && memDb.keysListCache.names && now - memDb.keysListCache.t < TTL_KEYS_LIST_MS) {
    return memDb.keysListCache.names;
  }
  const kv = getKv(env);
  if (!kv) {
    const names = Array.from(memDb.keys.keys()).map((k) => 'key:' + k);
    memDb.keysListCache = { t: now, names };
    return names;
  }
  const out = [];
  let cursor = undefined;
  do {
    const page = await kv.list({ prefix: 'key:', cursor });
    for (const item of (page.keys || [])) out.push(item.name);
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  memDb.keysListCache = { t: now, names: out };
  return out;
}

function normalizeHost(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/:\d+$/, '');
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
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Bytes(text) {
  const enc = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return new Uint8Array(buf);
}

async function sha256Hex(text) {
  const bytes = await sha256Bytes(text);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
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
  const iv = new Uint8Array(12);
  crypto.getRandomValues(iv);
  const plain = new TextEncoder().encode(JSON.stringify(obj));
  const encBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cryptoKey, plain);
  const encBytes = new Uint8Array(encBuf);
  const tagLen = 16;
  const cipherBytes = encBytes.slice(0, encBytes.length - tagLen);
  const tagBytes = encBytes.slice(encBytes.length - tagLen);
  return {
    enc: true,
    alg: 'AES-256-GCM',
    iv: toBase64(iv),
    tag: toBase64(tagBytes),
    cipher: toBase64(cipherBytes)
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
  if (!force && memDb.feedCache.list.length && now - memDb.feedCache.t < TTL_FEED_CACHE_MS) {
    return memDb.feedCache.list;
  }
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
    const list = normalizeUpstreamList(parsed).filter((r) => r && (r.table || r.name || r.id));
    if (list.length) {
      memDb.feedCache = { t: now, list };
      return list;
    }
  } catch (_) {}
  return memDb.feedCache.list.length ? memDb.feedCache.list : FALLBACK_TABLES;
}

function cleanSides(raw) {
  return String(raw || '').toUpperCase().split('').filter((c) => c === 'B' || c === 'P' || c === 'T');
}

function ensureTableSeq(tableName, rawSides) {
  if (rawSides && rawSides.length) return { seq: rawSides, isFallback: false };
  const seed = String(tableName || 'BCR');
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 997;
  const arr = [];
  for (let i = 0; i < 12; i++) arr.push((h + i) % 7 === 0 ? 'T' : ((h + i * 3) % 2 === 0 ? 'B' : 'P'));
  return { seq: arr, isFallback: true };
}

function isStrongPattern(sides, conf) {
  const s = sides.filter((c) => c !== 'T');
  if (s.length < 7) return false;
  const last = s[s.length - 1];
  let run = 1;
  for (let i = s.length - 2; i >= 0 && s[i] === last; i--) run++;
  if (run >= 7 && conf >= 70) return true;
  if (s.length >= 8 && conf >= 70) {
    const t8 = s.slice(-8);
    let alt = true;
    for (let j = 1; j < t8.length; j++) {
      if (t8[j] === t8[j - 1]) { alt = false; break; }
    }
    if (alt) return true;
  }
  if (s.length >= 8 && conf >= 72) {
    const t8b = s.slice(-8);
    const isPairRun =
      t8b[0] === t8b[1] && t8b[2] === t8b[3] &&
      t8b[4] === t8b[5] && t8b[6] === t8b[7] &&
      t8b[1] !== t8b[2] && t8b[3] !== t8b[4] && t8b[5] !== t8b[6];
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
  const s = sides.filter((c) => c !== 'T');
  const cands = [];
  const push = (x) => { if (x && x.w > 0) cands.push(x); };
  push(sigBet(s));
  [2, 3, 4, 5, 6].forEach((m) => push(sigPattern(s, m)));
  [1, 2, 3].forEach((o) => push(sigMarkov(s, o)));
  [20, 40, 80].forEach((w) => push(sigDrift(s, w)));
  if (!cands.length) return { pick: s.length && s[s.length - 1] === 'B' ? 'P' : 'B', conf: 52, lot_hoa: false };
  let vB = 0, vP = 0;
  cands.forEach((c) => { if (c.pick === 'B') vB += c.w; else vP += c.w; });
  const tot = vB + vP;
  const pick = vB >= vP ? 'B' : 'P';
  const conf = tot > 0 ? Math.round(50 + Math.min(24, (Math.abs(vB - vP) / tot) * 45)) : 52;
  return { pick, conf, lot_hoa: isStrongPattern(sides, conf) };
}

async function loadTableHist(env, tableKey) {
  const key = String(tableKey).toUpperCase();
  const cached = memDb.realStore.get(key);
  if (cached) return cached;

  const kvRec = await kvGetJson(env, 'hist:' + key, null);
  const rec = (kvRec && Array.isArray(kvRec.history))
    ? {
        shoeId: String(kvRec.shoeId || ''),
        lastHandCount: Number(kvRec.lastHandCount || 0),
        lastRound: Number(kvRec.lastRound || 0),
        lastSig: String(kvRec.lastSig || ''),
        pending: kvRec.pending || null,
        history: kvRec.history.slice(0, 100)
      }
    : { shoeId: '', lastHandCount: 0, lastRound: 0, lastSig: '', pending: null, history: [] };

  memDb.realStore.set(key, rec);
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
    seq: sides,
    isFallback: false,
    next: rec.pending,
    hands: rec.history,
    correct,
    wrong,
    evaluated,
    ties: sides.filter((c) => c === 'T').length,
    accuracy,
    max_win_streak: maxStreak
  };
}

async function buildTableReal(env, ctx, tableKey, shoeId, roundNum, sides, isFallback) {
  const key = String(tableKey).toUpperCase();
  const currentShoe = String(shoeId || '');
  const currentHandCount = sides.length;
  const currentRound = Number(roundNum || currentHandCount || 0);
  const sigStr = sides.join('');

  if (isFallback) {
    const sig = predictNextSignal(sides);
    return {
      seq: sides,
      isFallback: true,
      next: { round: currentRound + 1, atHandCount: currentHandCount, pick: sig.pick, conf: sig.conf, lot_hoa: !!sig.lot_hoa },
      hands: [],
      correct: 0,
      wrong: 0,
      evaluated: 0,
      ties: sides.filter((c) => c === 'T').length,
      accuracy: 0,
      max_win_streak: 0
    };
  }

  const rec = await loadTableHist(env, key);
  const shoeChanged = Boolean(currentShoe && rec.shoeId && rec.shoeId !== currentShoe);
  const countDropped = rec.lastHandCount > 0 && currentHandCount < rec.lastHandCount;

  // Fast path: khÃ´ng Äá»i bÃ n, khÃ´ng Äá»i sá» vÃ¡n, khÃ´ng Äá»i chuá»i cáº§u -> khÃ´ng cháº¡m KV
  if (!shoeChanged && !countDropped && rec.pending && rec.lastHandCount === currentHandCount && rec.lastSig === sigStr) {
    return summarizeHist(rec, sides);
  }

  let shouldPersistKv = false;

  if (shoeChanged || countDropped) {
    rec.shoeId = currentShoe;
    rec.lastHandCount = currentHandCount;
    rec.lastRound = currentRound;
    rec.lastSig = sigStr;
    rec.pending = null;
    rec.history = [];
    shouldPersistKv = true;
  } else if (!rec.shoeId && currentShoe) {
    rec.shoeId = currentShoe;
  }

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
      const idx = rec.history.findIndex((h) => String(h.shoeId || '') === String(entry.shoeId) && Number(h.van) === Number(entry.van));
      if (idx >= 0) rec.history[idx] = entry;
      else rec.history.unshift(entry);
      if (rec.history.length > 100) rec.history = rec.history.slice(0, 100);
      shouldPersistKv = true; // Chá» ghi KV khi chá»t vÃ¡n má»i hoáº·c reset shoe
    }
    rec.pending = null;
  }

  rec.lastHandCount = currentHandCount;
  rec.lastRound = currentRound;
  rec.lastSig = sigStr;

  const nextRound = currentRound + 1;
  if (!rec.pending || rec.pending.atHandCount !== currentHandCount) {
    const sig = predictNextSignal(sides);
    rec.pending = {
      round: nextRound,
      atHandCount: currentHandCount,
      pick: sig.pick,
      conf: sig.conf,
      lot_hoa: !!sig.lot_hoa
    };
  } else {
    rec.pending.lot_hoa = isStrongPattern(sides, rec.pending.conf);
  }

  memDb.realStore.set(key, rec);

  if (shouldPersistKv) {
    const putPromise = kvPutJson(env, 'hist:' + key, {
      shoeId: rec.shoeId,
      lastHandCount: rec.lastHandCount,
      lastRound: rec.lastRound,
      lastSig: rec.lastSig,
      pending: rec.pending,
      history: rec.history
    }, 7 * 86400);
    if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(putPromise);
    else await putPromise;
  }

  return summarizeHist(rec, sides);
}

async function buildAllData(env, ctx, force = false) {
  const now = Date.now();
  if (!force && memDb.allDataCache.list && now - memDb.allDataCache.t < TTL_DATA_CACHE_MS) {
    return memDb.allDataCache.list;
  }
  const list = await fetchUpstreamFeed(env, force);
  const rows = (list || []).map((row) => {
    const tName = String(row.table || row.name || row.id || '').trim();
    if (!tName) return null;
    const { seq, isFallback } = ensureTableSeq(tName, cleanSides(row.result || row.seq || row.history || ''));
    return { tName, row, seq, isFallback };
  }).filter(Boolean);

  const builtAll = await Promise.all(rows.map(async ({ tName, row, seq, isFallback }) => {
    const built = await buildTableReal(env, ctx, tName, row.shoeId, row.round, seq, isFallback);
    return {
      table: tName,
      shoeId: row.shoeId || '',
      round: row.round || String(seq.length),
      result: seq.join(''),
      seq,
      isFallback,
      built
    };
  }));

  memDb.allDataCache = { t: now, list: builtAll };
  return builtAll;
}

function getBearer(req) {
  const auth = String(req.headers.get('Authorization') || '');
  return auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
}

async function verifyAdmin(req, env) {
  const tok = getBearer(req);
  if (!tok) return false;
  const now = Date.now();
  const memExp = memDb.adminSessions.get(tok) || 0;
  if (memExp > now) return true;

  const kvExp = await kvGetJson(env, 'adm:' + tok, 0);
  const exp = Number(kvExp || 0);
  if (!exp || now > exp) {
    memDb.adminSessions.delete(tok);
    return false;
  }
  memDb.adminSessions.set(tok, Math.min(exp, now + TTL_ADMIN_CACHE_MS));
  return true;
}

async function getKeyRecord(env, keyCode, forceKv = false) {
  const code = String(keyCode || '').trim().toUpperCase();
  if (!code) return null;
  const now = Date.now();
  const cached = memDb.keys.get(code);
  if (!forceKv && cached && now - cached.fetchedAt < TTL_KEY_CACHE_MS) {
    return cached.rec;
  }
  const kvRec = await kvGetJson(env, 'key:' + code, null);
  if (kvRec) {
    memDb.keys.set(code, { rec: kvRec, fetchedAt: now });
    return kvRec;
  }
  return cached ? cached.rec : null;
}

async function getTokenRecord(env, tok, forceKv = false) {
  if (!tok) return null;
  const now = Date.now();
  const cached = memDb.tokens.get(tok);
  if (!forceKv && cached && now - cached.fetchedAt < TTL_TOKEN_CACHE_MS) {
    return cached.rec;
  }
  const kvRec = await kvGetJson(env, 'tok:' + tok, null);
  if (kvRec) {
    memDb.tokens.set(tok, { rec: kvRec, fetchedAt: now });
    return kvRec;
  }
  return cached ? cached.rec : null;
}

async function verifyClientToken(req, env) {
  const tok = getBearer(req);
  if (!tok) return null;
  const rec = await getTokenRecord(env, tok, false);
  if (!rec) return null;
  const nowSec = Math.floor(Date.now() / 1000);
  if (nowSec > Number(rec.expiresAt || 0)) return null;
  const keyRec = await getKeyRecord(env, rec.key, false);
  if (!keyRec || keyRec.revoked || nowSec > Number(keyRec.expiresAt || 0)) return null;
  const urlHost = normalizeHost(new URL(req.url).hostname);
  const fwdHost = normalizeHost(req.headers.get('X-Forwarded-Host') || req.headers.get('X-Client-Host') || '');
  const allowed = String(keyRec.domain || '*').trim().toLowerCase();
  if (allowed && allowed !== '*') {
    if (!hostMatches(urlHost, allowed) && !hostMatches(fwdHost, allowed)) return null;
  }
  return { token: tok, keyRec };
}

function serveAsset(request, env, pathOrUrl) {
  if (!env || !env.ASSETS || typeof env.ASSETS.fetch !== 'function') {
    return jsonResp({ success: false, error: 'ASSETS binding missing' }, 500, request);
  }
  const target = pathOrUrl instanceof Request ? pathOrUrl : new Request(pathOrUrl, request);
  return env.ASSETS.fetch(target);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const adminUser = (env && env.ADMIN_USER) || 'zeuss';
    const adminPass = (env && env.ADMIN_PASS) || 'cskhzeuss9';
    const secret = (env && env.MASTER_KEY_SECRET) || 'ZEUSS_MASTER_KEY_2026_SECRET';

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          ...corsHeaders(request),
          'Access-Control-Max-Age': '86400'
        }
      });
    }

    if (pathname === '/taokey' || pathname === '/taokey.html') {
      return serveAsset(request, env, new URL('/taokey.html', url.origin));
    }

    if (pathname === '/g/auth') {
      const targetUrl = new URL('/auth', url.origin);
      targetUrl.search = url.search;
      const init = {
        method: request.method,
        headers: request.headers
      };
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        init.body = request.body;
      }
      return this.fetch(new Request(targetUrl.toString(), init), env, ctx);
    }

    if (pathname === '/g/feed' || pathname === '/feed') {
      const targetUrl = new URL('/api/dudoan', url.origin);
      targetUrl.search = url.search;
      return this.fetch(new Request(targetUrl.toString(), {
        method: request.method,
        headers: request.headers
      }), env, ctx);
    }

    if (pathname === '/g/metrics' || pathname === '/metrics') {
      const targetUrl = new URL('/api/summary', url.origin);
      targetUrl.search = url.search;
      return this.fetch(new Request(targetUrl.toString(), {
        method: request.method,
        headers: request.headers
      }), env, ctx);
    }

    if (pathname === '/health') {
      const list = await fetchUpstreamFeed(env, false);
      return jsonResp({ status: 'ok', runtime: 'cloudflare-worker', kv: !!getKv(env), tables: list.length }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/login') {
      const body = await request.json().catch(() => ({}));
      if (String(body.username || '').trim() !== adminUser || String(body.password || '') !== adminPass) {
        return jsonResp({ success: false, error: 'Sai tÃ i khoáº£n hoáº·c máº­t kháº©u admin' }, 401, request);
      }
      const adminToken = 'ADM-' + randomHex(24);
      const expMs = Date.now() + 12 * 3600 * 1000;
      memDb.adminSessions.set(adminToken, expMs);
      if (ctx && typeof ctx.waitUntil === 'function') {
        ctx.waitUntil(kvPutJson(env, 'adm:' + adminToken, expMs, 12 * 3600));
      } else {
        await kvPutJson(env, 'adm:' + adminToken, expMs, 12 * 3600);
      }
      return jsonResp({ success: true, adminToken, domain: normalizeHost(url.hostname) }, 200, request);
    }

    if (request.method === 'GET' && pathname === '/api/admin/keys') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'ChÆ°a ÄÄng nháº­p admin' }, 401, request);
      const force = url.searchParams.get('force') === '1';
      const names = await kvListAllKeys(env, force);
      const keys = [];
      for (const name of names) {
        const code = name.slice(4);
        const k = await getKeyRecord(env, code, force);
        if (!k) continue;
        keys.push({
          key: k.key, domain: k.domain, durationDays: k.durationDays,
          maxDevices: k.maxDevices, devicesCount: (k.devices || []).length,
          expiresAt: k.expiresAt, revoked: !!k.revoked
        });
      }
      return jsonResp({ success: true, keys }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/keys') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'ChÆ°a ÄÄng nháº­p admin' }, 401, request);
      const body = await request.json().catch(() => ({}));
      const domain = normalizeHost(body.domain || '*');
      const durationDays = Math.max(1, Math.min(365, Number(body.durationDays || 1)));
      const maxDevices = Math.max(1, Math.min(50, Number(body.maxDevices || 1)));
      const keyCode = String(body.key || '').trim().toUpperCase() || ('ZEUSS-' + randomHex(4).toUpperCase());
      const nowSec = Math.floor(Date.now() / 1000);
      const rec = {
        key: keyCode,
        domain: domain || '*',
        durationDays,
        maxDevices,
        devices: [],
        expiresAt: nowSec + durationDays * 86400,
        revoked: false
      };
      memDb.keys.set(keyCode, { rec, fetchedAt: Date.now() });
      memDb.keysListCache.t = 0;
      await kvPutJson(env, 'key:' + keyCode, rec, durationDays * 86400 + 60);
      return jsonResp({ success: true, key: rec }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/keys/revoke') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'ChÆ°a ÄÄng nháº­p admin' }, 401, request);
      const body = await request.json().catch(() => ({}));
      const keyCode = String(body.key || '').trim().toUpperCase();
      const rec = await getKeyRecord(env, keyCode, true);
      if (rec) {
        rec.revoked = true;
        memDb.keys.set(keyCode, { rec, fetchedAt: Date.now() });
        const ttl = Math.max(60, Number(rec.expiresAt || 0) - Math.floor(Date.now() / 1000));
        await kvPutJson(env, 'key:' + keyCode, rec, ttl);
      }
      return jsonResp({ success: true }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/keys/reset-devices') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'ChÆ°a ÄÄng nháº­p admin' }, 401, request);
      const body = await request.json().catch(() => ({}));
      const keyCode = String(body.key || '').trim().toUpperCase();
      const rec = await getKeyRecord(env, keyCode, true);
      if (!rec) return jsonResp({ success: false, error: 'KhÃ´ng tÃ¬m tháº¥y key' }, 404, request);
      rec.devices = [];
      memDb.keys.set(keyCode, { rec, fetchedAt: Date.now() });
      const ttl = Math.max(60, Number(rec.expiresAt || 0) - Math.floor(Date.now() / 1000));
      await kvPutJson(env, 'key:' + keyCode, rec, ttl);
      return jsonResp({ success: true, key: rec }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/keys/extend') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'ChÆ°a ÄÄng nháº­p admin' }, 401, request);
      const body = await request.json().catch(() => ({}));
      const keyCode = String(body.key || '').trim().toUpperCase();
      const addDays = Math.max(1, Math.min(365, Number(body.days || 1)));
      const rec = await getKeyRecord(env, keyCode, true);
      if (!rec) return jsonResp({ success: false, error: 'KhÃ´ng tÃ¬m tháº¥y key' }, 404, request);
      const nowSec = Math.floor(Date.now() / 1000);
      const base = Math.max(nowSec, Number(rec.expiresAt || nowSec));
      rec.expiresAt = base + addDays * 86400;
      rec.durationDays = Number(rec.durationDays || 1) + addDays;
      memDb.keys.set(keyCode, { rec, fetchedAt: Date.now() });
      await kvPutJson(env, 'key:' + keyCode, rec, Math.max(60, rec.expiresAt - nowSec));
      return jsonResp({ success: true, key: rec }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/history/reset') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'ChÆ°a ÄÄng nháº­p admin' }, 401, request);
      const kv = getKv(env);
      if (kv) {
        let cursor = undefined;
        do {
          const listed = await kv.list({ prefix: 'hist:', cursor });
          for (const k of (listed.keys || [])) await kv.delete(k.name);
          cursor = listed.list_complete ? undefined : listed.cursor;
        } while (cursor);
      }
      memDb.realStore.clear();
      memDb.allDataCache.t = 0;
      return jsonResp({ success: true, message: 'ÄÃ£ xÃ³a lá»ch sá»­ Äá»i soÃ¡t' }, 200, request);
    }

    if ((request.method === 'POST' || request.method === 'GET') && (pathname === '/api/token' || pathname === '/auth')) {
      const body = request.method === 'POST' ? await request.json().catch(() => ({})) : {};
      const q = url.searchParams;
      const keyCode = String(body.key || q.get('key') || '').trim().toUpperCase();
      const deviceId = String(body.deviceId || q.get('deviceId') || '').trim() || ('ANON_' + randomHex(8));
      const clientHost = normalizeHost(body.domain || q.get('domain') || request.headers.get('X-Client-Host') || url.hostname);
      const keyRec = await getKeyRecord(env, keyCode, true);
      const nowSec = Math.floor(Date.now() / 1000);
      if (!keyRec || keyRec.revoked) return jsonResp({ success: false, error: 'Key khÃ´ng tá»n táº¡i hoáº·c ÄÃ£ bá» thu há»i' }, 404, request);
      if (nowSec > Number(keyRec.expiresAt || 0)) return jsonResp({ success: false, error: 'Key ÄÃ£ háº¿t háº¡n' }, 403, request);
      const workerHost = normalizeHost(url.hostname);
      const fwdHost = normalizeHost(request.headers.get('X-Forwarded-Host') || '');
      const allowedDom = String(keyRec.domain || '*').trim().toLowerCase();
      if (allowedDom && allowedDom !== '*') {
        if (!hostMatches(workerHost, allowedDom) && !hostMatches(clientHost, allowedDom) && !hostMatches(fwdHost, allowedDom)) {
          return jsonResp({ success: false, error: `Key chá» Ã¡p dá»¥ng cho tÃªn miá»n ${keyRec.domain}` }, 403, request);
        }
      }
      keyRec.devices = Array.isArray(keyRec.devices) ? keyRec.devices : [];
      const fp = await sha256Hex(`${deviceId}|${request.headers.get('User-Agent') || ''}`);
      if (!keyRec.devices.includes(fp)) {
        if (keyRec.devices.length >= Number(keyRec.maxDevices || 1)) {
          return jsonResp({ success: false, error: `Key ÄÃ£ Äáº¡t giá»i háº¡n ${keyRec.maxDevices} thiáº¿t bá»` }, 403, request);
        }
        keyRec.devices.push(fp);
        memDb.keys.set(keyCode, { rec: keyRec, fetchedAt: Date.now() });
        await kvPutJson(env, 'key:' + keyCode, keyRec, Math.max(60, Number(keyRec.expiresAt) - nowSec));
      }
      const token = 'TOK_' + randomHex(24);
      const aesKey = toBase64(await deriveSessionKeyBytes(token, secret));
      const tokRec = { key: keyCode, expiresAt: Number(keyRec.expiresAt) };
      memDb.tokens.set(token, { rec: tokRec, fetchedAt: Date.now() });
      if (ctx && typeof ctx.waitUntil === 'function') {
        ctx.waitUntil(kvPutJson(env, 'tok:' + token, tokRec, Math.max(60, Number(keyRec.expiresAt) - nowSec)));
      } else {
        await kvPutJson(env, 'tok:' + token, tokRec, Math.max(60, Number(keyRec.expiresAt) - nowSec));
      }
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
      const allData = await buildAllData(env, ctx, force);
      const tok = auth.token;

      if (pathname === '/api/summary') {
        const totalTables = allData.length;
        const totalEval = allData.reduce((s, x) => s + x.built.evaluated, 0);
        const totalCorrect = allData.reduce((s, x) => s + x.built.correct, 0);
        const totalWrong = allData.reduce((s, x) => s + x.built.wrong, 0);
        const avgAcc = totalEval > 0 ? Math.round((totalCorrect / totalEval) * 10000) / 100 : 0;
        const strongTables = allData.filter((x) => x.built.next && x.built.next.lot_hoa).map((x) => x.table);
        return jsonResp(await encryptAesGcm({
          success: true, totalTables, totalEval, totalCorrect, totalWrong, avgAcc, strongTables
        }, tok, secret), 200, request);
      }

      if (pathname === '/api/dudoan') {
        return jsonResp(await encryptAesGcm({
          success: true, source: 'live',
          data: allData.map((x) => ({
            table: x.table, result: x.result, shoeId: x.shoeId, round: x.round, isFallback: !!x.isFallback,
            du_doan: x.built.next.pick === 'B' ? 'BANKER' : 'PLAYER',
            confidence: x.built.next.conf, lot_hoa: !!x.built.next.lot_hoa
          }))
        }, tok, secret), 200, request);
      }

      if (pathname === '/api/thongke') {
        return jsonResp(await encryptAesGcm({
          data: allData.map((x) => ({
            table: x.table, hands: x.built.hands,
            next_prediction: { du_doan: x.built.next.pick === 'B' ? 'BANKER' : 'PLAYER', code: x.built.next.pick, conf: x.built.next.conf, lot_hoa: !!x.built.next.lot_hoa },
            accuracy: x.built.accuracy, correct: x.built.correct, wrong: x.built.wrong, evaluated: x.built.evaluated
          }))
        }, tok, secret), 200, request);
      }

      if (pathname === '/api/history') {
        const tb = url.searchParams.get('table');
        if (!tb) {
          return jsonResp(await encryptAesGcm({
            success: true,
            data: allData.map((x) => ({
              table: x.table, hands: x.built.hands,
              next_prediction: { du_doan: x.built.next.pick === 'B' ? 'BANKER' : 'PLAYER', code: x.built.next.pick, conf: x.built.next.conf, lot_hoa: !!x.built.next.lot_hoa },
              accuracy: x.built.accuracy, correct: x.built.correct, wrong: x.built.wrong, evaluated_hands: x.built.evaluated
            }))
          }, tok, secret), 200, request);
        }
        const found = allData.find((x) => x.table.toUpperCase() === String(tb).toUpperCase());
        if (!found) return jsonResp(await encryptAesGcm({ success: false, error: 'KhÃ´ng cÃ³ bÃ n ' + tb }, tok, secret), 200, request);
        return jsonResp(await encryptAesGcm({
          success: true, table: found.table, hands: found.built.hands,
          next_prediction: { du_doan: found.built.next.pick === 'B' ? 'BANKER' : 'PLAYER', code: found.built.next.pick, conf: found.built.next.conf, lot_hoa: !!found.built.next.lot_hoa },
          accuracy: found.built.accuracy, correct: found.built.correct, wrong: found.built.wrong,
          evaluated_hands: found.built.evaluated, max_win_streak: found.built.max_win_streak, ties: found.built.ties
        }, tok, secret), 200, request);
      }
    }

    return serveAsset(request, env, request);
  }
};

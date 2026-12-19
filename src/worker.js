/**
 * ZEUSS BACCARAT SEXY - Worker v21
 * - Fix Telegram \n (dùng newline thật)
 * - Bỏ static asset dependency (tự trả HTML)
 * - Thêm key Vĩnh viễn
 * - Tỷ lệ thắng thật từng bàn (không --%)
 * - Bàn Khuyến nghị Đánh
 * - PiP lịch sử dự đoán real-time
 * - Bỏ lịch sử giả
 * - Thuật toán giữ nguyên 100%
 */

const FEED_URL = 'https://bcrsexy.onrender.com/api/baccarat';
const TELEGRAM_BOT_TOKEN_DEFAULT = '9096274918:AAGzGZV9Hwpwtkz-HNuPW0PdxRoTgB02KeY';
const TELEGRAM_ADMIN_ID_DEFAULT  = '6593165942';
const SUPPORT_URL = 'https://t.me/cskhzeuss9';

const WORKER_VERSION = 'v21-force-update';

/* ═══════════════════════════════════════════════════════════════
   HTML TEMPLATES
   ═══════════════════════════════════════════════════════════════ */
const ADMIN_HTML = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>ADMIN - QUẢN LÝ KEY V21</title>
  <style>
    *{box-sizing:border-box}
    body{margin:0;min-height:100vh;background:#f7f5f0;font-family:system-ui,-apple-system,sans-serif;padding:16px;color:#111}
    .wrap{max-width:960px;margin:0 auto}
    .card{background:#fff;border:3px solid #111;box-shadow:5px 5px 0 #111;padding:18px;margin-bottom:16px}
    h1{margin:0 0 8px;font-size:22px}
    h2{margin:0 0 12px;font-size:17px}
    .sub{margin:0 0 14px;font-size:13px;color:#444}
    .row{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin-bottom:10px}
    .field{display:flex;flex-direction:column;gap:4px;flex:1;min-width:150px}
    label{font-size:12px;font-weight:800}
    input,select{width:100%;padding:10px;border:2px solid #111;font-size:14px;font-weight:700;background:#fff;outline:none}
    button{padding:10px 14px;border:2px solid #111;background:#ff3b6b;color:#fff;font-weight:800;font-size:13px;cursor:pointer;box-shadow:3px 3px 0 #111}
    button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}
    .btn-sec{background:#fff;color:#111}
    .btn-blue{background:#2563eb}
    .btn-green{background:#16a34a}
    .btn-dark{background:#111}
    .btn-sm{padding:5px 8px;font-size:11px;box-shadow:2px 2px 0 #111}
    .msg{margin-top:8px;font-size:13px;font-weight:700;min-height:18px}
    .ok{color:#15803d}.err{color:#dc2626}
    .table-wrap{overflow:auto}
    table{width:100%;border-collapse:collapse;font-size:13px}
    th,td{border:2px solid #111;padding:8px;text-align:left;white-space:nowrap}
    th{background:#fef3c7;font-weight:900}
    .badge{display:inline-block;padding:2px 6px;border:2px solid #111;font-size:11px;font-weight:800}
    .b-act{background:#dcfce7}.b-rev{background:#ffe4e6}.b-exp{background:#e2e8f0}.b-for{background:#fef3c7}
    .hide{display:none}
    .top-bar{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px}
    .actions{display:flex;gap:5px}
  </style>
</head>
<body>
<div class="wrap">
  <div class="card" id="loginCard">
    <h1>ĐĂNG NHẬP ADMIN</h1>
    <p class="sub">Quản lý key: 1h, 1 ngày, 3 ngày, 7 ngày, 30 ngày, vĩnh viễn.</p>
    <div class="row">
      <div class="field">
        <label>Tài khoản</label>
        <input id="u" type="text" value="zeuss" autocomplete="username">
      </div>
      <div class="field">
        <label>Mật khẩu</label>
        <input id="p" type="password" placeholder="Nhập mật khẩu admin" autocomplete="current-password">
      </div>
      <button id="btnLogin">ĐĂNG NHẬP</button>
    </div>
    <div class="msg" id="loginMsg"></div>
  </div>

  <div id="adminPanel" class="hide">
    <div class="card">
      <div class="top-bar">
        <div>
          <h1>BẢNG QUẢN LÝ KEY • V21</h1>
          <div class="sub" style="margin:0" id="kvInfo">Đang kiểm tra...</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn-sec" id="btnReload">↻ Tải lại</button>
          <button class="btn-dark" id="btnResetHist">Xóa lịch sử đối soát</button>
          <button class="btn-sec" id="btnLogout">Đăng xuất</button>
        </div>
      </div>

      <h2>Tạo Key Mới</h2>
      <div class="row">
        <div class="field">
          <label>Mã key (để trống tự tạo)</label>
          <input id="kCode" type="text" placeholder="ZEUSS-XXXX">
        </div>
        <div class="field">
          <label>Thời hạn key</label>
          <select id="kDur">
            <option value="h:1">1 giờ</option>
            <option value="d:1" selected>1 ngày (24 giờ)</option>
            <option value="d:3">3 ngày</option>
            <option value="d:7">7 ngày</option>
            <option value="d:30">30 ngày</option>
            <option value="forever">Vĩnh viễn (không hết hạn)</option>
          </select>
        </div>
        <div class="field" style="max-width:130px">
          <label>Giới hạn thiết bị</label>
          <input id="kMaxDev" type="number" min="1" max="50" value="1">
        </div>
        <div class="field">
          <label>Tên miền (* = mọi domain)</label>
          <input id="kDom" type="text" value="*">
        </div>
        <button class="btn-green" id="btnCreate">+ TẠO KEY</button>
      </div>
      <div class="msg" id="createMsg"></div>
    </div>

    <div class="card">
      <h2>Danh Sách Key</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Key</th>
              <th>Thời hạn</th>
              <th>Thiết bị</th>
              <th>Domain</th>
              <th>Hết hạn</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody id="keysBody">
            <tr><td colspan="7">Chưa có dữ liệu</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>

<script>
  const TOKEN_KEY = 'z_adm_tok';
  const KEYS_CACHE_KEY = 'z_adm_keys_cache';

  function loadLocalKeys(){
    try {
      const raw = localStorage.getItem(KEYS_CACHE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch(_){ return []; }
  }

  function saveLocalKeys(list){
    try { localStorage.setItem(KEYS_CACHE_KEY, JSON.stringify(Array.isArray(list) ? list : [])); } catch(_){}
  }

  function upsertLocalKey(k){
    if(!k || !k.key) return;
    const arr = loadLocalKeys();
    const idx = arr.findIndex(x => x && x.key === k.key);
    const norm = Object.assign({
      key: k.key,
      domain: k.domain || '*',
      durationHours: k.durationHours || Math.round((k.durationDays || 1) * 24),
      durationDays: k.durationDays,
      maxDevices: k.maxDevices || 1,
      devicesCount: typeof k.devicesCount === 'number' ? k.devicesCount : (Array.isArray(k.devices) ? k.devices.length : 0),
      expiresAt: k.expiresAt,
      revoked: !!k.revoked,
      forever: !!k.forever
    }, k);
    if(idx >= 0) arr[idx] = Object.assign({}, arr[idx], norm);
    else arr.unshift(norm);
    saveLocalKeys(arr);
  }
  const loginCard = document.getElementById('loginCard');
  const adminPanel = document.getElementById('adminPanel');
  const loginMsg = document.getElementById('loginMsg');
  const createMsg = document.getElementById('createMsg');
  const keysBody = document.getElementById('keysBody');
  const kvInfo = document.getElementById('kvInfo');

  function getTok(){ return localStorage.getItem(TOKEN_KEY) || ''; }
  function setTok(t){ if(t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY); }

  function setMsg(el, text, isErr){
    el.textContent = text || '';
    el.className = 'msg ' + (isErr ? 'err' : 'ok');
  }

  function fmtTime(sec){
    if(!sec) return '-';
    return new Date(sec * 1000).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
  }

  function fmtDur(k){
    if(k.forever) return 'Vĩnh viễn';
    const h = Number(k.durationHours || 0);
    if(h > 0 && h < 24) return h + ' giờ';
    if(k.durationDays) return k.durationDays + ' ngày';
    return h ? (h + ' giờ') : '-';
  }

  async function api(path, opts = {}){
    const headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    const tok = getTok();
    if(tok) headers['Authorization'] = 'Bearer ' + tok;
    const res = await fetch(path, Object.assign({}, opts, { headers }));
    const data = await res.json().catch(() => ({}));
    if(res.status === 401){
      setTok('');
      showLogin();
      throw new Error(data.error || 'Hết phiên đăng nhập');
    }
    if(!res.ok || data.success === false){
      throw new Error(data.error || ('Lỗi HTTP ' + res.status));
    }
    return data;
  }

  function showLogin(){
    loginCard.classList.remove('hide');
    adminPanel.classList.add('hide');
  }

  function showPanel(){
    loginCard.classList.add('hide');
    adminPanel.classList.remove('hide');
  }

  async function loadKeys(force = false){
    try {
      const data = await api('/api/admin/keys' + (force ? '?force=1' : ''));
      kvInfo.textContent = data.kvBound ? 'KV: Đã kết nối (bền vững)' : 'KV: Chưa gắn (lưu RAM tạm thời)';
      const serverList = Array.isArray(data.keys) ? data.keys : [];
      const localList = loadLocalKeys();
      const map = new Map();
      localList.forEach(k => { if(k && k.key) map.set(k.key, k); });
      serverList.forEach(k => { if(k && k.key) map.set(k.key, k); });
      const list = Array.from(map.values());
      saveLocalKeys(list);
      if(!list.length){
        keysBody.innerHTML = '<tr><td colspan="7">Chưa có key nào</td></tr>';
        return;
      }
      const nowSec = Math.floor(Date.now() / 1000);
      keysBody.innerHTML = list.sort((a,b) => (b.expiresAt||0) - (a.expiresAt||0)).map(k => {
        let st = '<span class="badge b-act">ACTIVE</span>';
        let stCls = 'b-act';
        if(k.revoked){ st = '<span class="badge b-rev">REVOKED</span>'; }
        else if(k.forever){ st = '<span class="badge b-for">VĨNH VIỄN</span>'; }
        else if(nowSec > Number(k.expiresAt || 0)){ st = '<span class="badge b-exp">HẾT HẠN</span>'; }
        return '<tr>'
          + '<td><b>' + k.key + '</b></td>'
          + '<td>' + fmtDur(k) + '</td>'
          + '<td>' + (k.devicesCount||0) + '/' + (k.maxDevices||1) + '</td>'
          + '<td>' + (k.domain||'*') + '</td>'
          + '<td>' + (k.forever ? 'Vĩnh viễn' : fmtTime(k.expiresAt)) + '</td>'
          + '<td>' + st + '</td>'
          + '<td class="actions">'
          + '<button class="btn-blue btn-sm" onclick="copyKey(\\'' + k.key + '\\')">Copy</button>'
          + '<button class="btn-green btn-sm" onclick="extendKey(\\'' + k.key + '\\', 1)">+1h</button>'
          + '<button class="btn-sec btn-sm" onclick="resetDev(\\'' + k.key + '\\')">Reset TB</button>'
          + (k.revoked ? '<button class="btn-green btn-sm" onclick="unrevokeKey(\\'' + k.key + '\\')">Mở khoá</button>' : '<button class="btn-sm" onclick="revokeKey(\\'' + k.key + '\\')">Thu hồi</button>')
          + '</td>'
          + '</tr>';
      }).join('');
    } catch(e){
      setMsg(createMsg, e.message, true);
    }
  }

  window.copyKey = async function(k){
    try { await navigator.clipboard.writeText(k); setMsg(createMsg, 'Đã copy key: ' + k, false); }
    catch(_){ setMsg(createMsg, 'Key: ' + k, false); }
  };

  window.extendKey = async function(k, hours){
    try {
      await api('/api/admin/keys/extend', { method:'POST', body: JSON.stringify({ key: k, hours }) });
      setMsg(createMsg, 'Đã gia hạn +' + hours + ' giờ cho ' + k, false);
      loadKeys(true);
    } catch(e){ setMsg(createMsg, e.message, true); }
  };

  window.resetDev = async function(k){
    try {
      await api('/api/admin/keys/reset-devices', { method:'POST', body: JSON.stringify({ key: k }) });
      setMsg(createMsg, 'Đã reset thiết bị cho ' + k, false);
      loadKeys(true);
    } catch(e){ setMsg(createMsg, e.message, true); }
  };

  window.revokeKey = async function(k){
    if(!confirm('Thu hồi key ' + k + '?')) return;
    try {
      await api('/api/admin/keys/revoke', { method:'POST', body: JSON.stringify({ key: k }) });
      upsertLocalKey({ key: k, revoked: true });
      setMsg(createMsg, 'Đã thu hồi key ' + k, false);
      loadKeys(true);
    } catch(e){ setMsg(createMsg, e.message, true); }
  };

  window.unrevokeKey = async function(k){
    if(!confirm('Mở khoá key ' + k + '?')) return;
    try {
      await api('/api/admin/keys/unrevoke', { method:'POST', body: JSON.stringify({ key: k }) });
      upsertLocalKey({ key: k, revoked: false });
      setMsg(createMsg, 'Đã mở khoá key ' + k, false);
      loadKeys(true);
    } catch(e){ setMsg(createMsg, e.message, true); }
  };

  document.getElementById('btnLogin').onclick = async () => {
    try {
      const username = document.getElementById('u').value.trim();
      const password = document.getElementById('p').value;
      const data = await fetch('/api/admin/login', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ username, password })
      }).then(r => r.json());
      if(!data.success) throw new Error(data.error || 'Sai thông tin đăng nhập');
      setTok(data.adminToken);
      setMsg(loginMsg, '', false);
      showPanel();
      loadKeys(true);
    } catch(e){ setMsg(loginMsg, e.message, true); }
  };

  document.getElementById('btnCreate').onclick = async () => {
    try {
      const rawDur = document.getElementById('kDur').value;
      const payload = {
        key: document.getElementById('kCode').value.trim().toUpperCase(),
        maxDevices: Number(document.getElementById('kMaxDev').value || 1),
        domain: document.getElementById('kDom').value.trim() || '*'
      };
      let durLabel = '';
      if(rawDur === 'forever'){
        payload.forever = true;
        durLabel = 'Vĩnh viễn';
      } else {
        const parts = rawDur.split(':');
        const unit = parts[0], val = Number(parts[1]);
        if(unit === 'h'){ payload.durationHours = val; durLabel = val + ' giờ'; }
        else { payload.durationDays = val; durLabel = val + ' ngày'; }
      }

      const data = await api('/api/admin/keys', { method:'POST', body: JSON.stringify(payload) });
      if(data && data.key) upsertLocalKey(data.key);
      setMsg(createMsg, 'Đã tạo key: ' + data.key.key + ' (' + durLabel + ')', false);
      document.getElementById('kCode').value = '';
      loadKeys(true);
    } catch(e){ setMsg(createMsg, e.message, true); }
  };

  document.getElementById('btnReload').onclick = () => loadKeys(true);
  document.getElementById('btnResetHist').onclick = async () => {
    if(!confirm('Xóa toàn bộ lịch sử đối soát đang lưu trong RAM?')) return;
    try {
      await api('/api/admin/history/reset', { method:'POST' });
      setMsg(createMsg, 'Đã xóa lịch sử đối soát', false);
    } catch(e){ setMsg(createMsg, e.message, true); }
  };
  document.getElementById('btnLogout').onclick = () => { setTok(''); showLogin(); };

  if(getTok()){ showPanel(); loadKeys(false); } else { showLogin(); }
</script>
</body>
</html>
`;

const LOGIN_HTML = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Xác Thực Key V21</title>
  <style>
    *{box-sizing:border-box}
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f7f5f0;font-family:system-ui,-apple-system,sans-serif;padding:16px}
    .card{width:100%;max-width:380px;background:#fff;border:3px solid #111;box-shadow:6px 6px 0 #111;padding:24px}
    h1{margin:0 0 12px;font-size:20px;letter-spacing:.5px}
    p{margin:0 0 16px;font-size:13px;color:#444}
    input{width:100%;padding:12px;border:2px solid #111;font-size:15px;font-weight:700;text-transform:uppercase;outline:none;margin-bottom:12px}
    button{width:100%;padding:12px;border:2px solid #111;background:#ff3b6b;color:#fff;font-weight:800;font-size:15px;cursor:pointer;box-shadow:3px 3px 0 #111}
    button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}
    .msg{margin-top:12px;font-size:13px;font-weight:600;min-height:18px;color:#d00}
    .ver{font-size:9px;color:#999;text-align:center;margin-top:10px;font-family:monospace}
  </style>
</head>
<body>
  <div class="card" id="gate">
    <h1>BACCARAT SEXY</h1>
    <p>Nhập key bản quyền để mở giao diện dự đoán.</p>
    <input id="keyInput" type="text" placeholder="ZEUSS-XXXX" autocomplete="off">
    <button id="btnActivate">KÍCH HOẠT KEY</button>
    <div class="msg" id="msg"></div>
    <div class="ver">v21-force-update</div>
  </div>
  <script>
    const keyInput = document.getElementById('keyInput');
    const btn = document.getElementById('btnActivate');
    const msg = document.getElementById('msg');

    function getDeviceId() {
      let id = localStorage.getItem('z_did');
      if (!id) { id = 'D_' + Math.random().toString(36).slice(2, 12); localStorage.setItem('z_did', id); }
      return id;
    }

    async function loadProtectedApp(token, aesKey) {
      const res = await fetch('/app-core', {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (!res.ok) throw new Error('Không tải được giao diện bảo mật');
      const html = await res.text();
      try{sessionStorage.setItem('z_tok',token);sessionStorage.setItem('z_aes',aesKey);}catch(_){}
      const injected=html.replace('<script>','<script>window.__Z_TOK='+JSON.stringify(token)+';window.__Z_AES='+JSON.stringify(aesKey)+';');
      document.open();
      document.write(injected);
      document.close();
    }

    async function activate() {
      const key = (keyInput.value || '').trim().toUpperCase();
      if (!key) { msg.textContent = 'Vui lòng nhập key'; return; }
      msg.style.color = '#111';
      msg.textContent = 'Đang xác thực key...';
      try {
        let res = await fetch('/g/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Client-Host': location.hostname },
          body: JSON.stringify({ key, deviceId: getDeviceId(), domain: location.hostname })
        });
        if (res.status === 404) {
          res = await fetch('/api/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Client-Host': location.hostname },
            body: JSON.stringify({ key, deviceId: getDeviceId(), domain: location.hostname })
          });
        }
        const rawText = await res.text();
        let data = {};
        try { data = rawText ? JSON.parse(rawText) : {}; } catch (_) { data = { error: rawText || 'Phản hồi không hợp lệ' }; }
        if (!res.ok || !data.success) {
          msg.style.color = '#d00';
          msg.textContent = data.error || 'Key không hợp lệ';
          return;
        }
        await loadProtectedApp(data.token, data.aesKey);
      } catch (e) {
        msg.style.color = '#d00';
        msg.textContent = e.message || 'Lỗi kết nối';
      }
    }

    btn.addEventListener('click', activate);
    keyInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') activate(); });

    try{sessionStorage.removeItem('z_tok');sessionStorage.removeItem('z_aes');}catch(_){}
  </script>
</body>
</html>`;

const APP_HTML = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>BACCARAT SEXY - LIVE V21</title>
  <style>
    *{box-sizing:border-box}
    body{margin:0;background:#f7f5f0;font-family:system-ui,-apple-system,sans-serif;padding:12px;color:#111}
    .hdr{background:#fff;border:3px solid #111;box-shadow:5px 5px 0 #111;padding:14px;margin-bottom:14px}
    .hdr h1{margin:0 0 10px;font-size:20px}
    .bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
    button,.pill{border:2px solid #111;background:#fff;padding:8px 12px;font-weight:800;font-size:13px;cursor:pointer;box-shadow:3px 3px 0 #111}
    .pill.live{background:#dcfce7}
    .pill.acc{background:#fef3c7}
    .pill.rec{background:#fde047}
    .btn-logout{background:#ffe4e6}
    .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(275px,1fr));gap:12px}
    .card{background:#fff;border:3px solid #111;box-shadow:4px 4px 0 #111;padding:12px}
    .card.rec{border-color:#f59e0b;background:#fffbeb;box-shadow:4px 4px 0 #f59e0b}
    .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
    .tb{font-weight:900;font-size:16px}
    .rec-badge{display:inline-block;padding:2px 6px;border:2px solid #f59e0b;background:#fef3c7;color:#92400e;font-size:10px;font-weight:900;margin-left:6px;text-transform:uppercase}
    .pred{display:inline-block;padding:4px 10px;border:2px solid #111;font-weight:900;font-size:13px;color:#fff}
    .pred.B{background:#e11d48}
    .pred.P{background:#2563eb}
    .meta{font-size:12px;color:#333;font-weight:700;display:flex;justify-content:space-between;margin-top:6px}
    .acc-row{margin-top:8px;padding:6px 8px;background:#f1f5f9;border:2px solid #111;font-size:12px;font-weight:800;display:flex;justify-content:space-between}
    .acc-row.good{background:#dcfce7}
    .acc-row.bad{background:#fee2e2}
    .lot{margin-top:6px;display:inline-block;background:#fde047;border:2px solid #111;padding:2px 6px;font-size:11px;font-weight:800}
    #pip-history{position:fixed;bottom:16px;right:16px;width:280px;max-height:340px;background:#fff;border:3px solid #111;box-shadow:5px 5px 0 #111;padding:10px;font-size:12px;z-index:9999;display:flex;flex-direction:column;transition:transform .25s ease}
    #pip-history.mini{width:auto;padding:6px 10px}
    #pip-history.mini .pip-body{display:none}
    .pip-head{display:flex;justify-content:space-between;align-items:center;font-weight:900;font-size:13px;margin-bottom:6px;border-bottom:2px solid #111;padding-bottom:4px}
    .pip-head .pip-btns{display:flex;gap:4px}
    .pip-head button{border:2px solid #111;background:#fff;padding:2px 6px;font-size:11px;font-weight:900;cursor:pointer;box-shadow:2px 2px 0 #111}
    .pip-body{overflow-y:auto;max-height:280px}
    .pip-row{display:flex;justify-content:space-between;padding:4px 2px;border-bottom:1px dashed #ccc;font-weight:700}
    .pip-row .p{color:#2563eb}
    .pip-row .b{color:#e11d48}
    .pip-row .ok{color:#15803d}
    .pip-row .bad{color:#dc2626}
    .pip-row .tie{color:#475569}
    .pip-empty{color:#666;font-style:italic;padding:8px;text-align:center}
    .ver{font-size:9px;color:#999;text-align:center;margin-top:8px;font-family:monospace}
  </style>
</head>
<body>
  <div class="hdr">
    <h1>BACCARAT SEXY • V21 REAL</h1>
    <div class="bar">
      <span class="pill live" id="statusPill">Đang tải...</span>
      <span class="pill acc" id="accPill">Tỷ lệ thật: --% (--/--) </span>
      <span class="pill rec" id="recPill">⭐ Khuyến nghị: --</span>
      <button id="btnRefresh">↻ LÀM MỚI</button>
      <button class="btn-logout" id="btnLogout">THOÁT KEY</button>
    </div>
    <div class="ver">v21-force-update</div>
  </div>
  <div class="grid" id="grid"></div>

  <div id="pip-history" class="mini">
    <div class="pip-head">
      <span>📊 Lịch sử dự đoán</span>
      <div class="pip-btns">
        <button id="pipToggle" onclick="togglePip()">▲</button>
      </div>
    </div>
    <div class="pip-body" id="pipBody">
      <div class="pip-empty">Đang chờ dự đoán...</div>
    </div>
  </div>

  <script>
    const tok = window.__Z_TOK || (function(){try{return sessionStorage.getItem('z_tok')||'';}catch(_){return '';}})();
    const aesB64 = window.__Z_AES || (function(){try{return sessionStorage.getItem('z_aes')||'';}catch(_){return '';}})();
    const statusPill = document.getElementById('statusPill');
    const accPill = document.getElementById('accPill');
    const recPill = document.getElementById('recPill');
    const grid = document.getElementById('grid');
    const pipHistory = document.getElementById('pip-history');
    const pipBody = document.getElementById('pipBody');
    const pipToggle = document.getElementById('pipToggle');

    function togglePip(){
      const isMini = pipHistory.classList.toggle('mini');
      pipToggle.textContent = isMini ? '▲' : '▼';
    }

    function b64ToBytes(b64){
      if(!b64 || typeof b64 !== 'string') return new Uint8Array(0);
      let s = b64.replace(/-/g, '+').replace(/_/g, '/').replace(/\\s+/g, '');
      while(s.length % 4) s += '=';
      const bin = atob(s);
      const out = new Uint8Array(bin.length);
      for(let i=0;i<bin.length;i++) out[i] = bin.charCodeAt(i);
      return out;
    }

    async function decPayload(obj){
      if(!obj || !obj.enc) return obj;
      if(!aesB64) return { success: false, error: 'Thiếu AES key' };
      const keyBytes = b64ToBytes(aesB64);
      const iv = b64ToBytes(obj.iv);
      const tag = b64ToBytes(obj.tag);
      const cipher = b64ToBytes(obj.cipher);
      const combined = new Uint8Array(cipher.length + tag.length);
      combined.set(cipher, 0);
      combined.set(tag, cipher.length);
      const ck = await crypto.subtle.importKey('raw', keyBytes, {name:'AES-GCM'}, false, ['decrypt']);
      const plain = await crypto.subtle.decrypt({name:'AES-GCM', iv}, ck, combined);
      return JSON.parse(new TextDecoder().decode(plain));
    }

    async function fetchEnc(path){
      const r = await fetch(path, { headers: { 'Authorization': 'Bearer ' + tok } });
      if(r.status === 401){ logout(); throw new Error('Hết phiên'); }
      const j = await r.json();
      return decPayload(j);
    }

    function logout(){
      window.__Z_TOK='';window.__Z_AES='';
      try{sessionStorage.removeItem('z_tok');sessionStorage.removeItem('z_aes');}catch(_){}
      location.href = '/';
    }

    const pipHistoryMap = new Map();

    function addPipEntry(entry){
      const key = entry.table + '|' + entry.round;
      if(!pipHistoryMap.has(key)){
        pipHistoryMap.set(key, entry);
      } else {
        if(entry.ket_qua) pipHistoryMap.set(key, Object.assign(pipHistoryMap.get(key), entry));
      }
    }

    function renderPip(){
      const arr = Array.from(pipHistoryMap.values()).sort((a,b) => {
        const ta = Number(a.round||0), tb = Number(b.round||0);
        if(tb !== ta) return tb - ta;
        return String(b.table).localeCompare(String(a.table));
      }).slice(0, 30);
      if(!arr.length){
        pipBody.innerHTML = '<div class="pip-empty">Đang chờ dự đoán...</div>';
        return;
      }
      pipBody.innerHTML = arr.map(e => {
        const predCls = e.du_doan === 'BANKER' ? 'b' : 'p';
        const predShort = e.du_doan === 'BANKER' ? 'B' : 'P';
        let statusTxt = '<span class="tie">⏳</span>';
        if(e.ket_qua){
          if(e.ket_qua_code === 'T') statusTxt = '<span class="tie">➖ HOÀ</span>';
          else if(e.dung === true) statusTxt = '<span class="ok">✅ ĐÚNG</span>';
          else if(e.dung === false) statusTxt = '<span class="bad">❌ SAI</span>';
        }
        const kqShort = e.ket_qua_code ? ('→ ' + e.ket_qua_code) : '';
        return '<div class="pip-row">'
          + '<span><b>B' + e.table + '</b> #' + e.round + ' <span class="' + predCls + '">' + predShort + '</span> ' + kqShort + '</span>'
          + '<span>' + statusTxt + '</span>'
          + '</div>';
      }).join('');
    }

    async function tick(force){
      try {
        const q = force ? '?force=1&_t=' + Date.now() : '?_t=' + Date.now();
        const [feed, sum] = await Promise.all([
          fetchEnc('/api/dudoan' + q),
          fetchEnc('/api/summary' + q)
        ]);
        const list = (feed && Array.isArray(feed.data)) ? feed.data : [];
        statusPill.textContent = list.length + ' bàn hoạt động';

        const ev = sum && typeof sum.totalEval === 'number' ? sum.totalEval : 0;
        const ok = sum && typeof sum.totalCorrect === 'number' ? sum.totalCorrect : 0;
        const accText = ev > 0 ? (Number(sum.avgAcc || 0).toFixed(2).replace(/\\.00$/, '') + '%') : '0%';
        accPill.textContent = 'Tỷ lệ thật: ' + accText + ' (' + ok + '/' + ev + ')';

        let recTable = null;
        let recScore = -1;
        list.forEach(t => {
          const conf = Number(t.confidence) || 0;
          const acc = Number(t.accuracy) || 0;
          const evT = Number(t.evaluated) || 0;
          let score = conf;
          if(t.lot_hoa) score += 15;
          if(evT >= 5 && acc >= 55) score += 10;
          if(evT >= 10 && acc >= 60) score += 5;
          if(evT < 3) score -= 8;
          if(score > recScore){ recScore = score; recTable = t.table; }
        });
        recPill.textContent = recTable ? ('⭐ Khuyến nghị: Bàn ' + recTable) : '⭐ Khuyến nghị: --';

        list.forEach(t => {
          const round = Number(t.round) || 0;
          const duDoan = t.du_doan === 'BANKER' ? 'BANKER' : 'PLAYER';
          addPipEntry({
            table: t.table, round: round,
            du_doan: duDoan,
            du_doan_code: duDoan === 'BANKER' ? 'B' : 'P',
            ket_qua: null, ket_qua_code: null, dung: null
          });
          const lastSettled = t.last_settled;
          if(lastSettled && lastSettled.van != null && lastSettled.ket_qua_code){
            addPipEntry({
              table: t.table, round: Number(lastSettled.van),
              du_doan: lastSettled.du_doan,
              du_doan_code: lastSettled.du_doan_code,
              ket_qua: lastSettled.ket_qua,
              ket_qua_code: lastSettled.ket_qua_code,
              dung: lastSettled.dung
            });
          }
        });
        renderPip();

        grid.innerHTML = list.map(t => {
          const isB = t.du_doan === 'BANKER';
          const tbEv = typeof t.evaluated === 'number' ? t.evaluated : 0;
          const tbOk = typeof t.correct === 'number' ? t.correct : 0;
          const tbAccText = tbEv > 0 ? (Number(t.accuracy || 0).toFixed(2).replace(/\\.00$/, '') + '%') : '0%';
          const accCls = tbEv >= 5 ? (Number(t.accuracy) >= 55 ? ' good' : (Number(t.accuracy) < 45 ? ' bad' : '')) : '';
          const isRec = recTable === t.table;
          return '<div class="card' + (isRec ? ' rec' : '') + '">'
            + '<div class="top"><span class="tb">Bàn ' + t.table + (isRec ? ' <span class="rec-badge">⭐ Khuyến nghị</span>' : '') + '</span>'
            + '<span class="pred ' + (isB ? 'B' : 'P') + '">' + t.du_doan + '</span></div>'
            + '<div class="meta"><span>Tin cậy: ' + t.confidence + '%</span><span>Ván: ' + (t.round || '-') + '</span></div>'
            + '<div class="acc-row' + accCls + '"><span>Tỷ lệ thắng thật:</span><span>' + tbAccText + ' (' + tbOk + '/' + tbEv + ')</span></div>'
            + (t.lot_hoa ? '<span class="lot">🔥 Cầu mạnh / Lót Hoà</span>' : '')
            + '</div>';
        }).join('');
      } catch (e) {
        statusPill.textContent = (e && e.message) ? e.message : 'Lỗi tải dữ liệu';
      }
    }

    document.getElementById('btnRefresh').onclick = () => tick(true);
    document.getElementById('btnLogout').onclick = logout;
    tick(true);
    setInterval(() => tick(false), 4500);
  </script>
</body>
</html>`;

/* ═══════════════════════════════════════════════════════════════
   CACHE / STATE
   ═══════════════════════════════════════════════════════════════ */
const TTL_TOKEN_CACHE_MS = 5 * 60 * 1000;
const TTL_KEY_CACHE_MS   = 30 * 60 * 1000;
const TTL_KEYS_LIST_MS   = 10 * 60 * 1000;
const TTL_FEED_CACHE_MS  = 4000;
const TTL_DATA_CACHE_MS  = 3500;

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

const memDb = {
  keys: new Map(),
  tokens: new Map(),
  realStore: new Map(),
  feedCache: { t: 0, list: [] },
  allDataCache: { t: 0, list: null },
  keysListCache: { t: 0, names: null }
};

/* ═══════════════════════════════════════════════════════════════
   KV HELPERS
   ═══════════════════════════════════════════════════════════════ */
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

/* ═══════════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════════ */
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
  return {
    enc: true, alg: 'AES-256-GCM',
    iv: toBase64(iv), tag: toBase64(tagBytes), cipher: toBase64(cipherBytes)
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

function htmlResp(html, version) {
  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      'Pragma': 'no-cache',
      'Expires': '0',
      'X-Worker-Version': version || WORKER_VERSION
    }
  });
}

/* ═══════════════════════════════════════════════════════════════
   UPSTREAM FEED
   ═══════════════════════════════════════════════════════════════ */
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
    const res = await fetch(feedUrl + '?_t=' + now, {
      headers: { 'Cache-Control': 'no-store', 'Accept': 'application/json' },
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const parsed = await res.json();
    const list = normalizeUpstreamList(parsed).filter((r) => r && (r.table || r.name || r.id));
    if (list.length) {
      memDb.feedCache = { t: now, list };
      return list;
    }
  } catch (_) {}
  return memDb.feedCache.list.length ? memDb.feedCache.list : [];
}

function cleanSides(raw) {
  return String(raw || '').toUpperCase().split('').filter((c) => c === 'B' || c === 'P' || c === 'T');
}

function ensureTableSeq(tableName, rawSides) {
  const seq = Array.isArray(rawSides) ? rawSides : [];
  return { seq, isFallback: false };
}

/* ═══════════════════════════════════════════════════════════════
   THUẬT TOÁN DỰ ĐOÁN (GIỮ NGUYÊN)
   ═══════════════════════════════════════════════════════════════ */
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

/* ═══════════════════════════════════════════════════════════════
   TABLE REAL + HISTORY (lưu RAM, không quota KV)
   ═══════════════════════════════════════════════════════════════ */
function loadTableHist(tableKey) {
  const key = String(tableKey).toUpperCase();
  let rec = memDb.realStore.get(key);
  if (!rec) {
    rec = { shoeId: '', lastHandCount: 0, lastRound: 0, lastSig: '', pending: null, history: [] };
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
    seq: sides,
    isFallback: false,
    next: rec.pending,
    hands: rec.history,
    correct: correct,
    wrong: wrong,
    evaluated: evaluated,
    ties: sides.filter((c) => c === 'T').length,
    accuracy: accuracy,
    max_win_streak: maxStreak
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
      ties: sides.filter((c) => c === 'T').length, accuracy: 0, max_win_streak: 0
    };
  }

  const rec = loadTableHist(key);
  const shoeChanged = Boolean(currentShoe && rec.shoeId && rec.shoeId !== currentShoe);
  const countDropped = rec.lastHandCount > 0 && currentHandCount < rec.lastHandCount;

  if (!shoeChanged && !countDropped && rec.pending && rec.lastHandCount === currentHandCount && rec.lastSig === sigStr) {
    return summarizeHist(rec, sides);
  }

  if (shoeChanged || countDropped) {
    rec.shoeId = currentShoe;
    rec.lastHandCount = currentHandCount;
    rec.lastRound = currentRound;
    rec.lastSig = sigStr;
    rec.pending = null;
    rec.history = [];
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
        dung: dung,
        ts: Date.now()
      };
      const idx = rec.history.findIndex((h) => String(h.shoeId || '') === String(entry.shoeId) && Number(h.van) === Number(entry.van));
      if (idx >= 0) rec.history[idx] = entry;
      else rec.history.unshift(entry);
    }
    rec.pending = null;
  }

  rec.lastHandCount = currentHandCount;
  rec.lastRound = currentRound;
  rec.lastSig = sigStr;

  const nextRound = currentRound + 1;
  if (currentHandCount > 0 && (!rec.pending || rec.pending.atHandCount !== currentHandCount)) {
    const sig = predictNextSignal(sides);
    rec.pending = {
      round: nextRound,
      atHandCount: currentHandCount,
      pick: sig.pick,
      conf: sig.conf,
      lot_hoa: !!sig.lot_hoa,
      status: 'PENDING',
      status_label: '⏳'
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
  if (!force && memDb.allDataCache.list && now - memDb.allDataCache.t < TTL_DATA_CACHE_MS) {
    return memDb.allDataCache.list;
  }
  const list = await fetchUpstreamFeed(env, force);
  const rows = (list || []).map((row) => {
    const tName = String(row.table || row.name || row.id || '').trim();
    if (!tName) return null;
    const rawSeq = row.result || row.seq || '';
    const { seq, isFallback } = ensureTableSeq(tName, cleanSides(rawSeq));
    return { tName, row, seq, isFallback };
  }).filter(Boolean);

  const builtAll = rows.map(({ tName, row, seq, isFallback }) => {
    const built = buildTableReal(tName, row.shoeId, row.round, seq, isFallback);
    return {
      table: tName,
      shoeId: row.shoeId || '',
      round: row.round || String(seq.length),
      result: seq.join(''),
      seq: seq,
      isFallback: isFallback,
      built: built
    };
  });

  memDb.allDataCache = { t: now, list: builtAll };
  return builtAll;
}

/* ═══════════════════════════════════════════════════════════════
   TOKEN
   ═══════════════════════════════════════════════════════════════ */
function getBearer(req) {
  const auth = String(req.headers.get('Authorization') || '');
  return auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
}

async function signHmacHex(secret, payload) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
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
    const jsonStr = new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));
    return JSON.parse(jsonStr);
  } catch (_) { return null; }
}

async function verifyAdmin(req, env) {
  const tok = getBearer(req);
  if (!tok) return false;
  const secret = (env && env.MASTER_KEY_SECRET) || 'TRYCLOUDFLARE_DEFAULT_SECRET';
  const data = await verifyStatelessToken('ADM', tok, secret);
  return Boolean(data && data.exp && Date.now() <= Number(data.exp));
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

async function verifyClientToken(req, env) {
  const tok = getBearer(req);
  if (!tok) return null;
  const secret = (env && env.MASTER_KEY_SECRET) || 'TRYCLOUDFLARE_DEFAULT_SECRET';
  const rec = await verifyStatelessToken('TOK', tok, secret);
  if (!rec || !rec.key) return null;
  const nowSec = Math.floor(Date.now() / 1000);
  if (rec.expiresAt && rec.expiresAt > 0 && nowSec > Number(rec.expiresAt)) return null;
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

/* ═══════════════════════════════════════════════════════════════
   TELEGRAM NOTI — FIX \n
   ═══════════════════════════════════════════════════════════════ */
async function notifyTelegramKeyActivation(env, request, keyRec, keyCode, isNewDevice, clientHost) {
  const botToken = String((env && (env.TELEGRAM_BOT_TOKEN || env.BOT_TOKEN)) || TELEGRAM_BOT_TOKEN_DEFAULT).trim();
  const adminId  = String((env && (env.TELEGRAM_ADMIN_ID || env.ADMIN_ID || env.TELEGRAM_CHAT_ID)) || TELEGRAM_ADMIN_ID_DEFAULT).trim();
  if (!botToken || !adminId) return;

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

  const NL = String.fromCharCode(10);
  const lines = [
    'Kích Hoạt Key Thành Công✅',
    '━━━━━━━━━━━━━━━━━━━━',
    '🔑 Key: <code>' + maskedKey + '</code> (' + (isNewDevice ? 'Thiết bị mới' : 'Đăng nhập lại') + ')',
    '🌐 Web: <code>' + webUrl + '</code>',
    'Hạn Sử Dụng 🗓️: <b>' + expText + '</b>',
    'Giới Hạn Thiết Bị 💻 : <b>' + devUsed + '/' + devLimit + '</b>',
    '🕒 Thời gian: ' + nowVn,
    '🛡️ Trạng thái: <b>ACTIVE • VERIFIED</b>'
  ];
  const text = lines.join(NL);

  const replyMarkup = {
    inline_keyboard: [[
      { text: '🟢 Mở Web', url: webUrl },
      { text: '🔵 Hỗ trợ', url: SUPPORT_URL }
    ]]
  };

  await fetch('https://api.telegram.org/bot' + botToken + '/sendMessage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: adminId,
      text: text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      reply_markup: replyMarkup
    })
  }).catch(() => {});
}

/* ═══════════════════════════════════════════════════════════════
   MAIN FETCH
   ═══════════════════════════════════════════════════════════════ */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const adminUser = (env && env.ADMIN_USER) || 'zeuss';
    const adminPass = (env && env.ADMIN_PASS) || 'cskhzeuss9';
    const secret = (env && env.MASTER_KEY_SECRET) || 'TRYCLOUDFLARE_DEFAULT_SECRET';

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: Object.assign({}, corsHeaders(request), { 'Access-Control-Max-Age': '86400' })
      });
    }

    /* ─── HTML ROUTES (tự trả, KHÔNG dùng ASSETS) ─── */
    if (pathname === '/taokey' || pathname === '/taokey.html') {
      return htmlResp(ADMIN_HTML, 'admin-' + WORKER_VERSION);
    }

    if (pathname === '/' || pathname === '/index.html') {
      return htmlResp(LOGIN_HTML, 'login-' + WORKER_VERSION);
    }

    if (pathname === '/app-core') {
      const auth = await verifyClientToken(request, env);
      if (!auth) return new Response('Unauthorized', { status: 401 });
      const aesKey = toBase64(await deriveSessionKeyBytes(auth.token, secret));
      const bootScript = '<script>window.__Z_TOK=' + JSON.stringify(auth.token) + ';window.__Z_AES=' + JSON.stringify(aesKey) + ';</script>';
      const html = APP_HTML.replace('<script>', bootScript);
      return htmlResp(html, 'app-' + WORKER_VERSION);
    }

    /* ─── HEALTH ─── */
    if (pathname === '/health') {
      const list = await fetchUpstreamFeed(env, false);
      return jsonResp({
        status: 'ok',
        runtime: 'trycloudflare-worker',
        version: WORKER_VERSION,
        kv: !!getKv(env),
        tables: list.length,
        features: {
          forever_key: true,
          real_ratios: true,
          pip_history: true,
          recommend_table: true,
          telegram_fix_nl: true
        }
      }, 200, request);
    }

    /* ─── DEBUG: xem có bao nhiêu biến APP_HTML trong file ─── */
    if (pathname === '/debug/version') {
      return jsonResp({
        version: WORKER_VERSION,
        app_html_length: APP_HTML.length,
        login_html_length: LOGIN_HTML.length,
        admin_html_length: ADMIN_HTML.length,
        has_forever_in_admin: ADMIN_HTML.indexOf('Vĩnh viễn') !== -1,
        has_pip_in_app: APP_HTML.indexOf('pip-history') !== -1,
        has_recommend_in_app: APP_HTML.indexOf('Khuyến nghị') !== -1,
        has_real_ratio_in_app: APP_HTML.indexOf('Tỷ lệ thắng thật') !== -1
      }, 200, request);
    }

    /* ─── ADMIN LOGIN ─── */
    if (request.method === 'POST' && pathname === '/api/admin/login') {
      if (!allowRate(request, 'adm_login', 15, 60)) return jsonResp({ success: false, error: 'Quá nhiều lần thử' }, 429, request);
      const body = await request.json().catch(() => ({}));
      if (String(body.username || '').trim() !== adminUser || String(body.password || '') !== adminPass) {
        return jsonResp({ success: false, error: 'Sai tài khoản hoặc mật khẩu admin' }, 401, request);
      }
      const expMs = Date.now() + 12 * 3600 * 1000;
      const adminToken = await createStatelessToken('ADM', { u: adminUser, exp: expMs }, secret);
      return jsonResp({ success: true, adminToken: adminToken, domain: normalizeHost(url.hostname) }, 200, request);
    }

    /* ─── ADMIN LIST KEYS ─── */
    if (request.method === 'GET' && pathname === '/api/admin/keys') {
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
        keys.push({
          key: k.key, domain: k.domain,
          durationHours: k.durationHours || Math.round((k.durationDays || 1) * 24),
          durationDays: k.durationDays, maxDevices: k.maxDevices,
          devicesCount: (k.devices || []).length,
          expiresAt: k.expiresAt, revoked: !!k.revoked, forever: !!k.forever
        });
      }
      for (const [, entry] of memDb.keys.entries()) {
        const k = entry && entry.rec;
        if (!k || seen.has(k.key)) continue;
        seen.add(k.key);
        keys.push({
          key: k.key, domain: k.domain,
          durationHours: k.durationHours || Math.round((k.durationDays || 1) * 24),
          durationDays: k.durationDays, maxDevices: k.maxDevices,
          devicesCount: (k.devices || []).length,
          expiresAt: k.expiresAt, revoked: !!k.revoked, forever: !!k.forever
        });
      }
      return jsonResp({ success: true, kvBound: !!getKv(env), keys: keys }, 200, request);
    }

    /* ─── ADMIN CREATE KEY ─── */
    if (request.method === 'POST' && pathname === '/api/admin/keys') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
      const body = await request.json().catch(() => ({}));
      const domain = normalizeHost(body.domain || '*');
      const isForever = body.forever === true;
      const maxDevices = Math.max(1, Math.min(50, Number(body.maxDevices || 1)));
      const keyCode = String(body.key || '').trim().toUpperCase() || ('ZEUSS-' + randomHex(4).toUpperCase());
      const nowSec = Math.floor(Date.now() / 1000);

      let durationHours = 24, durationDays = 1, expiresAt = nowSec + 86400, forever = false;
      if (isForever) {
        forever = true;
        durationHours = 0;
        durationDays = 0;
        expiresAt = 0;
      } else {
        const rawHours = Number(body.durationHours || 0);
        durationHours = rawHours > 0 ? Math.max(1, Math.min(8760, rawHours)) : Math.max(1, Math.min(365, Number(body.durationDays || 1))) * 24;
        const durationSec = Math.floor(durationHours * 3600);
        durationDays = Math.round((durationHours / 24) * 100) / 100;
        expiresAt = nowSec + durationSec;
      }

      const rec = {
        key: keyCode, domain: domain || '*',
        durationHours: durationHours, durationDays: durationDays,
        maxDevices: maxDevices, devices: [],
        expiresAt: expiresAt, revoked: false, forever: forever
      };
      memDb.keys.set(keyCode, { rec: rec, fetchedAt: Date.now() });
      memDb.keysListCache.t = 0;
      memDb.keysListCache.names = null;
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
      return jsonResp({ success: true, kvPersisted: kvPersisted, key: rec }, 200, request);
    }

    /* ─── ADMIN REVOKE / UNREVOKE / RESET / EXTEND ─── */
    if (request.method === 'POST' && pathname === '/api/admin/keys/revoke') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
      const body = await request.json().catch(() => ({}));
      const keyCode = String(body.key || '').trim().toUpperCase();
      const rec = await getKeyRecord(env, keyCode, true);
      if (rec) {
        rec.revoked = true;
        memDb.keys.set(keyCode, { rec: rec, fetchedAt: Date.now() });
        const ttl = rec.forever ? 0 : Math.max(60, Number(rec.expiresAt || 0) - Math.floor(Date.now() / 1000));
        await kvPutJson(env, 'key:' + keyCode, rec, ttl);
      }
      return jsonResp({ success: true }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/keys/unrevoke') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
      const body = await request.json().catch(() => ({}));
      const keyCode = String(body.key || '').trim().toUpperCase();
      const rec = await getKeyRecord(env, keyCode, true);
      if (!rec) return jsonResp({ success: false, error: 'Không tìm thấy key' }, 404, request);
      rec.revoked = false;
      memDb.keys.set(keyCode, { rec: rec, fetchedAt: Date.now() });
      const ttl = rec.forever ? 0 : Math.max(60, Number(rec.expiresAt || 0) - Math.floor(Date.now() / 1000));
      await kvPutJson(env, 'key:' + keyCode, rec, ttl);
      return jsonResp({ success: true, key: rec }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/keys/reset-devices') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
      const body = await request.json().catch(() => ({}));
      const keyCode = String(body.key || '').trim().toUpperCase();
      const rec = await getKeyRecord(env, keyCode, true);
      if (!rec) return jsonResp({ success: false, error: 'Không tìm thấy key' }, 404, request);
      rec.devices = [];
      memDb.keys.set(keyCode, { rec: rec, fetchedAt: Date.now() });
      const ttl = rec.forever ? 0 : Math.max(60, Number(rec.expiresAt || 0) - Math.floor(Date.now() / 1000));
      await kvPutJson(env, 'key:' + keyCode, rec, ttl);
      return jsonResp({ success: true, key: rec }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/keys/extend') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
      const body = await request.json().catch(() => ({}));
      const keyCode = String(body.key || '').trim().toUpperCase();
      const addHours = Number(body.hours || 0);
      const addSec = addHours > 0 ? Math.max(3600, Math.floor(addHours * 3600)) : Math.max(1, Math.min(365, Number(body.days || 1))) * 86400;
      const rec = await getKeyRecord(env, keyCode, true);
      if (!rec) return jsonResp({ success: false, error: 'Không tìm thấy key' }, 404, request);
      if (rec.forever) return jsonResp({ success: true, key: rec, note: 'Key vĩnh viễn không cần gia hạn' }, 200, request);
      const nowSec = Math.floor(Date.now() / 1000);
      const base = Math.max(nowSec, Number(rec.expiresAt || nowSec));
      rec.expiresAt = base + addSec;
      rec.durationHours = Number(rec.durationHours || 24) + Math.round(addSec / 3600);
      rec.durationDays = Math.round((rec.durationHours / 24) * 100) / 100;
      memDb.keys.set(keyCode, { rec: rec, fetchedAt: Date.now() });
      await kvPutJson(env, 'key:' + keyCode, rec, Math.max(60, rec.expiresAt - nowSec));
      return jsonResp({ success: true, key: rec }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/history/reset') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
      memDb.realStore.clear();
      memDb.allDataCache.t = 0;
      return jsonResp({ success: true, message: 'Đã xóa lịch sử đối soát' }, 200, request);
    }

    /* ─── KEY AUTH ─── */
    if (request.method === 'POST' && (pathname === '/api/token' || pathname === '/auth' || pathname === '/g/auth' || pathname === '/g/token')) {
      if (!allowRate(request, 'token', 45, 60)) return jsonResp({ success: false, error: 'Quá nhiều yêu cầu xác thực' }, 429, request);
      const body = await request.json().catch(() => ({}));
      const keyCode = String(body.key || '').trim().toUpperCase();
      const deviceId = String(body.deviceId || '').trim() || ('ANON_' + randomHex(8));
      const clientHost = normalizeHost(body.domain || request.headers.get('X-Client-Host') || url.hostname);
      const keyRec = await getKeyRecord(env, keyCode, false);
      const nowSec = Math.floor(Date.now() / 1000);
      if (!keyRec || keyRec.revoked) return jsonResp({ success: false, error: 'Key không tồn tại hoặc đã bị thu hồi' }, 404, request);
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
      if (ctx && typeof ctx.waitUntil === 'function') {
        ctx.waitUntil(notifyTelegramKeyActivation(env, request, keyRec, keyCode, isNewDevice, clientHost));
      } else {
        await notifyTelegramKeyActivation(env, request, keyRec, keyCode, isNewDevice, clientHost);
      }
      const tokRec = { key: keyCode, domain: keyRec.domain || '*', expiresAt: Number(keyRec.expiresAt || 0), forever: !!keyRec.forever };
      const token = await createStatelessToken('TOK', tokRec, secret);
      const aesKey = toBase64(await deriveSessionKeyBytes(token, secret));
      memDb.tokens.set(token, { rec: tokRec, fetchedAt: Date.now() });
      return jsonResp({
        success: true, token: token, aesKey: aesKey,
        domain: keyRec.domain, durationHours: keyRec.durationHours, durationDays: keyRec.durationDays,
        maxDevices: keyRec.maxDevices, expiresAt: keyRec.expiresAt, forever: !!keyRec.forever
      }, 200, request);
    }

    /* ─── FEED / METRICS ─── */
    if (pathname === '/feed' || pathname === '/g/feed') {
      const auth = await verifyClientToken(request, env);
      if (!auth) return jsonResp({ success: false, error: 'Unauthorized' }, 401, request);
      const force = url.searchParams.get('force') === '1';
      const allData = await buildAllData(env, ctx, force);
      return jsonResp(await encryptAesGcm({
        success: true, source: 'live',
        data: allData.map((x) => ({
          table: x.table, result: x.result, shoeId: x.shoeId, round: x.round, isFallback: !!x.isFallback,
          du_doan: (x.built.next && x.built.next.pick === 'B') ? 'BANKER' : 'PLAYER',
          confidence: x.built.next ? x.built.next.conf : 0,
          lot_hoa: !!(x.built.next && x.built.next.lot_hoa),
          pending_round: x.built.next ? x.built.next.round : null,
          accuracy: x.built.accuracy,
          correct: x.built.correct,
          wrong: x.built.wrong,
          evaluated: x.built.evaluated,
          max_win_streak: x.built.max_win_streak
        }))
      }, auth.token, secret), 200, request);
    }

    if (pathname === '/metrics' || pathname === '/g/metrics') {
      const auth = await verifyClientToken(request, env);
      if (!auth) return jsonResp({ success: false, error: 'Unauthorized' }, 401, request);
      const force = url.searchParams.get('force') === '1';
      const allData = await buildAllData(env, ctx, force);
      const totalTables = allData.length;
      const totalEval = allData.reduce((s, x) => s + x.built.evaluated, 0);
      const totalCorrect = allData.reduce((s, x) => s + x.built.correct, 0);
      const totalWrong = allData.reduce((s, x) => s + x.built.wrong, 0);
      const avgAcc = totalEval > 0 ? Math.round((totalCorrect / totalEval) * 10000) / 100 : 0;
      const strongTables = allData.filter((x) => x.built.next && x.built.next.lot_hoa).map((x) => x.table);
      return jsonResp(await encryptAesGcm({
        success: true, totalTables: totalTables, totalEval: totalEval,
        totalCorrect: totalCorrect, totalWrong: totalWrong,
        avgAcc: avgAcc, strongTables: strongTables
      }, auth.token, secret), 200, request);
    }

    /* ─── API ─── */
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
          success: true, totalTables: totalTables, totalEval: totalEval,
          totalCorrect: totalCorrect, totalWrong: totalWrong,
          avgAcc: avgAcc, strongTables: strongTables
        }, tok, secret), 200, request);
      }

      if (pathname === '/api/dudoan') {
        return jsonResp(await encryptAesGcm({
          success: true, source: 'live',
          data: allData.map((x) => ({
            table: x.table, result: x.result, shoeId: x.shoeId, round: x.round, isFallback: !!x.isFallback,
            du_doan: (x.built.next && x.built.next.pick === 'B') ? 'BANKER' : 'PLAYER',
            confidence: x.built.next ? x.built.next.conf : 0,
            lot_hoa: !!(x.built.next && x.built.next.lot_hoa),
            pending_round: x.built.next ? x.built.next.round : null,
            status: 'PENDING',
            status_label: '⏳',
            last_settled: x.built.hands[0] || null,
            accuracy: x.built.accuracy,
            correct: x.built.correct,
            wrong: x.built.wrong,
            evaluated: x.built.evaluated,
            max_win_streak: x.built.max_win_streak,
            historyCount: x.built.hands.length
          }))
        }, tok, secret), 200, request);
      }

      if (pathname === '/api/thongke') {
        return jsonResp(await encryptAesGcm({
          data: allData.map((x) => ({
            table: x.table, hands: x.built.hands,
            next_prediction: {
              du_doan: (x.built.next && x.built.next.pick === 'B') ? 'BANKER' : 'PLAYER',
              code: x.built.next.pick, conf: x.built.next.conf,
              lot_hoa: !!x.built.next.lot_hoa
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
            data: allData.map((x) => ({
              table: x.table, hands: x.built.hands,
              next_prediction: {
                du_doan: (x.built.next && x.built.next.pick === 'B') ? 'BANKER' : 'PLAYER',
                code: x.built.next.pick, conf: x.built.next.conf,
                lot_hoa: !!x.built.next.lot_hoa
              },
              accuracy: x.built.accuracy, correct: x.built.correct,
              wrong: x.built.wrong, evaluated_hands: x.built.evaluated
            }))
          }, tok, secret), 200, request);
        }
        const found = allData.find((x) => x.table.toUpperCase() === String(tb).toUpperCase());
        if (!found) return jsonResp(await encryptAesGcm({ success: false, error: 'Không có bàn ' + tb }, tok, secret), 200, request);
        return jsonResp(await encryptAesGcm({
          success: true, table: found.table, hands: found.built.hands,
          next_prediction: {
            du_doan: found.built.next.pick === 'B' ? 'BANKER' : 'PLAYER',
            code: found.built.next.pick, conf: found.built.next.conf,
            lot_hoa: !!found.built.next.lot_hoa
          },
          accuracy: found.built.accuracy, correct: found.built.correct,
          wrong: found.built.wrong,
          evaluated_hands: found.built.evaluated,
          max_win_streak: found.built.max_win_streak,
          ties: found.built.ties
        }, tok, secret), 200, request);
      }
    }

    return jsonResp({ success: false, error: 'Not Found', version: WORKER_VERSION }, 404, request);
  }
};

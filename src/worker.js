const FEED_URL = 'https://bcrsexy.onrender.com/api/baccarat';

const TELEGRAM_BOT_TOKEN_DEFAULT = '9096274918:AAGzGZV9Hwpwtkz-HNuPW0PdxRoTgB02KeY';
const TELEGRAM_ADMIN_ID_DEFAULT  = '6593165942';
const SUPPORT_URL = 'https://t.me/cskhzeuss9';

const FALLBACK_TABLES = [];
const ADMIN_HTML = "<!doctype html>\n<html lang=\"vi\">\n<head>\n  <meta charset=\"utf-8\">\n  <meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n  <title>ADMIN - QUẢN LÝ KEY</title>\n  <style>\n    *{box-sizing:border-box}\n    body{margin:0;min-height:100vh;background:#f7f5f0;font-family:system-ui,-apple-system,sans-serif;padding:16px;color:#111}\n    .wrap{max-width:960px;margin:0 auto}\n    .card{background:#fff;border:3px solid #111;box-shadow:5px 5px 0 #111;padding:18px;margin-bottom:16px}\n    h1{margin:0 0 8px;font-size:22px}\n    h2{margin:0 0 12px;font-size:17px}\n    .sub{margin:0 0 14px;font-size:13px;color:#444}\n    .row{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin-bottom:10px}\n    .field{display:flex;flex-direction:column;gap:4px;flex:1;min-width:150px}\n    label{font-size:12px;font-weight:800}\n    input,select{width:100%;padding:10px;border:2px solid #111;font-size:14px;font-weight:700;background:#fff;outline:none}\n    button{padding:10px 14px;border:2px solid #111;background:#ff3b6b;color:#fff;font-weight:800;font-size:13px;cursor:pointer;box-shadow:3px 3px 0 #111}\n    button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}\n    .btn-sec{background:#fff;color:#111}\n    .btn-blue{background:#2563eb}\n    .btn-green{background:#16a34a}\n    .btn-dark{background:#111}\n    .btn-sm{padding:5px 8px;font-size:11px;box-shadow:2px 2px 0 #111}\n    .msg{margin-top:8px;font-size:13px;font-weight:700;min-height:18px}\n    .ok{color:#15803d}.err{color:#dc2626}\n    .table-wrap{overflow:auto}\n    table{width:100%;border-collapse:collapse;font-size:13px}\n    th,td{border:2px solid #111;padding:8px;text-align:left;white-space:nowrap}\n    th{background:#fef3c7;font-weight:900}\n    .badge{display:inline-block;padding:2px 6px;border:2px solid #111;font-size:11px;font-weight:800}\n    .b-act{background:#dcfce7}.b-rev{background:#ffe4e6}.b-exp{background:#e2e8f0}\n    .hide{display:none}\n    .top-bar{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px}\n    .actions{display:flex;gap:5px}\n  </style>\n</head>\n<body>\n<div class=\"wrap\">\n  <div class=\"card\" id=\"loginCard\">\n    <h1>ĐĂNG NHẬP ADMIN</h1>\n    <p class=\"sub\">Quản lý tạo key (hỗ trợ key 1 giờ), gia hạn, reset thiết bị và thu hồi key.</p>\n    <div class=\"row\">\n      <div class=\"field\">\n        <label>Tài khoản</label>\n        <input id=\"u\" type=\"text\" value=\"admin\" autocomplete=\"username\">\n      </div>\n      <div class=\"field\">\n        <label>Mật khẩu</label>\n        <input id=\"p\" type=\"password\" placeholder=\"Nhập mật khẩu admin\" autocomplete=\"current-password\">\n      </div>\n      <button id=\"btnLogin\">ĐĂNG NHẬP</button>\n    </div>\n    <div class=\"msg\" id=\"loginMsg\"></div>\n  </div>\n\n  <div id=\"adminPanel\" class=\"hide\">\n    <div class=\"card\">\n      <div class=\"top-bar\">\n        <div>\n          <h1>BẢNG QUẢN LÝ KEY • V18</h1>\n          <div class=\"sub\" style=\"margin:0\" id=\"kvInfo\">Đang kiểm tra trạng thái...</div>\n        </div>\n        <div style=\"display:flex;gap:8px;flex-wrap:wrap\">\n          <button class=\"btn-sec\" id=\"btnReload\">↻ Tải lại</button>\n          <button class=\"btn-dark\" id=\"btnResetHist\">Xóa lịch sử đối soát</button>\n          <button class=\"btn-sec\" id=\"btnLogout\">Đăng xuất</button>\n        </div>\n      </div>\n\n      <h2>Tạo Key Mới</h2>\n      <div class=\"row\">\n        <div class=\"field\">\n          <label>Mã key (để trống tự tạo)</label>\n          <input id=\"kCode\" type=\"text\" placeholder=\"ZEUSS-XXXX\">\n        </div>\n        <div class=\"field\">\n          <label>Thời hạn key</label>\n          <select id=\"kDur\">\n            <option value=\"h:1\">1 giờ</option>\n            <option value=\"h:3\">3 giờ</option>\n            <option value=\"h:6\">6 giờ</option>\n            <option value=\"h:12\">12 giờ</option>\n            <option value=\"d:1\" selected>1 ngày (24 giờ)</option>\n            <option value=\"d:3\">3 ngày</option>\n            <option value=\"d:7\">7 ngày</option>\n            <option value=\"d:30\">30 ngày</option>\n          </select>\n        </div>\n        <div class=\"field\" style=\"max-width:130px\">\n          <label>Giới hạn thiết bị</label>\n          <input id=\"kMaxDev\" type=\"number\" min=\"1\" max=\"50\" value=\"1\">\n        </div>\n        <div class=\"field\">\n          <label>Tên miền (* = mọi domain)</label>\n          <input id=\"kDom\" type=\"text\" value=\"*\">\n        </div>\n        <button class=\"btn-green\" id=\"btnCreate\">+ TẠO KEY</button>\n      </div>\n      <div class=\"msg\" id=\"createMsg\"></div>\n    </div>\n\n    <div class=\"card\">\n      <h2>Danh Sách Key</h2>\n      <div class=\"table-wrap\">\n        <table>\n          <thead>\n            <tr>\n              <th>Key</th>\n              <th>Thời hạn</th>\n              <th>Thiết bị</th>\n              <th>Domain</th>\n              <th>Hết hạn</th>\n              <th>Trạng thái</th>\n              <th>Thao tác</th>\n            </tr>\n          </thead>\n          <tbody id=\"keysBody\">\n            <tr><td colspan=\"7\">Chưa có dữ liệu</td></tr>\n          </tbody>\n        </table>\n      </div>\n    </div>\n  </div>\n</div>\n\n<script>\n  const TOKEN_KEY = 'z_adm_tok';\n  const KEYS_CACHE_KEY = 'z_adm_keys_cache';\n\n  function loadLocalKeys(){\n    try {\n      const raw = localStorage.getItem(KEYS_CACHE_KEY);\n      const arr = raw ? JSON.parse(raw) : [];\n      return Array.isArray(arr) ? arr : [];\n    } catch(_){ return []; }\n  }\n\n  function saveLocalKeys(list){\n    try { localStorage.setItem(KEYS_CACHE_KEY, JSON.stringify(Array.isArray(list) ? list : [])); } catch(_){}\n  }\n\n  function upsertLocalKey(k){\n    if(!k || !k.key) return;\n    const arr = loadLocalKeys();\n    const idx = arr.findIndex(x => x && x.key === k.key);\n    const norm = Object.assign({\n      key: k.key,\n      domain: k.domain || '*',\n      durationHours: k.durationHours || Math.round((k.durationDays || 1) * 24),\n      durationDays: k.durationDays,\n      maxDevices: k.maxDevices || 1,\n      devicesCount: typeof k.devicesCount === 'number' ? k.devicesCount : (Array.isArray(k.devices) ? k.devices.length : 0),\n      expiresAt: k.expiresAt,\n      revoked: !!k.revoked\n    }, k);\n    if(idx >= 0) arr[idx] = Object.assign({}, arr[idx], norm);\n    else arr.unshift(norm);\n    saveLocalKeys(arr);\n  }\n  const loginCard = document.getElementById('loginCard');\n  const adminPanel = document.getElementById('adminPanel');\n  const loginMsg = document.getElementById('loginMsg');\n  const createMsg = document.getElementById('createMsg');\n  const keysBody = document.getElementById('keysBody');\n  const kvInfo = document.getElementById('kvInfo');\n\n  function getTok(){ return localStorage.getItem(TOKEN_KEY) || ''; }\n  function setTok(t){ if(t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY); }\n\n  function setMsg(el, text, isErr){\n    el.textContent = text || '';\n    el.className = 'msg ' + (isErr ? 'err' : 'ok');\n  }\n\n  function fmtTime(sec){\n    if(!sec) return '-';\n    return new Date(sec * 1000).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });\n  }\n\n  function fmtDur(k){\n    const h = Number(k.durationHours || 0);\n    if(h > 0 && h < 24) return h + ' giờ';\n    if(k.durationDays) return k.durationDays + ' ngày';\n    return h ? (h + ' giờ') : '-';\n  }\n\n  async function api(path, opts = {}){\n    const headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});\n    const tok = getTok();\n    if(tok) headers['Authorization'] = 'Bearer ' + tok;\n    const res = await fetch(path, Object.assign({}, opts, { headers }));\n    const data = await res.json().catch(() => ({}));\n    if(res.status === 401){\n      setTok('');\n      showLogin();\n      throw new Error(data.error || 'Hết phiên đăng nhập');\n    }\n    if(!res.ok || data.success === false){\n      throw new Error(data.error || ('Lỗi HTTP ' + res.status));\n    }\n    return data;\n  }\n\n  function showLogin(){\n    loginCard.classList.remove('hide');\n    adminPanel.classList.add('hide');\n  }\n\n  function showPanel(){\n    loginCard.classList.add('hide');\n    adminPanel.classList.remove('hide');\n  }\n\n  async function loadKeys(force = false){\n    try {\n      const data = await api('/api/admin/keys' + (force ? '?force=1' : ''));\n      kvInfo.textContent = data.kvBound ? 'KV: Đã kết nối (bền vững)' : 'KV: Chưa gắn (lưu RAM tạm thời)';\n      const serverList = Array.isArray(data.keys) ? data.keys : [];\n      const localList = loadLocalKeys();\n      const map = new Map();\n      localList.forEach(k => { if(k && k.key) map.set(k.key, k); });\n      serverList.forEach(k => { if(k && k.key) map.set(k.key, k); });\n      const list = Array.from(map.values());\n      saveLocalKeys(list);\n      if(!list.length){\n        keysBody.innerHTML = '<tr><td colspan=\"7\">Chưa có key nào</td></tr>';\n        return;\n      }\n      const nowSec = Math.floor(Date.now() / 1000);\n      keysBody.innerHTML = list.sort((a,b) => (b.expiresAt||0) - (a.expiresAt||0)).map(k => {\n        let st = '<span class=\"badge b-act\">ACTIVE</span>';\n        if(k.revoked) st = '<span class=\"badge b-rev\">REVOKED</span>';\n        else if(nowSec > Number(k.expiresAt || 0)) st = '<span class=\"badge b-exp\">HẾT HẠN</span>';\n        return '<tr>'\n          + '<td><b>' + k.key + '</b></td>'\n          + '<td>' + fmtDur(k) + '</td>'\n          + '<td>' + (k.devicesCount||0) + '/' + (k.maxDevices||1) + '</td>'\n          + '<td>' + (k.domain||'*') + '</td>'\n          + '<td>' + fmtTime(k.expiresAt) + '</td>'\n          + '<td>' + st + '</td>'\n          + '<td class=\"actions\">'\n          + '<button class=\"btn-blue btn-sm\" onclick=\"copyKey(\\'' + k.key + '\\')\">Copy</button>'\n          + '<button class=\"btn-green btn-sm\" onclick=\"extendKey(\\'' + k.key + '\\', 1)\">+1h</button>'\n          + '<button class=\"btn-sec btn-sm\" onclick=\"resetDev(\\'' + k.key + '\\')\">Reset TB</button>'\n          + (k.revoked ? '<button class=\"btn-green btn-sm\" onclick=\"unrevokeKey(\\'' + k.key + '\\')\">Mở khoá</button>' : '<button class=\"btn-sm\" onclick=\"revokeKey(\\'' + k.key + '\\')\">Thu hồi</button>')\n          + '</td>'\n          + '</tr>';\n      }).join('');\n    } catch(e){\n      setMsg(createMsg, e.message, true);\n    }\n  }\n\n  window.copyKey = async function(k){\n    try { await navigator.clipboard.writeText(k); setMsg(createMsg, 'Đã copy key: ' + k, false); }\n    catch(_){ setMsg(createMsg, 'Key: ' + k, false); }\n  };\n\n  window.extendKey = async function(k, hours){\n    try {\n      await api('/api/admin/keys/extend', { method:'POST', body: JSON.stringify({ key: k, hours }) });\n      setMsg(createMsg, 'Đã gia hạn +' + hours + ' giờ cho ' + k, false);\n      loadKeys(true);\n    } catch(e){ setMsg(createMsg, e.message, true); }\n  };\n\n  window.resetDev = async function(k){\n    try {\n      await api('/api/admin/keys/reset-devices', { method:'POST', body: JSON.stringify({ key: k }) });\n      setMsg(createMsg, 'Đã reset thiết bị cho ' + k, false);\n      loadKeys(true);\n    } catch(e){ setMsg(createMsg, e.message, true); }\n  };\n\n  window.revokeKey = async function(k){\n    if(!confirm('Thu hồi key ' + k + '?')) return;\n    try {\n      await api('/api/admin/keys/revoke', { method:'POST', body: JSON.stringify({ key: k }) });\n      upsertLocalKey({ key: k, revoked: true });\n      setMsg(createMsg, 'Đã thu hồi key ' + k, false);\n      loadKeys(true);\n    } catch(e){ setMsg(createMsg, e.message, true); }\n  };\n\n  window.unrevokeKey = async function(k){\n    if(!confirm('Mở khoá key ' + k + '?')) return;\n    try {\n      await api('/api/admin/keys/unrevoke', { method:'POST', body: JSON.stringify({ key: k }) });\n      upsertLocalKey({ key: k, revoked: false });\n      setMsg(createMsg, 'Đã mở khoá key ' + k, false);\n      loadKeys(true);\n    } catch(e){ setMsg(createMsg, e.message, true); }\n  };\n\n  document.getElementById('btnLogin').onclick = async () => {\n    try {\n      const username = document.getElementById('u').value.trim();\n      const password = document.getElementById('p').value;\n      const data = await fetch('/api/admin/login', {\n        method:'POST',\n        headers:{'Content-Type':'application/json'},\n        body: JSON.stringify({ username, password })\n      }).then(r => r.json());\n      if(!data.success) throw new Error(data.error || 'Sai thông tin đăng nhập');\n      setTok(data.adminToken);\n      setMsg(loginMsg, '', false);\n      showPanel();\n      loadKeys(true);\n    } catch(e){ setMsg(loginMsg, e.message, true); }\n  };\n\n  document.getElementById('btnCreate').onclick = async () => {\n    try {\n      const rawDur = document.getElementById('kDur').value;\n      const [unit, val] = rawDur.split(':');\n      const payload = {\n        key: document.getElementById('kCode').value.trim().toUpperCase(),\n        maxDevices: Number(document.getElementById('kMaxDev').value || 1),\n        domain: document.getElementById('kDom').value.trim() || '*'\n      };\n      if(unit === 'h') payload.durationHours = Number(val);\n      else payload.durationDays = Number(val);\n\n      const data = await api('/api/admin/keys', { method:'POST', body: JSON.stringify(payload) });\n      if(data && data.key) upsertLocalKey(data.key);\n      setMsg(createMsg, 'Đã tạo key: ' + data.key.key + ' (' + (unit === 'h' ? (val + ' giờ') : (val + ' ngày')) + ')', false);\n      document.getElementById('kCode').value = '';\n      loadKeys(true);\n    } catch(e){ setMsg(createMsg, e.message, true); }\n  };\n\n  document.getElementById('btnReload').onclick = () => loadKeys(true);\n  document.getElementById('btnResetHist').onclick = async () => {\n    if(!confirm('Xóa toàn bộ lịch sử đối soát đang lưu trong RAM?')) return;\n    try {\n      await api('/api/admin/history/reset', { method:'POST' });\n      setMsg(createMsg, 'Đã xóa lịch sử đối soát', false);\n    } catch(e){ setMsg(createMsg, e.message, true); }\n  };\n  document.getElementById('btnLogout').onclick = () => { setTok(''); showLogin(); };\n\n  if(getTok()){ showPanel(); loadKeys(false); } else { showLogin(); }\n</script>\n</body>\n</html>\n";

const LOGIN_HTML = "<!doctype html>\n<html lang=\"vi\">\n<head>\n  <meta charset=\"utf-8\">\n  <meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n  <title>Xác Thực Key</title>\n  <style>\n    *{box-sizing:border-box}\n    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f7f5f0;font-family:system-ui,-apple-system,sans-serif;padding:16px}\n    .card{width:100%;max-width:380px;background:#fff;border:3px solid #111;box-shadow:6px 6px 0 #111;padding:24px}\n    h1{margin:0 0 12px;font-size:20px;letter-spacing:.5px}\n    p{margin:0 0 16px;font-size:13px;color:#444}\n    input{width:100%;padding:12px;border:2px solid #111;font-size:15px;font-weight:700;text-transform:uppercase;outline:none;margin-bottom:12px}\n    button{width:100%;padding:12px;border:2px solid #111;background:#ff3b6b;color:#fff;font-weight:800;font-size:15px;cursor:pointer;box-shadow:3px 3px 0 #111}\n    button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}\n    .msg{margin-top:12px;font-size:13px;font-weight:600;min-height:18px;color:#d00}\n  </style>\n</head>\n<body>\n  <div class=\"card\" id=\"gate\">\n    <h1>BACCARAT SEXY</h1>\n    <p>Nhập key bản quyền để mở giao diện dự đoán.</p>\n    <input id=\"keyInput\" type=\"text\" placeholder=\"ZEUSS-XXXX\" autocomplete=\"off\">\n    <button id=\"btnActivate\">KÍCH HOẠT KEY</button>\n    <div class=\"msg\" id=\"msg\"></div>\n  </div>\n  <script>\n    // === ANTI-DEVTOOLS V10 (PC + MOBILE + ERUDA/VCONSOLE/DOM) ===\n    (function(){\n      if (window.__Z_ANTI_DT_V10) return;\n      window.__Z_ANTI_DT_V10 = true;\n      let tripped = false;\n\n      function blockView(reason){\n        if (tripped) return;\n        tripped = true;\n        try { window.__Z_TOK = ''; window.__Z_AES = ''; } catch(_){}\n        try { sessionStorage.clear(); } catch(_){}\n        try {\n          document.documentElement.innerHTML =\n            '<head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Blocked</title></head>' +\n            '<body style=\"margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#111;color:#fff;font-family:system-ui,sans-serif;text-align:center;padding:24px\">' +\n            '<div style=\"max-width:420px;border:3px solid #ff3b6b;padding:24px;background:#18181b\">' +\n            '<h1 style=\"margin:0 0 10px;font-size:20px;color:#ff3b6b\">TRUY CẬP BỊ CHẶN</h1>' +\n            '<p style=\"margin:0;font-size:14px;line-height:1.5\">Phát hiện DevTools / Inspector (' + reason + ').</p>' +\n            '</div></body>';\n        } catch(_){}\n      }\n\n      window.addEventListener('keydown', function(e){\n        const k = String(e.key || '').toUpperCase();\n        const cm = e.ctrlKey || e.metaKey;\n        if (\n          k === 'F12' ||\n          (cm && e.shiftKey && (k === 'I' || k === 'J' || k === 'C' || k === 'K')) ||\n          (cm && (k === 'U' || k === 'S')) ||\n          (e.metaKey && e.altKey && (k === 'I' || k === 'J' || k === 'C'))\n        ) {\n          e.preventDefault(); e.stopPropagation(); blockView('Shortcut'); return false;\n        }\n      }, true);\n\n      document.addEventListener('contextmenu', function(e){\n        e.preventDefault(); return false;\n      }, true);\n\n      function checkDevtools(){\n        try {\n          if (window.eruda || window.vConsole || window.__ERUDA || window._eruda) {\n            blockView('Eruda/vConsole'); return;\n          }\n          const hook = window.__REACT_DEVTOOLS_GLOBAL_HOOK__;\n          if (hook && hook.renderers && hook.renderers.size > 0) {\n            blockView('Hook'); return;\n          }\n          const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');\n          const wDiff = Math.abs((window.outerWidth || 0) - (window.innerWidth || 0));\n          const hDiff = Math.abs((window.outerHeight || 0) - (window.innerHeight || 0));\n          if (!isMobile && (wDiff > 170 || hDiff > 220)) {\n            blockView('Viewport'); return;\n          }\n          const bodyText = (document.body && document.body.innerText) || '';\n          if (\n            bodyText.indexOf('Elements') !== -1 &&\n            bodyText.indexOf('Console') !== -1 &&\n            bodyText.indexOf('Sources') !== -1 &&\n            bodyText.indexOf('Network') !== -1\n          ) {\n            blockView('InspectorUI'); return;\n          }\n          const hits = document.querySelectorAll('[id*=\"eruda\" i],[class*=\"eruda\" i],[id*=\"vconsole\" i],[class*=\"vconsole\" i],[id*=\"devtools\" i],[class*=\"devtools\" i]');\n          if (hits && hits.length > 0) {\n            blockView('Overlay'); return;\n          }\n        } catch(_){}\n      }\n\n      try {\n        const mo = new MutationObserver(function(muts){\n          for (let i = 0; i < muts.length; i++) {\n            const added = muts[i].addedNodes || [];\n            for (let j = 0; j < added.length; j++) {\n              const n = added[j];\n              if (!n || n.nodeType !== 1) continue;\n              const meta = ((n.id || '') + ' ' + (n.className || '')).toLowerCase();\n              if (meta.indexOf('eruda') !== -1 || meta.indexOf('vconsole') !== -1 || meta.indexOf('devtools') !== -1) {\n                blockView('Mutation'); return;\n              }\n            }\n          }\n        });\n        mo.observe(document.documentElement || document.body, { childList: true, subtree: true });\n      } catch(_){}\n\n      setInterval(checkDevtools, 1200);\n      window.addEventListener('resize', checkDevtools, { passive: true });\n      checkDevtools();\n    })();\n    const keyInput = document.getElementById('keyInput');\n    const btn = document.getElementById('btnActivate');\n    const msg = document.getElementById('msg');\n\n    function getDeviceId() {\n      let id = localStorage.getItem('z_did');\n      if (!id) { id = 'D_' + Math.random().toString(36).slice(2, 12); localStorage.setItem('z_did', id); }\n      return id;\n    }\n\n    async function loadProtectedApp(token, aesKey) {\n      const res = await fetch('/app-core', {\n        headers: { 'Authorization': 'Bearer ' + token }\n      });\n      if (!res.ok) throw new Error('Không tải được giao diện bảo mật');\n      const html = await res.text();\n      try{sessionStorage.setItem('z_tok',token);sessionStorage.setItem('z_aes',aesKey);}catch(_){}\n      const injected=html.replace('<script>','<script>window.__Z_TOK='+JSON.stringify(token)+';window.__Z_AES='+JSON.stringify(aesKey)+';');\n      document.open();\n      document.write(injected);\n      document.close();\n    }\n\n    async function activate() {\n      const key = (keyInput.value || '').trim().toUpperCase();\n      if (!key) { msg.textContent = 'Vui lòng nhập key'; return }\n      msg.style.color = '#111';\n      msg.textContent = 'Đang xác thực key...';\n      try {\n        let res = await fetch('/g/auth', {\n          method: 'POST',\n          headers: { 'Content-Type': 'application/json', 'X-Client-Host': location.hostname },\n          body: JSON.stringify({ key, deviceId: getDeviceId(), domain: location.hostname })\n        });\n        if (res.status === 404) {\n          res = await fetch('/api/token', {\n            method: 'POST',\n            headers: { 'Content-Type': 'application/json', 'X-Client-Host': location.hostname },\n            body: JSON.stringify({ key, deviceId: getDeviceId(), domain: location.hostname })\n          });\n        }\n        const rawText = await res.text();\n        let data = {};\n        try { data = rawText ? JSON.parse(rawText) : {}; } catch (_) { data = { error: rawText || 'Phản hồi không hợp lệ' }; }\n        if (!res.ok || !data.success) {\n          msg.style.color = '#d00';\n          msg.textContent = data.error || 'Key không hợp lệ';\n          return;\n        }\n        await loadProtectedApp(data.token, data.aesKey);\n      } catch (e) {\n        msg.style.color = '#d00';\n        msg.textContent = e.message || 'Lỗi kết nối';\n      }\n    }\n\n    btn.addEventListener('click', activate);\n    keyInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') activate(); });\n\n    try{sessionStorage.removeItem('z_tok');sessionStorage.removeItem('z_aes');}catch(_){}\n  </script>\n</body>\n</html>";

const APP_HTML = "<!doctype html>\n<html lang=\"vi\">\n<head>\n  <meta charset=\"utf-8\">\n  <meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n  <title>BACCARAT SEXY - LIVE</title>\n  <style>\n    *{box-sizing:border-box}\n    body{margin:0;background:#f7f5f0;font-family:system-ui,-apple-system,sans-serif;padding:12px;color:#111}\n    .hdr{background:#fff;border:3px solid #111;box-shadow:5px 5px 0 #111;padding:14px;margin-bottom:14px}\n    .hdr h1{margin:0 0 10px;font-size:20px}\n    .bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}\n    button,.pill{border:2px solid #111;background:#fff;padding:8px 12px;font-weight:800;font-size:13px;cursor:pointer;box-shadow:3px 3px 0 #111}\n    .pill.live{background:#dcfce7}\n    .pill.acc{background:#fef3c7}\n    .btn-logout{background:#ffe4e6}\n    .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(275px,1fr));gap:12px}\n    .card{background:#fff;border:3px solid #111;box-shadow:4px 4px 0 #111;padding:12px}\n    .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}\n    .tb{font-weight:900;font-size:16px}\n    .pred{display:inline-block;padding:4px 10px;border:2px solid #111;font-weight:900;font-size:13px;color:#fff}\n    .pred.B{background:#e11d48}\n    .pred.P{background:#2563eb}\n    .meta{font-size:12px;color:#333;font-weight:700;display:flex;justify-content:space-between;margin-top:6px}\n    .acc-row{margin-top:8px;padding:6px 8px;background:#f1f5f9;border:2px solid #111;font-size:12px;font-weight:800;display:flex;justify-content:space-between}\n    .lot{margin-top:6px;display:inline-block;background:#fde047;border:2px solid #111;padding:2px 6px;font-size:11px;font-weight:800}\n    .hist-box{margin-top:8px;border-top:2px dashed #111;padding-top:6px;font-size:11px;max-height:150px;overflow:auto}\n    .hist-item{display:flex;justify-content:space-between;padding:2px 0;font-weight:700}\n    .ok{color:#15803d}.bad{color:#dc2626}.tie{color:#475569}\n    .btn-hist{margin-top:8px;width:100%;padding:6px;font-size:12px;background:#e0f2fe}\n  </style>\n</head>\n<body>\n  <div class=\"hdr\">\n    <h1>BACCARAT SEXY • V18 REAL</h1>\n    <div class=\"bar\">\n      <span class=\"pill live\" id=\"statusPill\">Đang tải...</span>\n      <span class=\"pill acc\" id=\"accPill\">Tỷ lệ đúng thật: --% (--/--)</span>\n      <button id=\"btnRefresh\">↻ LÀM MỚI</button>\n      <button class=\"btn-logout\" id=\"btnLogout\">THOÁT KEY</button>\n    </div>\n  </div>\n  <div class=\"grid\" id=\"grid\"></div>\n  <script>\n    // === ANTI-DEVTOOLS V10 (PC + MOBILE + ERUDA/VCONSOLE/DOM) ===\n    (function(){\n      if (window.__Z_ANTI_DT_V10) return;\n      window.__Z_ANTI_DT_V10 = true;\n      let tripped = false;\n\n      function blockView(reason){\n        if (tripped) return;\n        tripped = true;\n        try { window.__Z_TOK = ''; window.__Z_AES = ''; } catch(_){}\n        try { sessionStorage.clear(); } catch(_){}\n        try {\n          document.documentElement.innerHTML =\n            '<head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Blocked</title></head>' +\n            '<body style=\"margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#111;color:#fff;font-family:system-ui,sans-serif;text-align:center;padding:24px\">' +\n            '<div style=\"max-width:420px;border:3px solid #ff3b6b;padding:24px;background:#18181b\">' +\n            '<h1 style=\"margin:0 0 10px;font-size:20px;color:#ff3b6b\">TRUY CẬP BỊ CHẶN</h1>' +\n            '<p style=\"margin:0;font-size:14px;line-height:1.5\">Phát hiện DevTools / Inspector (' + reason + ').</p>' +\n            '</div></body>';\n        } catch(_){}\n      }\n\n      window.addEventListener('keydown', function(e){\n        const k = String(e.key || '').toUpperCase();\n        const cm = e.ctrlKey || e.metaKey;\n        if (\n          k === 'F12' ||\n          (cm && e.shiftKey && (k === 'I' || k === 'J' || k === 'C' || k === 'K')) ||\n          (cm && (k === 'U' || k === 'S')) ||\n          (e.metaKey && e.altKey && (k === 'I' || k === 'J' || k === 'C'))\n        ) {\n          e.preventDefault(); e.stopPropagation(); blockView('Shortcut'); return false;\n        }\n      }, true);\n\n      document.addEventListener('contextmenu', function(e){\n        e.preventDefault(); return false;\n      }, true);\n\n      function checkDevtools(){\n        try {\n          if (window.eruda || window.vConsole || window.__ERUDA || window._eruda) {\n            blockView('Eruda/vConsole'); return;\n          }\n          const hook = window.__REACT_DEVTOOLS_GLOBAL_HOOK__;\n          if (hook && hook.renderers && hook.renderers.size > 0) {\n            blockView('Hook'); return;\n          }\n          const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');\n          const wDiff = Math.abs((window.outerWidth || 0) - (window.innerWidth || 0));\n          const hDiff = Math.abs((window.outerHeight || 0) - (window.innerHeight || 0));\n          if (!isMobile && (wDiff > 170 || hDiff > 220)) {\n            blockView('Viewport'); return;\n          }\n          const bodyText = (document.body && document.body.innerText) || '';\n          if (\n            bodyText.indexOf('Elements') !== -1 &&\n            bodyText.indexOf('Console') !== -1 &&\n            bodyText.indexOf('Sources') !== -1 &&\n            bodyText.indexOf('Network') !== -1\n          ) {\n            blockView('InspectorUI'); return;\n          }\n          const hits = document.querySelectorAll('[id*=\"eruda\" i],[class*=\"eruda\" i],[id*=\"vconsole\" i],[class*=\"vconsole\" i],[id*=\"devtools\" i],[class*=\"devtools\" i]');\n          if (hits && hits.length > 0) {\n            blockView('Overlay'); return;\n          }\n        } catch(_){}\n      }\n\n      try {\n        const mo = new MutationObserver(function(muts){\n          for (let i = 0; i < muts.length; i++) {\n            const added = muts[i].addedNodes || [];\n            for (let j = 0; j < added.length; j++) {\n              const n = added[j];\n              if (!n || n.nodeType !== 1) continue;\n              const meta = ((n.id || '') + ' ' + (n.className || '')).toLowerCase();\n              if (meta.indexOf('eruda') !== -1 || meta.indexOf('vconsole') !== -1 || meta.indexOf('devtools') !== -1) {\n                blockView('Mutation'); return;\n              }\n            }\n          }\n        });\n        mo.observe(document.documentElement || document.body, { childList: true, subtree: true });\n      } catch(_){}\n\n      setInterval(checkDevtools, 1200);\n      window.addEventListener('resize', checkDevtools, { passive: true });\n      checkDevtools();\n    })();\n    const tok = window.__Z_TOK || (function(){try{return sessionStorage.getItem('z_tok')||'';}catch(_){return '';}})();\n    const aesB64 = window.__Z_AES || (function(){try{return sessionStorage.getItem('z_aes')||'';}catch(_){return '';}})();\n    const statusPill = document.getElementById('statusPill');\n    const accPill = document.getElementById('accPill');\n    const grid = document.getElementById('grid');\n    const openHist = new Set();\n    const histCache = new Map();\n\n    function b64ToBytes(b64){\n      if(!b64 || typeof b64 !== 'string') return new Uint8Array(0);\n      let s = b64.replace(/-/g, '+').replace(/_/g, '/').replace(/\\s+/g, '');\n      while(s.length % 4) s += '=';\n      const bin = atob(s);\n      const out = new Uint8Array(bin.length);\n      for(let i=0;i<bin.length;i++) out[i] = bin.charCodeAt(i);\n      return out;\n    }\n\n    async function decPayload(obj){\n      if(!obj || !obj.enc) return obj;\n      if(!aesB64) return { success: false, error: 'Thiếu AES key' };\n      const keyBytes = b64ToBytes(aesB64);\n      const iv = b64ToBytes(obj.iv);\n      const tag = b64ToBytes(obj.tag);\n      const cipher = b64ToBytes(obj.cipher);\n      const combined = new Uint8Array(cipher.length + tag.length);\n      combined.set(cipher, 0);\n      combined.set(tag, cipher.length);\n      const ck = await crypto.subtle.importKey('raw', keyBytes, {name:'AES-GCM'}, false, ['decrypt']);\n      const plain = await crypto.subtle.decrypt({name:'AES-GCM', iv}, ck, combined);\n      return JSON.parse(new TextDecoder().decode(plain));\n    }\n\n    async function fetchEnc(path){\n      const r = await fetch(path, { headers: { 'Authorization': 'Bearer ' + tok } });\n      if(r.status === 401){ logout(); throw new Error('Hết phiên'); }\n      const j = await r.json();\n      return decPayload(j);\n    }\n\n    function logout(){\n      window.__Z_TOK='';window.__Z_AES='';\n      try{sessionStorage.removeItem('z_tok');sessionStorage.removeItem('z_aes');}catch(_){}\n      location.href = '/';\n    }\n\n    function renderHistHtml(table){\n      const h = histCache.get(table);\n      if(!h || !Array.isArray(h.hands) || !h.hands.length) return '<div class=\"hist-box\">0 phiên đối soát</div>';\n      const validHands = h.hands.filter(item => item && item.van != null && item.du_doan_code && item.ket_qua_code && (item.dung === true || item.dung === false || item.dung === null));\n      if(!validHands.length) return '<div class=\"hist-box\">0 phiên đối soát</div>';\n      const rows = validHands.slice(0, 50).map(item => {\n        const st = item.dung === true ? '<span class=\"ok\">✅ ĐÚNG</span>' : (item.dung === false ? '<span class=\"bad\">❌ SAI</span>' : '<span class=\"tie\">➖ HOÀ</span>');\n        return '<div class=\"hist-item\"><span>#' + item.van + ' ' + item.du_doan_code + '→' + item.ket_qua_code + '</span>' + st + '</div>';\n      }).join('');\n      return '<div class=\"hist-box\"><div style=\"margin-bottom:4px;font-weight:900\">' + validHands.length + ' phiên đối soát (Chuỗi thắng: ' + (h.max_win_streak||0) + ')</div>' + rows + '</div>';\n    }\n\n    window.toggleHist = async function(table){\n      const key = String(table).toUpperCase();\n      if(openHist.has(key)) { openHist.delete(key); tick(false); return; }\n      openHist.add(key);\n      try {\n        const data = await fetchEnc('/api/history?table=' + encodeURIComponent(key) + '&_t=' + Date.now());\n        if(data && data.success) histCache.set(key, data);\n      } catch(_){}\n      tick(false);\n    };\n\n    async function tick(force){\n      try {\n        const q = force ? '?force=1&_t=' + Date.now() : '?_t=' + Date.now();\n        const [feed, sum] = await Promise.all([\n          fetchEnc('/api/dudoan' + q),\n          fetchEnc('/api/summary' + q)\n        ]);\n        const list = (feed && Array.isArray(feed.data)) ? feed.data : [];\n        statusPill.textContent = list.length + ' bàn hoạt động';\n        const ev = sum && typeof sum.totalEval === 'number' ? sum.totalEval : 0;\n        const ok = sum && typeof sum.totalCorrect === 'number' ? sum.totalCorrect : 0;\n        const accText = ev > 0 ? (Number(sum.avgAcc || 0).toFixed(2).replace(/\\.00$/, '') + '%') : '0%';\n        accPill.textContent = 'Tỷ lệ đúng thật: ' + accText + ' (' + ok + '/' + ev + ')';\n\n        grid.innerHTML = list.map(t => {\n          const isB = t.du_doan === 'BANKER';\n          const tbEv = typeof t.evaluated === 'number' ? t.evaluated : 0;\n          const tbOk = typeof t.correct === 'number' ? t.correct : 0;\n          const tbAccText = tbEv > 0 ? (Number(t.accuracy || 0).toFixed(2).replace(/\\.00$/, '') + '%') : '0%';\n          const hCount = typeof t.historyCount === 'number' ? t.historyCount : (Array.isArray(t.hands) ? t.hands.length : 0);\n          const isOpen = openHist.has(String(t.table).toUpperCase());\n          return '<div class=\"card\">'\n            + '<div class=\"top\"><span class=\"tb\">Bàn ' + t.table + '</span>'\n            + '<span class=\"pred ' + (isB ? 'B' : 'P') + '\">' + t.du_doan + '</span></div>'\n            + '<div class=\"meta\"><span>Tin cậy: ' + t.confidence + '%</span><span>Ván: ' + (t.round || '-') + '</span></div>'\n            + '<div class=\"acc-row\"><span>Tỷ lệ đúng thật:</span><span>' + tbAccText + ' (' + tbOk + '/' + tbEv + ')</span></div>'\n            + (t.lot_hoa ? '<span class=\"lot\">Cầu mạnh / Lót Hoà</span>' : '')\n            + '<button class=\"btn-hist\" onclick=\"toggleHist(\\'' + t.table + '\\')\">' + (isOpen ? 'Ẩn lịch sử' : (hCount > 0 ? (hCount + ' phiên đối soát') : '0 phiên đối soát')) + '</button>'\n            + (isOpen ? renderHistHtml(String(t.table).toUpperCase()) : '')\n            + '</div>';\n        }).join('');\n      } catch (e) {\n        statusPill.textContent = (e && e.message) ? e.message : 'Lỗi tải dữ liệu';\n      }\n    }\n\n    document.getElementById('btnRefresh').onclick = () => tick(true);\n    document.getElementById('btnLogout').onclick = logout;\n    tick(true);\n    setInterval(() => tick(false), 4500);\n    const st = document.createElement('style');\n    st.textContent = '.hist-badges,.badge-list,.history-chips,.pred-history,.api-history,.sub-hist{display:none!important}';\n    document.head.appendChild(st);\n  </script>\n</body>\n</html>";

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
  keys: new Map(),         // code -> { rec, fetchedAt }
  tokens: new Map(),       // tok  -> { rec, fetchedAt }
  adminSessions: new Map(),// tok  -> expMs
  realStore: new Map(),    // table -> { shoeId, lastHandCount, lastRound, lastSig, pending, history (unlimited in RAM) }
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
  return memDb.feedCache.list.length ? memDb.feedCache.list : [];
}

function cleanSides(raw) {
  return String(raw || '').toUpperCase().split('').filter((c) => c === 'B' || c === 'P' || c === 'T');
}

function ensureTableSeq(tableName, rawSides) {
  const seq = Array.isArray(rawSides) ? rawSides : [];
  return { seq, isFallback: false };
}

// ================== THUẬT TOÁN DỰ ĐOÁN (GIỮ NGUYÊN) ==================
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

function sigDecayMomentum(s) {
  if (s.length < 4) return null;
  const seg = s.slice(-24);
  let scoreB = 0, scoreP = 0, weightSum = 0;
  for (let i = 0; i < seg.length; i++) {
    const w = Math.pow(0.9, seg.length - 1 - i);
    weightSum += w;
    if (seg[i] === 'B') scoreB += w; else scoreP += w;
  }
  if (!weightSum) return null;
  const diff = (scoreB - scoreP) / weightSum;
  if (Math.abs(diff) < 0.08) return null;
  return { pick: diff > 0 ? 'B' : 'P', w: Math.min(1.4, Math.abs(diff) * 2.2) };
}

function sigAlternating(s) {
  if (s.length < 5) return null;
  const seg = s.slice(-8);
  let altHits = 0;
  for (let i = 1; i < seg.length; i++) {
    if (seg[i] !== seg[i - 1]) altHits++;
  }
  if (altHits >= seg.length - 2) {
    const last = seg[seg.length - 1];
    return { pick: last === 'B' ? 'P' : 'B', w: 1.35 };
  }
  return null;
}

function predictNextSignal(sides, histRec = null) {
  const s = sides.filter((c) => c !== 'T');
  const cands = [];
  const push = (x) => { if (x && x.w > 0) cands.push(x); };
  push(sigBet(s));
  [2, 3, 4, 5, 6].forEach((m) => push(sigPattern(s, m)));
  [1, 2, 3].forEach((o) => push(sigMarkov(s, o)));
  [20, 40, 80].forEach((w) => push(sigDrift(s, w)));
  push(sigDecayMomentum(s));
  push(sigAlternating(s));

  if (!cands.length) return { pick: s.length && s[s.length - 1] === 'B' ? 'P' : 'B', conf: 52, lot_hoa: false };
  let vB = 0, vP = 0;
  cands.forEach((c) => { if (c.pick === 'B') vB += c.w; else vP += c.w; });
  const tot = vB + vP;
  const pick = vB >= vP ? 'B' : 'P';
  let conf = tot > 0 ? Math.round(50 + Math.min(26, (Math.abs(vB - vP) / tot) * 48)) : 52;

  if (histRec && Array.isArray(histRec.history) && histRec.history.length >= 10) {
    const recent = histRec.history.slice(0, 20).filter((h) => h.dung === true || h.dung === false);
    if (recent.length >= 8) {
      const ok = recent.filter((h) => h.dung === true).length;
      const rate = ok / recent.length;
      if (rate >= 0.62) conf = Math.min(82, conf + 4);
      else if (rate <= 0.42) conf = Math.max(50, conf - 4);
    }
  }

  return { pick, conf, lot_hoa: isStrongPattern(sides, conf) };
}

async function loadTableHist(env, tableKey) {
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
  const safeOk = Number(correct) || 0; const safeEv = Math.max(0, Number(evaluated) || 0); const accuracy = safeEv > 0 ? Math.round((safeOk / safeEv) * 10000) / 100 : 0;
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
    const sig = predictNextSignal(sides, null);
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

  // Fast path: không đổi bàn, không đổi số ván, không đổi chuỗi cầu
  if (!shoeChanged && !countDropped && rec.pending && rec.lastHandCount === currentHandCount && rec.lastSig === sigStr) {
    return summarizeHist(rec, sides);
  }

  if (shoeChanged || countDropped) {
    // Sang shoe mới: chỉ reset pending & bộ đếm ván hiện tại, KHÔNG bơm lịch sử giả, giữ lịch sử đối soát thật
    rec.shoeId = currentShoe;
    rec.lastHandCount = currentHandCount;
    rec.lastRound = currentRound;
    rec.lastSig = sigStr;
    rec.pending = null;
  } else if (!rec.shoeId && currentShoe) {
    rec.shoeId = currentShoe;
  }

  // Đối soát thật khi có kết quả mới cho phiên đang chờ
  if (rec.pending && currentHandCount > rec.pending.atHandCount) {
    const settleIdx = Math.min(currentHandCount - 1, rec.pending.atHandCount);
    const actualCode = sides[settleIdx];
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
        dung,
        ts: Date.now()
      };
      const idx = rec.history.findIndex((h) => String(h.shoeId || '') === String(entry.shoeId) && Number(h.van) === Number(entry.van));
      if (idx >= 0) rec.history[idx] = entry;
      else rec.history.unshift(entry);
      // Không giới hạn độ dài rec.history, không ghi KV để tránh hết quota
    }
    rec.pending = null;
  }

  rec.lastHandCount = currentHandCount;
  rec.lastRound = currentRound;
  rec.lastSig = sigStr;

  const nextRound = currentRound + 1;
  if (currentHandCount > 0 && (!rec.pending || rec.pending.atHandCount !== currentHandCount)) {
    const sig = predictNextSignal(sides, rec);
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
    // Bỏ 100% lịch sử bơm từ API: chỉ lấy chuỗi ván thực tế (result/seq), không lấy row.history
    const rawSeq = row.result || row.seq || '';
    const { seq, isFallback } = ensureTableSeq(tName, cleanSides(rawSeq));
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
    const jsonStr = new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));
    return JSON.parse(jsonStr);
  } catch (_) {
    return null;
  }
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
  if (nowSec > Number(rec.expiresAt || 0)) return null;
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

function serveAsset(request, env, pathOrUrl) {
  if (!env || !env.ASSETS || typeof env.ASSETS.fetch !== 'function') {
    return jsonResp({ success: false, error: 'Not Found' }, 404, request);
  }
  const target = pathOrUrl instanceof Request ? pathOrUrl : new Request(pathOrUrl, request);
  return env.ASSETS.fetch(target);
}

// ================== TELEGRAM NOTI BOT (NO IP + 2 INLINE BUTTONS) ==================
async function notifyTelegramKeyActivation(env, request, keyRec, keyCode, isNewDevice, clientHost) {
  const botToken = String((env && (env.TELEGRAM_BOT_TOKEN || env.BOT_TOKEN)) || TELEGRAM_BOT_TOKEN_DEFAULT).trim();
  const adminId  = String((env && (env.TELEGRAM_ADMIN_ID || env.ADMIN_ID || env.TELEGRAM_CHAT_ID)) || TELEGRAM_ADMIN_ID_DEFAULT).trim();
  if (!botToken || !adminId) return;

  const expSec = Number(keyRec.expiresAt || 0);
  const expText = expSec > 0 ? new Date(expSec * 1000).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false }) : 'Không giới hạn';
  const devUsed = Array.isArray(keyRec.devices) ? keyRec.devices.length : 1;
  const devLimit = Number(keyRec.maxDevices || 1);
  const maskedKey = keyCode.length <= 6 ? keyCode : `${keyCode.slice(0, 3)}***${keyCode.slice(-3)}`;
  const nowVn = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false });
  const reqUrl = new URL(request.url);
  const host = normalizeHost(clientHost || reqUrl.hostname);
  const webUrl = host ? `https://${host}` : reqUrl.origin;

  const text = [
    'Kích Hoạt Key Thành Công✅',
    '━━━━━━━━━━━━━━━━━━━━',
    `🔑 Key: <code>${maskedKey}</code> (${isNewDevice ? 'Thiết bị mới' : 'Đăng nhập lại'})`,
    `🌐 Web: <code>${webUrl}</code>`,
    `Hạn Sử Dụng 🗓️: <b>${expText}</b>`,
    `Giới Hạn Thiết Bị 💻 : <b>${devUsed}/${devLimit}</b>`,
    `🕒 Thời gian: ${nowVn}`,
    '🛡️ Trạng thái: <b>ACTIVE • VERIFIED</b>'
  ].join('\n');

  const replyMarkup = {
    inline_keyboard: [
      [
        { text: '🟢 Mở Web', url: webUrl },
        { text: '🔵 Hỗ trợ', url: SUPPORT_URL }
      ]
    ]
  };

  await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: adminId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      reply_markup: replyMarkup
    })
  }).catch(() => {});
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const adminUser = (env && env.ADMIN_USER) || 'admin';
    const adminPass = (env && env.ADMIN_PASS) || 'admin123';
    const secret = (env && env.MASTER_KEY_SECRET) || 'TRYCLOUDFLARE_DEFAULT_SECRET';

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
      return new Response(ADMIN_HTML, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store'
        }
      });
    }

    if (pathname === '/' || pathname === '/index.html') {
      return new Response(LOGIN_HTML, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store'
        }
      });
    }

    if (pathname === '/app-core') {
      const auth = await verifyClientToken(request, env);
      if (!auth) return new Response('Unauthorized', { status: 401 });
      const aesKey = toBase64(await deriveSessionKeyBytes(auth.token, secret));
      const bootScript = '<script>window.__Z_TOK=' + JSON.stringify(auth.token) + ';window.__Z_AES=' + JSON.stringify(aesKey) + ';</script>';
      const html = APP_HTML.replace('<script>', bootScript);
      return new Response(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Worker-Version': 'v18-full-v4'
        }
      });
    }

    if (pathname === '/health') {
      const list = await fetchUpstreamFeed(env, false);
      return jsonResp({
        status: 'ok',
        runtime: 'trycloudflare-worker',
        version: 'v18-real-no-injected-hist',
        historyLimit: 'unlimited',
        kv: !!getKv(env),
        tables: list.length
      }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/login') {
      if (!allowRate(request, 'adm_login', 15, 60)) return jsonResp({ success: false, error: 'Quá nhiều lần thử' }, 429, request);
      const body = await request.json().catch(() => ({}));
      if (String(body.username || '').trim() !== adminUser || String(body.password || '') !== adminPass) {
        return jsonResp({ success: false, error: 'Sai tài khoản hoặc mật khẩu admin' }, 401, request);
      }
      const expMs = Date.now() + 12 * 3600 * 1000;
      const adminToken = await createStatelessToken('ADM', { u: adminUser, exp: expMs }, secret);
      memDb.adminSessions.set(adminToken, expMs);
      return jsonResp({ success: true, adminToken, domain: normalizeHost(url.hostname) }, 200, request);
    }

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
          key: k.key, domain: k.domain, durationHours: k.durationHours || Math.round((k.durationDays || 1) * 24),
          durationDays: k.durationDays, maxDevices: k.maxDevices, devicesCount: (k.devices || []).length,
          expiresAt: k.expiresAt, revoked: !!k.revoked
        });
      }
      for (const [, entry] of memDb.keys.entries()) {
        const k = entry && entry.rec;
        if (!k || seen.has(k.key)) continue;
        seen.add(k.key);
        keys.push({
          key: k.key, domain: k.domain, durationHours: k.durationHours || Math.round((k.durationDays || 1) * 24),
          durationDays: k.durationDays, maxDevices: k.maxDevices, devicesCount: (k.devices || []).length,
          expiresAt: k.expiresAt, revoked: !!k.revoked
        });
      }
      return jsonResp({ success: true, kvBound: !!getKv(env), keys }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/keys') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
      const body = await request.json().catch(() => ({}));
      const domain = normalizeHost(body.domain || '*');
      const rawHours = Number(body.durationHours || 0);
      const durationHours = rawHours > 0 ? Math.max(1, Math.min(8760, rawHours)) : Math.max(1, Math.min(365, Number(body.durationDays || 1))) * 24;
      const durationSec = Math.floor(durationHours * 3600);
      const durationDays = Math.round((durationHours / 24) * 100) / 100;
      const maxDevices = Math.max(1, Math.min(50, Number(body.maxDevices || 1)));
      const keyCode = String(body.key || '').trim().toUpperCase() || ('ZEUSS-' + randomHex(4).toUpperCase());
      const nowSec = Math.floor(Date.now() / 1000);
      const rec = {
        key: keyCode,
        domain: domain || '*',
        durationHours,
        durationDays,
        maxDevices,
        devices: [],
        expiresAt: nowSec + durationSec,
        revoked: false
      };
      memDb.keys.set(keyCode, { rec, fetchedAt: Date.now() });
      memDb.keysListCache.t = 0;
      memDb.keysListCache.names = null;
      const kv = getKv(env);
      let kvPersisted = false;
      if (kv) {
        try {
          await kv.put('key:' + keyCode, JSON.stringify(rec), { expirationTtl: Math.max(60, durationSec + 60) });
          kvPersisted = true;
        } catch (e) {
          return jsonResp({ success: false, error: 'Lỗi ghi KV: ' + (e && e.message ? e.message : 'kv.put failed') }, 500, request);
        }
      }
      return jsonResp({ success: true, kvPersisted, key: rec }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/keys/revoke') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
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

    if (request.method === 'POST' && pathname === '/api/admin/keys/unrevoke') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
      const body = await request.json().catch(() => ({}));
      const keyCode = String(body.key || '').trim().toUpperCase();
      const rec = await getKeyRecord(env, keyCode, true);
      if (!rec) return jsonResp({ success: false, error: 'Không tìm thấy key' }, 404, request);
      rec.revoked = false;
      memDb.keys.set(keyCode, { rec, fetchedAt: Date.now() });
      const ttl = Math.max(60, Number(rec.expiresAt || 0) - Math.floor(Date.now() / 1000));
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
      memDb.keys.set(keyCode, { rec, fetchedAt: Date.now() });
      const ttl = Math.max(60, Number(rec.expiresAt || 0) - Math.floor(Date.now() / 1000));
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
      const nowSec = Math.floor(Date.now() / 1000);
      const base = Math.max(nowSec, Number(rec.expiresAt || nowSec));
      rec.expiresAt = base + addSec;
      rec.durationHours = Number(rec.durationHours || 24) + Math.round(addSec / 3600);
      rec.durationDays = Math.round((rec.durationHours / 24) * 100) / 100;
      memDb.keys.set(keyCode, { rec, fetchedAt: Date.now() });
      await kvPutJson(env, 'key:' + keyCode, rec, Math.max(60, rec.expiresAt - nowSec));
      return jsonResp({ success: true, key: rec }, 200, request);
    }

    if (request.method === 'POST' && pathname === '/api/admin/history/reset') {
      if (!(await verifyAdmin(request, env))) return jsonResp({ success: false, error: 'Chưa đăng nhập admin' }, 401, request);
      memDb.realStore.clear();
      memDb.allDataCache.t = 0;
      return jsonResp({ success: true, message: 'Đã xóa lịch sử đối soát' }, 200, request);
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
      if (ctx && typeof ctx.waitUntil === 'function') {
        ctx.waitUntil(notifyTelegramKeyActivation(env, request, keyRec, keyCode, isNewDevice, clientHost));
      } else {
        await notifyTelegramKeyActivation(env, request, keyRec, keyCode, isNewDevice, clientHost);
      }
      const tokRec = { key: keyCode, domain: keyRec.domain || '*', expiresAt: Number(keyRec.expiresAt) };
      const token = await createStatelessToken('TOK', tokRec, secret);
      const aesKey = toBase64(await deriveSessionKeyBytes(token, secret));
      memDb.tokens.set(token, { rec: tokRec, fetchedAt: Date.now() });
      return jsonResp({
        success: true, token, aesKey,
        domain: keyRec.domain, durationHours: keyRec.durationHours, durationDays: keyRec.durationDays,
        maxDevices: keyRec.maxDevices, expiresAt: keyRec.expiresAt
      }, 200, request);
    }

    if (request.method === 'GET' && (pathname === '/auth' || pathname === '/g/auth' || pathname === '/g/token')) {
      return jsonResp({ success: false, error: 'Use POST /g/auth with key' }, 405, request);
    }

    if (pathname === '/feed' || pathname === '/g/feed') {
      const auth = await verifyClientToken(request, env);
      if (!auth) return jsonResp({ success: false, error: 'Unauthorized' }, 401, request);
      const force = url.searchParams.get('force') === '1';
      const allData = await buildAllData(env, ctx, force);
      return jsonResp(await encryptAesGcm({
        success: true, source: 'live',
        data: allData.map((x) => ({
          table: x.table, result: x.result, shoeId: x.shoeId, round: x.round, isFallback: false,
          du_doan: (x.built.next && x.built.next.pick === 'B') ? 'BANKER' : 'PLAYER',
          confidence: x.built.next ? x.built.next.conf : 0,
          lot_hoa: !!(x.built.next && x.built.next.lot_hoa),
          pending_round: x.built.next ? x.built.next.round : null,
          accuracy: x.built.accuracy,
          correct: x.built.correct,
          wrong: x.built.wrong,
          evaluated: x.built.evaluated,
          max_win_streak: x.built.max_win_streak,
          historyCount: x.built.hands.length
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
        success: true, totalTables, totalEval, totalCorrect, totalWrong, avgAcc, strongTables
      }, auth.token, secret), 200, request);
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
            table: x.table, result: x.result, shoeId: x.shoeId, round: x.round, isFallback: false,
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
            next_prediction: { du_doan: (x.built.next && x.built.next.pick === 'B') ? 'BANKER' : 'PLAYER', code: x.built.next.pick, conf: x.built.next.conf, lot_hoa: !!x.built.next.lot_hoa },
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
              next_prediction: { du_doan: (x.built.next && x.built.next.pick === 'B') ? 'BANKER' : 'PLAYER', code: x.built.next.pick, conf: x.built.next.conf, lot_hoa: !!x.built.next.lot_hoa },
              accuracy: x.built.accuracy, correct: x.built.correct, wrong: x.built.wrong, evaluated_hands: x.built.evaluated
            }))
          }, tok, secret), 200, request);
        }
        const found = allData.find((x) => x.table.toUpperCase() === String(tb).toUpperCase());
        if (!found) return jsonResp(await encryptAesGcm({ success: false, error: 'Không có bàn ' + tb }, tok, secret), 200, request);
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

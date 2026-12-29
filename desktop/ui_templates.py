DESKTOP_HTML = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>CampusInk Desktop Station</title>
<style>
  :root {
    --bg: #05070D;
    --card: #0B1020;
    --border: rgba(191,200,214,0.16);
    --cyan: #00E5FF;
    --blue: #2563FF;
    --green: #22E6A1;
    --amber: #FBBF24;
    --text: #F5F7FA;
    --muted: #BFC8D6;
  }
  * { box-sizing: border-box; font-family: "Segoe UI", system-ui, -apple-system, sans-serif; }
  body { margin: 0; background: var(--bg); color: var(--text); padding: 20px; }
  .topbar { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); padding-bottom: 14px; margin-bottom: 20px; }
  .brand { display: flex; align-items: center; gap: 10px; font-size: 20px; font-weight: 700; }
  .brand img { width: 34px; height: 34px; border-radius: 8px; display: block; }
  .brand span { color: var(--cyan); }
  .badge { background: rgba(34,230,161,0.14); color: var(--green); border: 1px solid rgba(34,230,161,0.35); padding: 5px 12px; border-radius: 999px; font-size: 12px; font-weight: 600; }
  .badge.warn { background: rgba(251,191,36,0.14); color: var(--amber); border-color: rgba(251,191,36,0.35); }
  .badge.err { background: rgba(248,113,113,0.14); color: #FCA5A5; border-color: rgba(248,113,113,0.45); }
  .grid { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 18px; }
  .card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 18px; }
  h2 { margin: 0 0 12px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--cyan); }
  select, input, button { font-size: 13px; border-radius: 10px; }
  select, input { width: 100%; background: #05070D; color: var(--text); border: 1px solid var(--border); padding: 9px 12px; margin-bottom: 10px; }
  .diag { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .diag-item { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 10px; padding: 9px 11px; }
  .diag-label { font-size: 11px; color: var(--muted); }
  .diag-val { font-size: 13px; font-weight: 600; margin-top: 2px; }
  .qr-box { display: flex; flex-direction: column; align-items: center; text-align: center; }
  .qr-frame { background: #F5F7FA; padding: 12px; border-radius: 14px; margin: 8px 0; }
  .qr-frame img { width: 200px; height: 200px; display: block; }
  .url-pill { background: #05070D; border: 1px solid var(--border); padding: 7px 11px; border-radius: 8px; font-family: Consolas, monospace; font-size: 11px; color: var(--cyan); word-break: break-all; margin: 6px 0 8px; width: 100%; }
  .btn-row { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; margin-top: 6px; }
  button { cursor: pointer; border: 1px solid var(--border); background: rgba(255,255,255,0.06); color: var(--text); padding: 8px 13px; font-weight: 600; transition: 0.15s; }
  button:hover { border-color: var(--cyan); }
  button.primary { background: var(--blue); border-color: var(--blue); }
  .relay-bar { display: flex; gap: 8px; width: 100%; margin-top: 10px; }
  .relay-bar input { margin-bottom: 0; flex: 1; font-size: 12px; }
  .queue { margin-top: 18px; }
  .job-row { display: flex; justify-content: space-between; align-items: center; padding: 9px 12px; background: rgba(255,255,255,0.03); border-radius: 10px; margin-top: 6px; font-size: 12px; }
  .status-done { color: var(--green); font-weight: 600; }
  .status-err { color: #F87171; font-weight: 600; }
  .note { font-size: 11px; color: var(--muted); margin-top: 8px; line-height: 1.45; }
</style>
</head>
<body>
  <div class="topbar">
    <div class="brand"><img src="__LOGO_DATA_URI__" alt="CampusInk" /><div>Campus<span>Ink</span> Desktop Station</div></div>
    <div class="badge err" id="stationBadge">Checking Printer...</div>
  </div>

  <div class="grid">
    <div class="card">
      <h2>Connected Printer &amp; Diagnostics</h2>
      <select id="printerSelect" onchange="selectPrinter()"></select>
      <label style="display:flex; align-items:center; gap:8px; font-size:12px; color:var(--muted); margin:-2px 0 12px; cursor:pointer;">
        <input type="checkbox" id="includeVirtual" onchange="toggleVirtual()" style="width:auto; margin:0;" />
        <span>Include virtual printers (PDF / OneNote)</span>
      </label>
      <div class="diag">
        <div class="diag-item"><div class="diag-label">Status</div><div class="diag-val" id="dStatus">—</div></div>
        <div class="diag-item"><div class="diag-label">Connection</div><div class="diag-val" id="dConn">—</div></div>
        <div class="diag-item"><div class="diag-label">Color Support</div><div class="diag-val" id="dColor">—</div></div>
        <div class="diag-item"><div class="diag-label">Duplex</div><div class="diag-val" id="dDuplex">—</div></div>
        <div class="diag-item"><div class="diag-label">QR Mode</div><div class="diag-val" id="dMode">—</div></div>
        <div class="diag-item"><div class="diag-label">Session Cleanup</div><div class="diag-val" style="color:var(--green)">Auto-Delete On</div></div>
      </div>
      <div class="btn-row" style="justify-content:flex-start; margin-top:14px;">
        <button onclick="refreshPrinters()">Refresh Printers</button>
        <button onclick="openMobileLocal()">Test Upload on This PC</button>
      </div>
      <p class="note">When Global Cloud Relay is connected, ANY smartphone on ANY Wi-Fi or 4G/5G mobile data can scan the QR and print immediately without sharing a hotspot.</p>
    </div>

    <div class="card qr-box">
      <h2>Scan From Any Smartphone</h2>
      <div class="qr-frame"><img id="qrImg" alt="Session QR Code" /></div>
      <div class="url-pill" id="sessionUrl">Loading...</div>
      <div style="font-size:12px; color:var(--muted);">Session resets in <b id="timer" style="color:var(--cyan)">10:00</b> • Mode: <b id="relayText" style="color:var(--green)">Checking...</b></div>
      <div class="btn-row">
        <button class="primary" onclick="refreshSession()">Refresh Session QR</button>
        <button onclick="copyUrl()">Copy URL</button>
      </div>
      <div class="relay-bar">
        <input type="text" id="relayUrlInput" placeholder="https://your-render-app.onrender.com" />
        <button onclick="saveRelayUrl()">Set Relay</button>
      </div>
    </div>
  </div>

  <div class="card queue">
    <h2>Live Print Queue &amp; Session Activity</h2>
    <div id="jobsList"><div class="note">Waiting for mobile uploads...</div></div>
  </div>

<script>
let state = null;
let relayInputInit = false;
async function loadState() {
  const res = await fetch('/api/desktop/state');
  state = await res.json();
  renderState();
}
function renderState() {
  if (!state) return;
  const sel = document.getElementById('printerSelect');
  const badge = document.getElementById('stationBadge');
  document.getElementById('includeVirtual').checked = Boolean(state.includeVirtual);

  const connected = state.connectedPrinters || [];
  if (!connected.length) {
    sel.innerHTML = '<option value="">No Printer Connected (Plug in USB Cable)</option>';
    sel.disabled = true;
    badge.textContent = 'No Printer Connected';
    badge.className = 'badge err';
    document.getElementById('dStatus').textContent = 'No Printer Connected';
    document.getElementById('dStatus').style.color = '#FCA5A5';
    document.getElementById('dConn').textContent = 'Plug in USB Cable';
    document.getElementById('dColor').textContent = '—';
    document.getElementById('dDuplex').textContent = '—';
  } else {
    sel.disabled = false;
    sel.innerHTML = connected.map(p => `<option value="${p.name}" ${p.name === state.selectedPrinter ? 'selected' : ''}>${p.name} (${p.connection})</option>`).join('');
    const active = connected.find(p => p.name === state.selectedPrinter) || connected[0];
    badge.textContent = state.relayConnected ? 'Ready • ' + active.name : 'Connected: ' + active.name;
    badge.className = 'badge';
    document.getElementById('dStatus').textContent = active.status;
    document.getElementById('dStatus').style.color = '#22E6A1';
    document.getElementById('dConn').textContent = active.connection;
    document.getElementById('dColor').textContent = active.supportsColor ? 'Available' : 'Mono Only';
    document.getElementById('dDuplex').textContent = active.supportsDuplex ? 'Supported' : 'Manual';
  }
  document.getElementById('dMode').textContent = state.relayConnected ? 'Global HTTPS' : 'Local Wi-Fi';
  document.getElementById('relayText').textContent = state.relayStatus;
  if (!relayInputInit) {
    document.getElementById('relayUrlInput').value = state.relayUrl || '';
    relayInputInit = true;
  }

  document.getElementById('qrImg').src = '/api/qr.png?t=' + encodeURIComponent(state.mobileUrl);
  document.getElementById('sessionUrl').textContent = state.mobileUrl;
  const mins = Math.floor(state.secondsRemaining / 60);
  const secs = String(state.secondsRemaining % 60).padStart(2, '0');
  document.getElementById('timer').textContent = `${mins}:${secs}`;

  const jobsEl = document.getElementById('jobsList');
  if (!state.jobs.length) {
    jobsEl.innerHTML = '<div class="note">No jobs in this session yet. Scan the QR code from any smartphone to upload PDF, JPG, or PNG files.</div>';
  } else {
    jobsEl.innerHTML = state.jobs.map(j => `
      <div class="job-row">
        <div><b>${j.filename}</b> • ${j.printer} (${j.pages}p × ${j.copies})</div>
        <div class="${j.status === 'Error' ? 'status-err' : 'status-done'}">${j.status}${j.detail ? ' — ' + j.detail : ''}</div>
      </div>
    `).join('');
  }
}
async function selectPrinter() {
  const name = document.getElementById('printerSelect').value;
  await fetch('/api/desktop/select-printer', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ printer: name }) });
  loadState();
}
async function toggleVirtual() {
  const checked = document.getElementById('includeVirtual').checked;
  await fetch('/api/desktop/toggle-virtual', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ includeVirtual: checked }) });
  loadState();
}
async function refreshPrinters() {
  await fetch('/api/desktop/refresh-printers', { method: 'POST' });
  loadState();
}
async function refreshSession() {
  await fetch('/api/desktop/refresh-session', { method: 'POST' });
  loadState();
}
async function saveRelayUrl() {
  const url = document.getElementById('relayUrlInput').value.trim();
  await fetch('/api/desktop/set-relay', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ relayUrl: url }) });
  loadState();
}
function copyUrl() {
  if (state) navigator.clipboard?.writeText(state.mobileUrl);
}
function openMobileLocal() {
  if (state) window.open('/s/' + state.token, '_blank');
}
loadState();
setInterval(loadState, 1500);
</script>
</body>
</html>
"""

MOBILE_HTML = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
<title>CampusInk Mobile Print</title>
<style>
  :root { --bg:#05070D; --card:#0B1020; --cyan:#00E5FF; --blue:#2563FF; --green:#22E6A1; --text:#F5F7FA; --muted:#BFC8D6; }
  * { box-sizing:border-box; font-family: system-ui, -apple-system, sans-serif; }
  body { margin:0; background:var(--bg); color:var(--text); padding:16px; max-width:540px; margin-inline:auto; }
  .header { display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; }
  .brand { font-size:20px; font-weight:800; display:flex; align-items:center; gap:9px; }
  .brand img { width:32px; height:32px; border-radius:8px; display:block; }
  .brand span { color:var(--cyan); }
  .pill { background:rgba(34,230,161,0.16); color:var(--green); padding:4px 10px; border-radius:999px; font-size:11px; font-weight:600; }
  .pill.err { background:rgba(248,113,113,0.16); color:#FCA5A5; border:1px solid rgba(248,113,113,0.4); }
  .card { background:var(--card); border:1px solid rgba(191,200,214,0.16); border-radius:16px; padding:16px; margin-bottom:14px; }
  label { display:block; font-size:12px; color:var(--muted); margin-bottom:5px; }
  select, input[type="number"], input[type="text"] { width:100%; background:#05070D; color:var(--text); border:1px solid rgba(191,200,214,0.2); border-radius:10px; padding:10px; font-size:14px; margin-bottom:10px; }
  .upload-box { border:2px dashed rgba(0,229,255,0.45); border-radius:14px; padding:22px 14px; text-align:center; background:rgba(0,229,255,0.05); cursor:pointer; }
  .upload-box input { display:none; }
  .grid2 { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
  .file-item { background:rgba(255,255,255,0.04); padding:8px 10px; border-radius:10px; font-size:12px; margin-top:6px; display:flex; justify-content:space-between; align-items:center; gap:8px; }
  .file-meta { display:flex; align-items:center; gap:8px; flex:1; min-width:0; }
  .file-name { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .file-size { color:var(--muted); font-size:11px; white-space:nowrap; }
  .file-remove { background:rgba(248,113,113,0.16); color:#FCA5A5; border:1px solid rgba(248,113,113,0.38); border-radius:8px; padding:4px 9px; font-size:11px; font-weight:700; cursor:pointer; white-space:nowrap; }
  .file-remove:hover { background:rgba(248,113,113,0.28); }
  .clear-all-row { display:flex; justify-content:flex-end; margin-top:8px; }
  .clear-all-btn { background:transparent; color:#FCA5A5; border:1px solid rgba(248,113,113,0.35); border-radius:8px; padding:4px 10px; font-size:11px; font-weight:600; cursor:pointer; }
  .print-btn { width:100%; background:var(--blue); color:var(--text); border:none; border-radius:14px; padding:15px; font-size:16px; font-weight:700; cursor:pointer; }
  .print-btn:disabled { opacity:0.5; }
  .preview-btn { width:100%; background:rgba(0,229,255,0.12); color:var(--cyan); border:1px solid rgba(0,229,255,0.45); border-radius:14px; padding:13px; font-size:14px; font-weight:700; cursor:pointer; margin-bottom:10px; }
  .preview-btn:disabled { opacity:0.45; }
  .preview-tabs { display:flex; gap:6px; overflow-x:auto; margin-bottom:10px; padding-bottom:2px; }
  .preview-tab { background:rgba(255,255,255,0.06); color:var(--muted); border:1px solid rgba(191,200,214,0.2); border-radius:999px; padding:5px 11px; font-size:11px; white-space:nowrap; cursor:pointer; }
  .preview-tab.active { background:rgba(0,229,255,0.18); color:var(--cyan); border-color:rgba(0,229,255,0.55); font-weight:600; }
  .sheet-stage { background:#05070D; border:1px solid rgba(191,200,214,0.14); border-radius:14px; padding:16px; display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:280px; position:relative; gap:10px; }
  .sheet-size-badge { background:rgba(0,229,255,0.14); color:var(--cyan); border:1px solid rgba(0,229,255,0.35); border-radius:999px; padding:3px 10px; font-size:11px; font-weight:700; letter-spacing:0.02em; }
  .sheet-scale-box { display:flex; align-items:center; justify-content:center; width:100%; height:260px; background-image:radial-gradient(rgba(191,200,214,0.12) 1px, transparent 1px); background-size:14px 14px; border-radius:10px; border:1px dashed rgba(191,200,214,0.18); padding:10px; }
  .sheet-wrap { position:relative; background:#FFFFFF; border-radius:3px; box-shadow:0 12px 32px rgba(0,0,0,0.6); overflow:hidden; transition:width 0.25s ease, height 0.25s ease; }
  .sheet-wrap img { display:block; width:100%; height:100%; object-fit:contain; }
  .modal-scale-box { display:flex; align-items:center; justify-content:center; width:min(90vw, 520px); height:min(62vh, 520px); background-image:radial-gradient(rgba(191,200,214,0.14) 1px, transparent 1px); background-size:16px 16px; border-radius:12px; border:1px dashed rgba(191,200,214,0.22); padding:14px; }
  .modal-scale-box .sheet-wrap img { max-width:none; max-height:none; }
  .margin-guide { position:absolute; pointer-events:none; border:1px dashed rgba(37,99,255,0.5); border-radius:1px; }
  .preview-nav { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:10px; }
  .preview-nav button { background:rgba(255,255,255,0.06); color:var(--text); border:1px solid rgba(191,200,214,0.2); border-radius:10px; padding:7px 12px; font-size:12px; font-weight:600; cursor:pointer; }
  .preview-nav button:disabled { opacity:0.35; cursor:default; }
  .preview-meta { font-size:11px; color:var(--muted); text-align:center; margin-top:8px; line-height:1.45; }
  .preview-meta b { color:var(--cyan); }
  .modal-bg { position:fixed; inset:0; background:rgba(5,7,13,0.92); backdrop-filter:blur(8px); display:none; flex-direction:column; z-index:999; padding:16px; }
  .modal-bg.open { display:flex; }
  .modal-top { display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; }
  .modal-body { flex:1; overflow:auto; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:8px; }
  .modal-body img { max-width:100%; max-height:72vh; background:#fff; border-radius:6px; box-shadow:0 16px 48px rgba(0,0,0,0.65); }
  .modal-actions { display:flex; gap:10px; margin-top:12px; }
  .modal-actions button { flex:1; padding:13px; border-radius:12px; font-size:14px; font-weight:700; cursor:pointer; border:none; }
  .status { margin-top:12px; font-size:13px; padding:12px; border-radius:12px; display:none; }
  .status.ok { display:block; background:rgba(34,230,161,0.15); color:var(--green); border:1px solid rgba(34,230,161,0.35); }
  .status.err { display:block; background:rgba(248,113,113,0.15); color:#FCA5A5; border:1px solid rgba(248,113,113,0.35); }
</style>
</head>
<body>
  <div class="header">
    <div class="brand"><img src="__LOGO_DATA_URI__" alt="CampusInk" /><div>Campus<span>Ink</span></div></div>
    <div class="pill" id="connPill">Checking...</div>
  </div>

  <div class="card">
    <div style="font-size:11px; color:var(--muted);">ACTIVE PRINTER (AUTO-DETECTED USB)</div>
    <div style="font-size:15px; font-weight:700; margin-top:4px;" id="printerTitle">__PRINTER_NAME__</div>
    <select id="mobilePrinterSelect" style="margin-top:8px; margin-bottom:0; display:none;" onchange="onMobilePrinterPick()"></select>
    <div id="noPrinterWarn" style="display:none; margin-top:8px; font-size:12px; color:#FCA5A5;">No printer USB cable detected. Please connect your printer to the laptop and it will appear here automatically.</div>
  </div>

  <div class="card">
    <label>1. Upload Documents (PDF, Word, Excel, PPT, Images, Text)</label>
    <label class="upload-box">
      <input type="file" id="fileInput" multiple accept=".pdf,.doc,.docx,.rtf,.odt,.xls,.xlsx,.csv,.ppt,.pptx,.txt,.md,.log,.json,.xml,.html,.htm,.jpg,.jpeg,.png,.webp,.bmp,.tif,.tiff,.gif,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/plain,image/*" onchange="onFilesChanged()" />
      <div style="font-weight:700; color:var(--cyan);">Tap to Choose Files</div>
      <div style="font-size:11px; color:var(--muted); margin-top:4px;">PDF • Word (.docx/.doc) • Excel (.xlsx) • PPT (.pptx) • TXT/CSV • JPG/PNG/WebP/BMP/TIFF/GIF</div>
    </label>
    <div id="fileList"></div>
  </div>

  <div class="card">
    <label>2. Print Settings</label>
    <div class="grid2">
      <div>
        <label>Paper Size</label>
        <select id="paperSize" onchange="schedulePreview()">
          <option value="A4">A4</option>
          <option value="A3">A3</option>
          <option value="A5">A5</option>
          <option value="B4">B4</option>
          <option value="B5">B5</option>
          <option value="Executive">Executive</option>
          <option value="L35x5">L, 3.5×5 inch</option>
          <option value="Ledger">Ledger</option>
          <option value="Legal">Legal</option>
          <option value="Letter">Letter</option>
          <option value="4x6">Photo, 4×6 inch</option>
        </select>
      </div>
      <div>
        <label>Orientation</label>
        <select id="orientation" onchange="schedulePreview()">
          <option value="portrait">Portrait</option>
          <option value="landscape">Landscape</option>
          <option value="auto">Auto-Rotate</option>
        </select>
      </div>
      <div>
        <label>Color Mode</label>
        <select id="colorMode" onchange="schedulePreview()"><option value="color">Color</option><option value="bw">Black &amp; White</option></select>
      </div>
      <div>
        <label>Copies</label>
        <input type="number" id="copies" value="1" min="1" max="50" oninput="schedulePreview()" />
      </div>
      <div>
        <label>Page Range</label>
        <select id="pageRangeType" onchange="toggleCustomRange(); schedulePreview();">
          <option value="all">All</option>
          <option value="odd">Odd</option>
          <option value="even">Even</option>
          <option value="selected">Selected</option>
          <option value="custom">Range</option>
        </select>
      </div>
      <div>
        <label>Double-Sided Printing</label>
        <select id="duplex" onchange="schedulePreview()">
          <option value="off">One side only</option>
          <option value="long">Both sides (Long-Edge)</option>
          <option value="short">Both sides (Short-Edge)</option>
          <option value="manual">Manually</option>
        </select>
      </div>
    </div>
    <div id="customRangeWrap" style="display:none;">
      <label id="customRangeLabel">Custom Pages (e.g. 1-3,5)</label>
      <input type="text" id="customRange" placeholder="1-3,5" oninput="schedulePreview()" />
    </div>

    <details style="margin-top:8px; border-top:1px solid rgba(191,200,214,0.14); padding-top:10px;">
      <summary style="font-size:12px; font-weight:700; color:var(--cyan); cursor:pointer; margin-bottom:10px;">More Print Options (Multi-Page, Position, Scaling, Margins, Output Mode)</summary>
      <div class="grid2">
        <div>
          <label>Multi-Page Printing</label>
          <select id="multiPageMode" onchange="toggleMultiPage(); schedulePreview();">
            <option value="single">Singly</option>
            <option value="multiple">Multiple</option>
            <option value="poster">Poster (2×2 Tile)</option>
            <option value="booklet">Booklet</option>
          </select>
        </div>
        <div id="nupWrap" style="display:none;">
          <label>Pages per Sheet</label>
          <select id="pagesPerSheet" onchange="schedulePreview()">
            <option value="2">2 pages / sheet</option>
            <option value="4">4 pages / sheet</option>
            <option value="6">6 pages / sheet</option>
            <option value="9">9 pages / sheet</option>
          </select>
        </div>
        <div>
          <label>Page Scaling</label>
          <select id="scaleMode" onchange="toggleCustomScale(); schedulePreview();">
            <option value="fit">Scale to fit</option>
            <option value="shrink">Shrink to fit</option>
            <option value="actual">Actual size</option>
            <option value="fill">Fill / Cover</option>
            <option value="custom">Custom scaling</option>
          </select>
        </div>
        <div id="customScaleWrap" style="display:none; grid-column:span 2;">
          <label>Custom Scale % (25–200)</label>
          <input type="number" id="scalePercent" value="100" min="25" max="200" oninput="schedulePreview()" />
        </div>
        <div>
          <label>Margins</label>
          <select id="margins" onchange="schedulePreview()">
            <option value="normal">Normal margins</option>
            <option value="printable">By printable area</option>
            <option value="narrow">Narrow margins</option>
            <option value="wide">Wide margins</option>
            <option value="none">No margins</option>
          </select>
        </div>
        <div>
          <label>Position</label>
          <select id="position" onchange="schedulePreview()">
            <option value="center">Center</option>
            <option value="top-left">Top left</option>
            <option value="top-middle">Top middle</option>
            <option value="top-right">Top right</option>
            <option value="middle-left">Middle left</option>
            <option value="middle-right">Middle right</option>
            <option value="bottom-left">Bottom left</option>
            <option value="bottom-middle">Bottom middle</option>
            <option value="bottom-right">Bottom right</option>
          </select>
        </div>
        <div>
          <label>Output Mode</label>
          <select id="quality">
            <option value="draft">Draft</option>
            <option value="normal" selected>Normal</option>
            <option value="high">High</option>
          </select>
        </div>
        <div>
          <label>Paper Tray / Source</label>
          <select id="paperSource">
            <option value="auto">Auto Select</option>
            <option value="main">Main Tray</option>
            <option value="manual">Manual Feed</option>
            <option value="envelope">Envelope Feed</option>
          </select>
        </div>
        <div>
          <label>Brightness (<span id="bVal">0</span>%)</label>
          <input type="range" id="brightness" min="-50" max="50" value="0" oninput="document.getElementById('bVal').textContent=this.value; schedulePreview();" style="width:100%;" />
        </div>
        <div style="grid-column:span 2;">
          <label>Contrast (<span id="cVal">0</span>%)</label>
          <input type="range" id="contrast" min="-50" max="50" value="0" oninput="document.getElementById('cVal').textContent=this.value; schedulePreview();" style="width:100%;" />
        </div>
      </div>
      <div style="display:flex; flex-direction:column; gap:7px; margin-top:8px; font-size:12px; color:var(--muted);">
        <label style="display:flex; align-items:center; gap:8px; margin:0; cursor:pointer;"><input type="checkbox" id="collate" checked style="width:auto;" /><span>Collate copies (1,2,3 → 1,2,3)</span></label>
        <label style="display:flex; align-items:center; gap:8px; margin:0; cursor:pointer;"><input type="checkbox" id="reverseOrder" onchange="schedulePreview()" style="width:auto;" /><span>Reverse page order (last page first)</span></label>
        <label style="display:flex; align-items:center; gap:8px; margin:0; cursor:pointer;"><input type="checkbox" id="pageBorder" onchange="schedulePreview()" style="width:auto;" /><span>Draw border around each page (great for N-Up)</span></label>
      </div>
    </details>
  </div>

  <div class="card" id="previewCard" style="display:none;">
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
      <label style="margin:0; font-weight:700; color:var(--cyan);">3. Live Print Preview</label>
      <button type="button" onclick="openPreviewModal()" style="background:rgba(0,229,255,0.12); color:var(--cyan); border:1px solid rgba(0,229,255,0.35); border-radius:8px; padding:5px 10px; font-size:11px; font-weight:600; cursor:pointer;">Full Preview</button>
    </div>
    <div class="preview-tabs" id="previewTabs"></div>
    <div class="sheet-stage" id="sheetStage">
      <div style="font-size:12px; color:var(--muted);">Loading preview...</div>
    </div>
    <div class="preview-nav" id="previewNav" style="display:none;">
      <button type="button" id="prevPageBtn" onclick="changePreviewPage(-1)">&#9664; Prev</button>
      <span id="pageCounter" style="font-size:12px; font-weight:600;">Page 1 / 1</span>
      <button type="button" id="nextPageBtn" onclick="changePreviewPage(1)">Next &#9654;</button>
    </div>
    <div class="preview-meta" id="previewMeta"></div>
  </div>

  <button class="preview-btn" id="previewBtn" onclick="openPreviewWithLoad()">PREVIEW DOCUMENT</button>
  <button class="print-btn" id="printBtn" onclick="submitPrint()">PRINT DOCUMENT</button>
  <div class="status" id="statusBox"></div>

  <div class="modal-bg" id="previewModal">
    <div class="modal-top">
      <div>
        <div style="font-size:15px; font-weight:700; color:var(--text);" id="modalTitle">Print Preview</div>
        <div style="font-size:11px; color:var(--muted);" id="modalSubtitle"></div>
      </div>
      <button type="button" onclick="closePreviewModal()" style="background:rgba(255,255,255,0.1); color:var(--text); border:none; border-radius:10px; padding:8px 14px; font-size:13px; font-weight:600; cursor:pointer;">Close</button>
    </div>
    <div class="modal-body" id="modalBody"></div>
    <div class="preview-nav" id="modalNav" style="display:none;">
      <button type="button" id="modalPrevBtn" onclick="changePreviewPage(-1)">&#9664; Prev</button>
      <span id="modalPageCounter" style="font-size:12px; font-weight:600;">Page 1 / 1</span>
      <button type="button" id="modalNextBtn" onclick="changePreviewPage(1)">Next &#9654;</button>
    </div>
    <div class="modal-actions">
      <button type="button" onclick="closePreviewModal()" style="background:rgba(255,255,255,0.08); color:var(--text);">Back to Edit</button>
      <button type="button" onclick="closePreviewModal(); submitPrint();" style="background:var(--blue); color:var(--text);">PRINT NOW</button>
    </div>
  </div>

<script>
const TOKEN = "__TOKEN__";
let selectedFiles = [];
let selectedFileIdx = 0;
let currentPreviewData = null;
let currentPageIdx = 0;
let previewTimer = null;
let previewReqSeq = 0;
let mobileHasPrinter = false;
let mobileSelectedPrinter = "";

async function pollPrinterStatus() {
  try {
    const res = await fetch('/api/mobile/status?token=' + encodeURIComponent(TOKEN));
    if (!res.ok) return;
    const st = await res.json();
    const list = st.connectedPrinters || [];
    mobileHasPrinter = Boolean(st.hasConnectedPrinter && list.length);
    const pill = document.getElementById('connPill');
    const title = document.getElementById('printerTitle');
    const warn = document.getElementById('noPrinterWarn');
    const sel = document.getElementById('mobilePrinterSelect');
    const printBtn = document.getElementById('printBtn');

    if (!mobileHasPrinter) {
      mobileSelectedPrinter = '';
      pill.textContent = 'No Printer';
      pill.className = 'pill err';
      title.textContent = 'No Printer Connected';
      title.style.color = '#FCA5A5';
      warn.style.display = 'block';
      sel.style.display = 'none';
      printBtn.textContent = 'NO PRINTER CONNECTED';
    } else {
      pill.textContent = 'Printer Ready';
      pill.className = 'pill';
      if (!mobileSelectedPrinter || !list.some(p => p.name === mobileSelectedPrinter)) {
        mobileSelectedPrinter = st.selectedPrinter || list[0].name;
      }
      title.textContent = mobileSelectedPrinter;
      title.style.color = '#22E6A1';
      warn.style.display = 'none';
      if (list.length > 1) {
        sel.style.display = 'block';
        sel.innerHTML = list.map(p => `<option value="${p.name}" ${p.name === mobileSelectedPrinter ? 'selected' : ''}>${p.name} (${p.connection})</option>`).join('');
      } else {
        sel.style.display = 'none';
      }
      if (!printBtn.disabled) printBtn.textContent = 'PRINT DOCUMENT';
    }
  } catch {}
}
function onMobilePrinterPick() {
  mobileSelectedPrinter = document.getElementById('mobilePrinterSelect').value;
  document.getElementById('printerTitle').textContent = mobileSelectedPrinter;
}
pollPrinterStatus();
setInterval(pollPrinterStatus, 2500);

function getOptions() {
  const multiMode = document.getElementById('multiPageMode').value;
  return {
    paperSize: document.getElementById('paperSize').value,
    orientation: document.getElementById('orientation').value,
    colorMode: document.getElementById('colorMode').value,
    copies: Math.max(1, Math.min(50, Number(document.getElementById('copies').value || 1))),
    collate: document.getElementById('collate').checked,
    reverseOrder: document.getElementById('reverseOrder').checked,
    margins: document.getElementById('margins').value,
    position: document.getElementById('position').value,
    pageRangeType: document.getElementById('pageRangeType').value,
    customRange: document.getElementById('customRange').value,
    scaleMode: document.getElementById('scaleMode').value,
    scalePercent: Math.max(25, Math.min(200, Number(document.getElementById('scalePercent').value || 100))),
    duplex: document.getElementById('duplex').value,
    multiPageMode: multiMode,
    pagesPerSheet: multiMode === 'multiple' ? Number(document.getElementById('pagesPerSheet').value || 2) : 1,
    pageBorder: document.getElementById('pageBorder').checked,
    quality: document.getElementById('quality').value,
    paperSource: document.getElementById('paperSource').value,
    brightness: Number(document.getElementById('brightness').value || 0),
    contrast: Number(document.getElementById('contrast').value || 0)
  };
}
function toggleMultiPage() {
  const v = document.getElementById('multiPageMode').value;
  document.getElementById('nupWrap').style.display = v === 'multiple' ? 'block' : 'none';
}
function toggleCustomScale() {
  const v = document.getElementById('scaleMode').value;
  document.getElementById('customScaleWrap').style.display = v === 'custom' ? 'block' : 'none';
}
function toggleCustomRange() {
  const v = document.getElementById('pageRangeType').value;
  const wrap = document.getElementById('customRangeWrap');
  const lbl = document.getElementById('customRangeLabel');
  const inp = document.getElementById('customRange');
  if (v === 'custom') {
    wrap.style.display = 'block';
    lbl.textContent = 'Page Range (e.g. 1-3,5)';
    inp.placeholder = '1-3,5';
  } else if (v === 'selected') {
    wrap.style.display = 'block';
    lbl.textContent = 'Selected Pages (e.g. 1,3,4)';
    inp.placeholder = '1,3,4';
  } else {
    wrap.style.display = 'none';
  }
}
function escapeHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function onFilesChanged() {
  const input = document.getElementById('fileInput');
  const incoming = Array.from(input.files || []);
  for (const f of incoming) {
    const exists = selectedFiles.some(x => x.name === f.name && x.size === f.size && x.lastModified === f.lastModified);
    if (!exists) selectedFiles.push(f);
  }
  input.value = '';
  syncSelectedFilesUI(incoming.length > 0 && selectedFiles.length === incoming.length);
}
function removeSelectedFile(idx) {
  if (idx < 0 || idx >= selectedFiles.length) return;
  selectedFiles.splice(idx, 1);
  if (selectedFileIdx >= selectedFiles.length) {
    selectedFileIdx = Math.max(0, selectedFiles.length - 1);
  }
  currentPageIdx = 0;
  syncSelectedFilesUI(true);
}
function clearAllFiles() {
  selectedFiles = [];
  selectedFileIdx = 0;
  currentPageIdx = 0;
  currentPreviewData = null;
  document.getElementById('fileInput').value = '';
  syncSelectedFilesUI(false);
}
function syncSelectedFilesUI(reloadPreview) {
  const list = document.getElementById('fileList');
  if (!selectedFiles.length) {
    list.innerHTML = '';
    document.getElementById('previewCard').style.display = 'none';
    document.getElementById('previewTabs').innerHTML = '';
    currentPreviewData = null;
    closePreviewModal();
    return;
  }
  const rows = selectedFiles.map((f, i) => `
    <div class="file-item">
      <div class="file-meta">
        <span class="file-name" title="${escapeHtml(f.name)}">${escapeHtml(f.name)}</span>
        <span class="file-size">${Math.max(1, Math.round(f.size/1024))} KB</span>
      </div>
      <button type="button" class="file-remove" onclick="removeSelectedFile(${i})" aria-label="Remove ${escapeHtml(f.name)}">&#10005; Remove</button>
    </div>
  `).join('');
  const clearAll = selectedFiles.length > 1
    ? `<div class="clear-all-row"><button type="button" class="clear-all-btn" onclick="clearAllFiles()">Clear All (${selectedFiles.length})</button></div>`
    : '';
  list.innerHTML = rows + clearAll;

  renderPreviewTabs();
  document.getElementById('previewCard').style.display = 'block';
  if (reloadPreview || !currentPreviewData) {
    loadPreview();
  }
}
function renderPreviewTabs() {
  const tabs = document.getElementById('previewTabs');
  if (selectedFiles.length <= 1) {
    tabs.innerHTML = '';
    return;
  }
  tabs.innerHTML = selectedFiles.map((f, i) =>
    `<button type="button" class="preview-tab ${i === selectedFileIdx ? 'active' : ''}" onclick="selectPreviewFile(${i})">${escapeHtml(f.name)}</button>`
  ).join('');
}
function selectPreviewFile(idx) {
  selectedFileIdx = idx;
  currentPageIdx = 0;
  renderPreviewTabs();
  loadPreview();
}
function schedulePreview() {
  if (!selectedFiles.length) return;
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => loadPreview(), 220);
}
async function loadPreview() {
  if (!selectedFiles.length) return null;
  const file = selectedFiles[selectedFileIdx] || selectedFiles[0];
  const stage = document.getElementById('sheetStage');
  const reqId = ++previewReqSeq;
  stage.innerHTML = '<div style="font-size:12px; color:var(--cyan);">Rendering print preview...</div>';
  document.getElementById('previewNav').style.display = 'none';
  document.getElementById('previewMeta').textContent = '';

  try {
    const fd = new FormData();
    fd.append('token', TOKEN);
    fd.append('options', JSON.stringify(getOptions()));
    fd.append('files', file);

    const res = await fetch('/api/preview', { method: 'POST', body: fd });
    const data = await res.json();
    if (reqId !== previewReqSeq) return null;
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Could not generate preview');
    }
    currentPreviewData = data;
    if (currentPageIdx >= data.pages.length) currentPageIdx = Math.max(0, data.pages.length - 1);
    renderCurrentPreviewPage();
    return data;
  } catch (err) {
    if (reqId !== previewReqSeq) return null;
    stage.innerHTML = `<div style="font-size:12px; color:#FCA5A5; text-align:center;">Preview error: ${err.message}</div>`;
    return null;
  }
}
const PAPER_MM = {
  A4: [210, 297], Letter: [216, 279], Legal: [216, 356], Ledger: [279, 432],
  A3: [297, 420], A5: [148, 210], B4: [250, 353], B5: [176, 250],
  Executive: [184, 267], L35x5: [89, 127], '4x6': [102, 152]
};
function computeSheetBoxPx(data, boxW, boxH) {
  const base = PAPER_MM[data.paperSize] || [210, 297];
  let wMm = data.sheetWidthMm || base[0];
  let hMm = data.sheetHeightMm || base[1];
  if (!data.sheetWidthMm && data.orientation === 'landscape') {
    const tmp = wMm; wMm = hMm; hMm = tmp;
  }
  const pxPerMm = Math.min(boxW / 432, boxH / 432);
  return {
    wMm, hMm,
    pxW: Math.max(40, Math.round(wMm * pxPerMm)),
    pxH: Math.max(40, Math.round(hMm * pxPerMm))
  };
}
function formatPaperLabel(code) {
  if (code === '4x6') return 'Photo, 4×6 inch';
  if (code === 'L35x5') return 'L, 3.5×5 inch';
  return code;
}
function renderCurrentPreviewPage() {
  const data = currentPreviewData;
  if (!data || !data.pages.length) return;
  const page = data.pages[currentPageIdx] || data.pages[0];
  const marginPct = data.margins === 'normal' ? 4 : data.margins === 'printable' ? 2.5 : data.margins === 'narrow' ? 1.5 : data.margins === 'wide' ? 7 : 0;
  const guideHtml = marginPct > 0
    ? `<div class="margin-guide" style="inset:${marginPct}%;"></div>`
    : '';
  const dim = computeSheetBoxPx(data, 238, 238);
  const label = formatPaperLabel(data.paperSize);
  const modeLabel = data.multiPageMode === 'poster' ? 'Poster' : data.multiPageMode === 'booklet' ? 'Booklet' : data.multiPageMode === 'multiple' ? `${data.pagesPerSheet}-Up` : 'Singly';
  document.getElementById('sheetStage').innerHTML =
    `<div class="sheet-size-badge">${label} • ${dim.wMm} × ${dim.hMm} mm (${data.orientation})</div>` +
    `<div class="sheet-scale-box"><div class="sheet-wrap" style="width:${dim.pxW}px;height:${dim.pxH}px;"><img src="${page.dataUrl}" alt="Page ${page.pageNumber} Preview" />${guideHtml}</div></div>`;

  const multi = data.pages.length > 1;
  document.getElementById('previewNav').style.display = multi ? 'flex' : 'none';
  document.getElementById('prevPageBtn').disabled = currentPageIdx <= 0;
  document.getElementById('nextPageBtn').disabled = currentPageIdx >= data.pages.length - 1;
  document.getElementById('pageCounter').textContent = `Sheet ${currentPageIdx + 1} / ${data.pages.length} (Page ${page.pageNumber})`;

  const duplexLabel = data.duplexMode === 'manual' ? 'Manual 2-Sided' : data.duplex ? 'Both Sides' : 'One Side';
  const colorLabel = data.colorMode === 'bw' ? 'B&W' : 'Color';
  const truncNote = data.truncated ? ` • Showing first ${data.pages.length}` : '';
  document.getElementById('previewMeta').innerHTML =
    `<b>${escapeHtml(data.filename)}</b><br/>${label} (${dim.wMm}×${dim.hMm}mm) • ${data.orientation} • ${colorLabel} • ${modeLabel} • ${data.position || 'center'}<br/>` +
    `<b>${data.selectedPages}</b> of ${data.totalPages} page(s) × ${data.copies} copy(s) = <b>${data.physicalSheets} physical sheet(s)</b> (${duplexLabel})${truncNote}`;

  if (document.getElementById('previewModal').classList.contains('open')) {
    syncPreviewModal();
  }
}
function changePreviewPage(delta) {
  if (!currentPreviewData || !currentPreviewData.pages.length) return;
  const next = currentPageIdx + delta;
  if (next < 0 || next >= currentPreviewData.pages.length) return;
  currentPageIdx = next;
  renderCurrentPreviewPage();
}
function syncPreviewModal() {
  const data = currentPreviewData;
  if (!data || !data.pages.length) return;
  const page = data.pages[currentPageIdx] || data.pages[0];
  const label = formatPaperLabel(data.paperSize);
  const dim = computeSheetBoxPx(data, Math.min(window.innerWidth * 0.82, 460), Math.min(window.innerHeight * 0.56, 460));
  const marginPct = data.margins === 'normal' ? 4 : data.margins === 'printable' ? 2.5 : data.margins === 'narrow' ? 1.5 : data.margins === 'wide' ? 7 : 0;
  const guideHtml = marginPct > 0
    ? `<div class="margin-guide" style="inset:${marginPct}%;"></div>`
    : '';
  document.getElementById('modalTitle').textContent = data.filename || 'Print Preview';
  document.getElementById('modalSubtitle').textContent =
    `${label} (${dim.wMm} × ${dim.hMm} mm) • ${data.orientation} • ${data.colorMode === 'bw' ? 'B&W' : 'Color'} • ${data.physicalSheets} sheet(s)`;
  document.getElementById('modalBody').innerHTML =
    `<div class="sheet-size-badge" style="margin-bottom:10px;">Scale vs A3: ${label} — ${dim.wMm} × ${dim.hMm} mm</div>` +
    `<div class="modal-scale-box"><div class="sheet-wrap" style="width:${dim.pxW}px;height:${dim.pxH}px;"><img src="${page.dataUrl}" alt="Full Page ${page.pageNumber} Preview" />${guideHtml}</div></div>`;
  const multi = data.pages.length > 1;
  document.getElementById('modalNav').style.display = multi ? 'flex' : 'none';
  document.getElementById('modalPrevBtn').disabled = currentPageIdx <= 0;
  document.getElementById('modalNextBtn').disabled = currentPageIdx >= data.pages.length - 1;
  document.getElementById('modalPageCounter').textContent = `Sheet ${currentPageIdx + 1} / ${data.pages.length} (Page ${page.pageNumber})`;
}
function openPreviewModal() {
  if (!currentPreviewData || !currentPreviewData.pages.length) return;
  document.getElementById('previewModal').classList.add('open');
  syncPreviewModal();
}
async function openPreviewWithLoad() {
  const statusBox = document.getElementById('statusBox');
  if (!selectedFiles.length) {
    statusBox.className = 'status err';
    statusBox.textContent = 'Please select at least one file to preview.';
    return;
  }
  statusBox.className = 'status';
  document.getElementById('previewCard').style.display = 'block';
  const data = await loadPreview();
  if (data && data.pages && data.pages.length) {
    openPreviewModal();
  }
}
function closePreviewModal() {
  document.getElementById('previewModal').classList.remove('open');
}
async function submitPrint() {
  const statusBox = document.getElementById('statusBox');
  if (!mobileHasPrinter || !mobileSelectedPrinter) {
    statusBox.className = 'status err';
    statusBox.textContent = 'No Printer Connected. Please connect your printer USB cable to the laptop first.';
    return;
  }
  if (!selectedFiles.length) {
    statusBox.className = 'status err';
    statusBox.textContent = 'Please select at least one file to print.';
    return;
  }
  const btn = document.getElementById('printBtn');
  btn.disabled = true;
  btn.textContent = 'CHECKING PRINTER & SENDING...';
  statusBox.className = 'status';
  try {
    const fd = new FormData();
    fd.append('token', TOKEN);
    fd.append('printer', mobileSelectedPrinter);
    fd.append('options', JSON.stringify(getOptions()));
    for (const f of selectedFiles) fd.append('files', f);

    const res = await fetch('/api/print', { method: 'POST', body: fd });
    const data = await res.json();
    if (res.ok && data.ok) {
      statusBox.className = 'status ok';
      statusBox.textContent = data.message + ' Temporary files were automatically cleared.';
      clearAllFiles();
    } else {
      throw new Error(data.error || 'Print failed');
    }
  } catch (err) {
    statusBox.className = 'status err';
    statusBox.textContent = 'Error: ' + err.message;
  } finally {
    btn.disabled = false;
    btn.textContent = 'PRINT DOCUMENT';
  }
}
</script>
</body>
</html>
"""

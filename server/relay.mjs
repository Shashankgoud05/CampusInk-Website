import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 10000);
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB max per upload

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.apk': 'application/vnd.android.package-archive',
  '.exe': 'application/vnd.microsoft.portable-executable',
  '.woff2': 'font/woff2',
};

// Ephemeral in-memory relay map (never persisted to disk or database)
const stations = new Map();

// Clean up stale stations every 60s
setInterval(() => {
  const now = Date.now();
  for (const [token, st] of stations.entries()) {
    if (now - st.lastSeen > 15 * 60 * 1000) {
      stations.delete(token);
    }
  }
}, 60_000).unref();

function sendJson(res, code, data) {
  const raw = Buffer.from(JSON.stringify(data), 'utf8');
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': raw.length,
    'Cache-Control': 'no-store',
  });
  res.end(raw);
}

function sendHtml(res, code, html) {
  const raw = Buffer.from(html, 'utf8');
  res.writeHead(code, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': raw.length,
    'Cache-Control': 'no-store',
  });
  res.end(raw);
}

function readBody(req, maxBytes = MAX_UPLOAD_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Upload exceeds 25 MB limit'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function parseMultipart(contentType, bodyBuffer) {
  const match = /boundary=([^;]+)/i.exec(contentType || '');
  if (!match) throw new Error('Expected multipart/form-data');
  const boundary = match[1].trim().replace(/^"|"$/g, '');
  const delimiter = Buffer.from(`--${boundary}`);

  const fields = {};
  const files = [];
  let pos = bodyBuffer.indexOf(delimiter);

  while (pos !== -1) {
    const start = pos + delimiter.length;
    if (bodyBuffer.subarray(start, start + 2).equals(Buffer.from('--'))) break;

    const next = bodyBuffer.indexOf(delimiter, start);
    if (next === -1) break;

    let part = bodyBuffer.subarray(start, next);
    if (part.subarray(0, 2).equals(Buffer.from('\r\n'))) part = part.subarray(2);
    if (part.subarray(part.length - 2).equals(Buffer.from('\r\n'))) {
      part = part.subarray(0, part.length - 2);
    }

    const headerEnd = part.indexOf(Buffer.from('\r\n\r\n'));
    if (headerEnd !== -1) {
      const headersStr = part.subarray(0, headerEnd).toString('utf8');
      const payload = part.subarray(headerEnd + 4);
      const disp = headersStr
        .split('\r\n')
        .find((l) => l.toLowerCase().startsWith('content-disposition:')) || '';

      const nameMatch = /name="([^"]+)"/i.exec(disp);
      const fileMatch = /filename="([^"]*)"/i.exec(disp);

      if (fileMatch && fileMatch[1]) {
        files.push({
          filename: path.basename(fileMatch[1]),
          contentBase64: payload.toString('base64'),
        });
      } else if (nameMatch) {
        fields[nameMatch[1]] = payload.toString('utf8');
      }
    }
    pos = next;
  }

  return { fields, files };
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderMobilePage(token, printerName) {
  return `<!DOCTYPE html>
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
  .brand { font-size:20px; font-weight:800; }
  .brand span { color:var(--cyan); }
  .pill { background:rgba(34,230,161,0.16); color:var(--green); padding:4px 10px; border-radius:999px; font-size:11px; font-weight:600; }
  .card { background:var(--card); border:1px solid rgba(191,200,214,0.16); border-radius:16px; padding:16px; margin-bottom:14px; }
  label { display:block; font-size:12px; color:var(--muted); margin-bottom:5px; }
  select, input[type="number"], input[type="text"] { width:100%; background:#05070D; color:var(--text); border:1px solid rgba(191,200,214,0.2); border-radius:10px; padding:10px; font-size:14px; margin-bottom:10px; }
  .upload-box { border:2px dashed rgba(0,229,255,0.45); border-radius:14px; padding:22px 14px; text-align:center; background:rgba(0,229,255,0.05); cursor:pointer; }
  .upload-box input { display:none; }
  .grid2 { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
  .file-item { background:rgba(255,255,255,0.04); padding:8px 10px; border-radius:8px; font-size:12px; margin-top:6px; display:flex; justify-content:space-between; }
  .print-btn { width:100%; background:var(--blue); color:var(--text); border:none; border-radius:14px; padding:15px; font-size:16px; font-weight:700; cursor:pointer; }
  .print-btn:disabled { opacity:0.5; }
  .status { margin-top:12px; font-size:13px; padding:12px; border-radius:12px; display:none; }
  .status.ok { display:block; background:rgba(34,230,161,0.15); color:var(--green); border:1px solid rgba(34,230,161,0.35); }
  .status.err { display:block; background:rgba(248,113,113,0.15); color:#FCA5A5; border:1px solid rgba(248,113,113,0.35); }
</style>
</head>
<body>
  <div class="header">
    <div class="brand">Campus<span>Ink</span></div>
    <div class="pill">Connected</div>
  </div>

  <div class="card">
    <div style="font-size:11px; color:var(--muted);">ACTIVE PRINTER</div>
    <div style="font-size:15px; font-weight:700; margin-top:2px;">${escapeHtml(printerName)}</div>
  </div>

  <div class="card">
    <label>1. Upload Documents (PDF, JPG, PNG)</label>
    <label class="upload-box">
      <input type="file" id="fileInput" multiple accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/*" onchange="onFilesChanged()" />
      <div style="font-weight:700; color:var(--cyan);">Tap to Choose PDF or Images</div>
      <div style="font-size:12px; color:var(--muted); margin-top:4px;">Works from any Wi-Fi or 4G/5G mobile data</div>
    </label>
    <div id="fileList"></div>
  </div>

  <div class="card">
    <label>2. Print Settings</label>
    <div class="grid2">
      <div>
        <label>Paper Size</label>
        <select id="paperSize"><option>A4</option><option>Letter</option><option>Legal</option><option>A3</option></select>
      </div>
      <div>
        <label>Orientation</label>
        <select id="orientation"><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select>
      </div>
      <div>
        <label>Color Mode</label>
        <select id="colorMode"><option value="color">Color</option><option value="bw">Black &amp; White</option></select>
      </div>
      <div>
        <label>Copies</label>
        <input type="number" id="copies" value="1" min="1" max="50" />
      </div>
      <div>
        <label>Page Range</label>
        <select id="pageRangeType" onchange="toggleCustomRange()">
          <option value="all">All Pages</option>
          <option value="odd">Odd Pages</option>
          <option value="even">Even Pages</option>
          <option value="custom">Custom</option>
        </select>
      </div>
      <div>
        <label>Scaling</label>
        <select id="scaleMode"><option value="fit">Fit to Page</option><option value="actual">Actual Size</option></select>
      </div>
    </div>
    <div id="customRangeWrap" style="display:none;">
      <label>Custom Pages (e.g. 1-3,5)</label>
      <input type="text" id="customRange" placeholder="1-3,5" />
    </div>
    <div class="grid2">
      <div>
        <label>Margins</label>
        <select id="margins"><option value="normal">Normal</option><option value="narrow">Narrow</option><option value="none">None</option></select>
      </div>
      <div>
        <label>Duplex</label>
        <select id="duplex"><option value="false">Single-Sided</option><option value="true">Double-Sided</option></select>
      </div>
    </div>
  </div>

  <button class="print-btn" id="printBtn" onclick="submitPrint()">PRINT DOCUMENT</button>
  <div class="status" id="statusBox"></div>

<script>
const TOKEN = ${JSON.stringify(token)};
function toggleCustomRange() {
  const v = document.getElementById('pageRangeType').value;
  document.getElementById('customRangeWrap').style.display = v === 'custom' ? 'block' : 'none';
}
function onFilesChanged() {
  const files = document.getElementById('fileInput').files;
  const list = document.getElementById('fileList');
  list.innerHTML = Array.from(files).map(f => '<div class="file-item"><span>' + f.name + '</span><span>' + Math.max(1, Math.round(f.size/1024)) + ' KB</span></div>').join('');
}
async function submitPrint() {
  const files = document.getElementById('fileInput').files;
  const statusBox = document.getElementById('statusBox');
  if (!files.length) {
    statusBox.className = 'status err';
    statusBox.textContent = 'Please select at least one PDF, JPG, or PNG file.';
    return;
  }
  const btn = document.getElementById('printBtn');
  btn.disabled = true;
  btn.textContent = 'SENDING TO PRINTER...';
  statusBox.className = 'status';
  try {
    const fd = new FormData();
    fd.append('token', TOKEN);
    fd.append('options', JSON.stringify({
      paperSize: document.getElementById('paperSize').value,
      orientation: document.getElementById('orientation').value,
      colorMode: document.getElementById('colorMode').value,
      copies: Number(document.getElementById('copies').value || 1),
      margins: document.getElementById('margins').value,
      pageRangeType: document.getElementById('pageRangeType').value,
      customRange: document.getElementById('customRange').value,
      scaleMode: document.getElementById('scaleMode').value,
      duplex: document.getElementById('duplex').value === 'true'
    }));
    for (const f of files) fd.append('files', f);

    const res = await fetch('/api/relay/print', { method: 'POST', body: fd });
    const data = await res.json();
    if (res.ok && data.ok) {
      statusBox.className = 'status ok';
      statusBox.textContent = data.message + ' Temporary files were automatically cleared.';
      document.getElementById('fileInput').value = '';
      document.getElementById('fileList').innerHTML = '';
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
</html>`;
}

function serveStaticFile(reqPath, res) {
  const clean = decodeURIComponent(reqPath.split('?')[0]);
  const safePath = path.normalize(clean).replace(/^(\.\.[/\\])+/, '');
  let target = path.join(DIST_DIR, safePath === '/' ? 'index.html' : safePath);

  if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
    target = path.join(DIST_DIR, 'index.html');
  }
  if (!fs.existsSync(target)) {
    res.writeHead(302, { Location: 'https://campusink-website.onrender.com' + clean });
    res.end();
    return;
  }
  const ext = path.extname(target).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  const headers = { 'Content-Type': mime };
  if (safePath.startsWith('/assets/')) {
    headers['Cache-Control'] = 'public, max-age=31536000, immutable';
  }
  res.writeHead(200, headers);
  fs.createReadStream(target).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  try {
    if (req.method === 'POST' && pathname === '/api/relay/register') {
      const body = JSON.parse((await readBody(req, 64_000)).toString('utf8') || '{}');
      const { token, secret, printerName, oldToken } = body;
      if (!token || !secret) return sendJson(res, 400, { error: 'Missing token or secret' });
      if (oldToken && stations.has(oldToken)) {
        const old = stations.get(oldToken);
        if (old.secret === secret) stations.delete(oldToken);
      }
      const existing = stations.get(token);
      if (existing) {
        if (existing.secret !== secret) return sendJson(res, 403, { error: 'Token collision' });
        existing.printerName = printerName || existing.printerName;
        existing.lastSeen = Date.now();
      } else {
        stations.set(token, {
          token,
          secret,
          printerName: printerName || 'Connected Windows Printer',
          lastSeen: Date.now(),
          pendingJobs: [],
          waiter: null,
          ackCallbacks: new Map(),
        });
      }
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'GET' && pathname === '/api/relay/poll') {
      const token = url.searchParams.get('token') || '';
      const secret = url.searchParams.get('secret') || '';
      const st = stations.get(token);
      if (!st || st.secret !== secret) return sendJson(res, 404, { error: 'Session not registered' });
      st.lastSeen = Date.now();

      if (st.pendingJobs.length > 0) {
        const job = st.pendingJobs.shift();
        return sendJson(res, 200, { job });
      }

      await new Promise((resolve) => {
        const timer = setTimeout(() => {
          if (st.waiter === finish) st.waiter = null;
          resolve();
        }, 22_000);

        const finish = () => {
          clearTimeout(timer);
          if (st.waiter === finish) st.waiter = null;
          resolve();
        };
        st.waiter = finish;
        req.on('close', finish);
      });

      const job = st.pendingJobs.length > 0 ? st.pendingJobs.shift() : null;
      return sendJson(res, 200, { job });
    }

    if (req.method === 'POST' && pathname === '/api/relay/ack') {
      const body = JSON.parse((await readBody(req, 64_000)).toString('utf8') || '{}');
      const { token, secret, jobId, ok, message, error } = body;
      const st = stations.get(token);
      if (!st || st.secret !== secret) return sendJson(res, 404, { error: 'Unknown station' });
      const cb = st.ackCallbacks.get(jobId);
      if (cb) {
        st.ackCallbacks.delete(jobId);
        cb({ ok: Boolean(ok), message, error });
      }
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'GET' && pathname.startsWith('/s/')) {
      const token = pathname.slice(3).replace(/\/+$/, '');
      const st = stations.get(token);
      if (!st || Date.now() - st.lastSeen > 90_000) {
        return sendHtml(
          res,
          404,
          "<body style='background:#05070D;color:#F5F7FA;font-family:sans-serif;padding:40px;text-align:center'><h2>Session Expired or Offline</h2><p>Ensure CampusInk Desktop Station is open on the computer and scan the latest QR code.</p></body>"
        );
      }
      return sendHtml(res, 200, renderMobilePage(token, st.printerName));
    }

    if (req.method === 'POST' && pathname === '/api/relay/print') {
      const buf = await readBody(req, MAX_UPLOAD_BYTES);
      const { fields, files } = parseMultipart(req.headers['content-type'], buf);
      const token = fields.token || '';
      const st = stations.get(token);
      if (!st || Date.now() - st.lastSeen > 90_000) {
        return sendJson(res, 404, { error: 'Station offline or session expired. Re-scan the latest QR code.' });
      }
      if (!files.length) return sendJson(res, 400, { error: 'No files uploaded.' });

      const jobId = crypto.randomBytes(8).toString('hex');
      const options = JSON.parse(fields.options || '{}');
      const job = { jobId, options, files };

      const ackPromise = new Promise((resolve) => {
        const timer = setTimeout(() => {
          st.ackCallbacks.delete(jobId);
          resolve({ ok: false, error: 'Timed out waiting for desktop printer confirmation.' });
        }, 45_000);
        st.ackCallbacks.set(jobId, (result) => {
          clearTimeout(timer);
          resolve(result);
        });
      });

      st.pendingJobs.push(job);
      if (st.waiter) st.waiter();

      const ack = await ackPromise;
      if (ack.ok) {
        return sendJson(res, 200, { ok: true, message: ack.message || 'Sent to printer.' });
      }
      return sendJson(res, 500, { error: ack.error || 'Printer error.' });
    }

    if (req.method === 'GET' && pathname === '/healthz') {
      return sendJson(res, 200, { ok: true, activeStations: stations.size });
    }

    serveStaticFile(pathname, res);
  } catch (err) {
    sendJson(res, 500, { error: err?.message || 'Internal server error' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`CampusInk Web & Relay Server listening on port ${PORT}`);
});

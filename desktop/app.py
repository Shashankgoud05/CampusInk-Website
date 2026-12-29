import base64
import io
import json
import os
import secrets
import shutil
import socket
import tempfile
import threading
import time
import traceback
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

LOG_PATH = os.path.join(tempfile.gettempdir(), "campusink_station.log")
CONFIG_DIR = os.path.join(os.environ.get("LOCALAPPDATA", tempfile.gettempdir()), "CampusInk")
CONFIG_FILE = os.path.join(CONFIG_DIR, "settings.json")
DEFAULT_RELAY_URL = os.environ.get("CAMPUSINK_RELAY_URL", "https://campusink-website.onrender.com").rstrip("/")


def _log(msg: str):
    try:
        with open(LOG_PATH, "a", encoding="utf-8") as lf:
            lf.write(f"[{time.strftime('%H:%M:%S')}] {msg}\n")
    except Exception:
        pass


_log("Booting CampusInk...")
import qrcode
import webview

from brand_icon import ICON_DATA_URI
from printer_engine import (
    list_printers,
    print_document,
    render_preview_pages,
    verify_printer_connected,
)
from ui_templates import DESKTOP_HTML, MOBILE_HTML
_log("Imports complete.")


def load_saved_relay_url() -> str:
    try:
        if os.path.exists(CONFIG_FILE):
            with open(CONFIG_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                if data.get("relayUrl"):
                    return str(data["relayUrl"]).rstrip("/")
    except Exception:
        pass
    return DEFAULT_RELAY_URL


def save_relay_url(url: str):
    try:
        os.makedirs(CONFIG_DIR, exist_ok=True)
        with open(CONFIG_FILE, "w", encoding="utf-8") as f:
            json.dump({"relayUrl": url.rstrip("/")}, f)
    except Exception:
        pass


def get_lan_ip() -> str:
    """Detect the host Windows computer's active LAN / Wi-Fi IPv4 address."""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


class StationState:
    def __init__(self, port: int):
        self.lock = threading.Lock()
        self.port = port
        self.lan_ip = get_lan_ip()
        self.include_virtual = False
        self.printers: list[dict] = []
        self.selected_printer = ""
        self.refresh_printers(force_pnp=True)
        self.token = self._new_token()
        self.old_token = None
        self.secret = secrets.token_hex(16)
        self.session_expires_at = time.time() + 600
        self.connected_clients: set[str] = set()
        self.jobs: list[dict] = []
        self.temp_dir = tempfile.mkdtemp(prefix="campusink_session_")
        self.relay_url = load_saved_relay_url()
        self.relay_connected = False
        self.relay_status = "Connecting to Cloud Relay..."
        self.relay_needs_register = True

    def refresh_printers(self, force_pnp: bool = False):
        printers = list_printers(include_virtual=self.include_virtual, force_pnp=force_pnp)
        connected = [p for p in printers if p.get("isConnected")]
        with self.lock:
            prev = self.selected_printer
            self.printers = printers
            if not connected:
                self.selected_printer = ""
            else:
                current_ok = any(p["name"] == self.selected_printer for p in connected)
                if not current_ok:
                    usb_first = [p for p in connected if p.get("isUsb")]
                    self.selected_printer = (usb_first[0] if usb_first else connected[0])["name"]
            if self.selected_printer != prev:
                self.relay_needs_register = True

    def _new_token(self) -> str:
        return secrets.token_urlsafe(6).upper()

    def mobile_url(self) -> str:
        if self.relay_connected and self.relay_url:
            return f"{self.relay_url}/s/{self.token}"
        self.lan_ip = get_lan_ip()
        return f"http://{self.lan_ip}:{self.port}/s/{self.token}"

    def refresh_session(self):
        with self.lock:
            self._cleanup_temp_dir()
            self.old_token = self.token
            self.token = self._new_token()
            self.session_expires_at = time.time() + 600
            self.connected_clients.clear()
            self.relay_needs_register = True

    def _cleanup_temp_dir(self):
        try:
            for item in os.listdir(self.temp_dir):
                p = os.path.join(self.temp_dir, item)
                if os.path.isdir(p):
                    shutil.rmtree(p, ignore_errors=True)
                else:
                    os.remove(p)
        except Exception:
            pass

    def ensure_session_fresh(self):
        if time.time() >= self.session_expires_at:
            self.refresh_session()

    def to_dict(self) -> dict:
        self.ensure_session_fresh()
        with self.lock:
            connected = [p for p in self.printers if p.get("isConnected")]
            return {
                "printers": self.printers,
                "connectedPrinters": connected,
                "hasConnectedPrinter": len(connected) > 0,
                "includeVirtual": self.include_virtual,
                "selectedPrinter": self.selected_printer,
                "token": self.token,
                "mobileUrl": self.mobile_url(),
                "secondsRemaining": max(0, int(self.session_expires_at - time.time())),
                "connectedDevices": len(self.connected_clients),
                "jobs": self.jobs[-12:][::-1],
                "relayUrl": self.relay_url,
                "relayConnected": self.relay_connected,
                "relayStatus": self.relay_status,
            }


def http_json(url: str, method: str = "GET", payload: dict | None = None, timeout: int = 10) -> dict:
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Content-Type": "application/json"} if data is not None else {}
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def execute_print_files(
    state: StationState,
    files: list[tuple[str, bytes]],
    options: dict,
    requested_printer: str = "",
) -> str:
    state.refresh_printers(force_pnp=True)
    target_printer = requested_printer or state.selected_printer
    is_ok, reason = verify_printer_connected(target_printer, include_virtual=state.include_virtual)
    if not is_ok:
        with state.lock:
            state.jobs.append(
                {
                    "filename": files[0][0] if files else "Print Job",
                    "printer": target_printer or "No Printer",
                    "pages": 0,
                    "copies": options.get("copies", 1),
                    "status": "Error",
                    "detail": reason,
                }
            )
        raise RuntimeError(reason)
    with state.lock:
        state.selected_printer = target_printer
    total_printed = 0
    for filename, content in files:
        safe_name = f"{secrets.token_hex(4)}_{os.path.basename(filename)}"
        tmp_path = os.path.join(state.temp_dir, safe_name)
        with open(tmp_path, "wb") as f:
            f.write(content)
        try:
            res = print_document(
                target_printer,
                tmp_path,
                options,
                job_title=f"CampusInk - {filename}",
            )
            total_printed += res["printedPages"]
            with state.lock:
                state.jobs.append(
                    {
                        "filename": filename,
                        "printer": target_printer,
                        "pages": res["printedPages"],
                        "copies": res["copies"],
                        "status": "Printed",
                        "detail": "Auto-cleaned",
                    }
                )
        except Exception as ex:
            with state.lock:
                state.jobs.append(
                    {
                        "filename": filename,
                        "printer": target_printer,
                        "pages": 0,
                        "copies": options.get("copies", 1),
                        "status": "Error",
                        "detail": str(ex),
                    }
                )
            raise
        finally:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)
    return f"Sent {len(files)} file(s) ({total_printed} page(s)) to {target_printer}."


def relay_worker(state: StationState, stop_event: threading.Event):
    """Persistent outbound HTTPS long-poll relay so phones on any network can print."""
    while not stop_event.is_set():
        with state.lock:
            relay_url = state.relay_url
            token = state.token
            old_token = state.old_token
            secret = state.secret
            printer_name = state.selected_printer
            needs_reg = state.relay_needs_register

        if not relay_url or not (relay_url.startswith("http://") or relay_url.startswith("https://")):
            with state.lock:
                state.relay_connected = False
                state.relay_status = "Local Wi-Fi Only (No Relay URL)"
            time.sleep(2)
            continue

        try:
            if needs_reg or not state.relay_connected:
                http_json(
                    f"{relay_url}/api/relay/register",
                    method="POST",
                    payload={
                        "token": token,
                        "oldToken": old_token,
                        "secret": secret,
                        "printerName": printer_name,
                    },
                    timeout=8,
                )
                with state.lock:
                    state.relay_connected = True
                    state.relay_status = "Global Internet Ready (Any Wi-Fi / 4G / 5G)"
                    state.relay_needs_register = False
                    state.old_token = None

            poll_url = f"{relay_url}/api/relay/poll?token={urllib.parse.quote(token)}&secret={urllib.parse.quote(secret)}"
            res = http_json(poll_url, method="GET", timeout=28)
            job = res.get("job")
            if job:
                job_id = job["jobId"]
                options = job.get("options", {})
                files = [
                    (f["filename"], base64.b64decode(f["contentBase64"]))
                    for f in job.get("files", [])
                ]
                try:
                    msg = execute_print_files(state, files, options)
                    http_json(
                        f"{relay_url}/api/relay/ack",
                        method="POST",
                        payload={"token": token, "secret": secret, "jobId": job_id, "ok": True, "message": msg},
                        timeout=8,
                    )
                except Exception as exc:
                    http_json(
                        f"{relay_url}/api/relay/ack",
                        method="POST",
                        payload={"token": token, "secret": secret, "jobId": job_id, "ok": False, "error": str(exc)},
                        timeout=8,
                    )
        except urllib.error.HTTPError as he:
            with state.lock:
                if he.code == 404:
                    state.relay_needs_register = True
                else:
                    state.relay_connected = False
                    state.relay_status = f"Local Fallback (Relay HTTP {he.code})"
            time.sleep(2)
        except Exception:
            with state.lock:
                state.relay_connected = False
                state.relay_status = "Local Fallback (Relay Offline)"
            time.sleep(3)


def parse_multipart(headers, body: bytes):
    """Parse multipart/form-data cleanly without deprecated cgi module (Python 3.12+ safe)."""
    content_type = headers.get("Content-Type", "")
    if "boundary=" not in content_type:
        raise ValueError("Expected multipart/form-data upload")
    boundary = content_type.split("boundary=", 1)[1].strip().strip('"').encode("latin-1")
    delimiter = b"--" + boundary
    parts = body.split(delimiter)
    fields: dict[str, str] = {}
    files: list[tuple[str, bytes]] = []

    for part in parts[1:]:
        if part.startswith(b"--"):
            break
        if part.startswith(b"\r\n"):
            part = part[2:]
        header_end = part.find(b"\r\n\r\n")
        if header_end == -1:
            continue
        raw_headers = part[:header_end].decode("utf-8", errors="replace")
        payload = part[header_end + 4 :]
        if payload.endswith(b"\r\n"):
            payload = payload[:-2]

        disp_line = ""
        for line in raw_headers.split("\r\n"):
            if line.lower().startswith("content-disposition:"):
                disp_line = line
                break

        name = ""
        filename = ""
        for seg in disp_line.split(";"):
            seg = seg.strip()
            if seg.startswith("name="):
                name = seg.split("=", 1)[1].strip('"')
            elif seg.startswith("filename="):
                filename = os.path.basename(seg.split("=", 1)[1].strip('"'))

        if filename:
            files.append((filename, payload))
        elif name:
            fields[name] = payload.decode("utf-8", errors="replace")

    return fields, files


def make_handler(state: StationState):
    class CampusInkHandler(BaseHTTPRequestHandler):
        def log_message(self, format, *args):
            return

        def _send_json(self, code: int, data: dict):
            raw = json.dumps(data).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

        def _send_html(self, code: int, html: str):
            raw = html.encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

        def do_GET(self):
            parsed = urllib.parse.urlparse(self.path)
            path = parsed.path

            if path == "/" or path == "/desktop":
                self._send_html(200, DESKTOP_HTML.replace("__LOGO_DATA_URI__", ICON_DATA_URI))
                return

            if path == "/api/desktop/state":
                self._send_json(200, state.to_dict())
                return

            if path == "/api/mobile/status":
                state.ensure_session_fresh()
                qs = urllib.parse.parse_qs(parsed.query)
                req_token = (qs.get("token") or [""])[0]
                if req_token != state.token:
                    self._send_json(403, {"error": "Session expired"})
                    return
                with state.lock:
                    connected = [p for p in state.printers if p.get("isConnected")]
                    self._send_json(
                        200,
                        {
                            "hasConnectedPrinter": len(connected) > 0,
                            "selectedPrinter": state.selected_printer,
                            "connectedPrinters": connected,
                        },
                    )
                return

            if path == "/api/qr.png":
                url = state.mobile_url()
                img = qrcode.make(url)
                buf = io.BytesIO()
                img.save(buf, format="PNG")
                raw = buf.getvalue()
                self.send_response(200)
                self.send_header("Content-Type", "image/png")
                self.send_header("Cache-Control", "no-store")
                self.send_header("Content-Length", str(len(raw)))
                self.end_headers()
                self.wfile.write(raw)
                return

            if path.startswith("/s/"):
                state.ensure_session_fresh()
                req_token = path[3:].strip("/")
                if req_token != state.token:
                    self._send_html(
                        403,
                        "<body style='background:#05070D;color:#F5F7FA;font-family:sans-serif;padding:40px;text-align:center'><h2>Session Expired or Invalid</h2><p>Please re-scan the current QR code on the CampusInk desktop screen.</p></body>",
                    )
                    return
                with state.lock:
                    state.connected_clients.add(self.client_address[0])
                html = (
                    MOBILE_HTML.replace("__TOKEN__", state.token)
                    .replace("__PRINTER_NAME__", state.selected_printer or "No Printer Connected")
                    .replace("__LOGO_DATA_URI__", ICON_DATA_URI)
                )
                self._send_html(200, html)
                return

            self._send_json(404, {"error": "Not found"})

        def do_POST(self):
            parsed = urllib.parse.urlparse(self.path)
            path = parsed.path
            length = int(self.headers.get("Content-Length", "0"))
            body = self.rfile.read(length) if length > 0 else b""

            if path == "/api/desktop/select-printer":
                data = json.loads(body.decode("utf-8") or "{}")
                chosen = str(data.get("printer", "")).strip()
                with state.lock:
                    if not chosen:
                        state.selected_printer = ""
                    elif any(p["name"] == chosen and p.get("isConnected") for p in state.printers):
                        state.selected_printer = chosen
                    state.relay_needs_register = True
                self._send_json(200, {"ok": True})
                return

            if path == "/api/desktop/toggle-virtual":
                data = json.loads(body.decode("utf-8") or "{}")
                with state.lock:
                    state.include_virtual = bool(data.get("includeVirtual", False))
                state.refresh_printers(force_pnp=True)
                self._send_json(200, {"ok": True, "includeVirtual": state.include_virtual})
                return

            if path == "/api/desktop/refresh-printers":
                state.refresh_printers(force_pnp=True)
                self._send_json(200, {"ok": True})
                return

            if path == "/api/desktop/refresh-session":
                state.refresh_session()
                self._send_json(200, {"ok": True})
                return

            if path == "/api/desktop/set-relay":
                data = json.loads(body.decode("utf-8") or "{}")
                url = str(data.get("relayUrl", "")).strip().rstrip("/")
                with state.lock:
                    state.relay_url = url
                    state.relay_connected = False
                    state.relay_needs_register = True
                    state.relay_status = "Connecting to Cloud Relay..." if url else "Local Wi-Fi Only"
                save_relay_url(url)
                self._send_json(200, {"ok": True})
                return

            if path == "/api/preview":
                state.ensure_session_fresh()
                try:
                    fields, files = parse_multipart(self.headers, body)
                    token = fields.get("token", "")
                    if token != state.token:
                        self._send_json(403, {"error": "Session expired. Please scan the latest QR code."})
                        return
                    if not files:
                        self._send_json(400, {"error": "No file provided for preview."})
                        return

                    options = json.loads(fields.get("options", "{}"))
                    filename, content = files[0]
                    safe_name = f"prev_{secrets.token_hex(4)}_{filename}"
                    tmp_path = os.path.join(state.temp_dir, safe_name)
                    with open(tmp_path, "wb") as f:
                        f.write(content)
                    try:
                        preview = render_preview_pages(tmp_path, options, max_pages=20)
                        preview["filename"] = filename
                    finally:
                        if os.path.exists(tmp_path):
                            os.remove(tmp_path)
                    self._send_json(200, preview)
                except Exception as exc:
                    self._send_json(500, {"error": str(exc)})
                return

            if path == "/api/print":
                state.ensure_session_fresh()
                try:
                    fields, files = parse_multipart(self.headers, body)
                    token = fields.get("token", "")
                    if token != state.token:
                        self._send_json(403, {"error": "Session expired. Please scan the latest QR code."})
                        return
                    if not files:
                        self._send_json(400, {"error": "No files uploaded."})
                        return

                    options = json.loads(fields.get("options", "{}"))
                    requested_printer = fields.get("printer", "").strip()
                    msg = execute_print_files(state, files, options, requested_printer=requested_printer)
                    self._send_json(200, {"ok": True, "message": msg})
                except Exception as exc:
                    self._send_json(500, {"error": str(exc)})
                return

            self._send_json(404, {"error": "Unknown endpoint"})

    return CampusInkHandler


class FastHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True

    def server_bind(self):
        self.socket.bind(self.server_address)
        self.server_address = self.socket.getsockname()
        self.server_name = "localhost"
        self.server_port = self.server_address[1]


def find_free_port(preferred: int = 8765) -> int:
    for port in (preferred, 8766, 8767, 5055, 8085, 8888, 9090, 0):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(("0.0.0.0", port))
                return s.getsockname()[1]
            except OSError:
                continue
    return 0


def _usb_monitor_loop(state: StationState, stop_event: threading.Event):
    """Automatically detect USB printer plug-in / unplug events every 2 seconds."""
    while not stop_event.is_set():
        try:
            state.refresh_printers(force_pnp=True)
        except Exception as exc:
            _log(f"USB monitor error: {exc}")
        stop_event.wait(2.0)


def main():
    _log("Starting main()...")
    stop_event = threading.Event()
    try:
        port = find_free_port(8765)
        state = StationState(port)
        server = FastHTTPServer(("0.0.0.0", port), make_handler(state))
        port = server.server_port
        state.port = port
        srv_thread = threading.Thread(target=server.serve_forever, daemon=True)
        srv_thread.start()

        relay_thread = threading.Thread(target=relay_worker, args=(state, stop_event), daemon=True)
        relay_thread.start()
        mon_thread = threading.Thread(target=_usb_monitor_loop, args=(state, stop_event), daemon=True)
        mon_thread.start()
        _log(f"HTTP server listening on 0.0.0.0:{port}, Relay: {state.relay_url}")

        try:
            webview.create_window(
                "CampusInk Desktop Station",
                f"http://127.0.0.1:{port}/desktop",
                width=1060,
                height=780,
                min_size=(860, 660),
                background_color="#05070D",
            )
            _log("Launching webview...")
            webview.start()
        finally:
            stop_event.set()
            server.shutdown()
            shutil.rmtree(state.temp_dir, ignore_errors=True)
    except Exception:
        _log("FATAL:\n" + traceback.format_exc())
        raise


if __name__ == "__main__":
    main()

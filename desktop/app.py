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
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

LOG_PATH = os.path.join(tempfile.gettempdir(), "campusink_station.log")


def _log(msg: str):
    try:
        with open(LOG_PATH, "a", encoding="utf-8") as lf:
            lf.write(f"[{time.strftime('%H:%M:%S')}] {msg}\n")
    except Exception:
        pass


_log("Booting CampusInk...")
import qrcode
import webview

from printer_engine import list_printers, print_document
from ui_templates import DESKTOP_HTML, MOBILE_HTML
_log("Imports complete.")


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
        self.printers = list_printers()
        self.selected_printer = self.printers[0]["name"] if self.printers else ""
        self.token = self._new_token()
        self.session_expires_at = time.time() + 600
        self.connected_clients: set[str] = set()
        self.jobs: list[dict] = []
        self.temp_dir = tempfile.mkdtemp(prefix="campusink_session_")

    def _new_token(self) -> str:
        return secrets.token_urlsafe(6).upper()

    def mobile_url(self) -> str:
        self.lan_ip = get_lan_ip()
        return f"http://{self.lan_ip}:{self.port}/s/{self.token}"

    def refresh_session(self):
        with self.lock:
            self._cleanup_temp_dir()
            self.token = self._new_token()
            self.session_expires_at = time.time() + 600
            self.connected_clients.clear()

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
            return {
                "printers": self.printers,
                "selectedPrinter": self.selected_printer,
                "token": self.token,
                "mobileUrl": self.mobile_url(),
                "secondsRemaining": max(0, int(self.session_expires_at - time.time())),
                "connectedDevices": len(self.connected_clients),
                "jobs": self.jobs[-12:][::-1],
            }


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
                self._send_html(200, DESKTOP_HTML)
                return

            if path == "/api/desktop/state":
                self._send_json(200, state.to_dict())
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
                html = MOBILE_HTML.replace("__TOKEN__", state.token).replace(
                    "__PRINTER_NAME__", state.selected_printer or "No Printer Selected"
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
                with state.lock:
                    state.selected_printer = data.get("printer", state.selected_printer)
                self._send_json(200, {"ok": True})
                return

            if path == "/api/desktop/refresh-printers":
                printers = list_printers()
                with state.lock:
                    state.printers = printers
                    if printers and not any(p["name"] == state.selected_printer for p in printers):
                        state.selected_printer = printers[0]["name"]
                self._send_json(200, {"ok": True})
                return

            if path == "/api/desktop/refresh-session":
                state.refresh_session()
                self._send_json(200, {"ok": True})
                return

            if path == "/api/print":
                state.ensure_session_fresh()
                try:
                    fields, files = parse_multipart(self.headers, body)
                    token = fields.get("token", "")
                    if token != state.token:
                        self._send_json(403, {"error": "Session expired. Please scan the latest QR code."})
                        return
                    if not state.selected_printer:
                        self._send_json(400, {"error": "No Windows printer selected on the desktop station."})
                        return
                    if not files:
                        self._send_json(400, {"error": "No files uploaded."})
                        return

                    options = json.loads(fields.get("options", "{}"))
                    total_printed = 0
                    for filename, content in files:
                        safe_name = f"{secrets.token_hex(4)}_{filename}"
                        tmp_path = os.path.join(state.temp_dir, safe_name)
                        with open(tmp_path, "wb") as f:
                            f.write(content)
                        try:
                            res = print_document(
                                state.selected_printer,
                                tmp_path,
                                options,
                                job_title=f"CampusInk - {filename}",
                            )
                            total_printed += res["printedPages"]
                            with state.lock:
                                state.jobs.append(
                                    {
                                        "filename": filename,
                                        "printer": state.selected_printer,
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
                                        "printer": state.selected_printer,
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

                    self._send_json(
                        200,
                        {
                            "ok": True,
                            "message": f"Sent {len(files)} file(s) ({total_printed} page(s)) to {state.selected_printer}.",
                        },
                    )
                except Exception as exc:
                    self._send_json(500, {"error": str(exc)})
                return

            self._send_json(404, {"error": "Unknown endpoint"})

    return CampusInkHandler


class FastHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True

    def server_bind(self):
        _log("server_bind: binding socket...")
        self.socket.bind(self.server_address)
        self.server_address = self.socket.getsockname()
        self.server_name = "localhost"
        self.server_port = self.server_address[1]
        _log(f"server_bind: bound {self.server_port}")


def find_free_port(preferred: int = 8765) -> int:
    for port in (preferred, 8766, 8767, 5055, 8085, 8888, 9090, 0):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(("0.0.0.0", port))
                return s.getsockname()[1]
            except OSError:
                continue
    return 0


def main():
    _log("Starting main()...")
    try:
        port = find_free_port(8765)
        _log(f"Selected port {port}, initializing StationState...")
        state = StationState(port)
        _log("StationState ready, starting HTTP server...")
        server = FastHTTPServer(("0.0.0.0", port), make_handler(state))
        port = server.server_port
        state.port = port
        srv_thread = threading.Thread(target=server.serve_forever, daemon=True)
        srv_thread.start()
        _log(f"HTTP server listening on 0.0.0.0:{port} (LAN IP: {state.lan_ip})")

        try:
            webview.create_window(
                "CampusInk Desktop Station",
                f"http://127.0.0.1:{port}/desktop",
                width=1060,
                height=760,
                min_size=(860, 640),
                background_color="#05070D",
            )
            _log("Launching webview...")
            webview.start()
        finally:
            server.shutdown()
            shutil.rmtree(state.temp_dir, ignore_errors=True)
    except Exception:
        _log("FATAL:\n" + traceback.format_exc())
        raise


if __name__ == "__main__":
    main()

import base64
import io
import math
import os
import subprocess
import time
import win32print
import win32ui
import win32gui
import win32con
import pypdfium2 as pdfium
from PIL import Image, ImageDraw, ImageEnhance, ImageOps, ImageSequence, ImageWin

from document_converter import convert_to_printable_path

PAPER_MAP = {
    "A4": win32con.DMPAPER_A4,
    "Letter": win32con.DMPAPER_LETTER,
    "Legal": win32con.DMPAPER_LEGAL,
    "Ledger": getattr(win32con, "DMPAPER_TABLOID", 3),
    "A3": win32con.DMPAPER_A3,
    "A5": getattr(win32con, "DMPAPER_A5", 11),
    "B4": getattr(win32con, "DMPAPER_B4", 12),
    "B5": getattr(win32con, "DMPAPER_B5", 13),
    "Executive": getattr(win32con, "DMPAPER_EXECUTIVE", 7),
    "L35x5": getattr(win32con, "DMPAPER_JAPANESE_POSTCARD", 43),
    "4x6": getattr(win32con, "DMPAPER_JAPANESE_POSTCARD", 43),
}

PAPER_DIMENSIONS_MM = {
    "A4": (210, 297),
    "Letter": (216, 279),
    "Legal": (216, 356),
    "Ledger": (279, 432),
    "A3": (297, 420),
    "A5": (148, 210),
    "B4": (250, 353),
    "B5": (176, 250),
    "Executive": (184, 267),
    "L35x5": (89, 127),
    "4x6": (102, 152),
}

TRAY_MAP = {
    "auto": getattr(win32con, "DMBIN_AUTO", 7),
    "main": getattr(win32con, "DMBIN_ONLYONE", 1),
    "manual": getattr(win32con, "DMBIN_MANUAL", 4),
    "envelope": getattr(win32con, "DMBIN_ENVMANUAL", 6),
}

QUALITY_DPI = {
    "draft": (150, 1.8),
    "normal": (300, 3.0),
    "high": (600, 4.0),
}

VIRTUAL_KEYWORDS = (
    "microsoft print to pdf",
    "onenote",
    "microsoft xps",
    "send to onenote",
    "pdfcreator",
    "adobe pdf",
    "foxit",
    "fax",
)

VIRTUAL_PORTS = ("PORTPROMPT:", "FILE:", "NUL:", "SHRFAX:")

PRINTER_STATUS_OFFLINE = getattr(win32print, "PRINTER_STATUS_OFFLINE", 0x00000080)
PRINTER_STATUS_ERROR = getattr(win32print, "PRINTER_STATUS_ERROR", 0x00000002)
PRINTER_STATUS_NOT_AVAILABLE = getattr(win32print, "PRINTER_STATUS_NOT_AVAILABLE", 0x00001000)
CREATE_NO_WINDOW = 0x08000000

_pnp_cache = {"ts": 0.0, "names": set(), "ok": False}


def get_present_pnp_printers(force: bool = False) -> tuple[set[str], bool]:
    """Query Windows PnP for currently plugged-in physical printers / print queues (cached 1.8s)."""
    now = time.time()
    if not force and (now - _pnp_cache["ts"]) < 1.8:
        return _pnp_cache["names"], _pnp_cache["ok"]

    try:
        proc = subprocess.run(
            [
                "powershell",
                "-NoProfile",
                "-NonInteractive",
                "-Command",
                "Get-PnpDevice -PresentOnly | Where-Object { $_.Class -in 'Printer','PrintQueue','USBPrint' -and $_.Status -eq 'OK' } | Select-Object -ExpandProperty FriendlyName",
            ],
            capture_output=True,
            text=True,
            timeout=4,
            creationflags=CREATE_NO_WINDOW,
        )
        if proc.returncode == 0:
            names = {line.strip().lower() for line in proc.stdout.splitlines() if line.strip()}
            _pnp_cache["ts"] = now
            _pnp_cache["names"] = names
            _pnp_cache["ok"] = True
            return names, True
    except Exception:
        pass

    _pnp_cache["ts"] = now
    _pnp_cache["ok"] = False
    return set(), False


def is_virtual_printer(name: str, port: str) -> bool:
    n_low = (name or "").strip().lower()
    p_up = (port or "").strip().upper()
    if any(k in n_low for k in VIRTUAL_KEYWORDS):
        return True
    if any(p_up.startswith(vp) for vp in VIRTUAL_PORTS):
        return True
    return False


def parse_page_selection(total_pages: int, range_type: str, custom_range: str) -> list[int]:
    """Return 0-based page indices based on user selection."""
    if total_pages <= 0:
        return []
    if range_type == "odd":
        return [i for i in range(total_pages) if (i + 1) % 2 == 1]
    if range_type == "even":
        return [i for i in range(total_pages) if (i + 1) % 2 == 0]
    if range_type in ("custom", "selected") and custom_range.strip():
        chosen = set()
        for part in custom_range.split(","):
            part = part.strip()
            if not part:
                continue
            if "-" in part:
                pieces = part.split("-", 1)
                try:
                    start = max(1, int(pieces[0]))
                    end = min(total_pages, int(pieces[1]))
                    for p in range(start, end + 1):
                        chosen.add(p - 1)
                except ValueError:
                    continue
            else:
                try:
                    p = int(part)
                    if 1 <= p <= total_pages:
                        chosen.add(p - 1)
                except ValueError:
                    continue
        if chosen:
            return sorted(chosen)
    return list(range(total_pages))


def get_default_printer_name() -> str:
    try:
        return win32print.GetDefaultPrinter()
    except Exception:
        return ""


def list_printers(include_virtual: bool = False, force_pnp: bool = False) -> list[dict]:
    """Discover printers and accurately report real physical/USB connection status."""
    default_name = get_default_printer_name()
    pnp_names, pnp_ok = get_present_pnp_printers(force=force_pnp)

    flags = win32print.PRINTER_ENUM_LOCAL | win32print.PRINTER_ENUM_CONNECTIONS
    printers_raw = win32print.EnumPrinters(flags, None, 2)
    result = []

    for info in printers_raw:
        name = info.get("pPrinterName", "Unknown Printer")
        port = info.get("pPortName", "")
        driver = info.get("pDriverName", "")
        attr = int(info.get("Attributes", 0))
        status_code = int(info.get("Status", 0))
        jobs = int(info.get("cJobs", 0))
        devmode = info.get("pDevMode")

        virtual = is_virtual_printer(name, port)
        work_offline = bool(attr & win32print.PRINTER_ATTRIBUTE_WORK_OFFLINE)
        status_offline = bool(
            status_code & (PRINTER_STATUS_OFFLINE | PRINTER_STATUS_ERROR | PRINTER_STATUS_NOT_AVAILABLE)
        )

        port_upper = port.upper()
        is_usb = "USB" in port_upper
        if virtual:
            connection = "Virtual / Software"
            is_connected = True
            status_label = "Virtual Ready"
        elif is_usb:
            connection = "USB"
            pnp_present = (name.strip().lower() in pnp_names) if pnp_ok else True
            is_connected = (not work_offline) and (not status_offline) and pnp_present
            status_label = "Connected" if is_connected else "USB Disconnected"
        elif "WSD" in port_upper or "IP_" in port_upper or port.count(".") == 3:
            connection = "Wi-Fi / Network"
            is_connected = (not work_offline) and (not status_offline)
            status_label = "Connected" if is_connected else "Offline"
        else:
            connection = port or "Windows Spooler"
            is_connected = (not work_offline) and (not status_offline)
            status_label = "Connected" if is_connected else "Offline"

        if virtual and not include_virtual:
            continue

        supports_color = True
        supports_duplex = False
        if devmode is not None:
            try:
                supports_color = bool(devmode.Fields & win32con.DM_COLOR)
            except Exception:
                supports_color = True
            try:
                supports_duplex = bool(devmode.Fields & win32con.DM_DUPLEX)
            except Exception:
                supports_duplex = False

        result.append(
            {
                "name": name,
                "port": port,
                "driver": driver,
                "connection": connection,
                "isDefault": name == default_name,
                "isVirtual": virtual,
                "isUsb": is_usb,
                "isConnected": is_connected,
                "supportsColor": supports_color,
                "supportsDuplex": supports_duplex,
                "jobs": jobs,
                "status": status_label,
                "paperSizes": list(PAPER_DIMENSIONS_MM.keys()),
            }
        )

    result.sort(key=lambda p: (not p["isConnected"], p["isVirtual"], not p["isDefault"], p["name"].lower()))
    return result


def verify_printer_connected(printer_name: str, include_virtual: bool = False) -> tuple[bool, str]:
    """Perform a live pre-print verification before sending any job to the spooler."""
    if not printer_name:
        return False, "No Printer Connected. Please connect your printer USB cable to the laptop."

    printers = list_printers(include_virtual=include_virtual, force_pnp=True)
    match = next((p for p in printers if p["name"] == printer_name), None)
    if match is None:
        return False, "No Printer Connected. Selected printer is unavailable or unplugged."
    if not match["isConnected"]:
        if match["isUsb"]:
            return (
                False,
                f"No Printer Connected. {printer_name} USB cable is unplugged or printer is powered off.",
            )
        return False, f"Printer offline: {printer_name} is not currently reachable."
    return True, "Connected"


def _normalize_options(options: dict) -> dict:
    duplex_raw = options.get("duplex", "off")
    if isinstance(duplex_raw, bool):
        duplex_mode = "long" if duplex_raw else "off"
    else:
        ds = str(duplex_raw).lower()
        duplex_mode = ds if ds in ("off", "long", "short", "manual") else ("long" if ds == "true" else "off")

    multi_mode = str(options.get("multiPageMode", "single")).lower()
    if multi_mode not in ("single", "multiple", "poster", "booklet"):
        multi_mode = "single"

    pages_per_sheet = int(options.get("pagesPerSheet", 1) or 1)
    if multi_mode == "single":
        pages_per_sheet = 1
    elif multi_mode == "multiple" and pages_per_sheet not in (2, 4, 6, 9):
        pages_per_sheet = 2
    elif multi_mode not in ("multiple",) and pages_per_sheet not in (1, 2, 4, 6, 9):
        pages_per_sheet = 1

    valid_positions = (
        "center",
        "top-left",
        "top-middle",
        "top-right",
        "middle-left",
        "middle-right",
        "bottom-left",
        "bottom-middle",
        "bottom-right",
    )
    position = str(options.get("position", "center")).lower()
    if position not in valid_positions:
        position = "center"

    quality = str(options.get("quality", "normal")).lower()
    if quality not in QUALITY_DPI:
        quality = "normal"

    return {
        "paperSize": options.get("paperSize", "A4") if options.get("paperSize") in PAPER_DIMENSIONS_MM else "A4",
        "orientation": str(options.get("orientation", "portrait")).lower(),
        "colorMode": "bw" if str(options.get("colorMode", "color")).lower() == "bw" else "color",
        "copies": max(1, min(50, int(options.get("copies", 1) or 1))),
        "collate": bool(options.get("collate", True)),
        "reverseOrder": bool(options.get("reverseOrder", False)),
        "margins": str(options.get("margins", "normal")).lower(),
        "position": position,
        "pageRangeType": str(options.get("pageRangeType", "all")).lower(),
        "customRange": str(options.get("customRange", "")),
        "scaleMode": str(options.get("scaleMode", "fit")).lower(),
        "scalePercent": max(25, min(200, int(options.get("scalePercent", 100) or 100))),
        "duplexMode": duplex_mode,
        "multiPageMode": multi_mode,
        "pagesPerSheet": pages_per_sheet,
        "pageBorder": bool(options.get("pageBorder", False)),
        "quality": quality,
        "paperSource": str(options.get("paperSource", "auto")).lower(),
        "brightness": max(-50, min(50, int(options.get("brightness", 0) or 0))),
        "contrast": max(-50, min(50, int(options.get("contrast", 0) or 0))),
    }


def _apply_enhancements(img: Image.Image, opts: dict) -> Image.Image:
    b = opts["brightness"]
    c = opts["contrast"]
    if b != 0:
        img = ImageEnhance.Brightness(img).enhance(max(0.2, 1.0 + b / 100.0))
    if c != 0:
        img = ImageEnhance.Contrast(img).enhance(max(0.2, 1.0 + c / 100.0))
    if opts["colorMode"] == "bw":
        img = ImageOps.grayscale(img).convert("RGB")
    return img


def _load_source_pages(file_path: str, opts: dict, render_scale: float) -> tuple[list[tuple[int, Image.Image]], int, list[int], bool]:
    """Convert non-PDF Office/Text formats if needed and return selected source page images."""
    converted_path, temp_pdf = convert_to_printable_path(file_path, os.path.dirname(file_path) or None)
    try:
        ext = os.path.splitext(converted_path)[1].lower()
        is_pdf = ext == ".pdf"
        raw_pages: list[tuple[int, Image.Image]] = []
        if is_pdf:
            doc = pdfium.PdfDocument(converted_path)
            try:
                total_pages = len(doc)
                selected_indices = parse_page_selection(total_pages, opts["pageRangeType"], opts["customRange"])
                if opts["reverseOrder"]:
                    selected_indices = list(reversed(selected_indices))
                for idx in selected_indices:
                    page = doc[idx]
                    bitmap = page.render(scale=render_scale)
                    pil_img = bitmap.to_pil().convert("RGB")
                    raw_pages.append((idx + 1, _apply_enhancements(pil_img, opts)))
            finally:
                doc.close()
        else:
            with Image.open(converted_path) as img:
                frames = list(ImageSequence.Iterator(img))
                total_pages = len(frames)
                selected_indices = parse_page_selection(total_pages, opts["pageRangeType"], opts["customRange"])
                if opts["reverseOrder"]:
                    selected_indices = list(reversed(selected_indices))
                for idx in selected_indices:
                    frame = ImageOps.exif_transpose(frames[idx].convert("RGB"))
                    raw_pages.append((idx + 1, _apply_enhancements(frame, opts)))
        return raw_pages, total_pages, selected_indices, is_pdf
    finally:
        if temp_pdf and os.path.exists(temp_pdf):
            try:
                os.remove(temp_pdf)
            except Exception:
                pass


def _grid_for_nup(nup: int, landscape: bool) -> tuple[int, int]:
    if nup == 2:
        return (2, 1) if landscape else (1, 2)
    if nup == 4:
        return (2, 2)
    if nup == 6:
        return (3, 2) if landscape else (2, 3)
    if nup == 9:
        return (3, 3)
    return (1, 1)


def _position_offset(position: str, cell_w: int, cell_h: int, draw_w: int, draw_h: int) -> tuple[int, int]:
    """Compute (dx, dy) alignment offset inside a sheet/cell for the 9-point Position setting."""
    if position.endswith("left"):
        dx = 0
    elif position.endswith("right"):
        dx = cell_w - draw_w
    else:
        dx = (cell_w - draw_w) // 2

    if position.startswith("top"):
        dy = 0
    elif position.startswith("bottom"):
        dy = cell_h - draw_h
    else:
        dy = (cell_h - draw_h) // 2
    return dx, dy


def _compose_sheets(
    source_pages: list[tuple[int, Image.Image]],
    sheet_w: int,
    sheet_h: int,
    opts: dict,
    is_pdf: bool,
    src_dpi: float,
) -> list[tuple[list[int], Image.Image]]:
    """Compose logical pages into physical paper sheets with margins, position, scaling, Singly/Multiple/Poster/Booklet, and borders."""
    margin_map = {"normal": 0.04, "printable": 0.025, "narrow": 0.015, "wide": 0.07, "none": 0.0}
    margin_ratio = margin_map.get(opts["margins"], 0.04)
    pad_x = int(sheet_w * margin_ratio)
    pad_y = int(sheet_h * margin_ratio)
    avail_w = max(1, sheet_w - 2 * pad_x)
    avail_h = max(1, sheet_h - 2 * pad_y)

    multi_mode = opts.get("multiPageMode", "single")
    position = opts.get("position", "center")

    # Poster mode: split each logical page into a 2x2 tiled poster across 4 sheets
    if multi_mode == "poster":
        sheets: list[tuple[list[int], Image.Image]] = []
        for page_num, pil_img in source_pages:
            iw, ih = pil_img.size
            hw = max(1, iw // 2)
            hh = max(1, ih // 2)
            quads = [
                (0, 0, hw, hh),
                (hw, 0, iw, hh),
                (0, hh, hw, ih),
                (hw, hh, iw, ih),
            ]
            for qi, box in enumerate(quads, 1):
                tile = pil_img.crop(box)
                sheet = Image.new("RGB", (sheet_w, sheet_h), (255, 255, 255))
                tw, th = tile.size
                ratio = min(avail_w / max(1, tw), avail_h / max(1, th))
                draw_w = max(1, int(tw * ratio))
                draw_h = max(1, int(th * ratio))
                resized = tile.resize((draw_w, draw_h), Image.Resampling.LANCZOS)
                dx, dy = _position_offset(position, avail_w, avail_h, draw_w, draw_h)
                sheet.paste(resized, (pad_x + dx, pad_y + dy))
                if opts["pageBorder"]:
                    ImageDraw.Draw(sheet).rectangle(
                        [pad_x, pad_y, pad_x + avail_w - 1, pad_y + avail_h - 1],
                        outline=(100, 116, 139),
                        width=max(1, sheet_w // 400),
                    )
                sheets.append(([f"{page_num}.{qi}"], sheet))
        return sheets

    # Booklet mode: pad to multiple of 4 and pair pages saddle-stitch side-by-side
    if multi_mode == "booklet":
        padded = list(source_pages)
        while len(padded) % 4 != 0:
            blank = Image.new("RGB", padded[0][1].size if padded else (400, 560), (255, 255, 255))
            padded.append((0, blank))
        n = len(padded)
        ordered_pairs: list[list[tuple[int, Image.Image]]] = []
        left_i, right_i = 0, n - 1
        front = True
        while left_i < right_i:
            if front:
                ordered_pairs.append([padded[right_i], padded[left_i]])
            else:
                ordered_pairs.append([padded[left_i], padded[right_i]])
            left_i += 1
            right_i -= 1
            front = not front

        cols, rows = (2, 1) if sheet_w >= sheet_h else (1, 2)
        gap = max(0, int(min(sheet_w, sheet_h) * 0.014))
        cell_w = max(1, (avail_w - gap * (cols - 1)) // cols)
        cell_h = max(1, (avail_h - gap * (rows - 1)) // rows)
        sheets = []
        for pair in ordered_pairs:
            sheet = Image.new("RGB", (sheet_w, sheet_h), (255, 255, 255))
            draw = ImageDraw.Draw(sheet)
            pnums = []
            for slot, (pnum, pil_img) in enumerate(pair):
                pnums.append(pnum if pnum else "Blank")
                col = slot % cols
                row = slot // cols
                cx = pad_x + col * (cell_w + gap)
                cy = pad_y + row * (cell_h + gap)
                iw, ih = pil_img.size
                ratio = min(cell_w / max(1, iw), cell_h / max(1, ih))
                draw_w = max(1, int(iw * ratio))
                draw_h = max(1, int(ih * ratio))
                resized = pil_img.resize((draw_w, draw_h), Image.Resampling.LANCZOS)
                dx, dy = _position_offset(position, cell_w, cell_h, draw_w, draw_h)
                sheet.paste(resized, (cx + dx, cy + dy))
                if opts["pageBorder"]:
                    draw.rectangle([cx, cy, cx + cell_w - 1, cy + cell_h - 1], outline=(100, 116, 139), width=max(1, sheet_w // 400))
            sheets.append((pnums, sheet))
        return sheets

    nup = opts["pagesPerSheet"]
    cols, rows = _grid_for_nup(nup, sheet_w >= sheet_h)
    gap = max(0, int(min(sheet_w, sheet_h) * 0.018)) if nup > 1 else 0
    cell_w = max(1, (avail_w - gap * (cols - 1)) // cols)
    cell_h = max(1, (avail_h - gap * (rows - 1)) // rows)

    if sheet_w > sheet_h:
        w_mm = max(PAPER_DIMENSIONS_MM.get(opts["paperSize"], (210, 297)))
    else:
        w_mm = min(PAPER_DIMENSIONS_MM.get(opts["paperSize"], (210, 297)))
    sheet_dpi = sheet_w / max(1.0, (w_mm / 25.4))

    sheets = []
    for chunk_start in range(0, len(source_pages), nup):
        chunk = source_pages[chunk_start : chunk_start + nup]
        sheet = Image.new("RGB", (sheet_w, sheet_h), (255, 255, 255))
        draw = ImageDraw.Draw(sheet)
        page_nums: list[int] = []

        for slot, (page_num, pil_img) in enumerate(chunk):
            page_nums.append(page_num)
            col = slot % cols
            row = slot // cols
            cx = pad_x + col * (cell_w + gap)
            cy = pad_y + row * (cell_h + gap)
            iw, ih = pil_img.size

            if opts["scaleMode"] == "fill":
                ratio = max(cell_w / max(1, iw), cell_h / max(1, ih))
                nw = max(1, int(iw * ratio))
                nh = max(1, int(ih * ratio))
                resized = pil_img.resize((nw, nh), Image.Resampling.LANCZOS)
                left = max(0, (nw - cell_w) // 2)
                top = max(0, (nh - cell_h) // 2)
                cropped = resized.crop((left, top, left + cell_w, top + cell_h))
                sheet.paste(cropped, (cx, cy))
            elif opts["scaleMode"] == "shrink":
                # Shrink only if oversized; never upscale small content
                target_w = max(1, int((iw / (src_dpi if is_pdf else 150.0)) * sheet_dpi))
                target_h = max(1, int((ih / (src_dpi if is_pdf else 150.0)) * sheet_dpi))
                ratio = min(1.0, cell_w / max(1, target_w), cell_h / max(1, target_h))
                draw_w = max(1, int(target_w * ratio))
                draw_h = max(1, int(target_h * ratio))
                resized = pil_img.resize((draw_w, draw_h), Image.Resampling.LANCZOS)
                dx, dy = _position_offset(position, cell_w, cell_h, draw_w, draw_h)
                sheet.paste(resized, (cx + dx, cy + dy))
            elif opts["scaleMode"] == "actual" and nup == 1:
                target_w = max(1, int((iw / (src_dpi if is_pdf else 150.0)) * sheet_dpi))
                target_h = max(1, int((ih / (src_dpi if is_pdf else 150.0)) * sheet_dpi))
                ratio = min(1.0, cell_w / target_w, cell_h / target_h)
                draw_w = max(1, int(target_w * ratio))
                draw_h = max(1, int(target_h * ratio))
                resized = pil_img.resize((draw_w, draw_h), Image.Resampling.LANCZOS)
                dx, dy = _position_offset(position, cell_w, cell_h, draw_w, draw_h)
                sheet.paste(resized, (cx + dx, cy + dy))
            elif opts["scaleMode"] == "custom":
                pct = opts["scalePercent"] / 100.0
                base_ratio = min(cell_w / max(1, iw), cell_h / max(1, ih))
                draw_w = max(1, int(iw * base_ratio * pct))
                draw_h = max(1, int(ih * base_ratio * pct))
                resized = pil_img.resize((draw_w, draw_h), Image.Resampling.LANCZOS)
                if draw_w > cell_w or draw_h > cell_h:
                    left = max(0, (draw_w - cell_w) // 2)
                    top = max(0, (draw_h - cell_h) // 2)
                    cropped = resized.crop((left, top, left + min(cell_w, draw_w), top + min(cell_h, draw_h)))
                    dx, dy = _position_offset(position, cell_w, cell_h, cropped.width, cropped.height)
                    sheet.paste(cropped, (cx + dx, cy + dy))
                else:
                    dx, dy = _position_offset(position, cell_w, cell_h, draw_w, draw_h)
                    sheet.paste(resized, (cx + dx, cy + dy))
            else:
                ratio = min(cell_w / max(1, iw), cell_h / max(1, ih))
                draw_w = max(1, int(iw * ratio))
                draw_h = max(1, int(ih * ratio))
                resized = pil_img.resize((draw_w, draw_h), Image.Resampling.LANCZOS)
                dx, dy = _position_offset(position, cell_w, cell_h, draw_w, draw_h)
                sheet.paste(resized, (cx + dx, cy + dy))

            if opts["pageBorder"]:
                draw.rectangle([cx, cy, cx + cell_w - 1, cy + cell_h - 1], outline=(100, 116, 139), width=max(1, sheet_w // 400))

        sheets.append((page_nums, sheet))
    return sheets


def _resolve_orientation(orientation: str, source_pages: list[tuple[int, Image.Image]], nup: int) -> str:
    if orientation in ("portrait", "landscape"):
        return orientation
    # Auto orientation based on first page aspect (swapped when 2-up/6-up looks cleaner)
    if source_pages:
        iw, ih = source_pages[0][1].size
        is_src_land = iw > ih
        if nup in (2, 6):
            return "portrait" if is_src_land else "landscape"
        return "landscape" if is_src_land else "portrait"
    return "portrait"


def render_pages_from_file(file_path: str, range_type: str, custom_range: str, color_mode: str) -> list[Image.Image]:
    """Legacy convenience wrapper returning rendered pages."""
    opts = _normalize_options(
        {
            "pageRangeType": range_type,
            "customRange": custom_range,
            "colorMode": color_mode,
        }
    )
    pages, _t, _s, _p = _load_source_pages(file_path, opts, render_scale=3.0)
    return [im for _, im in pages]


def print_document(printer_name: str, file_path: str, options: dict, job_title: str = "CampusInk Job") -> dict:
    """Spool PDF, Word, Excel, PowerPoint, Text, or Image files to a Windows printer with full options."""
    opts = _normalize_options(options)
    dpi_val, pdf_scale = QUALITY_DPI[opts["quality"]]

    source_pages, _total, _selected, is_pdf = _load_source_pages(file_path, opts, render_scale=pdf_scale)
    if not source_pages:
        raise ValueError("No pages selected to print.")

    final_orientation = _resolve_orientation(opts["orientation"], source_pages, opts["pagesPerSheet"])

    hprinter = win32print.OpenPrinter(printer_name)
    try:
        props = win32print.GetPrinter(hprinter, 2)
        devmode = props.get("pDevMode")
        if devmode is not None:
            devmode.Fields |= (
                win32con.DM_PAPERSIZE
                | win32con.DM_ORIENTATION
                | win32con.DM_COLOR
                | win32con.DM_PRINTQUALITY
                | win32con.DM_DEFAULTSOURCE
                | win32con.DM_DUPLEX
            )
            devmode.PaperSize = PAPER_MAP.get(opts["paperSize"], win32con.DMPAPER_A4)
            devmode.Orientation = (
                win32con.DMORIENT_LANDSCAPE
                if final_orientation == "landscape"
                else win32con.DMORIENT_PORTRAIT
            )
            devmode.Color = (
                win32con.DMCOLOR_MONOCHROME
                if opts["colorMode"] == "bw"
                else win32con.DMCOLOR_COLOR
            )
            devmode.PrintQuality = dpi_val
            devmode.DefaultSource = TRAY_MAP.get(opts["paperSource"], TRAY_MAP["auto"])
            if opts["duplexMode"] == "long":
                devmode.Duplex = win32con.DMDUP_VERTICAL
            elif opts["duplexMode"] == "short":
                devmode.Duplex = win32con.DMDUP_HORIZONTAL
            else:
                devmode.Duplex = win32con.DMDUP_SIMPLEX

        hdc = win32gui.CreateDC("WINSPOOL", printer_name, devmode)
        dc = win32ui.CreateDCFromHandle(hdc)
        try:
            printable_w = dc.GetDeviceCaps(win32con.HORZRES)
            printable_h = dc.GetDeviceCaps(win32con.VERTRES)

            composed_sheets = _compose_sheets(
                source_pages,
                printable_w,
                printable_h,
                opts,
                is_pdf=is_pdf,
                src_dpi=72.0 * pdf_scale,
            )

            dc.StartDoc(job_title)
            copies = opts["copies"]
            if opts["collate"]:
                order = [img for _nums, img in composed_sheets] * copies
            else:
                order = []
                for _nums, img in composed_sheets:
                    order.extend([img] * copies)

            for img in order:
                dc.StartPage()
                dib = ImageWin.Dib(img)
                dib.draw(dc.GetHandleOutput(), (0, 0, printable_w, printable_h))
                dc.EndPage()
            dc.EndDoc()
        finally:
            dc.DeleteDC()
    finally:
        win32print.ClosePrinter(hprinter)

    return {
        "printedPages": len(source_pages),
        "printedSheets": len(composed_sheets),
        "copies": opts["copies"],
        "printer": printer_name,
    }


def render_preview_pages(file_path: str, options: dict, max_pages: int = 20) -> dict:
    """Render WYSIWYG virtual paper sheet previews for PDF, Word, Excel, PPT, Text, and Images."""
    opts = _normalize_options(options)
    source_pages, total_pages, selected_indices, is_pdf = _load_source_pages(file_path, opts, render_scale=1.35)
    if not source_pages:
        raise ValueError("No pages match the selected page range.")

    final_orientation = _resolve_orientation(opts["orientation"], source_pages, opts["pagesPerSheet"])
    w_mm, h_mm = PAPER_DIMENSIONS_MM.get(opts["paperSize"], (210, 297))
    if final_orientation == "landscape":
        w_mm, h_mm = h_mm, w_mm

    long_edge_px = 760
    if w_mm >= h_mm:
        sheet_w = long_edge_px
        sheet_h = max(1, int(round(long_edge_px * (h_mm / w_mm))))
    else:
        sheet_h = long_edge_px
        sheet_w = max(1, int(round(long_edge_px * (w_mm / h_mm))))

    composed = _compose_sheets(
        source_pages,
        sheet_w,
        sheet_h,
        opts,
        is_pdf=is_pdf,
        src_dpi=72.0 * 1.35,
    )

    preview_pages = []
    for page_nums, sheet in composed[:max_pages]:
        buf = io.BytesIO()
        sheet.save(buf, format="JPEG", quality=82, optimize=True)
        b64 = base64.b64encode(buf.getvalue()).decode("ascii")
        label = str(page_nums[0]) if len(page_nums) == 1 else f"{page_nums[0]}–{page_nums[-1]}"
        preview_pages.append(
            {
                "pageNumber": label,
                "width": sheet_w,
                "height": sheet_h,
                "dataUrl": f"data:image/jpeg;base64,{b64}",
            }
        )

    total_sides = len(composed) * opts["copies"]
    physical_sheets = (total_sides + 1) // 2 if opts["duplexMode"] != "off" else total_sides

    return {
        "ok": True,
        "totalPages": total_pages,
        "selectedPages": len(selected_indices),
        "sheetCount": len(composed),
        "truncated": len(composed) > max_pages,
        "copies": opts["copies"],
        "duplex": opts["duplexMode"] != "off",
        "duplexMode": opts["duplexMode"],
        "pagesPerSheet": opts["pagesPerSheet"],
        "collate": opts["collate"],
        "reverseOrder": opts["reverseOrder"],
        "quality": opts["quality"],
        "physicalSheets": physical_sheets,
        "position": opts["position"],
        "multiPageMode": opts["multiPageMode"],
        "paperSize": opts["paperSize"],
        "sheetWidthMm": w_mm,
        "sheetHeightMm": h_mm,
        "orientation": final_orientation,
        "colorMode": opts["colorMode"],
        "margins": opts["margins"],
        "scaleMode": opts["scaleMode"],
        "scalePercent": opts["scalePercent"],
        "pages": preview_pages,
    }

import os
import win32print
import win32ui
import win32gui
import win32con
import pypdfium2 as pdfium
from PIL import Image, ImageWin, ImageOps

PAPER_MAP = {
    "A4": win32con.DMPAPER_A4,
    "Letter": win32con.DMPAPER_LETTER,
    "Legal": win32con.DMPAPER_LEGAL,
    "A3": win32con.DMPAPER_A3,
}

# Constants from wingdi.h in case win32con misses any
DC_DUPLEX = 7
DC_COLORDEVICE = 32


def parse_page_selection(total_pages: int, range_type: str, custom_range: str) -> list[int]:
    """Return 0-based page indices based on user selection."""
    if total_pages <= 0:
        return []
    if range_type == "odd":
        return [i for i in range(total_pages) if (i + 1) % 2 == 1]
    if range_type == "even":
        return [i for i in range(total_pages) if (i + 1) % 2 == 0]
    if range_type == "custom" and custom_range.strip():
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


def list_printers() -> list[dict]:
    """Discover all local, USB, Wi-Fi, and network printers installed on Windows."""
    default_name = get_default_printer_name()
    flags = win32print.PRINTER_ENUM_LOCAL | win32print.PRINTER_ENUM_CONNECTIONS
    printers_raw = win32print.EnumPrinters(flags, None, 2)
    result = []

    for info in printers_raw:
        name = info.get("pPrinterName", "Unknown Printer")
        port = info.get("pPortName", "")
        driver = info.get("pDriverName", "")
        status_code = info.get("Status", 0)
        jobs = info.get("cJobs", 0)
        devmode = info.get("pDevMode")

        # Read capabilities from cached DEVMODE to avoid slow/hanging printer driver DLL calls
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

        # Infer connection type cleanly from Windows port
        port_upper = port.upper()
        if "USB" in port_upper:
            connection = "USB"
        elif "WSD" in port_upper or "IP_" in port_upper or port.count(".") == 3:
            connection = "Wi-Fi / Network"
        elif "PORTPROMPT" in port_upper or "FILE" in port_upper:
            connection = "Virtual / PDF"
        else:
            connection = port or "Windows Spooler"

        status_label = "Ready" if status_code == 0 else f"Status 0x{status_code:X}"

        result.append(
            {
                "name": name,
                "port": port,
                "driver": driver,
                "connection": connection,
                "isDefault": name == default_name,
                "supportsColor": supports_color,
                "supportsDuplex": supports_duplex,
                "jobs": jobs,
                "status": status_label,
                "paperSizes": ["A4", "Letter", "Legal", "A3"],
            }
        )

    # Sort default printer first
    result.sort(key=lambda p: (not p["isDefault"], p["name"].lower()))
    return result


def render_pages_from_file(file_path: str, range_type: str, custom_range: str, color_mode: str) -> list[Image.Image]:
    """Render selected pages from PDF, JPG, or PNG into PIL RGB images at print resolution."""
    ext = os.path.splitext(file_path)[1].lower()
    images: list[Image.Image] = []

    if ext == ".pdf":
        doc = pdfium.PdfDocument(file_path)
        total = len(doc)
        indices = parse_page_selection(total, range_type, custom_range)
        for idx in indices:
            page = doc[idx]
            # 300 DPI scale factor (72 * 4.16 ~= 300 DPI; cap cleanly at scale=3 for speed + sharpness)
            bitmap = page.render(scale=3.0)
            pil_img = bitmap.to_pil().convert("RGB")
            if color_mode == "bw":
                pil_img = ImageOps.grayscale(pil_img).convert("RGB")
            images.append(pil_img)
        doc.close()
    else:
        with Image.open(file_path) as img:
            pil_img = ImageOps.exif_transpose(img).convert("RGB")
            if color_mode == "bw":
                pil_img = ImageOps.grayscale(pil_img).convert("RGB")
            images.append(pil_img)

    return images


def print_document(printer_name: str, file_path: str, options: dict, job_title: str = "CampusInk Job") -> dict:
    """Spool a PDF/JPG/PNG file to a real Windows printer using native GDI + DEVMODE."""
    paper_size = options.get("paperSize", "A4")
    orientation = options.get("orientation", "portrait")
    color_mode = options.get("colorMode", "color")
    copies = max(1, min(50, int(options.get("copies", 1))))
    margins = options.get("margins", "normal")
    range_type = options.get("pageRangeType", "all")
    custom_range = options.get("customRange", "")
    scale_mode = options.get("scaleMode", "fit")
    duplex = options.get("duplex", False)

    images = render_pages_from_file(file_path, range_type, custom_range, color_mode)
    if not images:
        raise ValueError("No pages selected to print.")

    hprinter = win32print.OpenPrinter(printer_name)
    try:
        props = win32print.GetPrinter(hprinter, 2)
        devmode = props.get("pDevMode")
        if devmode is not None:
            devmode.Fields |= (
                win32con.DM_PAPERSIZE
                | win32con.DM_ORIENTATION
                | win32con.DM_COLOR
                | win32con.DM_COPIES
            )
            devmode.PaperSize = PAPER_MAP.get(paper_size, win32con.DMPAPER_A4)
            devmode.Orientation = (
                win32con.DMORIENT_LANDSCAPE
                if orientation == "landscape"
                else win32con.DMORIENT_PORTRAIT
            )
            devmode.Color = (
                win32con.DMCOLOR_MONOCHROME
                if color_mode == "bw"
                else win32con.DMCOLOR_COLOR
            )
            devmode.Copies = copies
            if duplex:
                devmode.Fields |= win32con.DM_DUPLEX
                devmode.Duplex = win32con.DMDUP_VERTICAL

        hdc = win32gui.CreateDC("WINSPOOL", printer_name, devmode)
        dc = win32ui.CreateDCFromHandle(hdc)
        try:
            printable_w = dc.GetDeviceCaps(win32con.HORZRES)
            printable_h = dc.GetDeviceCaps(win32con.VERTRES)

            margin_ratio = 0.04 if margins == "normal" else 0.015 if margins == "narrow" else 0.0
            pad_x = int(printable_w * margin_ratio)
            pad_y = int(printable_h * margin_ratio)
            avail_w = max(1, printable_w - 2 * pad_x)
            avail_h = max(1, printable_h - 2 * pad_y)

            dc.StartDoc(job_title)
            for _copy in range(copies):
                for img in images:
                    dc.StartPage()
                    iw, ih = img.size

                    if scale_mode == "actual":
                        dpi_x = dc.GetDeviceCaps(win32con.LOGPIXELSX) or 300
                        dpi_y = dc.GetDeviceCaps(win32con.LOGPIXELSY) or 300
                        # Assume 216 DPI source render for PDFs (72*3) or 150 DPI images
                        target_w = int((iw / 216.0) * dpi_x)
                        target_h = int((ih / 216.0) * dpi_y)
                        ratio = min(1.0, avail_w / max(1, target_w), avail_h / max(1, target_h))
                        draw_w = int(target_w * ratio)
                        draw_h = int(target_h * ratio)
                    else:
                        ratio = min(avail_w / max(1, iw), avail_h / max(1, ih))
                        draw_w = int(iw * ratio)
                        draw_h = int(ih * ratio)

                    x0 = pad_x + (avail_w - draw_w) // 2
                    y0 = pad_y + (avail_h - draw_h) // 2
                    x1 = x0 + draw_w
                    y1 = y0 + draw_h

                    dib = ImageWin.Dib(img)
                    dib.draw(dc.GetHandleOutput(), (x0, y0, x1, y1))
                    dc.EndPage()
            dc.EndDoc()
        finally:
            dc.DeleteDC()
    finally:
        win32print.ClosePrinter(hprinter)

    return {
        "printedPages": len(images),
        "copies": copies,
        "printer": printer_name,
    }

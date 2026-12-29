import csv
import html
import os
import re
import shutil
import subprocess
import tempfile
import textwrap

IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff", ".gif"}
PDF_EXTENSIONS = {".pdf"}
WORD_EXTENSIONS = {".doc", ".docx", ".rtf", ".odt"}
EXCEL_EXTENSIONS = {".xls", ".xlsx"}
PPT_EXTENSIONS = {".ppt", ".pptx"}
TEXT_EXTENSIONS = {".txt", ".md", ".log", ".json", ".xml", ".csv", ".html", ".htm"}

SUPPORTED_EXTENSIONS = (
    IMAGE_EXTENSIONS | PDF_EXTENSIONS | WORD_EXTENSIONS | EXCEL_EXTENSIONS | PPT_EXTENSIONS | TEXT_EXTENSIONS
)


def _find_libreoffice() -> str | None:
    for candidate in (
        shutil.which("soffice"),
        shutil.which("libreoffice"),
        r"C:\Program Files\LibreOffice\program\soffice.exe",
        r"C:\Program Files (x86)\LibreOffice\program\soffice.exe",
    ):
        if candidate and os.path.exists(candidate):
            return candidate
    return None


def _convert_with_office_com(file_path: str, pdf_out: str, ext: str) -> bool:
    """Convert Word, Excel, or PowerPoint files to PDF via installed Microsoft Office COM."""
    try:
        import pythoncom
        import win32com.client
    except Exception:
        return False

    abs_in = os.path.abspath(file_path)
    abs_out = os.path.abspath(pdf_out)
    pythoncom.CoInitialize()
    app = None
    doc = None
    try:
        if ext in WORD_EXTENSIONS or ext in {".html", ".htm"}:
            app = win32com.client.DispatchEx("Word.Application")
            app.Visible = False
            app.DisplayAlerts = 0
            doc = app.Documents.Open(abs_in, ReadOnly=True, ConfirmConversions=False)
            # 17 = wdFormatPDF
            doc.SaveAs2(abs_out, FileFormat=17)
            return os.path.exists(abs_out) and os.path.getsize(abs_out) > 0
        if ext in EXCEL_EXTENSIONS:
            app = win32com.client.DispatchEx("Excel.Application")
            app.Visible = False
            app.DisplayAlerts = False
            doc = app.Workbooks.Open(abs_in, ReadOnly=True)
            # 0 = xlTypePDF
            doc.ExportAsFixedFormat(0, abs_out)
            return os.path.exists(abs_out) and os.path.getsize(abs_out) > 0
        if ext in PPT_EXTENSIONS:
            app = win32com.client.DispatchEx("PowerPoint.Application")
            # WithWindow=False keeps PowerPoint headless
            doc = app.Presentations.Open(abs_in, ReadOnly=True, Untitled=False, WithWindow=False)
            # 32 = ppSaveAsPDF
            doc.SaveAs(abs_out, 32)
            return os.path.exists(abs_out) and os.path.getsize(abs_out) > 0
    except Exception:
        return False
    finally:
        try:
            if doc is not None:
                if ext in WORD_EXTENSIONS or ext in {".html", ".htm"}:
                    doc.Close(False)
                elif ext in EXCEL_EXTENSIONS:
                    doc.Close(SaveChanges=False)
                elif ext in PPT_EXTENSIONS:
                    doc.Close()
        except Exception:
            pass
        try:
            if app is not None:
                app.Quit()
        except Exception:
            pass
        try:
            pythoncom.CoUninitialize()
        except Exception:
            pass
    return False


def _convert_with_libreoffice(file_path: str, work_dir: str) -> str | None:
    soffice = _find_libreoffice()
    if not soffice:
        return None
    try:
        subprocess.run(
            [soffice, "--headless", "--convert-to", "pdf", "--outdir", work_dir, file_path],
            capture_output=True,
            timeout=45,
            creationflags=0x08000000,
        )
        base = os.path.splitext(os.path.basename(file_path))[0]
        candidate = os.path.join(work_dir, base + ".pdf")
        if os.path.exists(candidate) and os.path.getsize(candidate) > 0:
            return candidate
    except Exception:
        pass
    return None


def _render_lines_to_pdf(title: str, lines: list[str], pdf_out: str):
    """Pure-Python fallback PDF generator using reportlab."""
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfgen import canvas

    c = canvas.Canvas(pdf_out, pagesize=A4)
    w, h = A4
    margin = 42
    y = h - margin
    c.setTitle(title)
    c.setFont("Helvetica-Bold", 11)
    c.drawString(margin, y, title[:95])
    y -= 20
    c.setFont("Helvetica", 9.5)

    for raw in lines:
        wrapped = textwrap.wrap(str(raw), width=98, replace_whitespace=False) or [""]
        for line in wrapped:
            if y < margin:
                c.showPage()
                c.setFont("Helvetica", 9.5)
                y = h - margin
            c.drawString(margin, y, line)
            y -= 13.5
    c.save()


def _fallback_office_or_text_to_pdf(file_path: str, pdf_out: str, ext: str) -> bool:
    title = os.path.basename(file_path)
    lines: list[str] = []

    if ext == ".docx":
        import docx

        d = docx.Document(file_path)
        for p in d.paragraphs:
            lines.append(p.text)
        for tbl in d.tables:
            lines.append("")
            for row in tbl.rows:
                lines.append(" | ".join(cell.text.strip().replace("\n", " ") for cell in row.cells))
            lines.append("")
    elif ext == ".xlsx":
        import openpyxl

        wb = openpyxl.load_workbook(file_path, data_only=True, read_only=True)
        for sheet_name in wb.sheetnames:
            lines.append(f"=== Sheet: {sheet_name} ===")
            ws = wb[sheet_name]
            for row in ws.iter_rows(values_only=True):
                vals = ["" if v is None else str(v) for v in row]
                if any(vals):
                    lines.append(" | ".join(vals))
            lines.append("")
        wb.close()
    elif ext == ".pptx":
        from pptx import Presentation

        prs = Presentation(file_path)
        for idx, slide in enumerate(prs.slides, 1):
            lines.append(f"--- Slide {idx} ---")
            for shape in slide.shapes:
                if shape.has_text_frame:
                    for para in shape.text_frame.paragraphs:
                        if para.text.strip():
                            lines.append(para.text)
            lines.append("")
    elif ext == ".csv":
        with open(file_path, "r", encoding="utf-8", errors="replace", newline="") as f:
            reader = csv.reader(f)
            for row in reader:
                lines.append(" | ".join(row))
    elif ext in {".html", ".htm"}:
        with open(file_path, "r", encoding="utf-8", errors="replace") as f:
            raw = f.read()
        raw = re.sub(r"<(script|style)[^>]*>.*?</\1>", "", raw, flags=re.I | re.S)
        raw = re.sub(r"<br\s*/?>|</p>|</div>|</li>|</h[1-6]>", "\n", raw, flags=re.I)
        raw = re.sub(r"<[^>]+>", "", raw)
        lines = html.unescape(raw).splitlines()
    elif ext in TEXT_EXTENSIONS:
        with open(file_path, "r", encoding="utf-8", errors="replace") as f:
            lines = f.read().splitlines()
    else:
        return False

    if not lines:
        lines = ["(Empty document)"]
    _render_lines_to_pdf(title, lines, pdf_out)
    return os.path.exists(pdf_out) and os.path.getsize(pdf_out) > 0


def convert_to_printable_path(file_path: str, work_dir: str | None = None) -> tuple[str, str | None]:
    """
    Ensure any uploaded format (.pdf, images, Word, Excel, PowerPoint, Text, CSV, HTML)
    is ready for rendering & printing. Returns (effective_path, temp_pdf_to_cleanup_or_None).
    """
    ext = os.path.splitext(file_path)[1].lower()
    if ext in PDF_EXTENSIONS or ext in IMAGE_EXTENSIONS:
        return file_path, None

    if ext not in SUPPORTED_EXTENSIONS:
        raise ValueError(
            f"Unsupported file format '{ext}'. Supported: PDF, Word (.docx/.doc/.rtf/.odt), "
            "Excel (.xlsx/.xls/.csv), PowerPoint (.pptx/.ppt), Text (.txt/.md/.log/.json/.xml/.html), "
            "and Images (.jpg/.jpeg/.png/.webp/.bmp/.tif/.tiff/.gif)."
        )

    out_dir = work_dir or tempfile.gettempdir()
    base = os.path.splitext(os.path.basename(file_path))[0]
    temp_pdf = os.path.join(out_dir, f"conv_{os.getpid()}_{base}.pdf")

    # 1. Best quality for Office docs: Microsoft Word / Excel / PowerPoint COM
    if ext in WORD_EXTENSIONS or ext in EXCEL_EXTENSIONS or ext in PPT_EXTENSIONS or ext in {".html", ".htm"}:
        if _convert_with_office_com(file_path, temp_pdf, ext):
            return temp_pdf, temp_pdf

        # 2. Next best: LibreOffice headless
        lo_pdf = _convert_with_libreoffice(file_path, out_dir)
        if lo_pdf:
            return lo_pdf, lo_pdf

    # 3. Pure-Python fallback (works even without Word or LibreOffice installed!)
    if _fallback_office_or_text_to_pdf(file_path, temp_pdf, ext):
        return temp_pdf, temp_pdf

    raise ValueError(
        f"Could not convert '{os.path.basename(file_path)}'. For legacy binary files (.doc/.xls/.ppt), "
        "please install Microsoft Office / LibreOffice or save as .docx/.pdf."
    )

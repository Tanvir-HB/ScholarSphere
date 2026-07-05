from __future__ import annotations

from pathlib import Path
from typing import Iterable, Sequence

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_ALIGN_VERTICAL, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Inches, Pt, RGBColor
from PIL import Image, ImageDraw, ImageFont


BASE_DIR = Path(__file__).resolve().parent
OUT_DOCX = BASE_DIR / "ScholarSphere_Academic_Report.docx"
ASSET_DIR = BASE_DIR / "report_assets"
ASSET_DIR.mkdir(exist_ok=True)


PROJECT_TITLE = "ScholarSphere: A Full-Stack Educational Learning Management System"
COURSE_TITLE = "Software Development Project- I (ECE-2100)"
SUPERVISOR = (
    "Dr. Md. Anwar Hossain\n"
    "Professor\n"
    "Department of Electrical & Computer Engineering\n"
    "Rajshahi University of Engineering & Technology (RUET)"
)
TEAM = [
    ("Zaid Hossain", "2310043"),
    ("MD. Tanvir Hossain Bhuiyan", "2310057"),
    ("MD. Raouf Sazid", "2310059"),
]


def add_page_number(paragraph):
    run = paragraph.add_run()
    fld_begin = OxmlElement("w:fldChar")
    fld_begin.set(qn("w:fldCharType"), "begin")
    instr_text = OxmlElement("w:instrText")
    instr_text.set(qn("xml:space"), "preserve")
    instr_text.text = "PAGE"
    fld_sep = OxmlElement("w:fldChar")
    fld_sep.set(qn("w:fldCharType"), "separate")
    fld_end = OxmlElement("w:fldChar")
    fld_end.set(qn("w:fldCharType"), "end")
    run._r.append(fld_begin)
    run._r.append(instr_text)
    run._r.append(fld_sep)
    run._r.append(fld_end)


def set_cell_shading(cell, fill: str) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def set_cell_border(cell, color: str = "999999", size: str = "6") -> None:
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    borders = tc_pr.first_child_found_in("w:tcBorders")
    if borders is None:
        borders = OxmlElement("w:tcBorders")
        tc_pr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        tag = "w:{}".format(edge)
        element = borders.find(qn(tag))
        if element is None:
            element = OxmlElement(tag)
            borders.append(element)
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), size)
        element.set(qn("w:space"), "0")
        element.set(qn("w:color"), color)


def set_cell_margins(cell, top=80, start=80, bottom=80, end=80) -> None:
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    margins = tc_pr.first_child_found_in("w:tcMar")
    if margins is None:
        margins = OxmlElement("w:tcMar")
        tc_pr.append(margins)
    for m, v in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = margins.find(qn(f"w:{m}"))
        if node is None:
            node = OxmlElement(f"w:{m}")
            margins.append(node)
        node.set(qn("w:w"), str(v))
        node.set(qn("w:type"), "dxa")


def set_repeat_table_header(row) -> None:
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def format_table(table, header_rows: int = 1, widths: Sequence[float] | None = None) -> None:
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = True
    for r_idx, row in enumerate(table.rows):
        if r_idx < header_rows:
            set_repeat_table_header(row)
        for c_idx, cell in enumerate(row.cells):
            set_cell_border(cell)
            set_cell_margins(cell)
            cell.vertical_alignment = WD_ALIGN_VERTICAL.TOP
            if widths and c_idx < len(widths):
                cell.width = Inches(widths[c_idx])
            for paragraph in cell.paragraphs:
                paragraph.paragraph_format.space_after = Pt(3)
                paragraph.paragraph_format.line_spacing = 1.08
                for run in paragraph.runs:
                    run.font.name = "Times New Roman"
                    run.font.size = Pt(10.5)
            if r_idx < header_rows:
                set_cell_shading(cell, "D9EAF7")
                for paragraph in cell.paragraphs:
                    for run in paragraph.runs:
                        run.bold = True


def add_caption(doc: Document, text: str) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(9)
    r = p.add_run(text)
    r.italic = True
    r.font.name = "Times New Roman"
    r.font.size = Pt(10.5)


def add_para(doc: Document, text: str = "", *, bold_prefix: str | None = None) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.first_line_indent = Inches(0.25)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.line_spacing = 1.15
    if bold_prefix and text.startswith(bold_prefix):
        r = p.add_run(bold_prefix)
        r.bold = True
        r.font.name = "Times New Roman"
        r.font.size = Pt(12)
        rest = text[len(bold_prefix) :]
        if rest:
            rr = p.add_run(rest)
            rr.font.name = "Times New Roman"
            rr.font.size = Pt(12)
    else:
        r = p.add_run(text)
        r.font.name = "Times New Roman"
        r.font.size = Pt(12)


def add_bullets(doc: Document, items: Iterable[str]) -> None:
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.space_after = Pt(3)
        p.paragraph_format.left_indent = Inches(0.35)
        p.paragraph_format.line_spacing = 1.12
        r = p.add_run(item)
        r.font.name = "Times New Roman"
        r.font.size = Pt(12)


def add_numbered(doc: Document, items: Iterable[str]) -> None:
    for item in items:
        p = doc.add_paragraph(style="List Number")
        p.paragraph_format.space_after = Pt(3)
        p.paragraph_format.left_indent = Inches(0.35)
        p.paragraph_format.line_spacing = 1.12
        r = p.add_run(item)
        r.font.name = "Times New Roman"
        r.font.size = Pt(12)


def add_heading(doc: Document, text: str, level: int) -> None:
    p = doc.add_heading(text, level=level)
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.space_before = Pt(10 if level == 1 else 6)
    p.paragraph_format.space_after = Pt(6)
    for run in p.runs:
        run.font.name = "Times New Roman"
        run.font.color.rgb = RGBColor(0, 0, 0)
        run.font.bold = True
        run.font.size = Pt(16 if level == 1 else 13)


def add_chapter_title(doc: Document, chapter: str, title: str) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(0)
    r = p.add_run(chapter)
    r.bold = True
    r.font.name = "Times New Roman"
    r.font.size = Pt(16)

    p2 = doc.add_paragraph()
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p2.paragraph_format.space_after = Pt(18)
    r2 = p2.add_run(title)
    r2.bold = True
    r2.font.name = "Times New Roman"
    r2.font.size = Pt(16)


def add_table_from_rows(
    doc: Document,
    title: str,
    headers: Sequence[str],
    rows: Sequence[Sequence[str]],
    widths: Sequence[float] | None = None,
) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(4)
    r = p.add_run(title)
    r.bold = True
    r.font.name = "Times New Roman"
    r.font.size = Pt(11)

    table = doc.add_table(rows=1, cols=len(headers))
    for idx, header in enumerate(headers):
        table.rows[0].cells[idx].text = header
    for row in rows:
        cells = table.add_row().cells
        for idx, value in enumerate(row):
            cells[idx].text = value
    format_table(table, widths=widths)
    doc.add_paragraph()


def load_font(size: int, bold: bool = False):
    candidates = []
    if bold:
        candidates.extend(
            [
                "C:/Windows/Fonts/arialbd.ttf",
                "C:/Windows/Fonts/calibrib.ttf",
            ]
        )
    candidates.extend(
        [
            "C:/Windows/Fonts/arial.ttf",
            "C:/Windows/Fonts/calibri.ttf",
        ]
    )
    for candidate in candidates:
        try:
            return ImageFont.truetype(candidate, size)
        except OSError:
            continue
    return ImageFont.load_default()


def text_size(draw: ImageDraw.ImageDraw, text: str, font) -> tuple[int, int]:
    bbox = draw.textbbox((0, 0), text, font=font)
    return bbox[2] - bbox[0], bbox[3] - bbox[1]


def draw_centered_box(
    draw: ImageDraw.ImageDraw,
    xy: tuple[int, int, int, int],
    text: str,
    fill: str,
    outline: str,
    font,
    text_fill: str = "#15202B",
) -> None:
    x1, y1, x2, y2 = xy
    draw.rounded_rectangle(xy, radius=18, fill=fill, outline=outline, width=3)
    lines = wrap_text(draw, text, font, x2 - x1 - 30)
    total_h = len(lines) * (font.size + 6) - 6
    y = y1 + ((y2 - y1) - total_h) // 2
    for line in lines:
        w, h = text_size(draw, line, font)
        draw.text((x1 + (x2 - x1 - w) // 2, y), line, fill=text_fill, font=font)
        y += font.size + 6


def wrap_text(draw: ImageDraw.ImageDraw, text: str, font, max_width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    line = ""
    for word in words:
        candidate = f"{line} {word}".strip()
        if text_size(draw, candidate, font)[0] <= max_width:
            line = candidate
        else:
            if line:
                lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def draw_arrow(
    draw: ImageDraw.ImageDraw,
    start: tuple[int, int],
    end: tuple[int, int],
    color: str = "#2C3E50",
    width: int = 5,
) -> None:
    draw.line((start, end), fill=color, width=width)
    ex, ey = end
    sx, sy = start
    if abs(ex - sx) >= abs(ey - sy):
        direction = 1 if ex > sx else -1
        points = [(ex, ey), (ex - 18 * direction, ey - 10), (ex - 18 * direction, ey + 10)]
    else:
        direction = 1 if ey > sy else -1
        points = [(ex, ey), (ex - 10, ey - 18 * direction), (ex + 10, ey - 18 * direction)]
    draw.polygon(points, fill=color)


def create_architecture_diagram(path: Path) -> None:
    img = Image.new("RGB", (1600, 900), "#F6F8FA")
    draw = ImageDraw.Draw(img)
    title_font = load_font(34, bold=True)
    box_font = load_font(24, bold=True)
    small_font = load_font(20)
    draw.text((70, 40), "ScholarSphere System Architecture", fill="#102A43", font=title_font)

    boxes = {
        "client": (75, 155, 395, 315),
        "api": (630, 155, 970, 315),
        "db": (1170, 155, 1505, 315),
        "cloud": (75, 570, 395, 740),
        "payment": (455, 570, 775, 740),
        "mail": (835, 570, 1155, 740),
        "ai": (1215, 570, 1535, 740),
    }
    draw_centered_box(draw, boxes["client"], "React 19 + Vite Web Client", "#D7ECFF", "#5E9ED6", box_font)
    draw_centered_box(draw, boxes["api"], "Express REST API + Middleware", "#E6F4EA", "#57A773", box_font)
    draw_centered_box(draw, boxes["db"], "MongoDB Atlas / Mongoose Models", "#FFF3CD", "#D9A441", box_font)
    draw_centered_box(draw, boxes["cloud"], "Cloudinary + Google Drive Content", "#FDE2E2", "#D96C6C", small_font)
    draw_centered_box(draw, boxes["payment"], "SSLCommerz Sandbox Payment", "#E8E5FF", "#7B6FD6", small_font)
    draw_centered_box(draw, boxes["mail"], "Nodemailer Guardian / Invoice Email", "#E3F2FD", "#4B91D1", small_font)
    draw_centered_box(draw, boxes["ai"], "Gemini AI Student Assistant", "#F1F8E9", "#78A95A", small_font)

    draw_arrow(draw, (395, 235), (630, 235))
    draw_arrow(draw, (970, 235), (1170, 235))
    draw_arrow(draw, (235, 570), (650, 315))
    draw_arrow(draw, (615, 570), (760, 315))
    draw_arrow(draw, (995, 570), (845, 315))
    draw_arrow(draw, (1375, 570), (905, 315))

    legend = [
        "JWT cookies / bearer tokens secure authenticated calls.",
        "Role-based middleware separates student, teacher, moderator, and admin actions.",
        "External services support file delivery, payment, email notification, and AI help.",
    ]
    y = 790
    for item in legend:
        draw.ellipse((80, y + 7, 94, y + 21), fill="#2C3E50")
        draw.text((108, y), item, fill="#263238", font=small_font)
        y += 35
    img.save(path)


def create_workflow_diagram(path: Path) -> None:
    img = Image.new("RGB", (1600, 840), "#FFFFFF")
    draw = ImageDraw.Draw(img)
    title_font = load_font(32, bold=True)
    box_font = load_font(21, bold=True)
    draw.text((70, 40), "Student Learning Workflow", fill="#102A43", font=title_font)
    steps = [
        ("Browse Courses", "#D7ECFF"),
        ("Sign Up / Login", "#E6F4EA"),
        ("Enroll and Pay", "#FFF3CD"),
        ("Watch Lectures", "#FDE2E2"),
        ("Read Notes", "#E8E5FF"),
        ("Take MCQ Exam", "#E3F2FD"),
        ("View Result and Progress", "#F1F8E9"),
    ]
    x = 70
    y = 210
    w = 190
    h = 130
    gap = 30
    for i, (label, fill) in enumerate(steps):
        box = (x + i * (w + gap), y, x + i * (w + gap) + w, y + h)
        draw_centered_box(draw, box, label, fill, "#607D8B", box_font)
        if i < len(steps) - 1:
            draw_arrow(draw, (box[2], y + h // 2), (box[2] + gap - 5, y + h // 2), width=4)

    notes = [
        ("Access control", "Unenrolled users can view public course details but cannot access protected lectures, notes, or exams."),
        ("Assessment loop", "Timed exams are submitted to the backend; answers are graded automatically and solution reviews are shown after submission."),
        ("Guardian view", "Progress and exam result emails help guardians monitor learning outcomes outside the platform."),
    ]
    y2 = 450
    note_font = load_font(18)
    for i, (heading, body) in enumerate(notes):
        x2 = 120 + i * 480
        draw.rounded_rectangle((x2, y2, x2 + 390, y2 + 185), radius=15, fill="#F6F8FA", outline="#B0BEC5", width=2)
        draw.text((x2 + 24, y2 + 18), heading, fill="#102A43", font=box_font)
        yy = y2 + 56
        for line in wrap_text(draw, body, note_font, 342):
            draw.text((x2 + 24, yy), line, fill="#263238", font=note_font)
            yy += 25
    img.save(path)


def create_data_model_diagram(path: Path) -> None:
    img = Image.new("RGB", (1600, 920), "#F6F8FA")
    draw = ImageDraw.Draw(img)
    title_font = load_font(32, bold=True)
    entity_font = load_font(22, bold=True)
    attr_font = load_font(18)
    draw.text((70, 35), "Core Data Model", fill="#102A43", font=title_font)

    entities = {
        "User": (80, 135, 420, 335, ["role", "profile", "purchasedCourses"]),
        "Course": (625, 135, 975, 335, ["subjects", "instructors", "videos", "price"]),
        "Enrollment": (1180, 135, 1520, 335, ["user", "course", "transactionId", "status"]),
        "Transaction": (80, 585, 420, 785, ["tranId", "amount", "status", "coupon"]),
        "Notes": (455, 585, 745, 785, ["courseId", "fileUrl", "isGlobal"]),
        "Exam": (830, 585, 1120, 785, ["courseId", "duration", "questions", "marks"]),
        "Result": (1205, 585, 1495, 785, ["userId", "examId", "score", "answers"]),
    }
    for name, (x1, y1, x2, y2, attrs) in entities.items():
        draw.rounded_rectangle((x1, y1, x2, y2), radius=16, fill="#FFFFFF", outline="#78909C", width=3)
        draw.rectangle((x1, y1, x2, y1 + 52), fill="#D9EAF7", outline="#78909C")
        tw, _ = text_size(draw, name, entity_font)
        draw.text((x1 + (x2 - x1 - tw) // 2, y1 + 14), name, fill="#102A43", font=entity_font)
        yy = y1 + 72
        for attr in attrs:
            draw.text((x1 + 25, yy), f"- {attr}", fill="#263238", font=attr_font)
            yy += 32

    draw_arrow(draw, (420, 225), (625, 225), width=4)
    draw_arrow(draw, (975, 225), (1180, 225), width=4)
    draw_arrow(draw, (250, 335), (250, 585), width=4)
    draw_arrow(draw, (710, 335), (600, 585), width=4)
    draw_arrow(draw, (890, 335), (970, 585), width=4)
    draw_arrow(draw, (1120, 685), (1205, 685), width=4)
    draw.text((465, 205), "browses / owns", fill="#455A64", font=attr_font)
    draw.text((1010, 205), "has enrollments", fill="#455A64", font=attr_font)
    draw.text((268, 445), "initiates payment", fill="#455A64", font=attr_font)
    draw.text((527, 485), "course notes", fill="#455A64", font=attr_font)
    draw.text((900, 485), "course exams", fill="#455A64", font=attr_font)
    draw.text((1138, 638), "submits", fill="#455A64", font=attr_font)
    img.save(path)


def configure_document(doc: Document) -> None:
    section = doc.sections[0]
    section.page_width = Cm(21)
    section.page_height = Cm(29.7)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)

    for style_name in ("Normal", "Body Text"):
        style = doc.styles[style_name]
        style.font.name = "Times New Roman"
        style.font.size = Pt(12)

    for level, size in (("Heading 1", 16), ("Heading 2", 13), ("Heading 3", 12)):
        style = doc.styles[level]
        style.font.name = "Times New Roman"
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = RGBColor(0, 0, 0)

    header = section.header
    hp = header.paragraphs[0]
    hp.text = "ScholarSphere Academic Report"
    hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    for run in hp.runs:
        run.font.name = "Times New Roman"
        run.font.size = Pt(9)
        run.font.italic = True

    footer = section.footer
    fp = footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_page_number(fp)
    for run in fp.runs:
        run.font.name = "Times New Roman"
        run.font.size = Pt(10)


def add_cover(doc: Document) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(10)
    r = p.add_run("Heaven's Light is Our Guide")
    r.bold = True
    r.font.name = "Times New Roman"
    r.font.size = Pt(15)

    doc.add_paragraph()
    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title.paragraph_format.space_after = Pt(18)
    tr = title.add_run(PROJECT_TITLE)
    tr.bold = True
    tr.font.name = "Times New Roman"
    tr.font.size = Pt(18)

    by = doc.add_paragraph()
    by.alignment = WD_ALIGN_PARAGRAPH.CENTER
    br = by.add_run("Submitted By")
    br.bold = True
    br.font.name = "Times New Roman"
    br.font.size = Pt(14)

    team_table = doc.add_table(rows=1, cols=2)
    team_table.rows[0].cells[0].text = "Member"
    team_table.rows[0].cells[1].text = "Roll"
    for name, roll in TEAM:
        row = team_table.add_row().cells
        row[0].text = name
        row[1].text = roll
    format_table(team_table, widths=[4.4, 1.5])
    for row in team_table.rows:
        row.cells[1].paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER

    doc.add_paragraph()
    course = doc.add_paragraph()
    course.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cr = course.add_run("Course Title\n")
    cr.bold = True
    cr.font.name = "Times New Roman"
    cr.font.size = Pt(13)
    cr2 = course.add_run(COURSE_TITLE)
    cr2.font.name = "Times New Roman"
    cr2.font.size = Pt(13)

    doc.add_paragraph()
    sup = doc.add_paragraph()
    sup.alignment = WD_ALIGN_PARAGRAPH.CENTER
    sr = sup.add_run("Supervised By")
    sr.bold = True
    sr.font.name = "Times New Roman"
    sr.font.size = Pt(13)

    sup_table = doc.add_table(rows=1, cols=1)
    sup_table.rows[0].cells[0].text = SUPERVISOR
    format_table(sup_table, header_rows=0, widths=[6.2])
    sup_table.rows[0].cells[0].paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER

    doc.add_paragraph()
    inst = doc.add_paragraph()
    inst.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for line, bold in [
        ("Department of Electrical & Computer Engineering\n", True),
        ("Faculty of Electrical & Computer Engineering\n", False),
        ("Rajshahi University of Engineering & Technology (RUET)\n", True),
        ("Rajshahi-6204, Bangladesh\n", False),
        ("July 2026", False),
    ]:
        run = inst.add_run(line)
        run.bold = bold
        run.font.name = "Times New Roman"
        run.font.size = Pt(12)

    doc.add_page_break()


def add_front_matter(doc: Document) -> None:
    add_heading(doc, "Acknowledgment", 1)
    add_para(
        doc,
        "All praise belongs to Almighty Allah, whose blessings made it possible to complete this software development project and prepare this report. We express our sincere gratitude to our supervisor, Dr. Md. Anwar Hossain, Professor, Department of Electrical & Computer Engineering, Rajshahi University of Engineering & Technology (RUET), for his guidance, constructive feedback, and encouragement throughout the development of ScholarSphere.",
    )
    add_para(
        doc,
        "We are also thankful to the Department of Electrical & Computer Engineering for providing an academic environment where practical software design, implementation, and documentation could be exercised as part of ECE-2100. Finally, we acknowledge the support of our classmates, families, and the open-source communities behind the technologies used in this project.",
    )
    doc.add_page_break()

    add_heading(doc, "Abstract", 1)
    add_para(
        doc,
        "ScholarSphere is a full-stack Learning Management System designed for structured online education, with particular relevance to Bangladeshi SSC, HSC, admission, and university-support learning environments. The platform integrates course discovery, secure user authentication, paid enrollment, lecture delivery, course notes, timed MCQ examinations, result analysis, progress tracking, instructor/admin management, and a gated AI learning assistant into one web application.",
    )
    add_para(
        doc,
        "The system uses a React and Vite frontend, an Express.js backend, MongoDB with Mongoose for persistence, JWT-based authentication, bcrypt password hashing, role-based access control, SSLCommerz sandbox payment processing, Cloudinary and Google Drive content handling, Nodemailer notifications, and Gemini AI support. Students can enroll in courses, watch protected lectures, access notes, take exams, review solutions, and view progress. Teachers and administrators can manage courses, notes, classes, users, exams, enrollments, and analytics.",
    )
    add_para(
        doc,
        "Compared with global platforms such as Coursera, Udemy Business, and Moodle, and local platforms such as 10 Minute School and Shikho, ScholarSphere is smaller in scale but directly aligned with local academic coaching operations. Its industrial relevance lies in its reusable architecture for EdTech startups, coaching centers, academic departments, and course-commerce services that require local payment support, learning analytics, guardian communication, and controlled digital content distribution.",
    )
    kw = doc.add_paragraph()
    kw.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    r = kw.add_run("Keywords: ")
    r.bold = True
    r.font.name = "Times New Roman"
    r.font.size = Pt(12)
    rr = kw.add_run("Learning Management System, MERN stack, EdTech, online assessment, SSLCommerz, role-based access control, AI assistant.")
    rr.font.name = "Times New Roman"
    rr.font.size = Pt(12)
    doc.add_page_break()

    add_heading(doc, "Table of Contents", 1)
    toc_rows = [
        ("Acknowledgment", "i"),
        ("Abstract", "ii"),
        ("List of Figures", "iv"),
        ("List of Tables", "v"),
        ("Chapter 1: Introduction", "1"),
        ("1.1 Introduction", "1"),
        ("1.2 Problem Statement", "2"),
        ("1.3 Project Objectives & Outcomes", "2"),
        ("1.4 Significance of the Study", "4"),
        ("1.5 Scope of the Project", "4"),
        ("1.6 Competitor Comparison", "5"),
        ("1.7 Industrial Relevance", "7"),
        ("Chapter 2: Requirements & Tools", "9"),
        ("Chapter 3: System Implementation", "15"),
        ("Chapter 4: Project Management & Participation", "25"),
        ("Chapter 5: References", "31"),
        ("Chapter 6: Appendices", "33"),
    ]
    table = doc.add_table(rows=1, cols=2)
    table.rows[0].cells[0].text = "Contents"
    table.rows[0].cells[1].text = "Page"
    for name, page in toc_rows:
        cells = table.add_row().cells
        cells[0].text = name
        cells[1].text = page
    format_table(table, widths=[5.5, 0.9])
    for row in table.rows:
        row.cells[1].paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
    doc.add_page_break()

    add_heading(doc, "List of Figures", 1)
    lof_rows = [
        ("Figure 1", "ScholarSphere system architecture"),
        ("Figure 2", "Student learning workflow"),
        ("Figure 3", "Core data model"),
    ]
    add_table_from_rows(doc, "List of Figures", ("Figure", "Title"), lof_rows, widths=[1.0, 5.4])
    doc.add_page_break()

    add_heading(doc, "List of Tables", 1)
    lot_rows = [
        ("Table 1", "Project objectives mapped with course outcomes"),
        ("Table 2", "Competitor comparison"),
        ("Table 3", "Functional requirements"),
        ("Table 4", "Non-functional requirements"),
        ("Table 5", "Technology stack"),
        ("Table 6", "Module-wise implementation summary"),
        ("Table 7", "Representative manual test cases"),
        ("Table 8", "Project timeline"),
        ("Table 9", "Team roles and contribution areas"),
    ]
    add_table_from_rows(doc, "List of Tables", ("Table", "Title"), lot_rows, widths=[1.0, 5.4])
    doc.add_page_break()


def add_chapter_1(doc: Document) -> None:
    add_chapter_title(doc, "Chapter 1", "Introduction")
    add_heading(doc, "1.1 Introduction", 2)
    add_para(
        doc,
        "Digital education platforms have become a major part of modern academic delivery. Students now expect searchable course catalogs, recorded lectures, downloadable resources, online tests, automated feedback, and flexible access from browsers or mobile devices. At the same time, instructors and administrators need controlled enrollment, simple content management, payment records, student progress visibility, and communication tools.",
    )
    add_para(
        doc,
        "ScholarSphere addresses these needs through a full-stack web-based Learning Management System. It combines the public course discovery model of online education platforms with the administrative controls needed by a local coaching center or academic department. The system is not only a course showcase; it includes authentication, role authorization, course ownership checks, payment-driven enrollment, lecture delivery, notes, MCQ exams, results, student dashboards, teacher/admin panels, analytics, guardian notifications, and an AI assistant available only to eligible students.",
    )
    add_para(
        doc,
        "The project was developed as part of ECE-2100, Software Development Project-I. It demonstrates how a practical educational service can be designed through frontend engineering, backend API design, database modeling, third-party service integration, and formal documentation.",
    )

    add_heading(doc, "1.2 Problem Statement", 2)
    add_para(
        doc,
        "Many small educational institutions and coaching teams manage online classes through disconnected tools: social media groups for announcements, video links for lectures, separate payment records, manually shared notes, spreadsheet-based enrollment lists, and independent forms for tests. This fragmented process creates several problems.",
    )
    add_bullets(
        doc,
        [
            "Students may not clearly know which lectures, notes, and exams belong to their purchased course.",
            "Teachers need to repeatedly share links and manually verify whether a student has access.",
            "Administrators face difficulty tracking payments, enrollments, course content, and user roles in one place.",
            "Guardians receive limited visibility into learning progress and examination outcomes.",
            "Assessment data remains scattered, making performance analysis difficult.",
            "Using generic platforms may not support Bangladeshi payment workflows or local coaching-center operations.",
        ],
    )
    add_para(
        doc,
        "Therefore, the problem is to design and implement a unified, secure, and locally relevant LMS that can manage the complete cycle from course publication to enrollment, learning, assessment, progress review, and administrative reporting.",
    )

    add_heading(doc, "1.3 Project Objectives & Outcomes", 2)
    add_para(
        doc,
        "The main objective of ScholarSphere is to develop a functional educational platform that supports students, teachers, moderators, and administrators through role-specific workflows. The specific objectives are listed below.",
    )
    add_numbered(
        doc,
        [
            "Implement secure user registration, login, logout, profile management, and Google login synchronization.",
            "Provide a searchable course catalog with details, instructors, demo videos, pricing, discounts, FAQs, and enrollment actions.",
            "Integrate SSLCommerz sandbox payment workflow and maintain transaction and enrollment records.",
            "Deliver course videos, Facebook group class links, and Google Drive/Docs notes to authorized learners.",
            "Support timed MCQ exams with automatic grading, result storage, solution review, and guardian email notification.",
            "Build administrator and teacher panels for managing users, roles, courses, notes, classes, exams, and analytics.",
            "Provide dashboards for students and teachers, including enrolled courses, quick actions, and progress visualization.",
            "Add a gated AI assistant that helps enrolled students while remaining hidden during exam sessions.",
            "Document the system architecture, implementation, requirements, project management, and future development scope.",
        ],
    )
    objective_rows = [
        (
            "CO1: Requirement analysis and problem formulation",
            "Identified gaps in fragmented online education workflows and translated them into functional and non-functional requirements.",
        ),
        (
            "CO2: Software architecture and database design",
            "Designed a client-server LMS architecture with Express routes, MongoDB/Mongoose models, role access, and third-party integrations.",
        ),
        (
            "CO3: Implementation and integration",
            "Built React pages, backend APIs, authentication, payment flow, content management, exams, dashboards, and AI assistant features.",
        ),
        (
            "CO4: Testing, documentation, and teamwork",
            "Prepared manual test scenarios, organized team responsibilities, documented implementation, and created an academic project report.",
        ),
    ]
    add_table_from_rows(
        doc,
        "Table 1: Project objectives mapped with course outcomes",
        ("Course outcome area", "ScholarSphere achievement"),
        objective_rows,
        widths=[2.2, 4.2],
    )

    add_heading(doc, "1.4 Significance of the Study", 2)
    add_para(
        doc,
        "The project is significant because it joins several practical software engineering concerns in a single academic system: authentication, authorization, database relationships, media delivery, payment handling, automated assessment, analytics, notification, and AI-assisted learning. These concerns are common in real EdTech products and therefore make the project valuable beyond a simple classroom demonstration.",
    )
    add_para(
        doc,
        "For students, ScholarSphere provides a structured place to discover courses, learn from videos, read notes, and evaluate performance through exams. For teachers, it reduces repeated manual content sharing. For administrators, it centralizes user management, enrollment monitoring, course setup, and reporting. For guardians, result and progress communication improves transparency.",
    )

    add_heading(doc, "1.5 Scope of the Project", 2)
    add_para(
        doc,
        "The scope of ScholarSphere covers a web-based LMS prototype suitable for local academic course delivery. It includes user authentication, course catalog browsing, paid enrollment, coupon support, lecture and notes access, MCQ examinations, result analysis, dashboards, admin management, teacher-related features, contact handling, Q&A, and AI assistance. The application is designed for browser-based use with a React frontend and an Express/MongoDB backend.",
    )
    add_para(
        doc,
        "The current version is a development-grade academic implementation. It uses SSLCommerz in sandbox mode, local or configured cloud services for assets, and seed data for demonstration courses such as HSC Physics, Chemistry, Higher Math, SSC Crash Course, and Circuit & Systems-I. Production deployment would require a hardened environment configuration, live payment credentials, monitoring, backup policy, complete automated testing, and long-term content governance.",
    )

    add_heading(doc, "1.6 Competitor Comparison", 2)
    add_para(
        doc,
        "ScholarSphere was compared with established global and Bangladeshi education platforms to identify its relative strengths and limitations. The comparison is not intended to claim that ScholarSphere matches their scale; instead, it shows how this academic project addresses a narrower but locally meaningful problem.",
    )
    competitor_rows = [
        (
            "Coursera",
            "Global course and credential platform with university and industry partners.",
            "ScholarSphere focuses on local course commerce, SSC/HSC/admission learning workflows, and institution-controlled content rather than global credential marketplaces.",
        ),
        (
            "Udemy Business",
            "Enterprise learning platform for workforce upskilling, skill analytics, and curated business course collections.",
            "ScholarSphere is aimed at academic coaching and student assessment, not corporate training, but similar admin analytics ideas can be adapted.",
        ),
        (
            "Moodle LMS",
            "Mature open-source LMS with extensive customization, plugins, integrations, accessibility, and institutional deployment history.",
            "ScholarSphere is less extensible but simpler for a small team: payment, course sales, notes, exams, dashboards, and AI help are bundled into one focused application.",
        ),
        (
            "10 Minute School",
            "Large Bangladeshi EdTech platform with live/recorded courses, app ecosystem, MCQ bank, and broad student reach.",
            "ScholarSphere has a smaller content base but demonstrates full ownership of backend APIs, admin workflows, SSLCommerz integration, and local LMS customization.",
        ),
        (
            "Shikho",
            "Bangladeshi learning platform with animated lessons, notes, practice tests, live tests, and performance reports.",
            "ScholarSphere shares the goal of structured school/college learning while emphasizing configurable course management, instructor panels, guardian notification, and AI assistant access control.",
        ),
    ]
    add_table_from_rows(
        doc,
        "Table 2: Competitor comparison",
        ("Platform", "Main positioning", "ScholarSphere comparison"),
        competitor_rows,
        widths=[1.25, 2.45, 2.8],
    )
    add_para(
        doc,
        "The comparison shows that ScholarSphere is positioned as a localized, controllable, and extensible LMS prototype. Its main advantage is not market size, but its ability to combine Bangladeshi course-selling requirements, academic exams, guardian feedback, and teacher/admin operations in a project that can be adapted by smaller institutions.",
    )

    add_heading(doc, "1.7 Industrial Relevance", 2)
    add_para(
        doc,
        "The industrial relevance of ScholarSphere lies in the continuing growth of online education, hybrid coaching, remote assessment, and digital academic administration. A practical EdTech product must support more than video hosting; it must manage identity, payment, content rights, progress data, assessment records, and operational dashboards. ScholarSphere demonstrates these product concerns through a real full-stack implementation.",
    )
    add_bullets(
        doc,
        [
            "Coaching centers can use similar architecture to sell courses, distribute class videos, collect payments, manage students, and run MCQ assessments.",
            "Academic departments can adapt the system for course resource sharing, internal quizzes, result tracking, and student progress review.",
            "EdTech startups can extend the implementation into a software-as-a-service product with tenant management, analytics, subscription plans, and mobile applications.",
            "Teachers can use the workflow to reduce manual administration and focus more on content quality and student support.",
            "The integration of payment, AI support, email notification, content storage, and analytics reflects common industry-grade service composition.",
        ],
    )
    add_para(
        doc,
        "From an employability perspective, the project practices skills directly relevant to software roles: REST API design, React routing, database modeling, authentication, third-party API integration, secure middleware, UI state management, payment gateway callbacks, documentation, and project teamwork.",
    )
    doc.add_page_break()


def add_chapter_2(doc: Document, arch_path: Path) -> None:
    add_chapter_title(doc, "Chapter 2", "Requirements & Tools")
    add_heading(doc, "2.1 Introduction", 2)
    add_para(
        doc,
        "This chapter describes the requirements and development tools used in ScholarSphere. The system is divided into client-side, server-side, database, and external service layers. Requirements were derived by studying the project source code, existing documentation, and the expected workflows of students, teachers, and administrators.",
    )

    add_heading(doc, "2.2 Hardware Requirements", 2)
    add_para(
        doc,
        "ScholarSphere is a web application and therefore does not require specialized end-user hardware. The development and demonstration environment should support Node.js, a modern browser, network access, and a MongoDB connection. For production deployment, the hardware requirements depend on traffic, video delivery strategy, and database size.",
    )
    add_bullets(
        doc,
        [
            "Developer machine: Core i5/Ryzen 5 or equivalent processor, 8 GB RAM or higher, and 5 GB free storage.",
            "Server environment: Linux/Windows server or cloud VM capable of running Node.js and connecting to MongoDB.",
            "Client device: desktop, laptop, tablet, or mobile device with a modern Chromium, Firefox, Safari, or Edge browser.",
            "Network: stable internet connection for API access, external media, Google Drive content, payment gateway, email, and AI services.",
        ],
    )

    add_heading(doc, "2.3 Software Requirements", 2)
    functional_rows = [
        ("FR-01", "User authentication", "Students, teachers, moderators, and admins can register, login, logout, and maintain profile data."),
        ("FR-02", "Role-based authorization", "Protected APIs verify JWT tokens and restrict actions according to user role."),
        ("FR-03", "Course catalog", "Users can browse courses, view details, instructors, prices, discounts, demo videos, and FAQs."),
        ("FR-04", "Payment and enrollment", "Students can initiate SSLCommerz sandbox payments and become enrolled after successful transaction callbacks."),
        ("FR-05", "Lecture access", "Enrolled students can watch course videos and Facebook-group class links through the learning interface."),
        ("FR-06", "Notes management", "Teachers/admins can add Google Drive/Docs notes; students can access global and enrolled-course notes."),
        ("FR-07", "Exam management", "Teachers/admins can create MCQ exams with duration, marks, and correct answers."),
        ("FR-08", "Exam participation", "Students can take timed exams, submit answers, receive grades, and review solutions."),
        ("FR-09", "Progress and analytics", "Dashboards show enrollments, results, progress charts, revenue, and summary statistics."),
        ("FR-10", "AI assistant", "Eligible enrolled students can ask academic questions through a Gemini-powered chatbot outside exam sessions."),
    ]
    add_table_from_rows(
        doc,
        "Table 3: Functional requirements",
        ("ID", "Requirement", "Description"),
        functional_rows,
        widths=[0.75, 1.55, 4.3],
    )

    nonfunctional_rows = [
        ("Security", "JWT authentication, bcrypt password hashing, httpOnly cookie support, role middleware, Helmet, rate limiting, and course access checks."),
        ("Usability", "Responsive React pages, clear route structure, course cards, dashboards, exam instructions, and result breakdowns."),
        ("Maintainability", "Separate controllers, models, routes, middleware, reusable frontend components, and centralized API helper functions."),
        ("Scalability", "REST-based backend and MongoDB models can be deployed on cloud infrastructure and extended with caching or media CDN support."),
        ("Reliability", "Payment callbacks, transaction records, enrollment uniqueness, and non-blocking email notifications reduce common workflow failures."),
        ("Extensibility", "New courses, notes, exams, coupons, statistics, and AI policies can be added without replacing the whole architecture."),
    ]
    add_table_from_rows(
        doc,
        "Table 4: Non-functional requirements",
        ("Quality attribute", "Implementation relevance"),
        nonfunctional_rows,
        widths=[1.7, 4.8],
    )

    add_heading(doc, "2.4 Programming Languages & Frameworks", 2)
    stack_rows = [
        ("Frontend", "React 19, Vite, React Router, Chart.js, Markdown-It", "Single-page UI, routing, charts, markdown rendering, and fast development build."),
        ("Backend", "Node.js, Express.js", "REST API server, middleware chain, route/controller separation, and business logic."),
        ("Database", "MongoDB, Mongoose", "Document data storage for users, courses, enrollments, exams, results, transactions, notes, and settings."),
        ("Authentication", "JWT, bcryptjs, Firebase Admin/Client", "Token-based session handling, password hashing, and Google login verification."),
        ("Media and files", "Multer, Cloudinary, Google Drive links", "Profile/course image handling and external note/video delivery."),
        ("Payment and email", "SSLCommerz LTS, Nodemailer", "Payment initiation/callback processing and invoice/guardian notifications."),
        ("AI", "@google/genai, Gemini model", "Student learning assistant restricted by enrollment and disabled during exams."),
    ]
    add_table_from_rows(
        doc,
        "Table 5: Technology stack",
        ("Layer", "Technology", "Purpose"),
        stack_rows,
        widths=[1.3, 2.25, 2.95],
    )

    add_heading(doc, "2.5 Development Tools", 2)
    add_bullets(
        doc,
        [
            "Visual Studio Code or an equivalent editor for source code editing.",
            "Node.js and npm for backend and frontend package management.",
            "Vite development server for frontend execution on localhost.",
            "MongoDB or MongoDB Atlas for database storage.",
            "Browser developer tools for UI inspection and network debugging.",
            "Git for version tracking and collaboration.",
            "Postman, Thunder Client, or browser-based API calls for endpoint verification.",
            "Seed scripts for demonstration users, courses, notes, exams, and coupons.",
        ],
    )

    add_heading(doc, "2.6 System Architecture Overview", 2)
    add_para(
        doc,
        "ScholarSphere follows a client-server architecture. The React frontend sends authenticated requests to the Express backend. The backend validates tokens, applies role and access middleware, executes controller logic, stores persistent data in MongoDB, and communicates with external services when needed. Course content is delivered through stored URLs and cloud services rather than directly storing large media files in the database.",
    )
    doc.add_picture(str(arch_path), width=Inches(6.4))
    add_caption(doc, "Figure 1: ScholarSphere system architecture")
    add_para(
        doc,
        "The architecture separates responsibilities clearly. The frontend is responsible for route-level views and user interaction. The backend is responsible for business rules such as enrollment validation, hiding correct exam answers from students, payment success handling, and role enforcement. The database stores normalized references between users, courses, enrollments, transactions, notes, exams, and results.",
    )
    doc.add_page_break()


def add_chapter_3(doc: Document, workflow_path: Path, model_path: Path) -> None:
    add_chapter_title(doc, "Chapter 3", "System Implementation")
    add_heading(doc, "3.1 Introduction", 2)
    add_para(
        doc,
        "ScholarSphere is implemented as two main applications: a backend REST API and a frontend single-page application. The backend exposes endpoints for users, courses, subjects, transactions, coupons, notes, settings, progress, exams, statistics, enrollments, contact messages, questions, and chat. The frontend consumes these APIs through routed React pages and reusable components.",
    )

    add_heading(doc, "3.2 Module-wise Implementation", 2)
    module_rows = [
        ("Authentication and user management", "User registration, login, logout, Google login, JWT issuing, httpOnly cookie support, profile update, profile image upload, and role update. Passwords are hashed with bcrypt and protected routes verify tokens through middleware."),
        ("Role and access control", "Middleware distinguishes student, teacher, moderator, and admin privileges. Course access middleware verifies that students have purchased/enrolled in a course before accessing protected content."),
        ("Course management", "Admin/teacher workflows create, update, delete, and list courses. Course data includes title, thumbnail, demo video, class type, price, discount, instructors, subjects, overview, FAQ, Facebook group links, and videos."),
        ("Payment and enrollment", "Transactions are created before payment. SSLCommerz sandbox callbacks validate payments, update transaction status, create unique enrollments, update purchased courses, increment enrollment counts, and send invoices."),
        ("Notes and learning resources", "Global notes are available to logged-in users, while course notes require enrollment or privileged roles. Google Drive/Docs links are validated and stored as note resources."),
        ("Exam and result system", "Teachers/admins manage exams. Students receive exam questions without correct answers, submit selected options, and the backend calculates score, correct/wrong counts, result records, and solution review data."),
        ("Dashboards and analytics", "Student dashboards show enrollments and quick learning actions. Teacher/admin pages support course, class, note, user, exam, enrollment, transaction, and statistics management."),
        ("AI learning assistant", "A floating chatbot uses Gemini through the backend. It is available only to students with purchased courses and is hidden during exam routes to reduce misuse."),
    ]
    add_table_from_rows(
        doc,
        "Table 6: Module-wise implementation summary",
        ("Module", "Implementation details"),
        module_rows,
        widths=[1.8, 4.7],
    )

    add_heading(doc, "3.2.1 Authentication and Security", 3)
    add_para(
        doc,
        "The backend authentication middleware reads JWT tokens from an httpOnly cookie or from the Authorization bearer header. After verification, it loads the user record and attaches a safe user object to the request. Role-specific middleware blocks unauthorized actions, while course access middleware prevents unenrolled students from opening protected course materials.",
    )
    add_para(
        doc,
        "Security-oriented packages such as Helmet and express-rate-limit are configured in the Express application. Passwords are stored only after bcrypt hashing. Exam answer protection is also treated as a security concern: student-facing exam retrieval removes correct options before the exam begins.",
    )

    add_heading(doc, "3.2.2 Course, Content, and Enrollment Flow", 3)
    add_para(
        doc,
        "Courses are stored with structured metadata including class type, instructor references, lecture count, exam count, price, discount price, overview, description, FAQ, subjects, Facebook group link, and video lists. The learning page combines standard videos and Facebook group class videos into a single playlist-like interface. The platform supports YouTube and Google Drive video URLs through embed conversion utilities.",
    )
    add_para(
        doc,
        "Enrollment is connected to the payment module. When a user initiates payment, transaction metadata is generated and sent to SSLCommerz. After successful validation, the backend creates an enrollment record, updates the user's purchased course list, increments course enrollment count, and can send invoice email. This flow models how a paid LMS must connect commerce and access control.",
    )

    add_heading(doc, "3.2.3 Exam, Result, and Progress Features", 3)
    add_para(
        doc,
        "The exam module supports MCQ-based assessments with title, course reference, duration, total marks, pass marks, and question options. The frontend exam page includes a start screen, instructions, countdown timer, selected-option state, confirmation modal, and automatic submission when time expires. After submission, the backend grades each response and stores a result document containing score, answer breakdown, and correctness information.",
    )
    add_para(
        doc,
        "Result pages show score, correct answers, wrong answers, and detailed solution review. Progress pages use Chart.js to visualize exam performance, pass/fail ratio, and detailed result history. The backend also supports progress-style aggregation for students and guardians.",
    )

    doc.add_picture(str(workflow_path), width=Inches(6.4))
    add_caption(doc, "Figure 2: Student learning workflow")

    add_heading(doc, "3.2.4 Notes, Q&A, Contact, and AI Assistant", 3)
    add_para(
        doc,
        "Notes are implemented as global or course-specific resources. Global notes are useful for common academic resources, while course notes are restricted by enrollment. The Q&A and contact modules provide channels for student interaction and administrative communication. The chatbot module uses Gemini and is constrained by platform rules: only students with enrolled courses can use it, and it is not displayed during exams.",
    )

    add_heading(doc, "3.3 Frontend Feature Implementation", 2)
    add_para(
        doc,
        "The frontend uses React Router routes to separate public, student, teacher, and admin workflows. Lazy loading is applied to several pages to keep the initial application bundle more manageable. A centralized authentication context checks the current user with the backend and exposes login/logout actions to the rest of the app.",
    )
    add_bullets(
        doc,
        [
            "Home and course catalog pages display course cards, thumbnails, pricing, and navigation to details.",
            "Course detail pages show overview, instructors, demo videos, FAQ, coupon-aware pricing, and enrollment actions.",
            "Student dashboard pages show current enrollments and shortcuts to learning, notes, exams, and profile.",
            "Learning pages embed videos, show playlists, and link to related notes and exams.",
            "Exam pages manage timer state, selected options, submit confirmation, and result navigation.",
            "Admin pages provide CRUD screens for courses, exams, notes, classes, and users.",
            "Teacher dashboard and progress pages display platform metrics and performance visualization.",
            "The chatbot component appears as a floating assistant only when the user is eligible.",
        ],
    )

    add_heading(doc, "3.4 Database Design", 2)
    add_para(
        doc,
        "MongoDB collections are modeled with Mongoose schemas. The most important entities are User, Course, Enrollment, Transaction, Exam, Result, Notes, Coupon, Subject, Progress, Settings, and Question. References connect users to purchased courses, courses to instructors and subjects, enrollments to users and courses, transactions to users and courses, exams to courses, and results to users and exams.",
    )
    doc.add_picture(str(model_path), width=Inches(6.4))
    add_caption(doc, "Figure 3: Core data model")
    add_para(
        doc,
        "This data model supports both academic and business workflows. Academic workflows use courses, notes, exams, results, and progress. Business workflows use users, coupons, transactions, enrollments, and statistics. The unique enrollment index prevents duplicate enrollment records for the same user and course.",
    )

    add_heading(doc, "3.5 Testing and Evaluation", 2)
    add_para(
        doc,
        "The project can be evaluated through manual end-to-end scenarios covering user registration, login, course browsing, payment initiation, enrollment callback, content access, notes access, exam submission, result viewing, and admin management. The representative test cases below reflect the major behavioral requirements found in the system.",
    )
    test_rows = [
        ("TC-01", "Register a student with valid information", "Account is created, password is hashed, and login token is issued."),
        ("TC-02", "Login with wrong password", "Backend returns authentication failure and no protected data is exposed."),
        ("TC-03", "Open protected course notes without enrollment", "Access is denied for student role."),
        ("TC-04", "Admin creates a new course", "Course record appears in catalog with configured metadata."),
        ("TC-05", "Initiate course payment", "Transaction is created and SSLCommerz payment session URL is returned."),
        ("TC-06", "Submit MCQ exam", "Score, correct answers, wrong answers, and detailed result are stored."),
        ("TC-07", "Student opens exam before submission", "Correct answer options are not sent to the frontend."),
        ("TC-08", "Eligible student opens chatbot", "Chatbot responds through backend AI route; exam pages hide the chatbot."),
        ("TC-09", "Guardian progress route is requested by authorized user", "Exam performance aggregation is returned."),
        ("TC-10", "Admin dashboard loads statistics", "Student count, course count, enrollment count, and revenue metrics are shown."),
    ]
    add_table_from_rows(
        doc,
        "Table 7: Representative manual test cases",
        ("Test ID", "Scenario", "Expected result"),
        test_rows,
        widths=[0.8, 2.3, 3.4],
    )
    doc.add_page_break()


def add_chapter_4(doc: Document) -> None:
    add_chapter_title(doc, "Chapter 4", "Project Management & Participation")
    add_heading(doc, "4.1 Development Methodology", 2)
    add_para(
        doc,
        "The project followed an iterative software development approach. Instead of attempting to complete all features at once, the team worked through requirements, database modeling, backend API implementation, frontend page development, integration, seed data preparation, testing, and documentation. This method allowed the team to verify one workflow at a time, such as login, course listing, payment, exams, and dashboard views.",
    )
    add_para(
        doc,
        "The implementation was organized around modules: authentication, courses, payments, enrollments, notes, exams, progress, statistics, and AI chat. Each module contains backend models/controllers/routes and corresponding frontend views or components. This modular structure improved maintainability and made it easier to divide work among team members.",
    )

    add_heading(doc, "4.2 Timeline / Gantt Chart", 2)
    timeline_rows = [
        ("Week 1", "Requirement analysis and study of LMS competitors", "Defined users, modules, scope, and report structure."),
        ("Week 2", "Database and backend foundation", "Created Express application, MongoDB connection, models, and base routes."),
        ("Week 3", "Authentication and course module", "Implemented registration, login, roles, course CRUD, catalog, and details."),
        ("Week 4", "Enrollment and payment integration", "Added transaction model, SSLCommerz sandbox workflow, coupons, and access control."),
        ("Week 5", "Learning resources and notes", "Implemented video learning page, Google Drive notes, and course-specific resource access."),
        ("Week 6", "Exam and result system", "Built exam CRUD, timed exam frontend, auto grading, results, and guardian notifications."),
        ("Week 7", "Dashboards, analytics, and AI assistant", "Added admin/teacher/student dashboards, charts, stats, and Gemini chatbot."),
        ("Week 8", "Testing, seed data, documentation, and report", "Prepared demo data, manual test cases, final documentation, and academic report."),
    ]
    add_table_from_rows(
        doc,
        "Table 8: Project timeline",
        ("Period", "Activity", "Output"),
        timeline_rows,
        widths=[1.0, 2.5, 3.0],
    )

    add_heading(doc, "4.3 Team Roles & Contributions", 2)
    add_para(
        doc,
        "The project required balanced work across frontend, backend, database, integration, testing, and documentation. The following table presents primary contribution areas while recognizing that all team members participated in planning, review, and final integration.",
    )
    team_rows = [
        (
            "Zaid Hossain",
            "2310043",
            "Backend APIs, authentication support, payment/enrollment workflow, admin/course management review, integration testing.",
        ),
        (
            "MD. Tanvir Hossain Bhuiyan",
            "2310057",
            "Frontend routing and UI pages, course catalog/detail workflow, student dashboard, documentation coordination, report preparation.",
        ),
        (
            "MD. Raouf Sazid",
            "2310059",
            "Exam/result workflow, notes and progress features, AI chatbot integration review, seed data, testing and validation support.",
        ),
    ]
    add_table_from_rows(
        doc,
        "Table 9: Team roles and contribution areas",
        ("Member", "Roll", "Primary contribution areas"),
        team_rows,
        widths=[1.7, 1.0, 3.8],
    )

    add_heading(doc, "4.4 Attendance & Participation", 2)
    add_para(
        doc,
        "The team maintained regular participation through project planning, implementation discussions, feature integration, testing, and documentation preparation. Since the project contains connected workflows, collaboration was necessary for aligning frontend routes with backend APIs and database models.",
    )
    add_table_from_rows(
        doc,
        "Participation summary",
        ("Member", "Participation", "Notes"),
        [
            ("Zaid Hossain", "Regular", "Participated in backend/integration discussions and implementation review."),
            ("MD. Tanvir Hossain Bhuiyan", "Regular", "Participated in frontend/documentation coordination and integration review."),
            ("MD. Raouf Sazid", "Regular", "Participated in assessment/resource features, testing, and documentation review."),
        ],
        widths=[1.9, 1.2, 3.4],
    )

    add_heading(doc, "4.5 Limitations and Future Work", 2)
    add_para(
        doc,
        "ScholarSphere is a functional academic project, but several improvements are necessary before it can be considered production-ready. The current system should be strengthened with deployment infrastructure, monitoring, automated tests, and operational policies.",
    )
    add_bullets(
        doc,
        [
            "Move SSLCommerz from sandbox to live mode after merchant verification and production callback testing.",
            "Store all secrets in secure environment variables and remove fallback secrets before deployment.",
            "Add automated backend unit tests, frontend component tests, and end-to-end tests for enrollment and exams.",
            "Improve progress tracking consistency across all lecture and exam workflows.",
            "Add CI/CD, production logging, database backup, error monitoring, and role audit logs.",
            "Improve accessibility, keyboard navigation, mobile responsiveness, and progressive web app support.",
            "Add content moderation, anti-cheating controls, question-bank randomization, and plagiarism-aware assignment features.",
            "Introduce multi-tenant support so different coaching centers or departments can manage separate course spaces.",
        ],
    )
    doc.add_page_break()


def add_references_and_appendices(doc: Document) -> None:
    add_chapter_title(doc, "Chapter 5", "References")
    refs = [
        "ScholarSphere source code repository, local project files: backend, frontend, README.md, and ScholarSphere_Documentation.md.",
        "React documentation. https://react.dev/",
        "Vite documentation. https://vite.dev/",
        "Express.js documentation. https://expressjs.com/",
        "MongoDB documentation. https://www.mongodb.com/docs/",
        "Mongoose documentation. https://mongoosejs.com/docs/",
        "JWT introduction. https://jwt.io/introduction",
        "SSLCommerz developer documentation. https://developer.sslcommerz.com/",
        "Coursera official website. https://www.coursera.org/",
        "Udemy Business official website. https://business.udemy.com/",
        "Moodle LMS official website. https://moodle.com/products/lms/",
        "Moodle community and statistics. https://moodle.org/",
        "10 Minute School official website. https://10minuteschool.com/",
        "Shikho official website. https://shikho.com/",
        "Google Gemini API documentation. https://ai.google.dev/",
    ]
    for ref in refs:
        p = doc.add_paragraph(style="List Number")
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.line_spacing = 1.12
        r = p.add_run(ref)
        r.font.name = "Times New Roman"
        r.font.size = Pt(12)
    doc.add_page_break()

    add_chapter_title(doc, "Chapter 6", "Appendices")
    add_heading(doc, "Appendix A: Source Code / GitHub Link", 2)
    add_para(
        doc,
        "The project source code is available in the local ScholarSphere workspace. The main implementation directories are listed below. If the project is uploaded to GitHub later, the repository URL can be added in this appendix.",
    )
    add_bullets(
        doc,
        [
            r"Root documentation: README.md and ScholarSphere_Documentation.md",
            r"Backend source: backend/app.js, backend/controllers, backend/models, backend/routes, backend/middleware, backend/config",
            r"Frontend source: frontend/src/App.jsx, frontend/src/pages, frontend/src/components, frontend/src/context, frontend/src/utils",
            r"Seed data and demonstration scripts: backend/seed*.js",
        ],
    )

    add_heading(doc, "Appendix B: Additional Screenshots", 2)
    add_para(
        doc,
        "The following screenshots are recommended for final presentation or viva documentation. They can be captured from the running frontend at http://localhost:5173 after starting both backend and frontend servers.",
    )
    add_bullets(
        doc,
        [
            "Home page and course catalog.",
            "Course detail page with demo video and enrollment button.",
            "Student dashboard with enrolled courses.",
            "Learning page with video playlist and notes/exam links.",
            "Timed exam page and result solution page.",
            "Admin course, exam, note, and user management pages.",
            "Student progress chart page.",
            "AI chatbot interface for an enrolled student.",
        ],
    )

    add_heading(doc, "Appendix C: User Manual", 2)
    add_para(doc, "Installation and execution steps are listed below.")
    add_numbered(
        doc,
        [
            r"Open the project root directory: C:\2310057\2-1\ECE 2100\Education Platform\ScholarSphere.",
            r"Install backend packages by running npm install inside the backend directory.",
            r"Create the required backend .env file with DATABASE_URL, JWT_SECRET, frontend URL, SSLCommerz sandbox credentials, email credentials, Cloudinary credentials, and Gemini API key as needed.",
            r"Start the backend server with npm run dev. The default API server runs on http://localhost:5000.",
            r"Install frontend packages by running npm install inside the frontend directory.",
            r"Start the frontend with npm run dev. The default Vite app runs on http://localhost:5173.",
            r"Run the seed scripts if demonstration users, courses, notes, exams, and coupons are required.",
        ],
    )
    add_para(doc, "Student workflow:")
    add_bullets(
        doc,
        [
            "Create an account or login with a seed student account.",
            "Browse courses, open a course detail page, and complete the enrollment/payment workflow.",
            "Open the student dashboard, continue learning, read notes, take exams, and view results.",
            "Use the chatbot only outside exam pages and only when enrolled in at least one course.",
        ],
    )
    add_para(doc, "Teacher/Admin workflow:")
    add_bullets(
        doc,
        [
            "Login with a teacher or admin seed account.",
            "Create or update courses, add instructors, add class links, upload/manage notes, and create exams.",
            "Review users, enrollments, transactions, pending Facebook group approvals, statistics, and progress information.",
        ],
    )
    add_para(
        doc,
        "Sample seed accounts depend on the seed script used. Existing seed files include student@ss.com, teacher@ss.com, admin, tanvir@ss.com, raouf@ss.com, and zaid@ss.com with demonstration passwords for local development only. These passwords must be changed before any public deployment.",
    )


def build_report() -> None:
    arch_path = ASSET_DIR / "architecture.png"
    workflow_path = ASSET_DIR / "student_workflow.png"
    model_path = ASSET_DIR / "data_model.png"
    create_architecture_diagram(arch_path)
    create_workflow_diagram(workflow_path)
    create_data_model_diagram(model_path)

    doc = Document()
    configure_document(doc)
    add_cover(doc)
    add_front_matter(doc)
    add_chapter_1(doc)
    add_chapter_2(doc, arch_path)
    add_chapter_3(doc, workflow_path, model_path)
    add_chapter_4(doc)
    add_references_and_appendices(doc)

    # Ensure every section keeps the same page geometry and header/footer.
    for section in doc.sections:
        section.page_width = Cm(21)
        section.page_height = Cm(29.7)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)

    doc.save(OUT_DOCX)
    print(OUT_DOCX)


if __name__ == "__main__":
    build_report()

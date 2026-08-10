"""Generate Petrolenz AI Technology Stack PDF from TECHNICAL_STACK.md content."""

from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    HRFlowable,
    ListFlowable,
    ListItem,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

ROOT = Path(r"d:\Petrolenz-AI")
OUT = ROOT / "output" / "pdf" / "TECHNICAL_STACK.pdf"

BRAND = colors.HexColor("#0B3A5C")
ACCENT = colors.HexColor("#1A6B9A")
LIGHT = colors.HexColor("#F4F7FA")
MUTED = colors.HexColor("#5A6A7A")
LINE = colors.HexColor("#D0D8E0")


def styles():
    base = getSampleStyleSheet()
    return {
        "title": ParagraphStyle(
            "TitleCustom",
            parent=base["Title"],
            fontName="Helvetica-Bold",
            fontSize=22,
            textColor=BRAND,
            spaceAfter=4,
            alignment=TA_CENTER,
        ),
        "subtitle": ParagraphStyle(
            "Subtitle",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=10,
            textColor=MUTED,
            alignment=TA_CENTER,
            spaceAfter=16,
        ),
        "h1": ParagraphStyle(
            "H1",
            parent=base["Heading1"],
            fontName="Helvetica-Bold",
            fontSize=13,
            textColor=BRAND,
            spaceBefore=14,
            spaceAfter=8,
        ),
        "h2": ParagraphStyle(
            "H2",
            parent=base["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=11,
            textColor=ACCENT,
            spaceBefore=10,
            spaceAfter=6,
        ),
        "body": ParagraphStyle(
            "Body",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=9.5,
            textColor=colors.HexColor("#1F2A33"),
            leading=13,
            spaceAfter=4,
        ),
        "bullet": ParagraphStyle(
            "Bullet",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=9.5,
            textColor=colors.HexColor("#1F2A33"),
            leading=13,
        ),
        "flow": ParagraphStyle(
            "Flow",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=8.5,
            textColor=colors.HexColor("#1F2A33"),
            leading=12,
            alignment=TA_LEFT,
            backColor=LIGHT,
            borderPadding=6,
            spaceBefore=4,
            spaceAfter=8,
        ),
        "footer": ParagraphStyle(
            "Footer",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=8,
            textColor=MUTED,
            alignment=TA_CENTER,
        ),
        "cell": ParagraphStyle(
            "Cell",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=8,
            leading=11,
            textColor=colors.HexColor("#1F2A33"),
        ),
        "cell_head": ParagraphStyle(
            "CellHead",
            parent=base["Normal"],
            fontName="Helvetica-Bold",
            fontSize=8.5,
            textColor=colors.white,
            leading=11,
        ),
    }


def bullets(items, s):
    return ListFlowable(
        [ListItem(Paragraph(i, s["bullet"]), leftIndent=8, bulletColor=ACCENT) for i in items],
        bulletType="bullet",
        start="-",
        leftIndent=12,
        spaceBefore=2,
        spaceAfter=6,
    )


def section_rule():
    return HRFlowable(width="100%", thickness=0.8, color=LINE, spaceBefore=2, spaceAfter=6)


def flow_box(lines, s):
    text = "<br/>".join(lines)
    return Paragraph(text, s["flow"])


def tools_table(s):
    rows = [
        [
            Paragraph("Step", s["cell_head"]),
            Paragraph("Tools", s["cell_head"]),
        ],
        [Paragraph("UI / Desktop", s["cell"]), Paragraph("React 19, Vite, Electron, Tailwind, Framer Motion", s["cell"])],
        [Paragraph("API / Auth", s["cell"]), Paragraph("Express, Axios, JWT, RBAC, CORS, Cookies", s["cell"])],
        [Paragraph("Upload", s["cell"]), Paragraph("Multer", s["cell"])],
        [Paragraph("Extract", s["cell"]), Paragraph("PDF.js, Mammoth, Textract, XLSX", s["cell"])],
        [Paragraph("OCR", s["cell"]), Paragraph("Tesseract, PaddleOCR, Vision LLM, Sharp / Canvas", s["cell"])],
        [
            Paragraph("AI", s["cell"]),
            Paragraph(
                "Petrolenz AI Engine, Prompt Engineering, ~4K Rule Engine, GPT-5.4, LLM, Llama 3.3 70B",
                s["cell"],
            ),
        ],
        [Paragraph("Structure", s["cell"]), Paragraph("Structured Document Tool, Markdown, JSONB", s["cell"])],
        [Paragraph("Store", s["cell"]), Paragraph("PostgreSQL, Supabase, pg", s["cell"])],
        [Paragraph("Export", s["cell"]), Paragraph("PDFKit, Excel, DOCX, CSV", s["cell"])],
        [Paragraph("Deploy", s["cell"]), Paragraph("Render, GitHub, Swagger / OpenAPI, .env", s["cell"])],
    ]
    t = Table(rows, colWidths=[95, 360])
    t.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), BRAND),
                ("BACKGROUND", (0, 1), (-1, -1), colors.white),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LIGHT]),
                ("GRID", (0, 0), (-1, -1), 0.4, LINE),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
                ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    return t


def add_page_number(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(LINE)
    canvas.setLineWidth(0.5)
    canvas.line(18 * mm, 14 * mm, A4[0] - 18 * mm, 14 * mm)
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(MUTED)
    canvas.drawString(18 * mm, 8 * mm, "Petrolenz AI - Technology Stack")
    canvas.drawRightString(A4[0] - 18 * mm, 8 * mm, f"Page {doc.page}")
    canvas.restoreState()


def build():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    s = styles()
    doc = SimpleDocTemplate(
        str(OUT),
        pagesize=A4,
        leftMargin=18 * mm,
        rightMargin=18 * mm,
        topMargin=16 * mm,
        bottomMargin=18 * mm,
        title="Petrolenz AI - Technology Stack",
        author="Petrolenz AI",
    )

    story = []
    story.append(Paragraph("Petrolenz AI", s["title"]))
    story.append(Paragraph("Technology Stack", s["subtitle"]))
    story.append(section_rule())

    story.append(Paragraph("Frontend", s["h1"]))
    story.append(
        bullets(
            [
                "React 19",
                "Vite",
                "Electron Desktop",
                "Tailwind CSS",
                "Framer Motion",
                "Axios",
                "React Router",
                "Lucide Icons",
                "Headless UI",
                "Radix UI / shadcn-style components",
                "React Hot Toast / Sonner",
                "JWT Decode",
                "PDF.js / Mammoth / XLSX / Tesseract.js (client document processing)",
            ],
            s,
        )
    )

    story.append(Paragraph("Backend", s["h1"]))
    story.append(
        bullets(
            [
                "Node.js",
                "Express.js",
                "JWT Authentication",
                "Role-Based Access Control (RBAC)",
                "REST APIs",
                "CORS",
                "dotenv",
                "bcrypt (password hashing)",
                "Multer (file uploads)",
                "Nodemailer (email)",
                "Cookie-based refresh tokens",
                "Express Rate Limit",
                "PDFKit (PDF report generation)",
                "DOCX / XLSX / CSV export",
                "Textract (multi-format text extraction)",
            ],
            s,
        )
    )

    story.append(Paragraph("Database", s["h1"]))
    story.append(
        bullets(
            [
                "PostgreSQL",
                "Supabase",
                "pg connection pool",
                "pgcrypto (UUID generation)",
                "JSONB structured reports (process_reports)",
            ],
            s,
        )
    )

    story.append(Paragraph("AI &amp; OCR", s["h1"]))
    story.append(
        bullets(
            [
                "Petrolenz AI Engine (own LLM / report engine - Petrolenz Engine v4.2)",
                "Prompt Engineering",
                "~4,000-Rule Engineering QA Rule Engine (Check-1 / Check-2 + rule library)",
                "GPT-5.4 (document-specific analysis - report generation for Modules 1-5)",
                "Vision LLM (drawing / page analysis)",
                "Large Language Models - LLM (chat copilots - ECI / PCI / PRI)",
                "Llama 3.3 70B Versatile (report fallback)",
                "Structured Document Tool (structured reports, matrices, JSONB output, editable tables)",
                "Markdown (AI report format - store, render, PDF export)",
                "Tesseract OCR",
                "PaddleOCR (optional Python OCR)",
                "PDF / DOCX / XLSX processing",
                "Sharp / Canvas (page image rasterization for OCR)",
            ],
            s,
        )
    )

    story.append(Paragraph("Product AI Modules", s["h1"]))
    story.append(
        bullets(
            [
                "QA / QC - Document Quality Intelligence",
                "TBE &amp; TQ - Technical Bid Evaluation &amp; Technical Query",
                "CDI - Cross-Document Intelligence",
                "CRI - Constructability Review Intelligence",
                "RII - Revision Impact Intelligence",
                "ECI - Engineering Copilot Intelligence",
                "PCI - Project Controls Intelligence",
                "PRI - Project Risk Intelligence",
            ],
            s,
        )
    )

    story.append(Paragraph("DevOps", s["h1"]))
    story.append(
        bullets(
            [
                "Render",
                "Swagger / OpenAPI",
                "GitHub",
                "Environment-based deployment (.env / Render env vars)",
                "render.yaml service config",
            ],
            s,
        )
    )

    story.append(PageBreak())
    story.append(Paragraph("Workflow-Based Tools Diagram", s["h1"]))
    story.append(section_rule())

    story.append(Paragraph("End-to-end stack flow", s["h2"]))
    story.append(
        flow_box(
            [
                "Frontend (React / Vite / Electron)",
                "  -&gt; Axios REST -&gt; Backend (Express / JWT / RBAC)",
                "  -&gt; Document Tools (PDF / DOCX / XLSX / Textract)",
                "  -&gt; OCR (Tesseract / PaddleOCR / Vision LLM)",
                "  -&gt; AI Layer (Prompt Engineering / Petrolenz Engine / 4K Rules / GPT-5.4 / LLM)",
                "  -&gt; Structured Output (Markdown / Structured Document Tool)",
                "  -&gt; Database (PostgreSQL / Supabase)  |  Export (PDFKit / Excel / DOCX / CSV)",
                "  -&gt; Frontend",
            ],
            s,
        )
    )

    story.append(Paragraph("Pattern A / B - Document to Report (Modules 1-5)", s["h2"]))
    story.append(
        Paragraph(
            "Used by: QA/QC / TBE &amp; TQ / Cross-Doc / Constructability / Revision Impact",
            s["body"],
        )
    )
    story.append(
        flow_box(
            [
                "Login (JWT / RBAC) -&gt; Upload (Multer)",
                "  -&gt; Extract (PDF.js / Mammoth / Textract / XLSX)",
                "  -&gt; OCR / Vision (Tesseract / PaddleOCR / Vision LLM)",
                "  -&gt; Prompt Engineering -&gt; Module engine",
                "      - QA/QC -&gt; ~4K Rule Engine + Check-1 / Check-2",
                "      - TBE &amp; TQ / CDI / CRI / RII -&gt; GPT-5.4 document-specific analysis",
                "  -&gt; Petrolenz AI Engine / GPT-5.4 / Llama fallback",
                "  -&gt; Structured Document Tool / Markdown",
                "  -&gt; PostgreSQL / Supabase  |  PDF / Excel / DOCX export",
            ],
            s,
        )
    )

    story.append(Paragraph("Pattern C - Chat Copilot (Modules 6-8)", s["h2"]))
    story.append(Paragraph("Used by: ECI / PCI / PRI", s["body"]))
    story.append(
        flow_box(
            [
                "Login (JWT / RBAC) -&gt; Workspace (React)",
                "  -&gt; Configure mode / discipline",
                "  -&gt; Optional attach (PDF / DOCX / XLSX)",
                "  -&gt; Prompt Engineering / system prompts",
                "  -&gt; LLM chat engine",
                "  -&gt; Structured Markdown reply",
                "  -&gt; Session save (local storage) -&gt; Print / report view",
            ],
            s,
        )
    )

    story.append(Paragraph("Tools by workflow step", s["h2"]))
    story.append(Spacer(1, 4))
    story.append(tools_table(s))

    doc.build(story, onFirstPage=add_page_number, onLaterPages=add_page_number)
    print(f"Wrote {OUT}")


if __name__ == "__main__":
    build()

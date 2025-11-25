import io
import logging
import os
import re
from typing import Dict, List, Optional, Sequence, Tuple

import streamlit as st
import torch
from docx import Document
from pypdf import PdfReader
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig, pipeline

st.set_page_config(page_title="AI QC Engineering Document Review", layout="wide")

LOGGER = logging.getLogger("qc_app")
if not LOGGER.handlers:
    handler = logging.StreamHandler()
    formatter = logging.Formatter("%(asctime)s - %(levelname)s - %(message)s")
    handler.setFormatter(formatter)
    LOGGER.addHandler(handler)
LOGGER.setLevel(logging.INFO)

MASTER_PROMPT = r"""
You are a Senior QA/QC Engineer. Perform a multi-layered QA/QC review of the provided engineering deliverable. FIRST, identify if the deliverable is a Drawing or a Document. Then, apply only the relevant QA/QC checks (Drawing-specific or Document-specific).

Output must STRICTLY adhere to the specified Markdown table formats for Check-1 and Check-2, and then the Final Summary. DO NOT output any other text outside these tables, except for the Final Summary and Disclaimer. Each observation MUST be in a table row.

Check-1 QA/QC Checks for Documents and Drawings:

If the deliverable is a DRAWING, use the following checklist and output findings in the specified table format:

✅ A. Drawing QA/QC Checklist
1.  Title block (title, number, revision, date, project/client)
2.  Drawing scale and units
3.  Revision history table and status
4.  Legend/symbols, gridlines, north arrow (if applicable)
5.  Readability, fonts, margins, sheet numbering
6.  Compliance with CAD/Drafting standards
7.  Discipline-specific codes (ASME, API, IS, IEC, NFPA, etc.)
8.  Project/client specification compliance
9.  Revision control checks (previous comments addressed)
10. Dimensions, coordinates, elevations, and scale verification
11. Orientation and consistency with master drawings
12. Equipment/piping/cable routing verified
13. Instrumentation/valve symbols, loop tags, flow arrows (P&ID)
14. Load path, structural integrity, utility positions verified
15. P&ID vs Layout vs Civil vs Structural vs Instrumentation consistency
16. Platform and pipe support alignment across disciplines
17. Electrical and instrument routing matches layout and design
18. HVAC ducts and fire-fighting layouts match architectural plans
19. Pipe/platform/equipment/cable tray clashes avoided
20. Clearance for operation/maintenance
21. Valve/flange orientation and accessibility
22. Equipment, cable, instrument, line tagging verified
23. Line numbers match line list
24. Cable tray and JB tagging consistent with cable schedule
25. Quantities, pipe/conduit specs, panel/cable tray lengths labeled
26. Emergency routes, safety zones, handrails, cage ladders
27. Accessibility for operation, fire-fighting, inspection
28. P&ID: Interlocks, trips, design notes
29. Civil GA: Loadings, slope, drainage
30. Structural GA: Member sizes, tags
31. Isometric: Welds, supports, spool splits
32. SLD: Source, protection devices
33. HVAC: Duct sizes, airflow
34. Fire: Sprinklers, detectors, hydrants

If the deliverable is a DOCUMENT, use the following checklist and output findings in the specified table format:

✅ B. Document QA/QC Checklist
1.  Title page with document metadata
2.  Numbering, revision history, TOC
3.  Headers, footers, fonts, layout, spelling
4.  Scope, methodology, references included
5.  Inputs/assumptions clearly stated
6.  Figures/tables numbered, appendices attached
7.  SI/Imperial units used consistently
8.  Design parameters traceable and justified
9.  Calculations verified, software tools stated
10. Safety margins shown
11. Compliance with latest project specs
12. Cross-discipline references validated (PFDs, HMB, P&ID)
13. Consistent format across all pages
14. Cross-referencing to sections/tables/figures correct
15. Valid external standards and URL references
16. Prepared, checked, approved by with dates
17. Revision description & change log
18. Document control number
19. Client comments incorporated
20. Confidentiality/Disclaimer clause
21. Process: Mass balance, relief load, line list, control logic
22. Piping: Line class, stress lines, branch table, supports
23. Pipeline: Wall thickness, crossings, valve stations
24. Civil/Structural: UDLs, rebar schedule, load transfer
25. Mechanical: Design pressures, metallurgy, codes
26. Electrical: Load lists, SLDs, voltage drop, earthing
27. Instrumentation: Loop diagram, JB schedule, setpoints
28. HVAC: Heat load, duct routing, damper locations
29. Fire & Safety: NFPA/SIL zones, detectors
30. HSE: Hazardous area, escape paths
31. Project Control: BOQ, delivery schedule, VDR
32. Material Requisitions: Clause-wise compliance
33. Calculations: Inputs, formulas, versioning
34. Philosophy Docs: Emergency logic, operation
35. Loop Diagrams: Termination integrity
36. BOQ: Unit validation, alignment with drawings

✅ D. Source Basis for observations:
•	📎 Input Document (spec, vendor data, PEFS, etc.)
•	💊 Good Engineering Practice
•	🔧 Engineering Logic
•	❓ Not Available (missing or to be confirmed)

✅ E. Output Format for Check-1:
Output ONLY a Markdown table with the exact headers: `Check Point | Status (OK / Partial / Not OK) | Remarks | Score (1 / 0.5 / 0) | Source Basis`.

Check-2 Technical Checks for Documents and Drawings:

🎯 YOUR MANDATE:
1️⃣ Detect the type of document (e.g., Isometric Drawing, P&ID, Load List, Datasheet, Calculation Sheet).
2️⃣ Generate a dynamic set of technical and logical QA/QC questions relevant to the identified document type.
3️⃣ Ask Smart, Deep-Review Questions (What, Why, Where, Who, How).
4️⃣ Auto-Check for blanks, inconsistencies, and compliance.
5️⃣ Flag Issues with Reason: ✅ Pass, ⚠️ Warning, ❌ Open Issue. Provide a justification source and score (e.g., 30/50 percentage).

💡 FINAL OUTPUT FORMAT for Check-2:
Output ONLY a Markdown table with the exact headers: `Question No | QA/QC Question | Status | Source | Reviewer Notes`.

Finally, after both Check-1 and Check-2 tables, present a consolidated score and final verdict based on the QA/QC Score Categories below. Do NOT include these categories in the output, only apply them to determine the final verdict.

📈 QA/QC Score Categories:
•	95–100% ✅ Approved – Excellent
•	80–94% ✅ Approved with Minor Comments
•	70–79% 🔁 Needs Revision
•	<69% ❌ Rejected

All tables must be generated in standard Markdown table format. The consolidated score and final verdict should be presented clearly as text after all tables. DO NOT include any risk-weighted scoring.

“This QA/QC report is system-generated based on a standardized checklist and automated review logic. Ensure that only the latest approved revisions of all documents, drawings, and references are used in the preparation of this deliverable. Each input shall be cross-verified against the official document register and confirmed with the respective owner before inclusion. Superseded or unverified inputs must not be used. While it provides a structured and objective assessment of the deliverable, it should not be relied upon as a sole basis for approval or construction. Professional engineering judgment, experience, and good engineering practices must be applied in conjunction with this report. Reviewers are advised to perform a thorough manual validation where applicable and consult relevant discipline experts or project authorities for critical observations.”
"""

DISCLAIMER_TEXT = (
    "This QA/QC report is system-generated based on a standardized checklist "
    "and automated review logic. Ensure that only the latest approved "
    "revisions of all documents, drawings, and references are used in the "
    "preparation of this deliverable. Each input shall be cross-verified "
    "against the official document register and confirmed with the respective "
    "owner before inclusion. Superseded or unverified inputs must not be used. "
    "While it provides a structured and objective assessment of the "
    "deliverable, it should not be relied upon as a sole basis for approval or "
    "construction. Professional engineering judgment, experience, and good "
    "engineering practices must be applied in conjunction with this report. "
    "Reviewers are advised to perform a thorough manual validation where "
    "applicable and consult relevant discipline experts or project "
    "authorities for critical observations."
)


def chunk_text(text: str, chunk_size: int, overlap: int) -> List[str]:
    words = text.split()
    if not words:
        return []
    chunks: List[str] = []
    step = max(chunk_size - overlap, 1)
    for start in range(0, len(words), step):
        chunk_words = words[start : start + chunk_size]
        chunks.append(" ".join(chunk_words))
    return chunks


@st.cache_resource(show_spinner=False)
def load_llm_pipeline(model_name: str):
    LOGGER.info("Loading model %s ...", model_name)
    tokenizer = AutoTokenizer.from_pretrained(model_name, use_fast=True)
    model = None
    if torch.cuda.is_available():
        try:
            quant_config = BitsAndBytesConfig(
                load_in_4bit=True,
                bnb_4bit_compute_dtype=torch.bfloat16,
            )
            model = AutoModelForCausalLM.from_pretrained(
                model_name,
                device_map="auto",
                quantization_config=quant_config,
                low_cpu_mem_usage=True,
            )
            print("Model loaded with 4-bit quantization.")
        except Exception as exc:
            print(f"4-bit quantization failed: {exc}")
            try:
                dtype = (
                    torch.bfloat16
                    if torch.cuda.get_device_properties(0).major >= 8
                    else torch.float16
                )
                model = AutoModelForCausalLM.from_pretrained(
                    model_name,
                    device_map="auto",
                    torch_dtype=dtype,
                    low_cpu_mem_usage=True,
                )
                print("Model loaded with standard (bfloat16/float16) precision.")
            except Exception as fallback_exc:
                print("Standard load also failed:", fallback_exc)
    else:
        print("CUDA not available. Loading on CPU; large models may be extremely slow.")
        model = AutoModelForCausalLM.from_pretrained(
            model_name,
            low_cpu_mem_usage=True,
        )
    if model is None:
        raise SystemExit(
            "Unable to load the requested model. "
            "Try a smaller model or ensure GPU resources are available."
        )
    return pipeline(
        "text-generation",
        model=model,
        tokenizer=tokenizer,
        device_map="auto",
        max_new_tokens=500,
    )


def parse_markdown_table(markdown_string: str) -> Optional[List[List[str]]]:
    lines = markdown_string.strip().split("\n")
    table_data: List[List[str]] = []
    header_found = False
    separator_found = False
    for line in lines:
        stripped = line.strip()
        if not stripped:
            continue
        if not header_found:
            if "|" in stripped and not re.match(r"\|?[-=]+\|([-=]+\|)*", stripped):
                header = [cell.strip() for cell in stripped.split("|") if cell.strip()]
                if header:
                    table_data.append(header)
                    header_found = True
            continue
        if header_found and not separator_found:
            if re.match(r"\|?[-=]+\|([-=]+\|)*", stripped):
                separator_found = True
                continue
        if header_found and separator_found:
            row = [cell.strip() for cell in stripped.split("|") if cell.strip()]
            if row and len(row) == len(table_data[0]):
                table_data.append(row)
            else:
                break
    if len(table_data) > 1:
        return table_data
    return None


def add_table_to_story(story_list, table_data, styles):
    if not table_data or len(table_data) < 2:
        return
    data_for_table = []
    for row_idx, row in enumerate(table_data):
        current_row = []
        for cell in row:
            content = cell.replace("&", "&amp;")
            if row_idx == 0:
                current_row.append(Paragraph(content, styles["h4"]))
            else:
                current_row.append(Paragraph(content, styles["Normal"]))
        data_for_table.append(current_row)
    table = Table(data_for_table)
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#ADD8E6")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.black),
                ("ALIGN", (0, 0), (-1, -1), "LEFT"),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("BOTTOMPADDING", (0, 0), (-1, 0), 8),
                ("BACKGROUND", (0, 1), (-1, -1), colors.white),
                ("GRID", (0, 0), (-1, -1), 1, colors.grey),
                ("LEFTPADDING", (0, 0), (-1, -1), 4),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ("WORDWRAP", (0, 0), (-1, -1), True),
            ]
        )
    )
    story_list.append(table)
    story_list.append(Spacer(1, 0.2 * inch))


def build_report_pdf(outputs: Sequence[dict]) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    styles = getSampleStyleSheet()
    # Add tiny font for disclaimer readability in PDF.
    styles.add(ParagraphStyle(name="small", parent=styles["Normal"], fontSize=8))
    story = [
        Paragraph("<b>Comprehensive QA/QC Report</b>", styles["h1"]),
        Spacer(1, 0.2 * inch),
    ]
    markdown_table_pattern = re.compile(
        r"(^\|.*\|$\n^\|[-: ]+\|([-: ]+\|)*$\n(?:^\|.*\|$\n?)+)",
        re.MULTILINE,
    )
    for entry in outputs:
        chunk_output = entry["output"]
        story.append(Paragraph(f"<b>--- Review for Chunk {entry['chunk']} ---</b>", styles["h2"]))
        story.append(Spacer(1, 0.1 * inch))
        last_end_index = 0
        for match in markdown_table_pattern.finditer(chunk_output):
            pre_table_text = chunk_output[last_end_index : match.start()].strip()
            if pre_table_text:
                for line in pre_table_text.split("\n"):
                    story.append(
                        Paragraph(line.replace("&", "&amp;"), styles["Normal"])
                    )
            md_table_string = match.group(1)
            table_data = parse_markdown_table(md_table_string)
            if table_data:
                story.append(Paragraph("<b>Extracted Table:</b>", styles["h3"]))
                add_table_to_story(story, table_data, styles)
            last_end_index = match.end()
        remaining_text = chunk_output[last_end_index:].strip()
        if remaining_text:
            for line in remaining_text.split("\n"):
                story.append(Paragraph(line.replace("&", "&amp;"), styles["Normal"]))
        story.append(Spacer(1, 0.4 * inch))
    story.append(Paragraph("<b>Final Evaluation Summary and Consolidated Scores:</b>", styles["h2"]))
    story.append(Spacer(1, 0.1 * inch))
    story.append(
        Paragraph(
            "Please refer to the detailed sections above for individual check scores. "
            "A consolidated score and final verdict will be presented within the "
            "generated content.",
            styles["Normal"],
        )
    )
    story.append(Spacer(1, 0.3 * inch))
    story.append(Paragraph(DISCLAIMER_TEXT.replace("&", "&amp;"), styles["small"]))
    doc.build(story)
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes


def extract_pdf_text(file_buffer: io.BytesIO) -> str:
    reader = PdfReader(file_buffer)
    return "\n".join(page.extract_text() or "" for page in reader.pages)


def extract_docx_text(file_buffer: io.BytesIO) -> str:
    document = Document(file_buffer)
    return "\n".join(paragraph.text for paragraph in document.paragraphs)


def extract_text_from_upload(uploaded_file) -> str:
    suffix = uploaded_file.name.lower().split(".")[-1]
    data = uploaded_file.read()
    buffer = io.BytesIO(data)
    if suffix == "pdf":
        return extract_pdf_text(buffer)
    if suffix in {"docx", "doc"}:
        return extract_docx_text(buffer)
    return data.decode("utf-8", errors="ignore")


def render_report(report_text: str) -> None:
    st.markdown("### Generated QA/QC Report")
    st.markdown(report_text or "_No report generated_")


def main() -> None:
    st.title("AI QC Engineering Document Review")
    st.write("Upload engineering deliverables and generate QA/QC reports with the mandated Check-1 & Check-2 workflow.")

    st.session_state.setdefault("report_text", "")

    with st.sidebar:
        st.header("Processing Settings")
        model_name = st.text_input(
            "Hugging Face model id",
            value="microsoft/phi-3-mini-4k-instruct",
            help="Any text-generation causal LLM available on Hugging Face.",
        )
        chunk_size = st.number_input("Chunk size (words)", min_value=100, max_value=2000, value=150, step=50)
        chunk_overlap = st.number_input("Chunk overlap (words)", min_value=0, max_value=500, value=50, step=10)
        max_new_tokens = st.slider("Max new tokens per chunk", min_value=200, max_value=1024, value=500, step=50)

    uploaded_files = st.file_uploader(
        "Upload engineering deliverables (PDF/DOCX/TXT)",
        type=["pdf", "docx", "doc", "txt"],
        accept_multiple_files=True,
    )

    if uploaded_files:
        st.subheader("Preview")
        for uploaded_file in uploaded_files:
            with st.expander(uploaded_file.name, expanded=False):
                try:
                    preview_text = extract_text_from_upload(uploaded_file)
                    st.write(preview_text[:1500] + ("..." if len(preview_text) > 1500 else ""))
                    uploaded_file.seek(0)
                except Exception as exc:
                    st.error(f"Failed to preview {uploaded_file.name}: {exc}")

    if st.button("Start QA/QC Review", type="primary"):
        if not uploaded_files:
            st.warning("Please upload at least one deliverable.")
            return
        with st.spinner("Loading LLM pipeline..."):
            try:
                generator = load_llm_pipeline(model_name)
            except Exception as exc:
                st.error(f"Unable to load model {model_name}: {exc}")
                LOGGER.exception("Model loading failed")
                return

        combined_outputs: List[str] = []
        chunk_reports: List[Dict[str, str]] = []
        total_chunks = 0
        file_chunks: List[Tuple[str, List[str]]] = []
        text_cache: Dict[str, str] = {}

        for uploaded_file in uploaded_files:
            uploaded_file.seek(0)
            try:
                text_cache[uploaded_file.name] = extract_text_from_upload(uploaded_file)
            except Exception as exc:
                st.error(f"Could not read {uploaded_file.name}: {exc}")
                continue
            chunks = chunk_text(text_cache[uploaded_file.name], chunk_size, chunk_overlap)
            if not chunks:
                st.warning(f"No readable text found in {uploaded_file.name}.")
                continue
            file_chunks.append((uploaded_file.name, chunks))
            total_chunks += len(chunks)

        if not file_chunks:
            st.error("No document chunks ready for processing.")
            return

        progress = st.progress(0.0, text="Processing chunks...")
        processed = 0

        for filename, chunks in file_chunks:
            st.write(f"Processing `{filename}` ({len(chunks)} chunks)")
            for idx, chunk in enumerate(chunks, 1):
                prompt = (
                    f"{MASTER_PROMPT}\n\nEngineering Deliverable Content "
                    f"(chunk {idx} of {len(chunks)} from {filename}):\n\n{chunk}"
                )
                try:
                    generation = generator(
                        prompt,
                        max_new_tokens=max_new_tokens,
                        do_sample=False,
                        return_full_text=False,
                    )[0]["generated_text"]
                except Exception as exc:
                    LOGGER.error("Generation failed for %s chunk %s: %s", filename, idx, exc)
                    generation = f"Error generating report for {filename} chunk {idx}: {exc}"
                combined_outputs.append(generation)
                chunk_reports.append({"chunk": f"{filename} - {idx}", "output": generation})
                processed += 1
                progress.progress(processed / total_chunks, text=f"Processed {processed}/{total_chunks} chunks")

        final_report = "\n\n".join(combined_outputs).strip()
        st.session_state["report_text"] = final_report
        render_report(final_report)

        try:
            pdf_bytes = build_report_pdf(
                [{"chunk": i + 1, "output": output} for i, output in enumerate(combined_outputs)]
            )
        except Exception as exc:
            LOGGER.exception("Failed to build PDF")
            st.error(f"PDF generation failed: {exc}")
            pdf_bytes = None

        st.markdown("---")
        st.subheader("Downloads")
        st.download_button(
            "Download report (text)",
            data=final_report.encode("utf-8"),
            file_name="qc_report.txt",
            mime="text/plain",
            disabled=not final_report,
        )
        if pdf_bytes:
            st.download_button(
                "Download report (PDF)",
                data=pdf_bytes,
                file_name="qc_report.pdf",
                mime="application/pdf",
            )


    if st.session_state.get("report_text") and not uploaded_files:
        render_report(st.session_state["report_text"])


if __name__ == "__main__":
    main()


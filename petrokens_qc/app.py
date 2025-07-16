import streamlit as st
from parsers.docx_parser import extract_text_from_docx
from evaluators.civil_evaluator import evaluate_checklist
import json, os

st.title("🧱 Petrokens QC Checker — Civil Discipline")

uploaded_file = st.file_uploader("Upload Civil Design Basis (.docx)", type=["docx"])

if uploaded_file:
    with open("temp.docx", "wb") as f:
        f.write(uploaded_file.read())

    st.success("File uploaded.")
    document_text = extract_text_from_docx("temp.docx")
    st.text_area("Extracted Text", document_text[:2000] + "...", height=300)

    if st.button("Run QC Check"):
        with st.spinner("Running AI QC..."):
            result = evaluate_checklist("checklists/civil/design_basis.json", document_text)
            st.success("Done.")
            st.write(result)

        json_path = os.path.join("reports/json_reports/", "qc_report.json")
        with open(json_path, "w") as f:
            json.dump(result, f, indent=2)

        st.download_button("Download JSON Report", open(json_path, "rb"), file_name="qc_report.json")

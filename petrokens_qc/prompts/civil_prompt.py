def format_prompt(checklist_item, document_text):
    return f"""
You are a civil engineering QC checker.

Checklist Item:
{checklist_item}

Review the following document text:
\"\"\"
{document_text}
\"\"\"

Answer with:
- Result: Yes / No / Partially
- Reason: Briefly explain why
"""

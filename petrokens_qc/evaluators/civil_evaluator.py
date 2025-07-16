import json
from prompts.civil_prompt import format_prompt
from utils.ollama_client import query_mistral

def evaluate_checklist(checklist_path, document_text):
    results = []
    checklist = json.load(open(checklist_path))

    for item in checklist:
        prompt = format_prompt(item["item"], document_text)
        ai_output = query_mistral(prompt)
        results.append({
            "id": item["id"],
            "section": item["section"],
            "item": item["item"],
            "ai_response": ai_output
        })

    return results

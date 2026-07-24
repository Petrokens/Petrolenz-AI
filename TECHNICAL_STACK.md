# Technology Stack

## Frontend

- React 19
- Vite
- Electron Desktop
- Tailwind CSS
- Framer Motion
- Axios
- React Router
- Lucide Icons
- Headless UI
- Radix UI / shadcn-style components
- React Hot Toast / Sonner
- JWT Decode
- PDF.js / Mammoth / XLSX / Tesseract.js (client document processing)

## Backend

- Node.js
- Express.js
- JWT Authentication
- Role-Based Access Control (RBAC)
- REST APIs
- CORS
- dotenv
- bcrypt (password hashing)
- Multer (file uploads)
- Nodemailer (email)
- Cookie-based refresh tokens
- Express Rate Limit
- PDFKit (PDF report generation)
- DOCX / XLSX / CSV export
- Textract (multi-format text extraction)

## Database

- PostgreSQL
- Supabase
- `pg` connection pool
- pgcrypto (UUID generation)
- JSONB structured reports (`process_reports`)

## AI & OCR

- Petrolenz AI Engine (own LLM / report engine — Petrolenz Engine v4.2)
- Prompt Engineering
- ~4,000-Rule Engineering QA Rule Engine (Check-1 / Check-2 + rule library)
- GPT-5.4 (document-specific analysis — report generation for Modules 1–5)
- Vision LLM (drawing / page analysis)
- Large Language Models — LLM (chat copilots — ECI / PCI / PRI)
- Llama 3.3 70B Versatile (report fallback)
- Structured Document Tool (structured reports, matrices, JSONB output, editable tables)
- Markdown (AI report format — store, render, PDF export)
- Tesseract OCR
- PaddleOCR (optional Python OCR)
- PDF / DOCX / XLSX processing
- Sharp / Canvas (page image rasterization for OCR)

## Product AI Modules

1. QA / QC — Document Quality Intelligence  
2. TBE & TQ — Technical Bid Evaluation & Technical Query  
3. CDI — Cross-Document Intelligence  
4. CRI — Constructability Review Intelligence  
5. RII — Revision Impact Intelligence  
6. ECI — Engineering Copilot Intelligence  
7. PCI — Project Controls Intelligence  
8. PRI — Project Risk Intelligence  

## DevOps

- Render
- Swagger / OpenAPI
- GitHub
- Environment-based deployment (`.env` / Render env vars)
- `render.yaml` service config

---

## Workflow-Based Tools Diagram

### End-to-end stack flow

```mermaid
flowchart LR
  A[Frontend<br/>React · Vite · Electron] -->|Axios REST| B[Backend<br/>Express · JWT · RBAC]
  B --> C[Document Tools<br/>PDF · DOCX · XLSX · Textract]
  C --> D[OCR<br/>Tesseract · PaddleOCR · Vision LLM]
  D --> E[AI Layer<br/>Prompt Engineering · Petrolenz Engine · 4K Rules · GPT-5.4 · LLM]
  E --> F[Structured Output<br/>Markdown · Structured Document Tool]
  F --> G[(Database<br/>PostgreSQL · Supabase)]
  F --> H[Export<br/>PDFKit · Excel · DOCX · CSV]
  G --> A
  H --> A
```

### Pattern A / B — Document → Report (Modules 1–5)

Used by: QA/QC · TBE & TQ · Cross-Doc · Constructability · Revision Impact

```mermaid
flowchart TD
  L[Login · JWT · RBAC] --> U[Upload · Multer]
  U --> X[Extract · PDF.js · Mammoth · Textract · XLSX]
  X --> O[OCR / Vision · Tesseract · PaddleOCR · Vision LLM]
  O --> P[Prompt Engineering]
  P --> R{Module engine}
  R -->|QA/QC| Q[~4K Rule Engine + Check-1 / Check-2]
  R -->|TBE & TQ / CDI / CRI / RII| M[GPT-5.4 document-specific analysis]
  Q --> AI[Petrolenz AI Engine · GPT-5.4 · Llama fallback]
  M --> AI
  AI --> S[Structured Document Tool · Markdown]
  S --> DB[(PostgreSQL / Supabase)]
  S --> EX[PDF / Excel / DOCX export]
```

### Pattern C — Chat Copilot (Modules 6–8)

Used by: ECI · PCI · PRI

```mermaid
flowchart TD
  L[Login · JWT · RBAC] --> W[Workspace · React]
  W --> C[Configure mode / discipline]
  C --> A[Optional attach · PDF / DOCX / XLSX]
  A --> P[Prompt Engineering · system prompts]
  P --> LLM[LLM chat engine]
  LLM --> OUT[Structured Markdown reply]
  OUT --> SAVE[Session save · local storage]
  SAVE --> PRINT[Print / report view]
```

### Tools by workflow step

| Step | Tools |
|------|--------|
| UI / Desktop | React 19, Vite, Electron, Tailwind, Framer Motion |
| API / Auth | Express, Axios, JWT, RBAC, CORS, Cookies |
| Upload | Multer |
| Extract | PDF.js, Mammoth, Textract, XLSX |
| OCR | Tesseract, PaddleOCR, Vision LLM, Sharp / Canvas |
| AI | Petrolenz AI Engine, Prompt Engineering, ~4K Rule Engine, GPT-5.4, LLM, Llama 3.3 70B |
| Structure | Structured Document Tool, Markdown, JSONB |
| Store | PostgreSQL, Supabase, `pg` |
| Export | PDFKit, Excel, DOCX, CSV |
| Deploy | Render, GitHub, Swagger / OpenAPI, `.env` |

# AIVOA QMS — API Root Cause Analysis Module

Enterprise SaaS web application for cGMP / ICH Q7 **Root Cause Analysis (RCA)** in Active Pharmaceutical Ingredient (API) manufacturing, spanning **Deviation Identification -> 5 Whys & 6M Fishbone Analysis -> Root Cause Verification -> GMP Evidence Gaps -> CAPA Plan**.

## Architecture

- **Frontend:** React (Vite) + Redux Toolkit (`rcaSlice`) + Tailwind CSS + Lucide Icons
- **Backend:** Python FastAPI + Pydantic v2 + `pypdf` + SQLAlchemy (PostgreSQL with automatic local SQLite fallback `rca_qms.db`)
- **AI Workflow Engine:** LangGraph (`StateGraph` with typed `TypedDict` state) + Groq (`langchain-groq` using `openai/gpt-oss-120b` with `with_structured_output`)

## Quick Start (Local Development)

1. **Configure environment variables:**
   Copy `.env.example` to `.env` and set your `GROQ_API_KEY`.

2. **Start PostgreSQL (optional — falls back to SQLite `rca_qms.db` automatically if PostgreSQL is not running):**
   ```bash
   docker compose up -d postgres
   ```

3. **Backend setup & sample PDFs:**
   ```bash
   python -m venv backend/.venv
   backend/.venv/Scripts/activate   # or source backend/.venv/bin/activate
   pip install -r backend/requirements.txt
   python backend/generate_sample_pdfs.py
   uvicorn app.main:app --reload --port 8000 --app-dir backend
   ```

4. **Frontend setup:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open `http://localhost:5173`.

## Production Build & Docker

Build the frontend so FastAPI serves `frontend/dist` directly at `/` while keeping `/api/*` active:
```bash
cd frontend && npm run build
uvicorn app.main:app --host 0.0.0.0 --port 8000 --app-dir backend
```

Or run the full stack with Docker Compose:
```bash
docker compose up --build
```

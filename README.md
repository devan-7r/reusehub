# ReUseHub AI — Don't Throw It. Transform It.

ReUseHub AI is a full-stack, AI-powered sustainability platform built with **React + Vite + Tailwind CSS** and **Python FastAPI + Google Gemini AI**. It helps users identify discarded objects, evaluate their real physical condition safely, explore five tailored reuse projects, follow interactive step-by-step DIY tutorials with YouTube video guides, and track personal environmental impact.

---

## Key Features

- **Modern Green & White Startup UI**: Fully responsive landing page, authentication flow, waste analysis dashboard, suggestion cards, and step-by-step DIY tutorial workspace.
- **Dual Waste Input Workflows**:
  - **Option A — Upload an Image**: Drag-and-drop JPG/JPEG/PNG/WEBP preview, Gemini Vision object identification, mandatory condition checklist & description before full analysis.
  - **Option B — Describe Your Waste**: Mandatory product name and condition inputs for fast AI evaluation.
- **Special ReUseHub AI Train Loading Animation**: Continuous circular black railway track on a green backdrop with a black train collecting garbage pieces while Gemini AI processes the real request.
- **Five Dynamic Reuse Suggestions**: Tailored project cards showing illustrative concept previews, difficulty (`Easy` / `Medium` / `Hard`), estimated cost, time required, materials needed, and a **Make This** action.
- **Detailed Interactive DIY Tutorials**:
  - Project overview + **Mark Project as Completed** tracking.
  - Interactive materials checklist (tick off owned items).
  - Numbered step-by-step guide with progress bar, stage diagrams, tools required, and Previous/Next navigation.
  - Real **YouTube Data API v3** video integration with embedded player and honest fallback search links when unconfigured.
- **Safety-First Guardrails**: Automatically detects hazardous waste (lithium-ion batteries, damaged electronics, chemicals, pressurized cans, sharp objects) and blocks dangerous DIY modifications, directing users to authorized recycling or professional assessment.
- **Supabase Auth + Optional Demo Mode**: Supports real Supabase Authentication and optional history persistence, with a clearly labelled Development/Demo Mode when Supabase credentials are not configured.

---

## Project Structure

```text
REUSE HUB/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI endpoints & validation
│   │   ├── config.py                # Environment variable loader
│   │   ├── schemas.py               # Pydantic request/response models
│   │   └── services/
│   │       ├── gemini_service.py    # Google Gemini AI (google-genai SDK)
│   │       ├── youtube_service.py   # YouTube Data API v3 + fallback links
│   │       └── safety.py            # Deterministic hazard detection rules
│   ├── tests/
│   │   └── test_api.py              # FastAPI & safety guardrail tests
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/              # Navbar, Footer, TrainLoadingOverlay, VisualIllustrations
│   │   ├── context/                 # AuthContext, ReuseContext
│   │   ├── lib/                     # api.js, supabase.js
│   │   ├── pages/                   # Landing, Auth, Dashboard, Results, Tutorial
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
├── .env.example
└── .gitignore
```

---

## Required API Keys & Environment Setup

Never commit `.env` files to Git (`.gitignore` already excludes `.env`, `backend/.env`, and `frontend/.env`).

### 1. Backend Environment (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and fill in your keys:

```env
GEMINI_API_KEY=your_google_gemini_api_key_here
YOUTUBE_API_KEY=your_youtube_data_api_v3_key_here
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key_here
FRONTEND_ORIGIN=http://localhost:5173
GEMINI_MODEL=gemini-2.5-flash
```

- **`GEMINI_API_KEY`** *(Required for live AI identification, reuse ideas, and tutorials)*: Stored strictly in `backend/.env` and never exposed to React or browser code.
- **`YOUTUBE_API_KEY`** *(Optional)*: Enables embedded YouTube tutorial cards. If omitted, the UI automatically provides a direct YouTube search link fallback.

### 2. Frontend Environment (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

- **`VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY`** *(Optional)*: Enables real Supabase user signup, login, password reset, and optional analysis history. If omitted, **Development / Demo Mode** is clearly labelled on the login screen and dashboard.

### 3. Optional Supabase Database Table (`waste_analyses`)

If you connect Supabase and want cloud analysis history persistence, create this table in the Supabase SQL Editor:

```sql
create table if not exists public.waste_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  object_name text not null,
  category text not null,
  analysis_payload jsonb not null,
  created_at timestamptz default now() not null
);

alter table public.waste_analyses enable row level security;

create policy "Users can view own analyses"
  on public.waste_analyses for select
  using (auth.uid() = user_id);

create policy "Users can insert own analyses"
  on public.waste_analyses for insert
  with check (auth.uid() = user_id);
```

---

## Running the Application

### Terminal 1 — Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

*(If `python` resolves to the Windows Store alias on your machine, use `py -3 -m venv .venv` or your full Python 3.13 path.)*

### Terminal 2 — Frontend (React + Vite)

```powershell
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.
  
---

## Running Tests & Production Build

Backend unit & API tests:

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

Frontend production build check:

```powershell
cd frontend
npm run build
```

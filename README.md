# AI Interview Coach

A multi-agent AI platform that conducts realistic mock interviews (HR + Technical),
evaluates candidates, generates ATS + interview reports, and tracks progress.

This is **not** a single LLM chatbot — it is an orchestrated multi-agent system built
with **LangGraph**, where each agent (Resume, Job Match, HR, Technical, Feedback) is an
independent node operating over a shared `InterviewState`.

## Architecture

- **Style:** Modular monolith with strict layering (`router → service → repository`).
- **Backend:** FastAPI (async), SQLAlchemy 2.0, Alembic, MySQL 8.0, JWT auth.
- **AI Engine:** LangGraph orchestrator + agents, provider-agnostic LLM layer (Gemini primary).
- **Frontend:** React + TypeScript + Vite + Tailwind + shadcn/ui + React Query + Zustand.
- **Infra:** Docker Compose (`api`, `web`, `db`).

```
Router      →  HTTP only. Validate input, call a service.
Service     →  Business logic. Orchestrates repos + AI engine.
Repository  →  DB access only (SQLAlchemy).
AI Engine   →  LangGraph StateGraph over agents; agents are pure, state is shared.
LLM Layer   →  One interface (timeout, retry, JSON validation, token cap, usage log).
```

### Multi-agent flow

Generation pipeline (runs before the candidate answers):
```
START → ResumeAgent → JobMatchAgent → HRAgent → TechnicalAgent → CodingAgent → END
```

Feedback pipeline (runs after every answer is collected):
```
START → CommunicationAgent → FeedbackAgent → RoadmapAgent → END
```

Voice (Whisper STT + TTS) and a vector DB for semantic memory / plagiarism detection are
the remaining Milestone-3 additions; they slot in as **new nodes** with no rewrite.

## Project structure

```
ai-interview-coach/
├── backend/
│   ├── app/
│   │   ├── api/            # routers (auth, resume, interview, ...)
│   │   ├── core/           # config, security, database, logging
│   │   ├── services/       # business logic
│   │   ├── repositories/   # DB access
│   │   ├── models/         # SQLAlchemy ORM
│   │   ├── schemas/        # Pydantic request/response
│   │   ├── ai/
│   │   │   ├── agents/     # resume, job_match, hr, technical, feedback
│   │   │   ├── orchestrator/  # LangGraph graph
│   │   │   ├── llm/        # provider abstraction (Gemini)
│   │   │   └── state.py    # InterviewState
│   │   └── main.py
│   ├── alembic/
│   ├── tests/
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
├── docker-compose.yml
├── .env.example
└── README.md
```

## Quick start (Docker)

1. Copy env and add your Gemini key:
   ```bash
   cp .env.example .env
   # edit .env → set GEMINI_API_KEY
   ```
2. Start the stack:
   ```bash
   docker compose up --build
   ```
3. Open:
   - API docs: http://localhost:8000/docs
   - Frontend: http://localhost:5173

## Local dev (without Docker)

Backend:
```bash
cd backend
python -m venv .venv && .venv\Scripts\activate   # Windows
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

Frontend:
```bash
cd frontend
npm install
npm run dev
```

## Environment variables

See [.env.example](.env.example). Get a free Gemini key at https://aistudio.google.com/apikey.

## Features implemented

- **Auth** — register / login / me, JWT, bcrypt hashing
- **Resume Agent** — PDF parse → skills/projects/experience + ATS score
- **Job Match Agent** — resume ↔ JD match %, missing skills, suggestions
- **HR + Technical rounds** — personalized questions, one-at-a-time runner
- **Coding round** — Coding Agent generates DSA/SQL problems; Monaco editor; LLM code
  evaluation (correctness, time/space complexity, feedback)
- **Communication Agent** — grammar / clarity / vocabulary scoring from answers
- **Feedback Agent** — overall + per-round scores, strengths, weaknesses, recommendations
- **Learning Roadmap Agent** — personalized 4-week plan targeting weaknesses
- **Analytics dashboard** — score trend chart, skill radar, focus areas (custom SVG, no deps)
- **Infra** — Docker Compose, Alembic migrations, in-memory rate limiting, CORS, file validation

## Not yet implemented (Milestone 3)

- **Voice interview** — Whisper STT + TTS streaming
- **Vector DB** — FAISS/Chroma for semantic memory & plagiarism detection
- **Real code execution** — currently code is LLM-analyzed, not run in a sandbox

Both the backend (`compileall`) and frontend (`tsc` + `vite build`) build clean. Running the
full stack live requires your `GEMINI_API_KEY` and a running MySQL (via Docker Compose).

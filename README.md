# LLM Council MVP

A runnable multi-agent decision-analysis app inspired by the supplied LLM Council PDF.

## What it does
1. Takes a decision question and optional context.
2. Runs five independent advisors concurrently: Contrarian, First Principles, Expansionist, Outsider, Executor.
3. Randomizes and anonymizes advisor responses as A–E.
4. Runs five peer reviews concurrently.
5. Gives the original question, named advisor responses, and peer reviews to a Chairman model.
6. Displays the verdict, advisor responses, peer reviews, and run metadata.

## Stack
- Frontend: Next.js 15, React, TypeScript
- Backend: FastAPI, Python, OpenAI-compatible API
- Persistence: SQLite (saved council sessions)

## Requirements
- Python 3.11+
- Node.js 20+
- An OpenAI API key (or another OpenAI-compatible endpoint)

## Run locally

### Backend
```bash
cd backend
python -m venv .venv
# Windows:
.venv\\Scripts\\activate
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Add your API key to backend/.env
uvicorn app.main:app --reload --port 8000
```

### Frontend
In another terminal:
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```
Open http://localhost:3000.

## Configuration
Backend `.env`:
- `OPENAI_API_KEY` — required
- `OPENAI_BASE_URL` — optional, for an OpenAI-compatible provider
- `LLM_MODEL` — defaults to `gpt-4.1-mini`
- `DATABASE_PATH` — defaults to `./council.db`
- `MAX_QUESTION_CHARS` — defaults to 5000

Frontend `.env.local`:
- `NEXT_PUBLIC_API_URL` — defaults to `http://localhost:8000`

## Cost and safety notes
- A full run makes 11 model calls: five advisor calls, five peer-review calls, and one chairman call.
- All calls use the configured model in this MVP. Multi-provider routing is a sensible next iteration.
- The app is decision support, not a fact-checking or professional-advice system. Advisors can share model biases and hallucinate. Verify consequential claims independently.
- Do not enter passwords, API keys, highly sensitive personal data, or confidential business information.

## API
- `GET /health`
- `POST /api/councils` — run a council session
- `GET /api/councils` — list recent sessions
- `GET /api/councils/{session_id}` — retrieve a session

## MVP limitations
- Runs synchronously from the user's perspective; UI shows a working state but not per-agent live streaming.
- Uses one configured model for all roles.
- SQLite is suitable for local MVP use, not concurrent production deployment.
- No authentication, billing, rate limiting, or multi-user tenancy yet.

import asyncio
import os
import random
import uuid
from datetime import datetime, timezone

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from openai import AsyncOpenAI
from pydantic import BaseModel, Field

from .database import init_db, save_council, get_council, list_councils
from .prompts import ADVISORS, advisor_prompt, reviewer_prompt, chairman_prompt

load_dotenv()
MODEL = os.getenv("LLM_MODEL", "gpt-4.1-mini")
MAX_QUESTION_CHARS = int(os.getenv("MAX_QUESTION_CHARS", "5000"))
client = AsyncOpenAI(
    api_key=os.getenv("OPENAI_API_KEY") or "missing-key",
    base_url=os.getenv("OPENAI_BASE_URL") or None,
)

app = FastAPI(title="LLM Council API", version="0.1.0")
origins = [x.strip() for x in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup():
    init_db()

class CouncilRequest(BaseModel):
    question: str = Field(min_length=10, max_length=MAX_QUESTION_CHARS)
    context: str = Field(default="", max_length=10000)

async def ask_model(prompt: str) -> str:
    response = await client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": "You are a careful, direct reasoning assistant. Follow the requested role and format."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.7,
    )
    content = response.choices[0].message.content
    if not content:
        raise RuntimeError("The model returned an empty response.")
    return content.strip()

async def gather_or_raise(coros):
    results = await asyncio.gather(*coros, return_exceptions=True)
    errors = [r for r in results if isinstance(r, Exception)]
    if errors:
        raise RuntimeError(f"{len(errors)} model call(s) failed: {errors[0]}")
    return results

@app.get("/health")
async def health():
    return {"status": "ok", "model": MODEL, "api_key_configured": bool(os.getenv("OPENAI_API_KEY"))}

@app.post("/api/councils")
async def run_council(payload: CouncilRequest):
    if not os.getenv("OPENAI_API_KEY"):
        raise HTTPException(status_code=503, detail="Set OPENAI_API_KEY in backend/.env before running a council.")
    question = payload.question.strip()
    context = payload.context.strip()
    advisor_results = await gather_or_raise([
        ask_model(advisor_prompt(a["name"], a["style"], question, context))
        for a in ADVISORS
    ])
    advisors = [{"name": a["name"], "content": content} for a, content in zip(ADVISORS, advisor_results)]
    shuffled = advisors.copy()
    random.SystemRandom().shuffle(shuffled)
    anonymous = [{"letter": chr(65 + i), "content": item["content"]} for i, item in enumerate(shuffled)]
    reviews = await gather_or_raise([
        ask_model(reviewer_prompt(question, anonymous)) for _ in range(5)
    ])
    verdict = await ask_model(chairman_prompt(question, context, advisors, reviews))
    session = {
        "id": str(uuid.uuid4()), "question": question, "context": context,
        "verdict": verdict, "advisors": advisors, "reviews": reviews,
        "model": MODEL, "created_at": datetime.now(timezone.utc).isoformat(),
    }
    save_council(session)
    return session

@app.get("/api/councils")
async def councils():
    return {"items": list_councils()}

@app.get("/api/councils/{session_id}")
async def council_detail(session_id: str):
    item = get_council(session_id)
    if not item:
        raise HTTPException(status_code=404, detail="Council session not found.")
    return item

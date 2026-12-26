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
MODEL = os.getenv("LLM_MODEL", "openai/gpt-oss-20b")
MAX_QUESTION_CHARS = int(os.getenv("MAX_QUESTION_CHARS", "2000"))
client = AsyncOpenAI(
    api_key=os.getenv("OPENAI_API_KEY") or os.getenv("GROQ_API_KEY") or "missing-key",
    base_url=os.getenv("OPENAI_BASE_URL") or "https://api.groq.com/openai/v1",
)

app = FastAPI(title="LLM Council API", version="0.3.0")
origins = [x.strip() for x in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",") if x.strip()]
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
    context: str = Field(default="", max_length=3000)

async def ask_model(prompt: str, max_tokens: int = 180) -> str:
    response = await client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": "Be concise, accurate, direct, and follow the assigned role."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.4,
        max_completion_tokens=max_tokens,
        reasoning_effort="low",
        include_reasoning=False,
    )
    content = response.choices[0].message.content
    if not content or not content.strip():
        raise RuntimeError(f"Model {MODEL} returned empty content (finish_reason={response.choices[0].finish_reason}).")
    return content.strip()

async def ask_sequence(prompts):
    # Keep calls sequential to avoid burst TPM exhaustion on the free tier.
    results = []
    for prompt, limit in prompts:
        try:
            results.append(await ask_model(prompt, limit))
        except Exception as exc:
            if "rate_limit" in str(exc).lower() or "429" in str(exc):
                raise HTTPException(status_code=503, detail="Groq free-tier rate limit reached. Wait 60 seconds and retry.")
            raise HTTPException(status_code=502, detail=f"AI provider error: {str(exc)[:400]}")
    return results

@app.get("/health")
async def health():
    return {"status": "ok", "model": MODEL, "api_key_configured": bool(os.getenv("OPENAI_API_KEY") or os.getenv("GROQ_API_KEY"))}

@app.post("/api/councils")
async def run_council(payload: CouncilRequest):
    if not (os.getenv("OPENAI_API_KEY") or os.getenv("GROQ_API_KEY")):
        raise HTTPException(status_code=503, detail="Set GROQ_API_KEY in backend environment variables.")
    question = payload.question.strip()
    context = payload.context.strip()
    advisor_prompts = [(advisor_prompt(a["name"], a["style"], question, context), 1200) for a in ADVISORS]
    advisor_results = await ask_sequence(advisor_prompts)
    advisors = [{"name": a["name"], "content": content} for a, content in zip(ADVISORS, advisor_results)]
    shuffled = advisors.copy()
    random.SystemRandom().shuffle(shuffled)
    anonymous = [{"letter": chr(65 + i), "content": item["content"]} for i, item in enumerate(shuffled)]
    review_prompt = reviewer_prompt(question, anonymous)
    reviews = await ask_sequence([(review_prompt, 1200), (review_prompt, 1200)])
    verdict = (await ask_sequence([(chairman_prompt(question, context, advisors, reviews), 2400)]))[0]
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

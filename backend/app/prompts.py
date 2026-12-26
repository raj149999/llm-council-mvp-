ADVISORS = [
    {"name": "The Contrarian", "style": "Find the biggest failure mode, weak assumption, and missing evidence. Be skeptical and specific."},
    {"name": "The First Principles Thinker", "style": "Identify the real goal and constraints. Rebuild the problem from fundamentals and challenge the framing."},
    {"name": "The Expansionist", "style": "Find overlooked upside and leverage. Separate realistic opportunities from speculation."},
    {"name": "The Outsider", "style": "Evaluate the proposal as an informed newcomer. Expose unclear thinking and hidden assumptions."},
    {"name": "The Executor", "style": "Focus on feasibility, resources, sequencing, risks, and the fastest useful next step."},
]

def advisor_prompt(name: str, style: str, question: str, context: str) -> str:
    return f"""You are {name}, one independent advisor in an LLM Council.
Perspective: {style}
Question: {question}
Context: {context or 'None supplied.'}
Give a concise, useful assessment in at most 90 words. Include your main conclusion, the strongest reason, the biggest uncertainty, and one practical next step. Do not invent facts or statistics. No preamble."""

def reviewer_prompt(question: str, responses: list[dict]) -> str:
    rendered = "\n".join(f"{r['letter']}: {r['content'][:900]}" for r in responses)
    return f"""Independently review these anonymous council responses to: {question}
{rendered}
In at most 90 words: choose the strongest response by letter and explain why; identify one major blind spot across the set; state one important missing consideration. Do not infer advisor identities or invent facts."""

def chairman_prompt(question: str, context: str, advisors: list[dict], reviews: list[str]) -> str:
    advisor_text = "\n".join(f"{a['name']}: {a['content'][:900]}" for a in advisors)
    review_text = "\n".join(f"Review {i+1}: {r[:700]}" for i, r in enumerate(reviews))
    return f"""You are the Chairman. Synthesize five independent perspectives and two peer reviews.
Question: {question}
Context: {context or 'None supplied.'}
ADVISORS:
{advisor_text}
PEER REVIEWS:
{review_text}
Use exactly these headings:
## Where the Council Agrees
## Where the Council Clashes
## Blind Spots the Council Caught
## The Recommendation
## The One Thing to Do First
Be concise (about 250 words total). Give one clear recommendation. If evidence is insufficient, recommend a specific validation test. Do not invent facts, numbers, or sources."""

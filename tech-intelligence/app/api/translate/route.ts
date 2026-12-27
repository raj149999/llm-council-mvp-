import { NextRequest, NextResponse } from "next/server";
const allowed = new Set(["Hindi","Chinese","Japanese","Korean","German","French","Spanish","Portuguese","Arabic","Russian","Italian","Bengali","Urdu"]);
export async function POST(req: NextRequest) {
  try {
    const { language, articles } = await req.json();
    if (!allowed.has(language) || !Array.isArray(articles)) return NextResponse.json({ error: "Unsupported language or invalid articles." }, { status: 400 });
    if (!process.env.GROQ_API_KEY) return NextResponse.json({ error: "Translation is unavailable: GROQ_API_KEY is not configured." }, { status: 503 });
    const safe = articles.slice(0, 30).map((a: any) => ({ id: String(a.id).slice(0, 300), title: String(a.title || "").slice(0, 500), excerpt: String(a.excerpt || "").slice(0, 700) }));
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST", headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" }, signal: AbortSignal.timeout(25000),
      body: JSON.stringify({ model: "openai/gpt-oss-120b", temperature: 0.1, max_completion_tokens: 6500, response_format: { type: "json_object" }, messages: [
        { role: "system", content: `Translate each article title and excerpt into ${language}. Preserve names, numbers, company names and meaning. Return ONLY valid JSON with shape {"translations":{"ARTICLE_ID":{"title":"...","excerpt":"..."}}}. Keep each id exactly unchanged. Do not add facts.` },
        { role: "user", content: JSON.stringify(safe) }
      ] })
    });
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ error: data.error?.message || "Translation provider error." }, { status: 502 });
    const parsed = JSON.parse(data.choices?.[0]?.message?.content || "{}");
    return NextResponse.json({ translations: parsed.translations || {} });
  } catch (error: any) {
    return NextResponse.json({ error: error?.name === "TimeoutError" ? "Translation timed out. Try again." : "Could not translate these stories." }, { status: 500 });
  }
}
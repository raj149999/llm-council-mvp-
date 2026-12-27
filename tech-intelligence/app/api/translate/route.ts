import { NextRequest, NextResponse } from "next/server";

const allowed = new Set(["Hindi","Chinese","Japanese","Korean","German","French","Spanish","Portuguese","Arabic","Russian","Italian","Bengali","Urdu"]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const language = body.language;
    const articles = Array.isArray(body.articles) ? body.articles.slice(0, 30) : [];
    const texts = body.texts && typeof body.texts === "object" && !Array.isArray(body.texts) ? body.texts : {};
    if (!allowed.has(language) || (!articles.length && !Object.keys(texts).length)) {
      return NextResponse.json({ error: "Unsupported language or empty translation request." }, { status: 400 });
    }
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: "Translation is unavailable: GROQ_API_KEY is not configured." }, { status: 503 });
    }

    const safeArticles = articles.map((a: any) => ({
      id: String(a.id).slice(0, 300),
      title: String(a.title || "").slice(0, 500),
      excerpt: String(a.excerpt || "").slice(0, 700),
    }));
    const safeTexts = Object.fromEntries(Object.entries(texts).slice(0, 100).map(([key, value]) => [
      String(key).slice(0, 100), String(value ?? "").slice(0, 300)
    ]));

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(45000),
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        temperature: 0.1,
        max_completion_tokens: 10000,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `Translate all supplied UI text and article titles/excerpts into ${language}. Preserve IDs, URLs, names, numbers and meaning. Keep UI text concise and natural for buttons and labels. Return ONLY valid JSON with shape {"ui":{"KEY":"translated text"},"articles":{"ARTICLE_ID":{"title":"...","excerpt":"..."}}}. Include every supplied key and article ID. Do not add facts.`,
          },
          { role: "user", content: JSON.stringify({ ui: safeTexts, articles: safeArticles }) },
        ],
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return NextResponse.json({ error: data.error?.message || `Translation provider error (${response.status}).` }, { status: 502 });
    }
    const raw = data.choices?.[0]?.message?.content || "{}";
    const parsed = JSON.parse(raw);
    return NextResponse.json({ ui: parsed.ui || {}, translations: parsed.articles || {} });
  } catch (error: any) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    return NextResponse.json(
      { error: timedOut ? "Translation timed out. Please try again." : "Could not translate this content. Please try again." },
      { status: timedOut ? 504 : 500 },
    );
  }
}

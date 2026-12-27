import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { question, articles, language } = await req.json();
    if (!question || typeof question !== "string") {
      return NextResponse.json({ error: "Ask a question first." }, { status: 400 });
    }
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: "Chatbot setup pending. Add GROQ_API_KEY in Vercel project settings." }, { status: 503 });
    }

    const context = Array.isArray(articles)
      ? articles.slice(0, 25).map((a: any) => ({
          title: a.title, source: a.source, category: a.category,
          date: a.date, excerpt: a.excerpt, url: a.link,
        }))
      : [];

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(25000),
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        temperature: 0.25,
        max_completion_tokens: 700,
        messages: [
          {
            role: "system",
            content: `You are Signal's technology news analyst. Answer in the requested language: ${typeof language === "string" ? language : "English"}. Answer clearly and concisely. Use only the supplied news context for claims about current events. If the context does not contain the answer, say so and suggest what to check. Never invent funding amounts, dates, companies or sources. Mention source names and include article URLs when relevant. Explain why a story matters.`,
          },
          {
            role: "user",
            content: `NEWS CONTEXT:\n${JSON.stringify(context)}\n\nQUESTION:\n${question}`,
          },
        ],
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return NextResponse.json(
        { error: data.error?.message || `Groq API error (${response.status}). Check the Groq API key and model access.` },
        { status: 502 },
      );
    }
    return NextResponse.json({ answer: data.choices?.[0]?.message?.content || "No answer returned." });
  } catch (error: any) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    return NextResponse.json(
      { error: timedOut ? "AI response timed out. Please try again." : "Unable to reach the AI service. Please try again." },
      { status: timedOut ? 504 : 500 },
    );
  }
}

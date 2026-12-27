"use client";

import { FormEvent, useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const roles = [
  ["01", "The Contrarian", "Finds failure modes and weak assumptions.", "◈"],
  ["02", "First Principles", "Rebuilds the problem from fundamentals.", "⌘"],
  ["03", "The Expansionist", "Finds upside and overlooked opportunities.", "↗"],
  ["04", "The Outsider", "Brings a fresh, context-free perspective.", "◎"],
  ["05", "The Executor", "Turns the decision into practical next steps.", "↳"],
];
type Advisor = { name: string; content: string };
type Session = {
  id: string; question: string; context: string; verdict: string;
  advisors: Advisor[]; reviews: string[]; model: string; created_at: string;
};

export default function Home() {
  const [question, setQuestion] = useState("");
  const [context, setContext] = useState("");
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState("");
  const [error, setError] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [tab, setTab] = useState<"verdict" | "advisors" | "reviews">("verdict");
  const [theme, setTheme] = useState<"light" | "warm" | "dark">("warm");

  useEffect(() => {
    const saved = window.localStorage.getItem("llm-council-theme");
    if (saved === "dark" || saved === "light" || saved === "warm") setTheme(saved);
  }, []);

  useEffect(() => {
    window.localStorage.setItem("llm-council-theme", theme);
  }, [theme]);

  async function loadHistory() {
    try {
      const r = await fetch(`${API}/api/councils`);
      if (r.ok) setHistory((await r.json()).items || []);
    } catch {}
  }
  useEffect(() => { loadHistory(); }, []);

  async function runCouncil(e: FormEvent) {
    e.preventDefault();
    setLoading(true); setError(""); setSession(null); setTab("verdict");
    const stages = [
      "Framing the decision and convening five independent advisors…",
      "Advisors are reasoning independently in parallel…",
      "Anonymizing responses and running five peer reviews…",
      "Chairman is synthesizing the verdict…",
    ];
    let i = 0;
    setStage(stages[0]);
    const ticker = window.setInterval(() => {
      i = Math.min(i + 1, stages.length - 1);
      setStage(stages[i]);
    }, 4500);
    try {
      const response = await fetch(`${API}/api/councils`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, context }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Council run failed.");
      setSession(data);
      await loadHistory();
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      window.clearInterval(ticker); setLoading(false); setStage("");
    }
  }

  async function openSession(id: string) {
    setError("");
    try {
      const r = await fetch(`${API}/api/councils/${id}`);
      const data = await r.json();
      if (!r.ok) throw new Error(data.detail || "Could not load session.");
      setSession(data); setTab("verdict");
    } catch (e: any) { setError(e.message); }
  }

  return (
    <main className="shell" data-theme={theme}>
      <aside className="sidebar">
        <a className="brand" href="#"><span className="brand-mark">✳</span><span>LLM<span className="muted">COUNCIL</span></span></a>
        <button className="new-btn" onClick={() => { setSession(null); setQuestion(""); setContext(""); setError(""); }}>＋ New council</button>
        <div className="side-label">RECENT SESSIONS</div>
        <div className="history">
          {history.length === 0 && <p className="empty-history">Your council sessions will appear here.</p>}
          {history.map((item) => <button key={item.id} className={`history-item ${session?.id === item.id ? "selected" : ""}`} onClick={() => openSession(item.id)}>{item.question}</button>)}
        </div>
        <div className="sidebar-foot"><span className="pulse" /> Local MVP <span className="version">v0.1</span></div>
      </aside>

      <section className="main">
        <header className="topbar"><span>DECISION INTELLIGENCE</span><div className="topbar-actions"><span className="model-tag">MULTI-AGENT WORKFLOW</span><div className="theme-switch" role="group" aria-label="Choose color theme"><button className={`theme-btn ${theme === "light" ? "active" : ""}`} type="button" onClick={() => setTheme("light")} aria-label="Light mode" title="Light mode"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg></button><button className={`theme-btn ${theme === "warm" ? "active" : ""}`} type="button" onClick={() => setTheme("warm")} aria-label="Warm mode" title="Warm mode"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a7 7 0 1 0 9 9 9 9 0 0 1-9-9Z"/><path d="M3 19h18M6 16h12"/></svg></button><button className={`theme-btn ${theme === "dark" ? "active" : ""}`} type="button" onClick={() => setTheme("dark")} aria-label="Dark mode" title="Dark mode"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5Z"/></svg></button></div></div></header>
        {!session ? (
          <div className="hero">
            <div className="eyebrow"><span className="eyebrow-dot" /> FIVE MINDS. ONE CLEARER DECISION.</div>
            <h1>Think beyond<br /><em>one AI.</em></h1>
            <p className="hero-copy">Put your hardest decisions in front of five independent perspectives. Let them challenge each other. Get one actionable verdict.</p>

            <div className="advisor-grid">
              {roles.map(([num, name, desc, icon]) => <div className="advisor-card" key={num}><div className="advisor-top"><span className="advisor-icon">{icon}</span><span className="advisor-num">{num}</span></div><h3>{name}</h3><p>{desc}</p></div>)}
            </div>

            <form className="question-card" onSubmit={runCouncil}>
              <label htmlFor="question">WHAT DECISION ARE YOU FACING?</label>
              <textarea id="question" value={question} onChange={e => setQuestion(e.target.value)} placeholder="Example: Should I build an AI SaaS product while studying, or focus on getting an internship first?" minLength={10} maxLength={5000} required />
              <label htmlFor="context" className="context-label">ADD CONTEXT <span>OPTIONAL</span></label>
              <textarea id="context" className="context-input" value={context} onChange={e => setContext(e.target.value)} placeholder="Constraints, budget, timeline, experience, goals, evidence…" maxLength={10000} />
              <div className="form-bottom"><span>8 model calls per full council · API usage applies</span><button className="run-btn" disabled={loading || question.trim().length < 10}>{loading ? "Council running…" : "Analyze Decision  ↗"}</button></div>
            </form>
            {loading && <div className="loading-line"><span className="spinner" />{stage}</div>}
            {error && <div className="error-box">{error}</div>}
            <p className="fine-print">Decision support, not a guarantee of correctness. Verify important claims independently.</p>
          </div>
        ) : (
          <div className="results">
            <div className="result-eyebrow">COUNCIL SESSION · {new Date(session.created_at).toLocaleString()}</div>
            <h1 className="result-title">{session.question}</h1>
            <div className="result-meta"><span>MODEL · {session.model}</span><span>5 ADVISORS</span><span>5 PEER REVIEWS</span></div>
            <nav className="tabs">
              <button className={tab === "verdict" ? "active" : ""} onClick={() => setTab("verdict")}>Chairman verdict</button>
              <button className={tab === "advisors" ? "active" : ""} onClick={() => setTab("advisors")}>Advisor responses</button>
              <button className={tab === "reviews" ? "active" : ""} onClick={() => setTab("reviews")}>Peer reviews</button>
            </nav>
            {tab === "verdict" && <article className="markdown-panel"><div className="panel-kicker">✳ FINAL SYNTHESIS</div><ReactMarkdown>{session.verdict}</ReactMarkdown></article>}
            {tab === "advisors" && <div className="response-list">{session.advisors.map((a, i) => <article className="response-card" key={a.name}><div className="response-head"><span className="response-index">0{i+1}</span><h3>{a.name}</h3></div><ReactMarkdown>{a.content}</ReactMarkdown></article>)}</div>}
            {tab === "reviews" && <div className="response-list">{session.reviews.map((r, i) => <article className="response-card" key={i}><div className="response-head"><span className="response-index">0{i+1}</span><h3>Anonymous peer review {i+1}</h3></div><ReactMarkdown>{r}</ReactMarkdown></article>)}</div>}
            <button className="back-btn" onClick={() => setSession(null)}>← Start another council</button>
            {error && <div className="error-box">{error}</div>}
          </div>
        )}
      </section>
    </main>
  );
}

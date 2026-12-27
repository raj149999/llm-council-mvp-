import Parser from "rss-parser";
import { NextResponse } from "next/server";
export const revalidate = 900;
const parser = new Parser({ timeout: 9000, headers: { "User-Agent": "SignalTechNews/1.0" } });
const feeds = [
  {name:"TechCrunch",category:"Startups",url:"https://techcrunch.com/category/artificial-intelligence/feed/"},
  {name:"The Verge",category:"Big Tech",url:"https://www.theverge.com/rss/index.xml"},
  {name:"MIT Technology Review",category:"Research",url:"https://www.technologyreview.com/feed/"},
  {name:"Google AI",category:"AI",url:"https://blog.research.google/feeds/posts/default?alt=rss"},
  {name:"NVIDIA",category:"AI",url:"https://blogs.nvidia.com/feed/"},
  {name:"OpenAI",category:"AI",url:"https://openai.com/news/rss.xml"}
];
export async function GET() {
  const results = await Promise.allSettled(feeds.map(async feed => {
    const parsed = await parser.parseURL(feed.url);
    return (parsed.items || []).slice(0,18).map(item => ({
      id: item.guid || item.link || item.title || Math.random().toString(36),
      title: item.title || "Untitled story",
      link: item.link || "",
      source: feed.name,
      category: feed.category,
      date: item.isoDate || item.pubDate || "",
      excerpt: (item.contentSnippet || item.content || item.summary || "").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim().slice(0,340)
    }));
  }));
  const articles = results.flatMap(r => r.status === "fulfilled" ? r.value : []);
  articles.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return NextResponse.json({ articles, updatedAt: new Date().toISOString(), feedsOnline: results.filter(r=>r.status==="fulfilled").length, feedCount: feeds.length });
}
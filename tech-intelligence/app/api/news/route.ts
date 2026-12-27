import Parser from "rss-parser";
import { NextResponse } from "next/server";
export const revalidate = 900;
const parser = new Parser({ timeout: 9000, headers: { "User-Agent": "SignalTechNews/1.0" } });
const feeds = [
  {name:"TechCrunch AI",category:"AI",url:"https://techcrunch.com/category/artificial-intelligence/feed/"},
  {name:"The Verge",category:"Big Tech",url:"https://www.theverge.com/rss/index.xml"},
  {name:"MIT Technology Review",category:"Research",url:"https://www.technologyreview.com/feed/"},
  {name:"Google AI",category:"AI",url:"https://blog.research.google/feeds/posts/default?alt=rss"},
  {name:"NVIDIA",category:"AI",url:"https://blogs.nvidia.com/feed/"},
  {name:"OpenAI",category:"AI",url:"https://openai.com/news/rss.xml"},
  {name:"TechCrunch Venture",category:"Funding",url:"https://techcrunch.com/category/venture/feed/"},
  {name:"Sifted",category:"Funding",url:"https://sifted.eu/feed"},
  {name:"Crunchbase News",category:"Funding",url:"https://news.crunchbase.com/feed/"},
  {name:"EU-Startups",category:"Funding",url:"https://www.eu-startups.com/feed/"}
];
const fundingPattern = /\b(fund(?:ing|raise|raises|raised|raising)?|series [a-f]|seed round|venture capital|\bvc\b|investment|investor|raised?\s+\$|million round|billion round|valuation|acqui(?:re|res|red|sition)|merger|deal)\b/i;
export async function GET() {
  const results = await Promise.allSettled(feeds.map(async feed => {
    const parsed = await parser.parseURL(feed.url);
    const items = (parsed.items || []).slice(0,30).map(item => ({
      id: item.guid || item.link || item.title || Math.random().toString(36),
      title: item.title || "Untitled story",
      link: item.link || "",
      source: feed.name,
      category: feed.category,
      date: item.isoDate || item.pubDate || "",
      excerpt: (item.contentSnippet || item.content || item.summary || "").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim().slice(0,340)
    }));
    return feed.category === "Funding"
      ? items.filter(item => fundingPattern.test(item.title + " " + item.excerpt))
      : items;
  }));
  const articles = results.flatMap(r => r.status === "fulfilled" ? r.value : []);
  articles.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return NextResponse.json({
    articles,
    updatedAt: new Date().toISOString(),
    feedsOnline: results.filter(r=>r.status==="fulfilled").length,
    feedCount: feeds.length,
    fundingStories: articles.filter(a=>a.category==="Funding").length
  });
}
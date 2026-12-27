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
  {name:"EU-Startups",category:"Funding",url:"https://www.eu-startups.com/feed/"},
  {name:"Bloomberg Technology",category:"Big Tech",url:"https://feeds.bloomberg.com/technology/news.rss"},
  {name:"Bloomberg Markets",category:"Markets",url:"https://feeds.bloomberg.com/markets/news.rss"},
  {name:"CNBC Top News",category:"Markets",url:"https://www.cnbc.com/id/100003114/device/rss/rss.html"},
  {name:"Financial Times Companies",category:"Big Tech",url:"https://www.ft.com/companies?format=rss"},
  {name:"Reuters",category:"Markets",url:"https://news.google.com/rss/search?q=site%3Areuters.com%2Fbusiness+OR+site%3Areuters.com%2Ftechnology&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"Microsoft Watch",category:"Big Tech",url:"https://news.google.com/rss/search?q=Microsoft+company+technology&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"Apple Watch",category:"Big Tech",url:"https://news.google.com/rss/search?q=Apple+company+technology&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"Amazon Watch",category:"Big Tech",url:"https://news.google.com/rss/search?q=Amazon+company+technology&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"Meta Watch",category:"Big Tech",url:"https://news.google.com/rss/search?q=Meta+company+technology&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"Tesla Watch",category:"Big Tech",url:"https://news.google.com/rss/search?q=Tesla+company+technology&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"AMD Watch",category:"Big Tech",url:"https://news.google.com/rss/search?q=AMD+semiconductor&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"Intel Watch",category:"Big Tech",url:"https://news.google.com/rss/search?q=Intel+semiconductor&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"TSMC Watch",category:"Big Tech",url:"https://news.google.com/rss/search?q=TSMC+semiconductor&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"TechNode China Tech",category:"China Tech",url:"https://technode.com/feed/"},
  {name:"SCMP China Tech",category:"China Tech",url:"https://www.scmp.com/rss/91/feed"},
  {name:"Alibaba Watch",category:"China AI",url:"https://news.google.com/rss/search?q=Alibaba+Qwen+cloud+AI+company&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"Tencent Watch",category:"China AI",url:"https://news.google.com/rss/search?q=Tencent+Hunyuan+WeChat+AI+company&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"ByteDance Watch",category:"China AI",url:"https://news.google.com/rss/search?q=ByteDance+Doubao+TikTok+AI+company&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"Huawei Watch",category:"China Tech",url:"https://news.google.com/rss/search?q=Huawei+Ascend+HarmonyOS+technology&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"Xiaomi Watch",category:"China Tech",url:"https://news.google.com/rss/search?q=Xiaomi+EV+smartphone+AI+company&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"Baidu Watch",category:"China AI",url:"https://news.google.com/rss/search?q=Baidu+ERNIE+AI+Apollo+company&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"DeepSeek Watch",category:"China AI",url:"https://news.google.com/rss/search?q=DeepSeek+AI+model+company&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"BYD Watch",category:"China EV",url:"https://news.google.com/rss/search?q=BYD+electric+vehicle+battery+company&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"DJI Watch",category:"China Hardware",url:"https://news.google.com/rss/search?q=DJI+drones+camera+company&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"CATL Watch",category:"China EV",url:"https://news.google.com/rss/search?q=CATL+battery+company&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"SMIC Watch",category:"China Chips",url:"https://news.google.com/rss/search?q=SMIC+semiconductor+chip+company&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"ZTE Watch",category:"China Tech",url:"https://news.google.com/rss/search?q=ZTE+telecom+technology+company&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"Lenovo Watch",category:"China Hardware",url:"https://news.google.com/rss/search?q=Lenovo+AI+PC+company&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"China Startup Funding",category:"China Funding",url:"https://news.google.com/rss/search?q=China+startup+funding+venture+capital+investment+round&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"China Tech Business",category:"China Business",url:"https://news.google.com/rss/search?q=China+technology+company+revenue+earnings+market+share&hl=en-US&gl=US&ceid=US%3Aen"},
  {name:"Canada Technology & Startups",category:"Canada",url:"https://news.google.com/rss/search?q=(Canada+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=en-CA&gl=CA&ceid=CA:en"},
  {name:"Mexico Technology & Startups",category:"Mexico",url:"https://news.google.com/rss/search?q=(Mexico+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=es-419&gl=MX&ceid=MX:es"},
  {name:"India Technology & Startups",category:"India",url:"https://news.google.com/rss/search?q=(India+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=en-IN&gl=IN&ceid=IN:en"},
  {name:"Japan Technology & Startups",category:"Japan",url:"https://news.google.com/rss/search?q=(Japan+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=en-US&gl=JP&ceid=JP:en"},
  {name:"United Kingdom Technology & Startups",category:"United Kingdom",url:"https://news.google.com/rss/search?q=(United+Kingdom+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=en-GB&gl=GB&ceid=GB:en"},
  {name:"Germany Technology & Startups",category:"Germany",url:"https://news.google.com/rss/search?q=(Germany+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=en-US&gl=DE&ceid=DE:en"},
  {name:"France Technology & Startups",category:"France",url:"https://news.google.com/rss/search?q=(France+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=en-US&gl=FR&ceid=FR:en"},
  {name:"Netherlands Technology & Startups",category:"Netherlands",url:"https://news.google.com/rss/search?q=(Netherlands+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=en-US&gl=NL&ceid=NL:en"},
  {name:"Sweden Technology & Startups",category:"Sweden",url:"https://news.google.com/rss/search?q=(Sweden+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=en-US&gl=SE&ceid=SE:en"},
  {name:"Switzerland Technology & Startups",category:"Switzerland",url:"https://news.google.com/rss/search?q=(Switzerland+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=en-US&gl=CH&ceid=CH:en"},
  {name:"Brazil Technology & Startups",category:"Brazil",url:"https://news.google.com/rss/search?q=(Brazil+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=pt-BR&gl=BR&ceid=BR:en"},
  {name:"Argentina Technology & Startups",category:"Argentina",url:"https://news.google.com/rss/search?q=(Argentina+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=es-419&gl=AR&ceid=AR:en"},
  {name:"Chile Technology & Startups",category:"Chile",url:"https://news.google.com/rss/search?q=(Chile+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=es-419&gl=CL&ceid=CL:en"},
  {name:"Colombia Technology & Startups",category:"Colombia",url:"https://news.google.com/rss/search?q=(Colombia+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=es-419&gl=CO&ceid=CO:en"},
  {name:"United Arab Emirates Technology & Startups",category:"United Arab Emirates",url:"https://news.google.com/rss/search?q=(United+Arab+Emirates+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=en-US&gl=AE&ceid=AE:en"},
  {name:"Saudi Arabia Technology & Startups",category:"Saudi Arabia",url:"https://news.google.com/rss/search?q=(Saudi+Arabia+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=en-US&gl=SA&ceid=SA:en"},
  {name:"Israel Technology & Startups",category:"Israel",url:"https://news.google.com/rss/search?q=(Israel+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=en-US&gl=IL&ceid=IL:en"},
  {name:"Australia Technology & Startups",category:"Australia",url:"https://news.google.com/rss/search?q=(Australia+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=en-AU&gl=AU&ceid=AU:en"},
  {name:"New Zealand Technology & Startups",category:"New Zealand",url:"https://news.google.com/rss/search?q=(New+Zealand+technology+OR+AI+OR+startup+funding+OR+semiconductor+OR+tech+company)&hl=en-NZ&gl=NZ&ceid=NZ:en"},
];

const countryPublisherFeeds = [
  {country:"India",locale:"en-IN",gl:"IN",sources:[["The Economic Times","economictimes.indiatimes.com"],["Moneycontrol","moneycontrol.com"],["YourStory","yourstory.com"],["Inc42","inc42.com"]]},
  {country:"Japan",locale:"en",gl:"JP",sources:[["The Japan Times","japantimes.co.jp"],["Nikkei Asia","asia.nikkei.com"],["NHK World","www3.nhk.or.jp"]]},
  {country:"United Kingdom",locale:"en-GB",gl:"GB",sources:[["BBC News","bbc.co.uk"],["The Guardian","theguardian.com"],["Sifted","sifted.eu"],["The Register","theregister.com"]]},
  {country:"Germany",locale:"de",gl:"DE",sources:[["Handelsblatt","handelsblatt.com"],["heise online","heise.de"],["Deutsche Welle","dw.com"],["Gründerszene","gruenderszene.de"]]},
  {country:"France",locale:"fr",gl:"FR",sources:[["Les Echos","lesechos.fr"],["Frenchweb","frenchweb.fr"],["L’Usine Digitale","usine-digitale.fr"]]},
  {country:"Netherlands",locale:"en",gl:"NL",sources:[["DutchNews","dutchnews.nl"],["Silicon Canals","siliconcanals.com"],["Techleap","techleap.nl"]]},
  {country:"Sweden",locale:"sv",gl:"SE",sources:[["Breakit","breakit.se"],["Dagens industri","di.se"],["Nordic9","nordic9.com"]]},
  {country:"Switzerland",locale:"en",gl:"CH",sources:[["SWI swissinfo.ch","swissinfo.ch"],["Startupticker","startupticker.ch"],["Handelszeitung","handelszeitung.ch"]]},
  {country:"Brazil",locale:"pt-BR",gl:"BR",sources:[["Canaltech","canaltech.com.br"],["StartSe","startse.com"],["Valor Econômico","valor.globo.com"]]},
  {country:"Argentina",locale:"es-419",gl:"AR",sources:[["iProUP","iproup.com"],["Infobae","infobae.com"],["Ámbito","ambito.com"]]},
  {country:"Chile",locale:"es-419",gl:"CL",sources:[["Diario Financiero","df.cl"],["La Tercera","latercera.com"],["BioBioChile","biobiochile.cl"]]},
  {country:"Colombia",locale:"es-419",gl:"CO",sources:[["Portafolio","portafolio.co"],["Enter.co","enter.co"],["El Espectador","elespectador.com"]]},
  {country:"United Arab Emirates",locale:"en",gl:"AE",sources:[["The National","thenationalnews.com"],["Gulf News","gulfnews.com"],["WAM","wam.ae"]]},
  {country:"Saudi Arabia",locale:"en",gl:"SA",sources:[["Arab News","arabnews.com"],["Zawya","zawya.com"],["Saudi Gazette","saudigazette.com.sa"]]},
  {country:"Israel",locale:"en",gl:"IL",sources:[["Calcalist Tech","calcalistech.com"],["Globes","en.globes.co.il"],["The Times of Israel","timesofisrael.com"]]},
  {country:"Australia",locale:"en-AU",gl:"AU",sources:[["ABC News Australia","abc.net.au"],["Startup Daily","startupdaily.net"],["Australian Financial Review"," afr.com".trim()]]},
  {country:"New Zealand",locale:"en-NZ",gl:"NZ",sources:[["RNZ","rnz.co.nz"],["Stuff","stuff.co.nz"],["Interest.co.nz","interest.co.nz"]]},
  {country:"Canada",locale:"en-CA",gl:"CA",sources:[["BetaKit","betakit.com"],["CBC News","cbc.ca"],["The Logic","thelogic.co"]]},
  {country:"Mexico",locale:"es-419",gl:"MX",sources:[["Expansión","expansion.mx"],["El Economista","eleconomista.com.mx"],["Xataka México","xataka.com.mx"]]}
].flatMap(({country,locale,gl,sources}) => sources.map(([name,domain]) => ({
  name: `${country} / ${name}`,
  category: country,
  url: `https://news.google.com/rss/search?q=${encodeURIComponent(`site:${domain} (technology OR tecnología OR tech OR AI OR inteligencia artificial OR startup OR startups OR funding OR inversión OR semiconductor)`)}&hl=${locale}&gl=${gl}&ceid=${gl}:${locale.startsWith("es")?"es":locale.startsWith("pt")?"pt":locale.startsWith("de")?"de":locale.startsWith("fr")?"fr":locale.startsWith("sv")?"sv":"en"}`
})));
const allFeeds = [...feeds, ...countryPublisherFeeds];

const fundingPattern = /\b(fund(?:ing|raise|raises|raised|raising)?|series [a-f]|seed round|venture capital|\bvc\b|investment|investor|raised?\s+\$|million round|billion round|valuation|acqui(?:re|res|red|sition)|merger|deal)\b/i;
export async function GET() {
  const results = await Promise.allSettled(allFeeds.map(async feed => {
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
    feedCount: allFeeds.length,
    fundingStories: articles.filter(a=>a.category==="Funding").length
  });
}
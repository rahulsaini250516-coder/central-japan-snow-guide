const JMA_FEED = "https://www.data.jma.go.jp/developer/xml/feed/extra.xml";
const JMA_PAGE = "https://www.jma.go.jp/bosai/warning/";
const JMA_WINTER_TERMS = /大雪|暴風雪|風雪|なだれ|雪崩|着雪|低温|強風|暴風|着氷/;
const PREFECTURES = ["北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県","新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"];

function xmlDecode(value = "") {
  return String(value)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, " ").trim();
}
function tagBody(source, name) {
  const re = new RegExp("<(?:[\\w.-]+:)?" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?" + name + "\\s*>", "i");
  return source.match(re)?.[1] || "";
}
function tagText(source, name) { return xmlDecode(tagBody(source, name)); }
function allTagText(source, name) {
  const re = new RegExp("<(?:[\\w.-]+:)?" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?" + name + "\\s*>", "gi");
  return [...source.matchAll(re)].map(m => xmlDecode(m[1])).filter(Boolean);
}
function atomEntries(xml) {
  return [...xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)].map(match => {
    const body = match[1];
    const linkTag = body.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*>/i)?.[0] || "";
    const href = linkTag.match(/href=["']([^"']+)["']/i)?.[1] || tagText(body, "link");
    return {title:tagText(body,"title"),updated:tagText(body,"updated"),url:href,body};
  }).filter(x => x.title && x.url);
}
function parseJmaReport(xml, entry) {
  const control = tagBody(xml, "Control");
  const head = tagBody(xml, "Head");
  const body = tagBody(xml, "Body");
  const headline = tagBody(head, "Headline") || tagBody(xml, "Headline");
  const areaBlocks = [...body.matchAll(/<Area\b[^>]*>([\s\S]*?)<\/Area>/gi)].map(m => tagText(m[1],"Name")).filter(Boolean);
  const kinds = [...body.matchAll(/<Kind\b[^>]*>([\s\S]*?)<\/Kind>/gi)]
    .map(m => tagText(m[1],"Name")).filter(Boolean);
  const warningKinds = [...new Set(kinds.filter(k => JMA_WINTER_TERMS.test(k)))];
  const allText = xmlDecode(xml);
  const prefectures = PREFECTURES.filter(p => allText.includes(p));
  const headlineText = allTagText(headline,"Text").join(" / ") || tagText(head,"Text");
  const reportTitle = tagText(head,"Title") || entry.title;
  const severityText = [...warningKinds, reportTitle].join(" ");
  const severity = /特別警報/.test(severityText) ? "emergency"
    : /警報/.test(severityText) ? "warning"
    : /注意報/.test(severityText) ? "advisory" : "bulletin";
  return {
    title:reportTitle,
    originalTitle:entry.title,
    publishedAt:tagText(head,"ReportDateTime") || entry.updated,
    updatedAt:entry.updated,
    office:tagText(head,"Author"),
    prefectures,
    areas:[...new Set(areaBlocks)].slice(0,8),
    warningKinds:warningKinds.slice(0,8),
    severity,
    summary:headlineText.slice(0,420),
    url:entry.url,
    source:"Japan Meteorological Agency",
    sourceType:"official-jma-bulletin"
  };
}
async function fetchXml(url, ttl = 60) {
  const response = await fetch(url, {
    headers:{"Accept":"application/atom+xml, application/xml, text/xml;q=0.9"},
    cf:{cacheTtl:ttl,cacheEverything:true}
  });
  if (!response.ok) throw new Error("Upstream returned HTTP " + response.status);
  return response.text();
}
async function jmaFeed() {
  const feedXml = await fetchXml(JMA_FEED, 45);
  const entries = atomEntries(feedXml).filter(entry => JMA_WINTER_TERMS.test(entry.title) || /警報|注意報/.test(entry.title)).slice(0,18);
  const reports = await Promise.allSettled(entries.slice(0,10).map(async entry => {
    const xml = await fetchXml(entry.url, 45);
    return parseJmaReport(xml, entry);
  }));
  const items = reports.filter(x => x.status === "fulfilled").map(x => x.value)
    .filter(item => item.warningKinds.length || JMA_WINTER_TERMS.test(item.title + " " + item.summary));
  return {
    provider:"Japan Meteorological Agency",
    feedUrl:JMA_FEED,
    activeWarningsPage:JMA_PAGE,
    feedType:"high-frequency pull feed",
    feedWindowNote:"The high-frequency feed retains only recent incoming bulletins (at least the latest 10 minutes). An empty recent feed does not prove that no warning remains in effect.",
    checkedAt:new Date().toISOString(),
    status:"connected",
    items
  };
}
function rssItems(xml) {
  return [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(m => {
    const body=m[1];
    return {
      title:tagText(body,"title"),
      url:tagText(body,"link") || body.match(/<link\b[^>]*href=["']([^"']+)["']/i)?.[1] || "",
      publishedAt:tagText(body,"pubDate") || tagText(body,"published") || tagText(body,"updated"),
      sourceName:tagText(body,"source") || "Publisher not identified",
      summary:tagText(body,"description").slice(0,300)
    };
  }).filter(x=>x.title&&x.url);
}
async function googleNews(query, language="ja", region="JP") {
  const params = new URLSearchParams({q:query,hl:language,gl:region,ceid:region+":"+language});
  const url="https://news.google.com/rss/search?"+params.toString();
  const xml=await fetchXml(url,240);
  return rssItems(xml).map(item=>({...item,sourceType:"third-party-news-aggregator",feedUrl:url}));
}
async function newsFeed() {
  const [ja,en] = await Promise.allSettled([
    googleNews("(スキー場 OR 降雪 OR リフト OR 雪不足 OR スキー) Japan","ja","JP"),
    googleNews('"Japan ski resort" OR snowfall OR ski lift OR winter sports','en-JP',"JP")
  ]);
  const all=[...(ja.status==="fulfilled"?ja.value:[]),...(en.status==="fulfilled"?en.value:[])];
  const seen=new Set();
  const items=all.filter(item=>{
    const key=item.url.split("?")[0];
    if(seen.has(key))return false;seen.add(key);return true;
  }).sort((a,b)=>Date.parse(b.publishedAt||0)-Date.parse(a.publishedAt||0)).slice(0,18);
  return {provider:"Google News RSS discovery",status:items.length?"connected":"empty",checkedAt:new Date().toISOString(),items,disclaimer:"News discovery only. The publisher is shown where supplied; verify the original article. Publication time is not the event date."};
}
async function eventFeed() {
  const [ja,en] = await Promise.allSettled([
    googleNews('(スキー場 イベント OR 雪まつり OR 冬まつり OR スキー大会 OR イルミネーション) Japan',"ja","JP"),
    googleNews('"Japan snow festival" OR "ski resort event" OR "winter festival" Japan','en-JP',"JP")
  ]);
  const all=[...(ja.status==="fulfilled"?ja.value:[]),...(en.status==="fulfilled"?en.value:[])];
  const seen=new Set();
  const items=all.filter(item=>{
    const key=item.url.split("?")[0];
    if(seen.has(key))return false;seen.add(key);return true;
  }).sort((a,b)=>Date.parse(b.publishedAt||0)-Date.parse(a.publishedAt||0)).slice(0,12);
  return {provider:"Google News RSS event discovery",status:items.length?"connected":"empty",checkedAt:new Date().toISOString(),items,disclaimer:"Event discovery only. Publication time is not the event date; check dates, venue and ticket availability with the original organiser."};
}
function json(data,status=200,cache="public, max-age=30, s-maxage=60") {
  return new Response(JSON.stringify(data),{status,headers:{
    "Content-Type":"application/json; charset=utf-8",
    "Cache-Control":cache,
    "X-Content-Type-Options":"nosniff"
  }});
}
export default {
  async fetch(request, env) {
    const url=new URL(request.url);
    if(request.method!=="GET")return json({error:"Method not allowed"},405,"no-store");
    try {
      if(url.pathname==="/api/live/health")return json({service:"YUKITERRA LIVE API",status:"ok",checkedAt:new Date().toISOString(),feeds:["JMA high-frequency XML","Open-Meteo Forecast API (browser)","Google News RSS discovery (news/events)"]});
      if(url.pathname==="/api/live/jma")return json(await jmaFeed(),200,"public, max-age=20, s-maxage=45");
      if(url.pathname==="/api/live/news")return json(await newsFeed(),200,"public, max-age=180, s-maxage=240");
      if(url.pathname==="/api/live/events")return json(await eventFeed(),200,"public, max-age=300, s-maxage=360");
      return json({error:"Unknown live API endpoint"},404,"no-store");
    } catch(error) {
      const kind=url.pathname.split("/").pop()||"feed";
      return json({status:"unavailable",provider:kind==="jma"?"Japan Meteorological Agency": "News discovery",checkedAt:new Date().toISOString(),error:String(error?.message||error),items:[],sourceUrl:kind==="jma"?JMA_FEED:"https://news.google.com/"},502,"no-store");
    }
  }
};
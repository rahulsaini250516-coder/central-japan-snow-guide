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

// Central Open-Meteo forecast broker. Cache API provides edge/colo caching;
// isolate memory and the in-flight map suppress duplicate work within a Worker.
const WEATHER_FRESH_MS = 10 * 60 * 1000;
const WEATHER_STALE_MS = 6 * 60 * 60 * 1000;
const WEATHER_MIN_GAP_MS = 1100;
const WEATHER_ALLOWED_PARAMS = new Set([
  "latitude","longitude","timezone","past_days","forecast_days","current",
  "hourly","daily","models","temperature_unit","wind_speed_unit",
  "precipitation_unit","timeformat"
]);
const weatherMemory = new Map();
const weatherInflight = new Map();
let weatherQueue = Promise.resolve();
let weatherNextAt = 0;

function weatherJson(data, status=200, extra={}) {
  return new Response(JSON.stringify(data), {status, headers:{
    "Content-Type":"application/json; charset=utf-8",
    "Cache-Control":"no-store",
    "X-Content-Type-Options":"nosniff",
    ...extra
  }});
}
function weatherCacheKey(requestUrl) {
  const key = new URL(requestUrl);
  key.pathname = "/__yukiterra_cache/open-meteo/forecast";
  key.searchParams.delete("refresh");
  return new Request(key.toString(), {method:"GET"});
}
async function readWeatherCache(cache, key) {
  let response = weatherMemory.get(key.url) || null;
  if (!response && cache) {
    try { response = await cache.match(key); } catch (_) {}
  }
  if (!response) return null;
  try {
    const savedAt = Number(response.headers.get("X-Yukiterra-Cached-At") || 0);
    const data = await response.json();
    if (!savedAt || !data || typeof data !== "object") return null;
    const entry = {data, savedAt};
    weatherMemory.set(key.url, new Response(JSON.stringify(data), {
      headers:{"X-Yukiterra-Cached-At":String(savedAt)}
    }));
    return entry;
  } catch (_) { return null; }
}
async function writeWeatherCache(cache, key, data, savedAt) {
  const response = new Response(JSON.stringify(data), {headers:{
    "Content-Type":"application/json; charset=utf-8",
    "Cache-Control":"public, max-age=21600",
    "X-Yukiterra-Cached-At":String(savedAt)
  }});
  weatherMemory.set(key.url, response.clone());
  if (cache) { try { await cache.put(key, response.clone()); } catch (_) {} }
}
async function weatherForecast(request, env, ctx, url) {
  if (request.method !== "GET") return weatherJson({error:"Method not allowed"},405);
  const params = new URLSearchParams();
  for (const [name,value] of url.searchParams) {
    if (name === "refresh") continue;
    if (!WEATHER_ALLOWED_PARAMS.has(name)) return weatherJson({error:"Unsupported forecast parameter",parameter:name},400);
    if (!value || value.length > 12000) return weatherJson({error:"Invalid forecast parameter",parameter:name},400);
    params.append(name,value);
  }
  const latitude=params.get("latitude"), longitude=params.get("longitude");
  if (!latitude || !longitude || latitude.split(",").length !== longitude.split(",").length ||
      latitude.split(",").length > 100 ||
      !latitude.split(",").every(v=>Number.isFinite(Number(v))&&Number(v)>=-90&&Number(v)<=90) ||
      !longitude.split(",").every(v=>Number.isFinite(Number(v))&&Number(v)>=-180&&Number(v)<=180)) {
    return weatherJson({error:"Valid matching latitude and longitude coordinates are required"},400);
  }
  const upstreamUrl="https://api.open-meteo.com/v1/forecast?"+params.toString();
  const cache=globalThis.caches?.default;
  const key=weatherCacheKey(request.url);
  const cached=await readWeatherCache(cache,key);
  const age=cached?Date.now()-cached.savedAt:Infinity;
  if (!url.searchParams.has("refresh") && cached && age < WEATHER_FRESH_MS) {
    return weatherJson({...cached.data,__yukiterraCache:{savedAt:cached.savedAt,stale:false,source:"edge-cache"}},
      200,{"X-Yukiterra-Cache":"HIT","X-Yukiterra-Cache-Age":String(Math.floor(age/1000))});
  }
  if (weatherInflight.has(key.url)) return weatherInflight.get(key.url);
  const job=(async()=>{
    try {
      const run=async()=>{
        const wait=Math.max(0,weatherNextAt-Date.now());
        if(wait) await new Promise(resolve=>setTimeout(resolve,wait));
        weatherNextAt=Date.now()+WEATHER_MIN_GAP_MS;
        return fetch(upstreamUrl,{headers:{Accept:"application/json"},cf:{cacheTtl:WEATHER_FRESH_MS/1000,cacheEverything:true}});
      };
      const upstreamJob=weatherQueue.then(run,run);
      weatherQueue=upstreamJob.catch(()=>{});
      const response=await upstreamJob;
      if(!response.ok) {
        const retryAfter=response.headers.get("Retry-After");
        if(cached && Date.now()-cached.savedAt<=WEATHER_STALE_MS) {
          return weatherJson({...cached.data,__yukiterraCache:{savedAt:cached.savedAt,stale:true,source:"stale-edge-cache",upstreamStatus:response.status}},
            200,{"X-Yukiterra-Cache":"STALE","X-Yukiterra-Upstream-Status":String(response.status)});
        }
        return weatherJson({error:"Weather provider temporarily unavailable",upstreamStatus:response.status,retryAfter},503,
          retryAfter?{"Retry-After":retryAfter}:{});
      }
      const data=await response.json(), savedAt=Date.now();
      await writeWeatherCache(cache,key,data,savedAt);
      return weatherJson({...data,__yukiterraCache:{savedAt,stale:false,source:"edge-upstream"}},
        200,{"X-Yukiterra-Cache":"MISS"});
    } catch(error) {
      if(cached && Date.now()-cached.savedAt<=WEATHER_STALE_MS) {
        return weatherJson({...cached.data,__yukiterraCache:{savedAt:cached.savedAt,stale:true,source:"stale-edge-cache",error:String(error?.message||error)}},
          200,{"X-Yukiterra-Cache":"STALE"});
      }
      return weatherJson({error:"Weather provider temporarily unavailable"},503);
    }
  })().finally(()=>weatherInflight.delete(key.url));
  weatherInflight.set(key.url,job);
  return job;
}

function json(data,status=200,cache="public, max-age=30, s-maxage=60") {
  return new Response(JSON.stringify(data),{status,headers:{
    "Content-Type":"application/json; charset=utf-8",
    "Cache-Control":cache,
    "X-Content-Type-Options":"nosniff"
  }});
}
export default {
  async fetch(request, env, ctx) {
    const url=new URL(request.url);
    if(request.method!=="GET")return json({error:"Method not allowed"},405,"no-store");
    try {
      if(url.pathname==="/api/weather/forecast")return await weatherForecast(request,env,ctx,url);
      if(url.pathname==="/api/live/health")return json({service:"YUKITERRA LIVE API",status:"ok",checkedAt:new Date().toISOString(),feeds:["JMA high-frequency XML","Open-Meteo Forecast API (central cached worker)","Google News RSS discovery (news/events)"]});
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
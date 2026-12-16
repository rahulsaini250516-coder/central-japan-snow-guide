const state={resorts:[],filtered:[],visible:9,quick:"all",map:null,markers:new Map(),compareIds:[],weatherResortId:null,weatherCache:new Map(),favourites:new Set(),tripResortId:null,tripOrigin:"",activityFilter:"all",activityMap:null,activityMarkers:new Map(),animatedTrailMap:null,liftAnimationTimer:null,liftAnimationPaused:false,liftAnimationMarkers:[]};
const $=s=>document.querySelector(s);
const escapeHTML=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// Resort-specific photo carousels. Images are discovered from Wikimedia Commons only.
const PHOTO_CACHE_KEY = "cjsnow-resort-photos-v9";
const photoCache = new Map();
const photoJobs = new Map();
const photoAttempted = new Set();
// Curated image fallbacks for resorts whose photo-index search can return no results.
// These are direct image URLs from tourism/resort travel pages, with source links retained.
const RESORT_PHOTO_FALLBACKS = {
  "ushidake-onsen": {thumb:"https://ak-d.tripcdn.com/images/0104g12000gmts188A6E9.jpg",source:"https://www.trip.com/travel-guide/attraction/toyama/ushidake-onsen-ski-resort-55845138/",author:"Trip.com",license:"Source page",licenseUrl:"https://www.trip.com/travel-guide/attraction/toyama/ushidake-onsen-ski-resort-55845138/"},
  "taira-ski": {thumb:"https://www.info-toyama.com/storage/tourism_attractions/41016/mn1Xg1ThJJBh8tuFz6vVMrc2igavdKinf6i4ZejH.jpeg",source:"https://www.tabi-nanto.jp/archives/4634",author:"Tabi Tabi Nanto",license:"Source page",licenseUrl:"https://www.tabi-nanto.jp/archives/4634"},
  "gokayama-io": {thumb:"https://gokayama-info.jp/en/wp-content/uploads/2017/12/66acdd78002bb1e821d313e05b25b184.jpg",source:"https://gokayama-info.jp/en/archives/382",author:"Gokayama Official Travel Guide",license:"Source page",licenseUrl:"https://gokayama-info.jp/en/archives/382"},
  "ichirino": {thumb:"https://www.kanazawa-kankoukyoukai.or.jp/lsc/upfile/plan/0000/1914/1914_6_l.jpg",source:"https://www.kanazawa-kankoukyoukai.or.jp/plan/detail_1914.html",author:"Kanazawa City Tourism Association",license:"Source page",licenseUrl:"https://www.kanazawa-kankoukyoukai.or.jp/plan/detail_1914.html"},
  "senjagaoka": {thumb:"https://ikw-media-prod.s3.ap-northeast-1.amazonaws.com/media/34AzpzIkiJAnWHieihB5VP__en-US__img_spot_175_01.jpg",source:"https://www.ishikawatravel.jp/spots/hakusan-seymour-ski-resort",author:"Ishikawa Travel",license:"Source page",licenseUrl:"https://www.ishikawatravel.jp/spots/hakusan-seymour-ski-resort"},
  "fukui-washigatake": {thumb:"https://res.klook.com/images/fl_lossy.progressive%2Cq_65/c_fill%2Cw_1295%2Ch_862/w_80%2Cx_15%2Cy_15%2Cg_south_west%2Cl_Klook_water_br_trans_yhcmh3/activities/ysga9vbpsekpmrqm1yf8/FukuiIzumiSkiResortOne-DayTrip.jpg",source:"https://www.klook.com/en-PH/activity/187007-fukui-izumi-ski-resort-one-day-trip/",author:"Klook",license:"Source page",licenseUrl:"https://www.klook.com/en-PH/activity/187007-fukui-izumi-ski-resort-one-day-trip/"}
};

function plainMetadata(value) {
  const node = document.createElement("div");
  node.innerHTML = String(value || "");
  return (node.textContent || "").replace(/\s+/g, " ").trim();
}
function compactText(value) {
  return String(value || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "");
}
function photoSearchLink(r) {
  return "https://commons.wikimedia.org/w/index.php?search=" +
    encodeURIComponent(r.photoQuery || `${r.name} ski resort`) + "&title=Special:MediaSearch&type=image";
}
function photoList(id) {
  const value = photoCache.get(id);
  if (Array.isArray(value)) return value;
  return value ? [value] : [];
}
function photoMarkup(r, mode="card") {
  const photos = photoList(r.id);
  const imageClass = mode === "webcam" ? "resort-photo webcam-photo" : "resort-photo";
  if (photos.length) {
    const slides = photos.map((photo, index) => `<div class="photo-slide${index===0?" active":""}" data-photo-slide="${index}" ${index===0?"":"hidden"}><img class="${imageClass}" ${index===0?'loading="eager"':'loading="lazy"'} src="${escapeHTML(photo.thumb)}" alt="${escapeHTML(r.name)} ski area photograph ${index+1}" onerror="this.closest('.photo-slide')?.classList.add('photo-failed')"><span class="photo-credit">Photo: <a href="${escapeHTML(photo.source)}" target="_blank" rel="noopener">${escapeHTML(photo.author)}</a> · <a href="${escapeHTML(photo.licenseUrl || photo.source)}" target="_blank" rel="noopener">${escapeHTML(photo.license || "Source")}</a></span></div>`).join("");
    const controls = photos.length > 1 ? `<button class="photo-arrow photo-prev" type="button" data-photo-prev aria-label="Previous photo">‹</button><span class="photo-counter" aria-live="polite">1 / ${photos.length}</span><button class="photo-arrow photo-next" type="button" data-photo-next aria-label="Next photo">›</button><div class="photo-dots">${photos.map((_,i)=>`<span class="photo-dot${i===0?" active":""}"></span>`).join("")}</div>` : "";
    return `<div class="photo-carousel" data-photo-index="0">${slides}${controls}</div>`;
  }
  const fallback = RESORT_PHOTO_FALLBACKS[r.id];
  if (fallback) return `<div class="photo-carousel photo-fallback"><img class="${imageClass}" src="${escapeHTML(fallback.thumb)}" alt="${escapeHTML(r.name)} ski area" loading="lazy" onerror="this.closest('.photo-carousel')?.classList.add('image-unavailable')"><span class="photo-credit">Photo: <a href="${escapeHTML(fallback.source)}" target="_blank" rel="noopener">${escapeHTML(fallback.author)}</a> · <a href="${escapeHTML(fallback.licenseUrl)}" target="_blank" rel="noopener">Source</a></span></div>`;
  const attempted = photoAttempted.has(r.id);
  return `<div class="photo-not-found" data-photo-placeholder="${escapeHTML(r.id)}"><span>${attempted ? "RESORT PHOTO COMING SOON" : "SEARCHING FOR RESORT PHOTOS"}</span><b>${escapeHTML(r.name)}</b><a href="${escapeHTML(photoSearchLink(r))}" target="_blank" rel="noopener">Browse resort photos ↗</a><a href="${escapeHTML(r.official)}" target="_blank" rel="noopener">Official resort gallery ↗</a></div>`;
}
function photoLicenseAllowed(value) {
  const license = String(value || '').toLowerCase().replace(/_/g, '-');
  if (license.includes('cc0') || license.includes('public domain')) return true;
  // Accept attribution and attribution-sharealike licences, but exclude
  // non-commercial and no-derivatives variants.
  const attribution = /(^|[^a-z])by(-sa)?([0-9.]|$)/.test(license) ||
    license.includes('cc by') || license.includes('cc-by');
  return attribution && !license.includes('nc') && !license.includes('nd');
}
async function fetchPhotoJSON(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" }
    });
    if (!response.ok) throw new Error(`Photo source returned ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

async function searchCommonsPhrase(r, phrase) {
  const params = new URLSearchParams({
    action: "query", generator: "search", gsrsearch: phrase,
    gsrnamespace: "6", gsrlimit: "30", prop: "imageinfo",
    inprop: "url", iiprop: "url|extmetadata", iiurlwidth: "1600",
    format: "json", origin: "*"
  });
  const payload = await fetchPhotoJSON(`https://commons.wikimedia.org/w/api.php?${params}`);
  const found = [];
  for (const page of Object.values(payload.query?.pages || {})) {
    const info = page.imageinfo?.[0] || {}, meta = info.extmetadata || {};
    const title = page.title || "";
    const description = plainMetadata(meta.ImageDescription?.value || "");
    const objectName = plainMetadata(meta.ObjectName?.value || "");
    const corpus = `${title} ${description} ${objectName}`.toLowerCase();
    const license = plainMetadata(meta.LicenseShortName?.value || "");
    const author = plainMetadata(meta.Artist?.value || meta.Credit?.value || "Wikimedia Commons contributor");
    const relevant = /ski|snow|mountain|resort|winter|滑|スキー|雪山|ゲレンデ/i.test(corpus);
    const pixels = (info.width || 0) * (info.height || 0);
    if (info.thumburl?.startsWith("https://upload.wikimedia.org/") && photoLicenseAllowed(license) && relevant) {
      found.push({
        title, thumb: info.thumburl,
        source: page.fullurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`,
        license, licenseUrl: plainMetadata(meta.LicenseUrl?.value || ""), author,
        score: 100 + Math.min(30, Math.round(Math.sqrt(pixels) / 100)), pixels
      });
    }
  }
  return found;
}

async function searchOpenversePhrase(r, phrase) {
  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(phrase)}&page_size=30&mature=false`;
  const payload = await fetchPhotoJSON(url);
  const found = [];
  for (const item of payload.results || []) {
    const license = String(item.license || "").toLowerCase();
    const title = String(item.title || "");
    const description = String(item.description || "");
    const corpus = `${title} ${description}`.toLowerCase();
    const relevant = /ski|snow|mountain|resort|winter|滑|スキー|雪山|ゲレンデ/i.test(corpus);
    const thumb = item.thumbnail || item.url;
    if (!photoLicenseAllowed(license) || !relevant || !thumb || !/^https:\/\//i.test(thumb)) continue;
    found.push({
      title: title || r.name, thumb,
      source: item.foreign_landing_url || item.url,
      license: item.license || "Open licence", licenseUrl: item.license_url || "",
      author: item.creator || "Openverse contributor", score: 75,
      pixels: (item.width || 0) * (item.height || 0)
    });
  }
  return found;
}

async function searchCommonsPhotos(r) {
  // Query both providers concurrently. Each request has a hard timeout so a
  // slow image index cannot leave a resort card in its loading state forever.
  // Japanese resort names are essential for Hokuriku: many local resorts are
  // indexed under their Japanese names, not their English transliterations.
  // Search the resort's explicit Japanese aliases first, then English fallbacks.
  const queries = [...new Set([
    ...(Array.isArray(r.photoQueries) ? r.photoQueries : []),
    r.photoQuery || `${r.name} ${r.prefecture} Japan ski`,
    `${r.name} ski resort Japan`
  ])].filter(Boolean);
  // Use Wikimedia Commons only. Openverse's public API does not provide
  // browser CORS access for this site, so calling it from workers.dev always
  // fails before a photo can be returned. Wikimedia Commons explicitly
  // supports cross-origin API requests with origin=* (set above).
  const tasks = queries.slice(0, 6).map(phrase => searchCommonsPhrase(r, phrase));
  const results = await Promise.allSettled(tasks);
  const collected = new Map();
  for (const result of results) {
    if (result.status !== "fulfilled") continue;
    for (const photo of result.value) {
      const key = photo.source || photo.thumb;
      if (!collected.has(key)) collected.set(key, photo);
    }
  }
  return [...collected.values()]
    .sort((a, b) => b.score - a.score || b.pixels - a.pixels)
    .slice(0, 5);
}
function refreshPhotoElements(r) {
  document.querySelectorAll(`[data-photo-placeholder="${CSS.escape(r.id)}"]`).forEach(node => {
    // Replace only the placeholder, not the whole frame: preserve the region
    // badge, open button and any other card overlays.
    const replacement = document.createElement("div");
    replacement.innerHTML = photoMarkup(r, node.closest(".photo-frame")?.dataset.photoMode || "card");
    const next = replacement.firstElementChild;
    if (next) node.replaceWith(next);
  });
}

async function loadResortPhoto(r) {
  if (photoCache.has(r.id) || photoAttempted.has(r.id)) return photoList(r.id);
  if (photoJobs.has(r.id)) return photoJobs.get(r.id);
  const job = (async () => {
    try {
      // A hard overall deadline prevents a provider/network stall from leaving
      // a card in its loading state indefinitely.
      const timeout = new Promise(resolve => setTimeout(() => resolve(null), 14000));
      const result = await Promise.race([searchCommonsPhotos(r), timeout]);
      const photos = Array.isArray(result) ? result : [];
      photoCache.set(r.id, photos);
      photoAttempted.add(r.id);
      try { localStorage.setItem(PHOTO_CACHE_KEY, JSON.stringify([...photoCache.entries()])); } catch (error) {}
      refreshPhotoElements(r);
      return photos;
    } catch (error) {
      console.warn(`Could not load resort photos for ${r.name}:`, error);
      photoCache.set(r.id, []);
      photoAttempted.add(r.id);
      refreshPhotoElements(r);
      return [];
    } finally { photoJobs.delete(r.id); }
  })();
  photoJobs.set(r.id, job);
  return job;
}

function loadAllResortPhotos() {
  let cursor = 0;
  return Promise.all(Array.from({length:3}, async () => {
    while (cursor < state.resorts.length) await loadResortPhoto(state.resorts[cursor++]);
  }));
}
function restorePhotoCache() {
  try {
    const saved = JSON.parse(localStorage.getItem(PHOTO_CACHE_KEY) || "[]");
    saved.forEach(([id, photos]) => {
      const list = Array.isArray(photos) ? photos : (photos ? [photos] : []);
      if (list.length) photoCache.set(id, list);
    });
  } catch (error) {}
}
function movePhoto(carousel, direction) {
  const slides = [...carousel.querySelectorAll("[data-photo-slide]")];
  if (slides.length < 2) return;
  let index = Number(carousel.dataset.photoIndex || 0);
  index = (index + direction + slides.length) % slides.length;
  carousel.dataset.photoIndex = String(index);
  slides.forEach((slide,i)=>{slide.hidden=i!==index;slide.classList.toggle("active",i===index)});
  carousel.querySelectorAll(".photo-dot").forEach((dot,i)=>dot.classList.toggle("active",i===index));
  const counter=carousel.querySelector(".photo-counter"); if(counter) counter.textContent=`${index+1} / ${slides.length}`;
}

document.addEventListener("click", event => {
  const previous = event.target.closest("[data-photo-prev]");
  const next = event.target.closest("[data-photo-next]");
  if (!previous && !next) return;
  event.preventDefault(); event.stopPropagation();
  movePhoto(event.target.closest(".photo-carousel"), previous ? -1 : 1);
});

function populatePrefectures(){
  const select=$("#prefectureFilter");
  [...new Set(state.resorts.map(r=>r.prefecture))].sort().forEach(p=>{const o=document.createElement("option");o.value=p;o.textContent=p;select.append(o)});
  $("#heroCount").textContent=state.resorts.length+"+";
}
function applyFilters(){
  const term=$("#searchInput").value.trim().toLowerCase(),pref=$("#prefectureFilter").value,level=$("#levelFilter").value;
  state.filtered=state.resorts.filter(r=>{
    const matchesText=!term||[r.name,r.prefecture,r.area,r.region,...r.tags].join(" ").toLowerCase().includes(term);
    const matchesPref=!pref||r.prefecture===pref;
    const matchesLevel=!level||r.levels.includes(level);
    const matchesActivity=state.activityFilter==="all"||(r.activities||[]).includes(state.activityFilter);
    const matchesQuick=state.quick==="all"||r.region===state.quick;
    return matchesText&&matchesPref&&matchesLevel&&matchesActivity&&matchesQuick;
  });
  state.visible=9;renderCards();
}
function renderCards(){
  const grid=$("#resortGrid");grid.innerHTML="";
  const items=state.filtered.slice(0,state.visible);
  items.forEach(r=>{
    const card=document.createElement("article");card.className="resort-card";card.tabIndex=0;card.setAttribute("role","button");card.setAttribute("aria-label",`View ${r.name}`);
    card.innerHTML=`<div class="card-image photo-frame" data-photo-mode="card">${photoMarkup(r)}<span class="card-region">${escapeHTML(r.region.toUpperCase())}</span><span class="card-open">↗</span></div><div class="card-body"><div class="card-location">${escapeHTML(r.area)} · ${escapeHTML(r.prefecture)}</div><h3>${escapeHTML(r.name)}</h3><p>${escapeHTML(r.description)}</p><div class="card-bottom"><div class="level-list">${r.levels.map(l=>`<span class="level-tag">${escapeHTML(l)}</span>`).join("")}</div><div class="card-actions"><button class="compare-add" data-compare="${escapeHTML(r.id)}" type="button">${state.compareIds.includes(r.id)?"✓ Added":"＋ Compare"}</button><button class="favourite-toggle ${state.favourites.has(r.id)?"saved":""}" data-favourite="${escapeHTML(r.id)}" type="button" aria-label="Save ${escapeHTML(r.name)}">${state.favourites.has(r.id)?"★":"☆"}</button><span class="card-link">VIEW GUIDE ↗</span></div></div></div>`;
    card.addEventListener("click",e=>{if(e.target.closest("[data-compare],[data-favourite],a"))return;openModal(r)});card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){if(e.target.closest("[data-compare],[data-favourite],a"))return;e.preventDefault();openModal(r)}});
    card.querySelector("[data-compare]")?.addEventListener("click",e=>{e.stopPropagation();toggleCompare(r.id)});
    card.querySelector("[data-favourite]")?.addEventListener("click",e=>{e.stopPropagation();toggleFavourite(r.id)});
    grid.append(card);
  });
  $("#resultCount").textContent=`SHOWING ${items.length} OF ${state.filtered.length} DESTINATIONS`;
  $("#emptyState").hidden=state.filtered.length!==0;
  $("#showMore").hidden=state.visible>=state.filtered.length||state.filtered.length===0;
  $("#showMore").textContent=`Show ${Math.min(9,state.filtered.length-state.visible)} more resorts ↓`;
}

function renderMountainStats(r){
  const s=r.mountainStats||{};
  const rows=[
    ["Summit elevation",s.summitElevationM,"m"],
    ["Base elevation",s.baseElevationM,"m"],
    ["Vertical drop",s.verticalDropM,"m"],
    ["Longest run",s.longestRunM,"m"],
    ["Ski courses",s.courses,""],
    ["Lifts",s.lifts,""],
    ["Gondolas",s.gondolas,""],
    ["Steepest gradient",s.maxGradientDeg,"°"]
  ];
  $("#modalMountainStats").innerHTML=rows.map(([label,value,unit])=>`<div class="mountain-stat"><span>${label}</span><b>${value===undefined||value===null?"Not verified":`${Number(value).toLocaleString()} ${unit}`}</b></div>`).join("");
  const source=s.source;
  $("#modalStatsSource").innerHTML=source?`Source: ${escapeHTML(s.sourceName||"Resort data source")}. Reference season: ${escapeHTML(s.sourceSeason||"not specified")}. Figures can differ by season and counting method. <a href="${escapeHTML(source)}" target="_blank" rel="noopener">Open source ↗</a>`:"No source has yet been checked for mountain statistics.";
}
function renderModalActivities(r){
  const list=r.activities||[];
  $("#modalActivities").innerHTML=list.map(a=>`<span class="activity-pill ${["Downhill skiing","Snowboarding"].includes(a)?"activity-core":""}">${escapeHTML(a)}</span>`).join("");
  $("#modalActivitySource").innerHTML=r.activityDataSource?`Additional activity listings: <a href="${escapeHTML(r.activityDataSource)}" target="_blank" rel="noopener">Japan National Tourism Organization ↗</a>. Confirm seasonal availability with the resort.`:"Skiing and snowboarding are core activities in this directory. Other activities are only listed when a source is available; missing listings do not mean unavailable.";
  const d=r.courseDifficulty;
  const names=[["Beginner","beginner"],["Intermediate","intermediate"],["Advanced","advanced"]];
  $("#modalDifficulty").innerHTML=d?names.map(([label,key])=>`<div class="difficulty-row"><span>${label}</span><div class="difficulty-track"><i style="width:${Number(d[key]||0)}%"></i></div><b>${Number(d[key]||0)}%</b></div>`).join(""):'<p class="data-confidence">Difficulty percentages not yet verified for this resort.</p>';
  $("#modalDifficultySource").textContent=d?"Percentages are reproduced from the linked resort/directory data source; category definitions may vary.":"No verified beginner/intermediate/advanced percentage breakdown is available.";
  const highlights=r.knownHighlights||[];
  $("#modalHighlights").innerHTML=highlights.length?highlights.map(x=>`<span class="activity-pill">${escapeHTML(x)}</span>`).join(""):'<span class="data-confidence">No additional facility details verified yet.</span>';
  const src=(r.profileSources||[]).filter(x=>x.url);
  $("#modalSources").innerHTML=src.map(x=>`<a href="${escapeHTML(x.url)}" target="_blank" rel="noopener">${escapeHTML(x.label)} ↗</a>`).join("");
  $("#modalReviewed").textContent=`Database review date: ${r.dataReviewed||"not recorded"}. Completeness: ${r.dataQuality==="partial"?"partial — some fields still need verification":"basic — detailed statistics still need research"}.`;
}
function miniTerrainTiles(r){
  // Every resort gets its own deterministic cable layout and travel direction.
  // Decorative only; not a representation of real lift alignments.
  const id=String(r.id||"").replace(/[^a-z0-9-]/gi,"");
  const name=escapeHTML(r.name||"ski resort");
  let h=2166136261; for(const ch of id){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}
  const n=()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return (h>>>0)/4294967295;};
  const angle=Math.round(-24+n()*49);
  const top=15+Math.round(n()*42);
  const left=8+Math.round(n()*18);
  const width=62+Math.round(n()*25);
  const reverse=n()>.5;
  const duration=(6+n()*6).toFixed(1)+"s";
  const count=2+(n()>.5?1:0);
  const second=n()>.38;
  const angle2=Math.round(-30+n()*60);
  const top2=48+Math.round(n()*25);
  const route=`--lift-angle:${angle}deg;--lift-top:${top}%;--lift-left:${left}%;--lift-width:${width}%;--lift-duration:${duration};--lift-sign:${reverse?-1:1};--lift-angle2:${angle2}deg;--lift-top2:${top2}%;`;
  const cabinSVG=`<svg viewBox="0 0 30 28" aria-hidden="true" focusable="false"><path d="M15 1v5" stroke="#263f4b" stroke-width="1.6"/><path d="M8 6h14l3 4v12H5V10z" fill="#f8fbfc" stroke="#244653" stroke-width="1.5"/><path d="M8 9h14l1.5 3H6.5z" fill="#9cc9d6"/><path d="M8 14h14v6H8z" fill="#d9edf1"/><path d="M10 22v2m10-2v2" stroke="#244653" stroke-width="1.5" stroke-linecap="round"/><path d="M4 24h22" stroke="#244653" stroke-width="1.5" stroke-linecap="round"/></svg>`;
  const cabins=Array.from({length:count},(_,i)=>`<i class="mini-cabin" style="--cabin-delay:${-(Number.parseFloat(duration)*i/count).toFixed(2)}s">${cabinSVG}</i>`).join("");
  const chair=second?`<span class="mini-lift-route mini-lift-secondary" aria-hidden="true">${Array.from({length:3},(_,i)=>`<i class="mini-chair-cabin" style="--chair-delay:${-i*1.7}s"><svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 1v5M5 7h14v7H5z" fill="#eaf5f7" stroke="#294957" stroke-width="1.4"/><path d="M7 14v4m10-4v4M4 18h16" fill="none" stroke="#294957" stroke-width="1.5" stroke-linecap="round"/></svg></i>`).join("")}</span>`:"";
  return `<img class="mini-resort-art" src="assets/resort-mini/${id}.webp" alt="3D miniature winter mountain illustration for ${name}" loading="lazy" decoding="async"><span class="mini-art-snow" aria-hidden="true"></span><span class="mini-lift-layout" style="${route}" aria-hidden="true"><span class="mini-lift-route mini-lift-primary">${cabins}</span>${chair}</span>`;
}
function renderTrailLibrary(){
  const grid=document.querySelector("#trailLibraryGrid"),search=document.querySelector("#trailSearch"),pref=document.querySelector("#trailPrefecture");
  if(!grid||!search||!pref)return;
  const known=new Set([...pref.options].map(o=>o.value));
  [...new Set(state.resorts.map(r=>r.prefecture))].sort().forEach(name=>{if(!known.has(name)){const o=document.createElement("option");o.value=name;o.textContent=name;pref.append(o)}});
  const q=search.value.trim().toLowerCase(),p=pref.value;
  const rows=state.resorts.filter(r=>(!p||r.prefecture===p)&&(!q||`${r.name} ${r.area} ${r.prefecture}`.toLowerCase().includes(q))).sort((a,b)=>a.prefecture.localeCompare(b.prefecture)||a.name.localeCompare(b.name));
  $("#trailCount").textContent=`${rows.length} of ${state.resorts.length} resort profiles`;
  grid.innerHTML=rows.map(r=>{
    const m=r.mountainStats||{}, direct=!!r.trailMapUrl;
    const metrics=[m.courses?`${m.courses} courses`:null,m.lifts?`${m.lifts} lifts`:null,m.verticalDropM?`${Number(m.verticalDropM).toLocaleString()} m vertical`:null,m.longestRunM?`${Number(m.longestRunM).toLocaleString()} m longest run`:null].filter(Boolean);
    const pilot=!!PILOT_TRAIL_MAPS[r.id];
    const mapUrl=r.trailMapUrl||`https://www.google.com/search?q=${encodeURIComponent(`${r.name} ${r.prefecture} official ski trail map piste map`)}`;
    const mapLabel=direct?(r.trailMapLabel||"Published map / resort guide"):"Search official trail map";
    return `<article class="trail-library-card"><div class="trail-library-top"><span>${escapeHTML(r.prefecture)} · ${escapeHTML(r.area)}</span><span class="trail-map-badge ${pilot?"verified":"search"}">${pilot?"PILOT MAP":"VECTOR MAP"}</span></div><button type="button" class="resort-mini-map terrain-preview ${pilot?"pilot":"locator"}" data-resort-map="${escapeHTML(r.id)}" aria-label="Open large interactive map for ${escapeHTML(r.name)}">${miniTerrainTiles(r)}<span class="mini-map-label">${"ALPINE 3D · ILLUSTRATIVE"}</span><span class="mini-map-open">↗ Open map</span></button><h3>${escapeHTML(r.name)}</h3><p>${escapeHTML(r.description||"")}</p><div class="trail-metrics">${metrics.length?metrics.map(x=>`<span>${escapeHTML(x)}</span>`).join(""):'<span>Mountain figures not verified</span>'}</div><div class="trail-difficulty-tags">${(r.levels||[]).map(x=>`<span>${escapeHTML(x)}</span>`).join("")}</div><div class="trail-library-actions"><button type="button" class="trail-open-map" data-open-trail-map="${escapeHTML(r.id)}">Open large map →</button><a href="${escapeHTML(mapUrl)}" target="_blank" rel="noopener">${escapeHTML(mapLabel)} ↗</a></div></article>`;
  }).join("")||'<p class="lift-status-empty">No resorts match this search.</p>';
  grid.querySelectorAll("[data-trail-profile]").forEach(b=>b.addEventListener("click",()=>{const r=state.resorts.find(x=>x.id===b.dataset.trailProfile);if(r)openModal(r)}));
  grid.querySelectorAll("[data-resort-map]").forEach(b=>b.addEventListener("click",()=>{const r=state.resorts.find(x=>x.id===b.dataset.resortMap);if(r)openResortMapModal(r)}));
  grid.querySelectorAll("[data-open-trail-map]").forEach(b=>b.addEventListener("click",()=>{
    const r=state.resorts.find(x=>x.id===b.dataset.openTrailMap);if(!r)return;
    if(PILOT_TRAIL_MAPS[r.id]){
      const select=$("#animatedResortSelect");if(select){select.value=r.id;drawAnimatedTrailMap(r.id);}
      const m=r.mountainStats||{};
      $("#selectedTrailName").textContent=r.name;
      $("#selectedTrailLocation").textContent=`${r.area} · ${r.prefecture}`;
      $("#selectedTrailMetrics").innerHTML=[[m.courses,"Courses"],[m.lifts,"Lifts"],[m.verticalDropM?`${Number(m.verticalDropM).toLocaleString()} m`:null,"Vertical drop"],[m.longestRunM?`${Number(m.longestRunM).toLocaleString()} m`:null,"Longest run"]].filter(x=>x[0]).map(x=>`<span><b>${escapeHTML(String(x[0]))}</b>${escapeHTML(x[1])}</span>`).join("")||"<span>Resort statistics not verified</span>";
      $("#selectedTrailOfficial").href=r.official||"#";
      $("#selectedTrailMapLink").href=r.trailMapUrl||`https://www.google.com/search?q=${encodeURIComponent(`${r.name} ${r.prefecture} official trail map`)}`;
      $("#selectedTrailStatus").textContent="Live lift and course status is not confirmed in this guide. Open the official resort report for today's operating lifts, open courses, closures and hours.";
      $("#animatedTrailPanel").scrollIntoView({behavior:"smooth",block:"start"});setTimeout(()=>state.animatedTrailMap?.invalidateSize(),350);
    } else {openModal(r);}
  }));
}

let resortDetailMap=null, resortDetailTimer=null, resortDetailMarkers=[];
function openResortMapModal(r){
 const modal=$("#resortMapModal");if(!modal)return;
 const m=r.mountainStats||{},pilot=!!PILOT_TRAIL_MAPS[r.id];
 $("#resortMapTitle").textContent=r.name;$("#resortMapPlace").textContent=`${r.area} · ${r.prefecture}`;
 $("#resortMapMetrics").innerHTML=[[m.courses,"Courses"],[m.lifts,"Lifts"],[m.verticalDropM?`${Number(m.verticalDropM).toLocaleString()} m`:null,"Vertical drop"],[m.longestRunM?`${Number(m.longestRunM).toLocaleString()} m`:null,"Longest run"]].filter(x=>x[0]!==undefined&&x[0]!==null).map(x=>`<span><b>${escapeHTML(String(x[0]))}</b>${escapeHTML(x[1])}</span>`).join("")||"<span>Mountain statistics not verified</span>";
 $("#resortMapAccuracy").textContent=pilot?"Animated route preview only: lift and piste geometry is schematic, not verified for navigation.":"Location map only: detailed lift and piste geometry is not yet verified for this resort.";
 $("#resortMapOfficial").href=r.official||"#";$("#resortMapTrailLink").href=r.trailMapUrl||`https://www.google.com/search?q=${encodeURIComponent(`${r.name} ${r.prefecture} official ski trail map`)}`;
 $("#resortMapStatus").textContent="Checking the latest model weather… Lift and course opening status is not independently verified.";
 modal.hidden=false;document.body.classList.add("map-modal-open");
 setTimeout(()=>{
  if(!window.L){$("#resortDetailMap").innerHTML="Map library unavailable.";return}
  if(resortDetailTimer){clearInterval(resortDetailTimer);resortDetailTimer=null}if(resortDetailMap){resortDetailMap.remove();resortDetailMap=null}
  resortDetailMap=L.map("resortDetailMap",{scrollWheelZoom:true}).setView([r.lat,r.lng],13);
  L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{maxZoom:17,attribution:'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · OpenTopoMap'}).addTo(resortDetailMap);
  L.marker([r.lat,r.lng]).addTo(resortDetailMap).bindPopup(`<b>${escapeHTML(r.name)}</b><br>${escapeHTML(r.area)}`).openPopup();
  const cfg=PILOT_TRAIL_MAPS[r.id],cabins=[];
  if(cfg){cfg.paths.forEach(path=>{const coords=path.points.map(([dy,dx])=>[r.lat+dy,r.lng+dx]),isLift=path.type==="lift",color={beginner:"#45a66d",intermediate:"#e5a13a",advanced:"#d64f4f",lift:"#263f59"}[path.type];L.polyline(coords,{color,weight:isLift?4:5,dashArray:isLift?"8 7":null}).addTo(resortDetailMap).bindTooltip(`${path.name} · schematic preview`);if(isLift){const marker=L.marker(coords[0],{icon:L.divIcon({className:"moving-lift-icon",html:"<span>🚡</span>",iconSize:[28,28],iconAnchor:[14,14]})}).addTo(resortDetailMap);marker._route=coords;marker._progress=Math.random()*.5;cabins.push(marker)}});}
  resortDetailMap.setView([r.lat,r.lng],cfg?13:12);setTimeout(()=>resortDetailMap.invalidateSize(),150);
  if(cabins.length)resortDetailTimer=setInterval(()=>cabins.forEach(marker=>{const route=marker._route;marker._progress=(marker._progress+.003)%1;const scaled=marker._progress*(route.length-1),i=Math.floor(scaled),f=scaled-i,a=route[i],b=route[Math.min(i+1,route.length-1)];marker.setLatLng([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}),55);
 },120);
 const params=new URLSearchParams({latitude:r.lat,longitude:r.lng,timezone:"Asia/Tokyo",current:"temperature_2m,apparent_temperature,weather_code,snowfall,wind_speed_10m",daily:"snowfall_sum,temperature_2m_min,temperature_2m_max",forecast_days:"1"});
 fetch(`https://api.open-meteo.com/v1/forecast?${params}`).then(x=>{if(!x.ok)throw Error("Weather unavailable");return x.json()}).then(d=>{const c=d.current||{},day=d.daily||{};$("#resortMapStatus").textContent=`Current model weather · ${c.temperature_2m??"—"}°C ${weatherIcon(c.weather_code??-1)} · Snowfall now ${c.snowfall??"—"} cm · Wind ${c.wind_speed_10m??"—"} km/h · Today's model snowfall ${day.snowfall_sum?.[0]??"—"} cm. Updated ${c.time||"recently"} JST. Lift operation: check official resort report.`}).catch(()=>{$("#resortMapStatus").textContent="Current weather is temporarily unavailable. Check the official resort report for live lift and course operation."});
}
function closeResortMapModal(){const modal=$("#resortMapModal");if(modal)modal.hidden=true;document.body.classList.remove("map-modal-open");if(resortDetailTimer){clearInterval(resortDetailTimer);resortDetailTimer=null}if(resortDetailMap){resortDetailMap.remove();resortDetailMap=null}}

const PILOT_TRAIL_MAPS={
  "hakuba-happo":{zoom:13,paths:[{type:"lift",name:"Gondola preview",points:[[0,0],[.003,.006],[.009,.011],[.015,.014]]},{type:"lift",name:"Chairlift preview",points:[[.015,.014],[.021,.009],[.026,.004]]},{type:"beginner",name:"Beginner-style run",points:[[.015,.014],[.012,.009],[.008,.004],[.004,-.001]]},{type:"intermediate",name:"Intermediate-style run",points:[[.026,.004],[.019,.001],[.012,-.004],[.006,-.008]]},{type:"advanced",name:"Advanced-style run",points:[[.021,.009],[.015,.003],[.009,-.004],[.002,-.011]]}]},
  "gala-yuzawa":{zoom:13,paths:[{type:"lift",name:"Gondola preview",points:[[0,0],[.004,.005],[.009,.009],[.014,.013]]},{type:"lift",name:"Chairlift preview",points:[[.014,.013],[.019,.008],[.024,.003]]},{type:"beginner",name:"Beginner-style run",points:[[.014,.013],[.012,.008],[.009,.003],[.006,-.002]]},{type:"intermediate",name:"Intermediate-style run",points:[[.024,.003],[.018,0],[.012,-.005],[.006,-.009]]},{type:"advanced",name:"Advanced-style run",points:[[.019,.008],[.014,.002],[.008,-.004],[.001,-.01]]}]},
  "naeba":{zoom:13,paths:[{type:"lift",name:"Gondola preview",points:[[0,0],[.004,.006],[.009,.012],[.014,.016]]},{type:"lift",name:"Chairlift preview",points:[[.014,.016],[.02,.011],[.026,.006]]},{type:"beginner",name:"Beginner-style run",points:[[.014,.016],[.012,.01],[.008,.004],[.004,-.002]]},{type:"intermediate",name:"Intermediate-style run",points:[[.026,.006],[.02,.001],[.013,-.004],[.006,-.01]]},{type:"advanced",name:"Advanced-style run",points:[[.02,.011],[.014,.004],[.008,-.003],[.001,-.011]]}]},
  "nozawa":{zoom:13,paths:[{type:"lift",name:"Gondola preview",points:[[0,0],[.004,.006],[.009,.011],[.014,.015]]},{type:"lift",name:"Chairlift preview",points:[[.014,.015],[.02,.01],[.026,.005]]},{type:"beginner",name:"Beginner-style run",points:[[.014,.015],[.011,.009],[.008,.003],[.004,-.003]]},{type:"intermediate",name:"Intermediate-style run",points:[[.026,.005],[.019,.001],[.012,-.005],[.005,-.011]]},{type:"advanced",name:"Advanced-style run",points:[[.02,.01],[.014,.003],[.008,-.004],[.001,-.012]]}]},
  "tateyama-sanroku":{zoom:13,paths:[{type:"lift",name:"Chairlift preview",points:[[0,0],[.004,.005],[.009,.01],[.014,.014]]},{type:"lift",name:"Second lift preview",points:[[.014,.014],[.02,.009],[.026,.004]]},{type:"beginner",name:"Beginner-style run",points:[[.014,.014],[.011,.008],[.008,.002],[.004,-.004]]},{type:"intermediate",name:"Intermediate-style run",points:[[.026,.004],[.019,0],[.012,-.006],[.005,-.012]]},{type:"advanced",name:"Advanced-style run",points:[[.02,.009],[.014,.002],[.008,-.005],[.001,-.013]]}]}
};
function initAnimatedTrailMap(){
 const root=$("#animatedTrailMap"),select=$("#animatedResortSelect"),toggle=$("#liftAnimationToggle");if(!root||!select||!toggle)return;
 if(!window.L){root.innerHTML='<p class="activity-map-fallback">Map library could not load. Check your internet connection.</p>';return}
 state.animatedTrailMap=L.map(root,{scrollWheelZoom:true}).setView([36.699,137.831],13);
 L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{maxZoom:17,attribution:'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · Style: OpenTopoMap'}).addTo(state.animatedTrailMap);
 select.addEventListener("change",()=>drawAnimatedTrailMap(select.value));
 toggle.addEventListener("click",()=>{state.liftAnimationPaused=!state.liftAnimationPaused;toggle.textContent=state.liftAnimationPaused?"Play lift animation":"Pause lift animation"});
 drawAnimatedTrailMap(select.value);
}
function drawAnimatedTrailMap(id){
 const map=state.animatedTrailMap,r=state.resorts.find(x=>x.id===id),cfg=PILOT_TRAIL_MAPS[id];if(!map||!r||!cfg)return;
 if(state.liftAnimationTimer){clearInterval(state.liftAnimationTimer);state.liftAnimationTimer=null}
 state.liftAnimationMarkers.forEach(m=>map.removeLayer(m));state.liftAnimationMarkers=[];
 if(state.animatedTrailLayers)state.animatedTrailLayers.forEach(l=>map.removeLayer(l));state.animatedTrailLayers=[];
 const pointList=[];
 cfg.paths.forEach(path=>{
  const coords=path.points.map(([dy,dx])=>[r.lat+dy,r.lng+dx]);pointList.push(...coords);
  const isLift=path.type==="lift",color={beginner:"#45a66d",intermediate:"#e5a13a",advanced:"#d64f4f",lift:"#263f59"}[path.type];
  const line=L.polyline(coords,{color,weight:isLift?4:5,opacity:.88,dashArray:isLift?"8 7":null,lineCap:"round"}).addTo(map);
  line.bindTooltip(`${path.name} · schematic preview`,{sticky:true});state.animatedTrailLayers.push(line);
  if(isLift){const cabin=L.marker(coords[0],{icon:L.divIcon({className:"moving-lift-icon",html:'<span>🚡</span>',iconSize:[28,28],iconAnchor:[14,14]})}).addTo(map);state.liftAnimationMarkers.push(cabin);cabin._route=coords;cabin._progress=Math.random()*.4;}
 });
 const resortLabel=L.marker([r.lat,r.lng],{icon:L.divIcon({className:"pilot-resort-label",html:`<span>${escapeHTML(r.name)}</span>`,iconSize:[150,28],iconAnchor:[75,14]})}).addTo(map);state.animatedTrailLayers.push(resortLabel);
 map.setView([r.lat,r.lng],cfg.zoom,{animate:true});
 const bounds=L.latLngBounds(pointList);map.fitBounds(bounds.pad(.45),{maxZoom:cfg.zoom});setTimeout(()=>map.invalidateSize(),250);setTimeout(()=>map.invalidateSize(),900);
 state.liftAnimationPaused=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches||false;
 const btn=$("#liftAnimationToggle");btn.textContent=state.liftAnimationPaused?"Play lift animation":"Pause lift animation";
 state.liftAnimationTimer=setInterval(()=>{if(state.liftAnimationPaused)return;state.liftAnimationMarkers.forEach(marker=>{const route=marker._route;marker._progress=(marker._progress+.0035)%1;const scaled=marker._progress*(route.length-1),idx=Math.floor(scaled),f=scaled-idx,a=route[idx],b=route[Math.min(idx+1,route.length-1)];marker.setLatLng([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]);});},45);
}

function renderDataAudit(){
  const summary=$("#dataAuditSummary"),grid=$("#dataAuditGrid");if(!summary||!grid)return;
  const total=state.resorts.length;
  const withOfficial=state.resorts.filter(r=>/^https?:\/\//i.test(r.official||"")).length;
  const withStats=state.resorts.filter(r=>r.mountainStats&&Object.values(r.mountainStats).some(v=>typeof v==="number"&&v>0)).length;
  const fullyVerified=state.resorts.filter(r=>String(r.statsStatus||"").toLowerCase()==="verified").length;
  const reviewed=state.resorts.filter(r=>r.dataReviewed).length;
  const quality=state.resorts.filter(r=>r.dataQuality==="complete").length;
  summary.innerHTML=[[total,"RESORT PROFILES"],[withOfficial,"OFFICIAL LINKS"],[withStats,"PROFILES WITH STATS"],[fullyVerified,"FULLY VERIFIED STAT SETS"],[reviewed,"WITH REVIEW DATE"]].map(([n,l])=>`<article class="data-audit-metric"><b>${n}</b><span>${l}</span></article>`).join("");
  const sorted=[...state.resorts].sort((a,b)=>{
    const score=r=>(r.official?1:0)+(r.mountainStats?1:0)+(r.statsStatus==="verified"?2:0)+(r.dataReviewed?1:0)+(r.profileSources?.length?1:0);
    return score(a)-score(b)||a.name.localeCompare(b.name);
  });
  grid.innerHTML=sorted.map(r=>{
    const stats=r.mountainStats||{},numeric=Object.entries(stats).filter(([k,v])=>k!=="source"&&k!=="sourceName"&&k!=="sourceSeason"&&typeof v==="number"&&v>0).length;
    const stateLabel=r.statsStatus==="verified"?"Verified source set":r.statsStatus==="partially verified"?"Partially verified":"Not verified";
    const sourceCount=(r.profileSources||[]).length;
    return `<article class="data-audit-card"><div><span>${escapeHTML(r.prefecture)} · ${escapeHTML(r.area)}</span><b>${escapeHTML(r.name)}</b></div><div class="data-audit-tags"><span class="${r.official?"audit-good":"audit-missing"}">${r.official?"Official link present":"Official link missing"}</span><span class="${numeric?"audit-good":"audit-missing"}">${numeric} numeric stats</span><span class="${r.dataReviewed?"audit-good":"audit-missing"}">${r.dataReviewed?`Reviewed ${escapeHTML(r.dataReviewed)}`:"No review date"}</span></div><p>${escapeHTML(stateLabel)} · ${sourceCount} listed sources. ${escapeHTML(r.dataQuality||"quality not classified")} data record.</p><a href="${escapeHTML(r.official||"#")}" target="_blank" rel="noopener">${r.official?"Open official source ↗":"Official source unavailable"}</a></article>`;
  }).join("");
}

function renderLiftStatus(){
  const grid=$("#liftStatusGrid"), search=$("#statusSearch"), prefecture=$("#statusPrefecture");
  if(!grid||!search||!prefecture)return;
  const current= new Set([...prefecture.options].map(o=>o.value));
  [...new Set(state.resorts.map(r=>r.prefecture))].sort().forEach(name=>{if(!current.has(name)){const option=document.createElement("option");option.value=name;option.textContent=name;prefecture.append(option)}});
  const q=search.value.trim().toLowerCase(), pref=prefecture.value;
  const matches=state.resorts.filter(r=>(!pref||r.prefecture===pref)&&(!q||`${r.name} ${r.area} ${r.prefecture}`.toLowerCase().includes(q))).sort((a,b)=>a.prefecture.localeCompare(b.prefecture)||a.name.localeCompare(b.name));
  $("#statusCount").textContent=`${matches.length} of ${state.resorts.length} resorts`;
  grid.innerHTML=matches.map(r=>`<article class="lift-status-card"><div class="lift-status-card-top"><span>${escapeHTML(r.prefecture)} · ${escapeHTML(r.area)}</span><span class="status-unverified">CHECK OPERATOR</span></div><h3>${escapeHTML(r.name)}</h3><div class="lift-status-lines"><div><span>Lift operation</span><b>See official report</b></div><div><span>Trail / course status</span><b>See official report</b></div><div><span>Operating hours</span><b>Seasonal · confirm daily</b></div></div><div class="lift-status-actions"><a href="${escapeHTML(r.official||'#')}" target="_blank" rel="noopener">Official resort information ↗</a><button type="button" data-status-guide="${escapeHTML(r.id)}">Resort details</button></div></article>`).join("")||'<p class="lift-status-empty">No resorts match this search. Try another name or prefecture.</p>';
  grid.querySelectorAll("[data-status-guide]").forEach(button=>button.addEventListener("click",()=>{const resort=state.resorts.find(r=>r.id===button.dataset.statusGuide);if(resort)openModal(resort)}));
}

function openModal(r){
  $("#modalName").textContent=r.name;$("#modalLocation").textContent=`${r.area} · ${r.prefecture}`;$("#modalRegion").textContent=r.region.toUpperCase();
  $("#modalDescription").textContent=r.description;$("#modalPrefecture").textContent=r.prefecture;
  const modalPhoto=$("#modalPhotoFrame");if(modalPhoto)modalPhoto.innerHTML=photoMarkup(r,"modal");loadResortPhoto(r);
  $("#modalLevels").textContent=r.levels.join(" · ");$("#modalTags").textContent=r.tags.join(" · ");
  renderMountainStats(r);renderModalActivities(r);
  const courseCount=r.mountainStats?.courses;
  $("#modalTrailSummary").textContent=courseCount?`${courseCount} ski courses are listed in the available resort profile. Individual trail names, lengths and difficulty classifications should be checked against the latest operator trail map.`:"Individual trail names and course-by-course details are not yet verified in this guide. Use the resort-published trail map for the current layout.";
  const trailQuery=`${r.name} ${r.prefecture} official ski trail map piste map`;
  $("#modalTrailMap").href=r.trailMapUrl||`https://www.google.com/search?q=${encodeURIComponent(trailQuery)}`;
  $("#modalTrailMap").textContent=(r.trailMapLabel||"Search for official trail map")+" ↗";
  $("#modalOfficialTrail").href=r.official||"#";
  const operatingLink=$("#modalOperatingStatus");if(operatingLink)operatingLink.href=r.official||"#";
  $("#modalOfficial").href=r.official||"#";setupModalTripActions(r);$("#modalMap").onclick=()=>{closeModal();document.querySelector("#map-section").scrollIntoView({behavior:"smooth"});setTimeout(()=>focusMarker(r.id),450)};
  $("#resortModal").hidden=false;document.body.style.overflow="hidden";$("#modalClose").focus();
}
function closeModal(){$("#resortModal").hidden=true;document.body.style.overflow=""}
function initMap(){
  if(!window.L){$("#resortMap").innerHTML='<div style="padding:30px;color:#344b57">Map library could not load. Please check your internet connection.</div>';return}
  state.map=L.map("resortMap",{scrollWheelZoom:false}).setView([36.55,138.05],7);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(state.map);
  state.resorts.forEach(r=>{
    const marker=L.circleMarker([r.lat,r.lng],{radius:7,color:"#fff",weight:2,fillColor:"#e66d3e",fillOpacity:1}).addTo(state.map);
    marker.bindPopup(`<div class="map-popup"><b>${escapeHTML(r.name)}</b><span>${escapeHTML(r.area)}, ${escapeHTML(r.prefecture)}</span><br><a href="#" data-resort="${escapeHTML(r.id)}">Open resort guide ↗</a></div>`);
    marker.on("popupopen",e=>{const a=e.popup.getElement().querySelector("[data-resort]");a?.addEventListener("click",ev=>{ev.preventDefault();openModal(r)})});
    state.markers.set(r.id,marker);
  });
}
function initActivityMap(){
  const select=$("#activityMapFilter");
  if(!select)return;
  const activities=[...new Set(state.resorts.flatMap(r=>r.activities||[]))].sort();
  activities.forEach(a=>{const o=document.createElement("option");o.value=a;o.textContent=a;select.append(o)});
  if(!window.L){$("#activityMap").innerHTML='<div class="activity-map-fallback">The interactive map could not load. Please check your internet connection.</div>';return}
  state.activityMap=L.map("activityMap",{scrollWheelZoom:false}).setView([36.55,138.05],7);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(state.activityMap);
  state.resorts.forEach(r=>{
    const marker=L.circleMarker([r.lat,r.lng],{radius:7,color:"#fff",weight:2,fillColor:"#e66d3e",fillOpacity:1});
    marker.bindPopup(`<div class="map-popup"><b>${escapeHTML(r.name)}</b><span>${escapeHTML(r.area)}, ${escapeHTML(r.prefecture)}</span><br><a href="#" data-activity-resort="${escapeHTML(r.id)}">Open resort guide ↗</a></div>`);
    marker.on("popupopen",e=>{const a=e.popup.getElement().querySelector("[data-activity-resort]");a?.addEventListener("click",ev=>{ev.preventDefault();openModal(r)})});
    state.activityMarkers.set(r.id,marker);
  });
  select.addEventListener("change",()=>renderActivityMap(select.value));
  renderActivityMap("all");
}
function renderActivityMap(activity="all"){
  const matches=state.resorts.filter(r=>activity==="all"||(r.activities||[]).includes(activity));
  state.activityMarkers.forEach((marker,id)=>{
    const r=state.resorts.find(x=>x.id===id),show=activity==="all"||(r.activities||[]).includes(activity);
    if(show){if(!state.activityMap.hasLayer(marker))marker.addTo(state.activityMap)}else if(state.activityMap.hasLayer(marker))state.activityMap.removeLayer(marker);
  });
  $("#activityMapCount").textContent=`${matches.length} ${matches.length===1?"destination":"destinations"} ${activity==="all"?"listed":`with ${activity.toLowerCase()} listed`}`;
  $("#activityMapList").innerHTML=matches.map(r=>`<button type="button" class="activity-map-result" data-activity-open="${escapeHTML(r.id)}"><b>${escapeHTML(r.name)}</b><span>${escapeHTML(r.area)} · ${escapeHTML(r.prefecture)}</span></button>`).join("")||'<p class="activity-map-empty">No destinations currently list this activity in the guide.</p>';
  $("#activityMapList").querySelectorAll("[data-activity-open]").forEach(b=>b.addEventListener("click",()=>{const r=state.resorts.find(x=>x.id===b.dataset.activityOpen);if(!r)return;state.activityMap.setView([r.lat,r.lng],10,{animate:true});state.activityMarkers.get(r.id)?.openPopup()}));
  if(matches.length){const bounds=L.latLngBounds(matches.map(r=>[r.lat,r.lng]));state.activityMap.fitBounds(bounds.pad(.12),{maxZoom:8})}
}
function focusMarker(id){const m=state.markers.get(id);if(m){state.map.setView(m.getLatLng(),10,{animate:true});m.openPopup()}}

const weatherCodeLabel = code => {
  if(code===0)return "Clear sky"; if([1,2,3].includes(code))return "Partly cloudy";
  if([45,48].includes(code))return "Fog"; if([51,53,55,56,57].includes(code))return "Drizzle / freezing drizzle";
  if([61,63,65,66,67,80,81,82].includes(code))return "Rain / showers";
  if([71,73,75,77,85,86].includes(code))return "Snow / snow showers";
  if([95,96,99].includes(code))return "Thunderstorm"; return "Mixed conditions";
};
const weatherIcon = code => [71,73,75,77,85,86].includes(code)?"❄":([61,63,65,66,67,80,81,82].includes(code)?"🌧":([1,2,3].includes(code)?"☁":"☀"));
const weatherMotionClass = code => {
  if([71,73,75,77,85,86].includes(code))return "motion-snow";
  if([61,63,65,66,67,80,81,82].includes(code))return "motion-rain";
  if([95,96,99].includes(code))return "motion-storm";
  if([45,48].includes(code))return "motion-fog";
  if([1,2,3,51,53,55,56,57].includes(code))return "motion-cloud";
  return "motion-sun";
};
const weatherMotionMarkup = (code,kind="forecast") => `<span class="weather-motion ${kind} ${weatherMotionClass(code)}" aria-hidden="true"><i></i><i></i><i></i></span>`;
function dateLabel(iso,opts={weekday:"short",month:"short",day:"numeric"}){return new Date(iso+"T12:00:00").toLocaleDateString("en-US",opts)}
function initWeatherPicker(){
  const sel=$("#weatherResort");state.resorts.forEach(r=>{const o=document.createElement("option");o.value=r.id;o.textContent=`${r.name} — ${r.prefecture}`;sel.append(o)});
  const preferred=state.resorts.find(r=>r.prefecture==="Toyama")||state.resorts[0];state.weatherResortId=preferred?.id;sel.value=state.weatherResortId||"";
  sel.addEventListener("change",()=>{state.weatherResortId=sel.value;loadWeather()});
  $("#refreshWeather").addEventListener("click",()=>loadWeather(true));
  loadWeather();
}
async function loadWeather(force=false){
  const r=state.resorts.find(x=>x.id===state.weatherResortId);if(!r)return;
  const status=$("#weatherStatus");status.textContent=`Fetching forecast for ${r.name}…`;
  $("#weatherCurrent").innerHTML="";$("#snowfallSummary").innerHTML="";$("#hourlyWeatherGrid").innerHTML="";$("#forecastGrid").innerHTML="";
  if(!force&&state.weatherCache.has(r.id)){renderWeather(r,state.weatherCache.get(r.id));return}
  const params=new URLSearchParams({
    latitude:r.lat,longitude:r.lng,timezone:"Asia/Tokyo",forecast_days:"7",
    current:"temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,snowfall,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m",
    hourly:"snow_depth,snowfall,temperature_2m,precipitation_probability,wind_speed_10m,wind_gusts_10m,weather_code,freezing_level_height",
    daily:"weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max"
  });
  try{
    const response=await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
    if(!response.ok)throw new Error(`Weather service returned ${response.status}`);
    const data=await response.json();state.weatherCache.set(r.id,data);renderWeather(r,data);
  }catch(err){
    status.innerHTML=`Forecast unavailable right now. Please retry or check <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>. <span>${escapeHTML(err.message)}</span>`;
  }
}
function renderWeather(r,d){
  const c=d.current||{},daily=d.daily||{},hourly=d.hourly||{};
  const snowDepthSeries=(hourly.snow_depth||[]).filter(v=>v!==null);
  const modelDepth=snowDepthSeries.length?snowDepthSeries[0]*100:null;
  const code=c.weather_code??-1;
  const times=hourly.time||[],snowSeries=hourly.snowfall||[];
  let currentIndex=times.findIndex(t=>t>=String(c.time||""));if(currentIndex<0)currentIndex=0;
  const snowTotal=(hours)=>snowSeries.slice(currentIndex, currentIndex+hours).reduce((sum,v)=>sum+(Number(v)||0),0);
  const sum24=snowTotal(24),sum48=snowTotal(48),sum72=snowTotal(72);
  const updated=c.time?new Date(c.time).toLocaleString("en-US",{timeZone:"Asia/Tokyo",dateStyle:"medium",timeStyle:"short"}):new Date().toLocaleString("en-US",{timeZone:"Asia/Tokyo",dateStyle:"medium",timeStyle:"short"});
  const windDirection=c.wind_direction_10m==null?"":` · ${Math.round(c.wind_direction_10m)}°`;
  $("#weatherStatus").textContent=`${r.name} · Model update ${updated} JST · Forecast point elevation ${d.elevation??"—"} m`;
  $("#weatherCurrent").innerHTML=`
    <div class="current-weather-main"><div class="current-weather-icon weather-icon-stage ${weatherMotionClass(code)}">${weatherMotionMarkup(code,"current")}<span class="weather-glyph">${weatherIcon(code)}</span></div><div><span class="weather-small-label">CURRENT MODEL CONDITIONS</span><strong>${c.temperature_2m??"—"}°C</strong><span>${weatherCodeLabel(code)}</span></div></div>
    <div class="weather-metric"><span>FEELS LIKE</span><b>${c.apparent_temperature??"—"}°C</b></div>
    <div class="weather-metric"><span>WIND</span><b>${c.wind_speed_10m??"—"} km/h${windDirection}</b></div>
    <div class="weather-metric"><span>WIND GUSTS</span><b>${c.wind_gusts_10m??"—"} km/h</b></div>
    <div class="weather-metric"><span>HUMIDITY</span><b>${c.relative_humidity_2m??"—"}%</b></div>
    <div class="weather-metric"><span>MODEL SNOW DEPTH</span><b>${modelDepth===null?"—":modelDepth.toFixed(0)+" cm"}</b></div>
    <div class="weather-metric"><span>PRECIPITATION NOW</span><b>${c.precipitation??"—"} mm</b></div>`;
  $("#snowfallSummary").innerHTML=[ ["NEXT 24 HOURS",sum24],["NEXT 48 HOURS",sum48],["NEXT 72 HOURS",sum72] ].map(([label,value])=>`<div class="snowfall-stat"><span>${label}</span><b>${value.toFixed(1)} <small>cm</small></b><em>Modelled snowfall</em></div>`).join("");
  const hours=times.slice(currentIndex,currentIndex+24);
  const peak=Math.max(1,...snowSeries.slice(currentIndex,currentIndex+24).map(v=>Number(v)||0));
  $("#hourlyWeatherGrid").innerHTML=hours.map((time,j)=>{
    const i=currentIndex+j,snow=Number(snowSeries[i]||0),temp=hourly.temperature_2m?.[i],wind=hourly.wind_speed_10m?.[i],gust=hourly.wind_gusts_10m?.[i],pop=hourly.precipitation_probability?.[i],freeze=hourly.freezing_level_height?.[i],wcode=hourly.weather_code?.[i]??-1;
    return `<div class="hourly-weather-item"><span class="hourly-time">${new Date(time).toLocaleTimeString("en-US",{timeZone:"Asia/Tokyo",hour:"numeric",hour12:false})}:00</span><span class="hourly-icon">${weatherIcon(wcode)}</span><b>${temp??"—"}°</b><div class="hourly-snow-bar"><i style="height:${Math.max(snow>0?5:0,(snow/peak)*100)}%"></i></div><span class="hourly-snow">${snow.toFixed(1)} cm</span><span class="hourly-detail">Wind ${wind??"—"} · gust ${gust??"—"}</span><span class="hourly-detail">Precip. ${pop??"—"}%</span><span class="hourly-detail">Freezing level ${freeze==null?"—":Math.round(freeze).toLocaleString()+" m"}</span></div>`;
  }).join("")||'<p class="hourly-empty">Hourly forecast is not available for this location.</p>';
  const dates=daily.time||[];
  $("#forecastGrid").innerHTML=dates.map((day,i)=>{
    const snow=Number(daily.snowfall_sum?.[i]||0),max=daily.temperature_2m_max?.[i],min=daily.temperature_2m_min?.[i],wind=daily.wind_speed_10m_max?.[i],gust=daily.wind_gusts_10m_max?.[i],pop=daily.precipitation_probability_max?.[i],wcode=daily.weather_code?.[i]??-1;
    return `<article class="forecast-day"><span class="forecast-date">${i===0?"TODAY":dateLabel(day,{weekday:"short",month:"short",day:"numeric"}).toUpperCase()}</span><span class="forecast-icon weather-icon-stage ${weatherMotionClass(wcode)}">${weatherMotionMarkup(wcode)}<span class="weather-glyph">${weatherIcon(wcode)}</span></span><b class="forecast-condition">${weatherCodeLabel(wcode)}</b><span class="forecast-temp">${max??"—"}° <small>/ ${min??"—"}°C</small></span><div class="forecast-data"><span>❄ Snow</span><b>${snow.toFixed(1)} cm</b></div><div class="forecast-data"><span>☂ Precip.</span><b>${pop??"—"}%</b></div><div class="forecast-data"><span>↗ Wind / gust</span><b>${wind??"—"} / ${gust??"—"}</b></div></article>`;
  }).join("");
}
function toggleCompare(id){
  if(state.compareIds.includes(id))state.compareIds=state.compareIds.filter(x=>x!==id);
  else if(state.compareIds.length<4)state.compareIds.push(id);
  else {alert("You can compare up to four resorts at a time.");return}
  renderCards();renderCompare();
}
function renderCompare(){
  $("#compareCount").textContent=`${state.compareIds.length} of 4 resorts selected`;
  const selected=state.compareIds.map(id=>state.resorts.find(r=>r.id===id)).filter(Boolean);
  if(!selected.length){$("#compareTableWrap").innerHTML='<div class="compare-empty">Choose resorts using the “Add to compare” controls on resort cards.</div>';return}
  const rows=[["Resort",r=>r.name],["Prefecture",r=>r.prefecture],["Area",r=>r.area],["Region",r=>r.region],["Tags",r=>(r.tags||[]).join(" · ")||"Not recorded"],["Riding levels",r=>r.levels.join(" · ")],["Summit elevation",r=>r.mountainStats?.summitElevationM?`${r.mountainStats.summitElevationM} m`:"Not verified"],["Base elevation",r=>r.mountainStats?.baseElevationM?`${r.mountainStats.baseElevationM} m`:"Not verified"],["Vertical drop",r=>r.mountainStats?.verticalDropM?`${r.mountainStats.verticalDropM} m`:"Not verified"],["Longest run",r=>r.mountainStats?.longestRunM?`${r.mountainStats.longestRunM} m`:"Not verified"],["Total course count",r=>r.mountainStats?.courses??"Not verified"],["Courses",r=>r.mountainStats?.courses??"Not verified"],["Lifts",r=>r.mountainStats?.lifts??"Not verified"],["Max gradient",r=>r.mountainStats?.maxGradientDeg?`${r.mountainStats.maxGradientDeg}°`:"Not verified"],["Course difficulty",r=>r.courseDifficulty?`Beginner ${r.courseDifficulty.beginner}% · Intermediate ${r.courseDifficulty.intermediate}% · Advanced ${r.courseDifficulty.advanced}%`:"Not verified"],["Winter activities",r=>(r.activities||[]).join(" · ")],["Additional verified highlights",r=>(r.knownHighlights||[]).join(" · ")||"Not verified"],["Data source",r=>r.mountainStats?.source?`<a href="${escapeHTML(r.mountainStats.source)}" target="_blank" rel="noopener">View source ↗</a>`:"Not yet sourced"],["Official site",r=>`<a href="${escapeHTML(r.official)}" target="_blank" rel="noopener">Visit website ↗</a>`]]
  $("#compareTableWrap").innerHTML=`<table class="compare-table"><thead><tr><th>COMPARE</th>${selected.map(r=>`<th>${escapeHTML(r.name)}<button class="remove-compare" data-remove="${r.id}" aria-label="Remove ${escapeHTML(r.name)}">×</button></th>`).join("")}</tr></thead><tbody>${rows.slice(1).map(([label,get])=>`<tr><th>${label}</th>${selected.map(r=>`<td>${get(r)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  $("#compareTableWrap").querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>toggleCompare(b.dataset.remove)));
}
function recommendationScore(r,level,style,region){
  let score=0, reasons=[];
  if(level!=="any"){
    if((r.levels||[]).includes(level)){score+=4;reasons.push(`${level} terrain listed`)}
    else if((r.levels||[]).length){score-=1}
  }
  if(style!=="any"){
    const values=[...(r.tags||[]),...(r.activities||[]),...(r.knownHighlights||[])].map(x=>String(x).toLowerCase());
    const aliases={Family:["family","kids","children"],Snowboard:["snowboard","snowboarding"],"Night skiing":["night skiing","night"],Freeride:["freeride","powder","backcountry"],Sightseeing:["sightseeing","scenic","view","panorama"]};
    const hits=(aliases[style]||[style.toLowerCase()]).filter(k=>values.some(v=>v.includes(k)));
    if(hits.length){score+=4;reasons.push(`${style} feature recorded`)}
  }
  if(region!=="any"){
    if(r.region===region){score+=3;reasons.push(`${region} location`)}else score-=2;
  }
  if(r.mountainStats?.verticalDropM){score+=1;reasons.push("vertical-drop data available")}
  if(r.courseDifficulty){score+=1;reasons.push("course mix data available")}
  return {score,reasons};
}
function renderRecommendations(){
  const level=$("#recommendLevel")?.value||"any",style=$("#recommendStyle")?.value||"any",region=$("#recommendRegion")?.value||"any";
  const ranked=state.resorts.map(r=>({r,...recommendationScore(r,level,style,region)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.r.name.localeCompare(b.r.name)).slice(0,6);
  const root=$("#recommendationResults"); if(!root)return;
  if(!ranked.length){root.innerHTML='<p>No clear matches in the currently recorded directory data. Try broader preferences.</p>';return}
  root.innerHTML=ranked.map(({r,score,reasons})=>`<article class="recommendation-card"><div><span class="recommendation-region">${escapeHTML(r.prefecture)} · ${escapeHTML(r.region)}</span><h4>${escapeHTML(r.name)}</h4><p>${reasons.length?reasons.map(escapeHTML).join(" · "):"General directory match"}</p></div><div class="recommendation-actions"><span class="match-score">${score} match points</span><button type="button" class="compare-add" data-rec-compare="${escapeHTML(r.id)}">＋ Compare</button><button type="button" class="text-button" data-rec-open="${escapeHTML(r.id)}">View profile ↗</button></div></article>`).join("");
  root.querySelectorAll("[data-rec-compare]").forEach(b=>b.addEventListener("click",()=>{const id=b.dataset.recCompare;if(!state.compareIds.includes(id))toggleCompare(id)}));
  root.querySelectorAll("[data-rec-open]").forEach(b=>b.addEventListener("click",()=>{const r=state.resorts.find(x=>x.id===b.dataset.recOpen);if(r)openModal(r)}));
}

function webcamCacheUrl(url, bucket){
  if(!url)return '';
  const join=url.includes('?')?'&':'?';
  return `${url}${join}cjsnow=${bucket}`;
}
function webcamVideoId(url){
  try{const u=new URL(url);if(u.hostname.includes('youtube.com'))return u.searchParams.get('v');if(u.hostname==='youtu.be')return u.pathname.slice(1)}catch(e){}
  return null;
}
function webcamPreviewMarkup(c,idx){
  const videoId=webcamVideoId(c.url);
  const refresh=Math.max(30,Number(c.previewRefreshSeconds)||(videoId?120:60));
  let previewUrl=c.previewUrl|| (videoId?`https://i.ytimg.com/vi/${videoId}/hqdefault_live.jpg`:null);
  if(!previewUrl){
    return `<div class="webcam-preview webcam-preview-empty"><div class="webcam-preview-empty-icon">◉</div><div><strong>Preview hosted by camera provider</strong><span>This source does not expose a reusable still image. Use the original or alternative viewer.</span></div><span class="webcam-preview-tag">EXTERNAL VIEWER</span></div>`;
  }
  const bucket=Math.floor(Date.now()/(refresh*1000));
  const kind=videoId?'youtube':'still';
  const kicker=videoId?'YOUTUBE CAMERA FRAME':'LIVE CAMERA STILL';
  const play=videoId?`<button type="button" class="webcam-play-btn" data-webcam-play="${idx}" data-video-id="${escapeHTML(videoId)}">▶ Play live feed</button>`:'';
  return `<div class="webcam-preview webcam-preview-${kind}" data-preview-kind="${kind}"><img class="webcam-preview-image" src="${escapeHTML(webcamCacheUrl(previewUrl,bucket))}" data-preview-src="${escapeHTML(previewUrl)}" data-preview-refresh="${refresh}" loading="lazy" decoding="async" alt="${escapeHTML(c.label)} live camera preview"/><span class="webcam-preview-tag">${kicker}</span><span class="webcam-preview-unavailable" hidden>Preview is unavailable right now</span>${play}</div>`;
}
function startWebcamPreviewRefresh(){
  if(window.__cjsnowWebcamRefresh)return;
  window.__cjsnowWebcamRefresh=setInterval(()=>{
    if(document.hidden)return;
    document.querySelectorAll('#webcamGrid img[data-preview-src]').forEach(img=>{
      const seconds=Math.max(30,Number(img.dataset.previewRefresh)||60);
      const bucket=Math.floor(Date.now()/(seconds*1000));
      img.src=webcamCacheUrl(img.dataset.previewSrc,bucket);
    });
  },30000);
}
function renderWebcams(){
  const grid=$("#webcamGrid"),search=$("#webcamSearch"),pref=$("#webcamPrefecture");if(!grid)return;
  if(pref){const existing=new Set([...pref.options].map(o=>o.value));[...new Set(state.resorts.map(r=>r.prefecture))].sort().forEach(name=>{if(!existing.has(name)){const o=document.createElement("option");o.value=name;o.textContent=name;pref.append(o)}})}
  const q=(search?.value||"").trim().toLowerCase(),p=pref?.value||"";
  const resorts=state.resorts.filter(r=>(!p||r.prefecture===p)&&(!q||`${r.name} ${r.area} ${r.prefecture}`.toLowerCase().includes(q))).sort((a,b)=>a.prefecture.localeCompare(b.prefecture)||a.name.localeCompare(b.name));
  const rows=resorts.flatMap(r=>(r.webcams||[]).map(c=>({r,c}))).filter(x=>x.c&&x.c.url);
  const resortCount=new Set(rows.map(x=>x.r.id)).size;
  const previewCount=rows.filter(({c})=>c.previewUrl||webcamVideoId(c.url)).length;
  const count=$("#webcamCount");if(count)count.textContent=`${rows.length} camera links · ${resortCount} resorts · ${previewCount} preview images`;
  const cards=rows.map(({r,c},idx)=>{
    const preview=webcamPreviewMarkup(c,idx);
    const viewer=c.viewerUrl?`<a class="webcam-alternative-link" href="${escapeHTML(c.viewerUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(c.viewerLabel||'Alternative camera viewer')} ↗</a>`:'';
    const description=(c.previewUrl||webcamVideoId(c.url))
      ? `${escapeHTML(c.previewSourceLabel||(webcamVideoId(c.url)?'YouTube live camera thumbnail':'Original camera still'))} · Preview refreshes automatically; feed availability may change.`
      : `The operator hosts this camera on its own viewer. This guide links to the original source rather than copying a restricted feed.`;
    return `<article class="webcam-card webcam-live-card">${preview}<div class="webcam-card-body"><span>${escapeHTML(r.prefecture.toUpperCase())} · ${escapeHTML(r.area)}</span><h3>${escapeHTML(r.name)}</h3><p class="webcam-camera-label">${escapeHTML(c.label)}</p><p>${description}</p><div class="webcam-card-actions"><a class="webcam-open-link" href="${escapeHTML(c.url)}" target="_blank" rel="noopener noreferrer">Open original camera ↗</a>${viewer}</div></div></article>`;
  }).join("");
  const unmatched=resorts.filter(r=>!(r.webcams||[]).some(c=>c&&c.url)).map(r=>`<article class="webcam-card webcam-unlisted-card"><div class="webcam-preview webcam-preview-empty"><div class="webcam-preview-empty-icon">⌖</div><div><strong>No camera link found</strong><span>No matching camera source has been confirmed for this resort yet.</span></div></div><div class="webcam-card-body"><span>${escapeHTML(r.prefecture.toUpperCase())} · ${escapeHTML(r.area)}</span><h3>${escapeHTML(r.name)}</h3><p>No confirmed camera link is currently listed for this resort.</p><a class="webcam-open-link" href="${escapeHTML(r.official||'#')}" target="_blank" rel="noopener noreferrer">Check official resort site ↗</a></div></article>`).join("");
  grid.innerHTML=cards+unmatched||'<p class="lift-status-empty">No resorts match this search.</p>';
  grid.querySelectorAll('.webcam-preview-image').forEach(img=>img.addEventListener('error',()=>{
    img.hidden=true;
    const wrap=img.closest('.webcam-preview');
    if(wrap){wrap.classList.add('webcam-preview-failed');const note=wrap.querySelector('.webcam-preview-unavailable');if(note)note.hidden=false;}
  },{once:true}));
  grid.querySelectorAll('[data-webcam-play]').forEach(button=>button.addEventListener('click',()=>{
    const id=button.dataset.videoId,wrap=button.closest('.webcam-preview');if(!id||!wrap)return;
    const frame=document.createElement('iframe');
    frame.className='webcam-video-frame';
    frame.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&mute=1&controls=1&rel=0`;
    frame.title='Live ski resort camera';
    frame.loading='lazy';
    frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    wrap.replaceChildren(frame);
  }));
  startWebcamPreviewRefresh();
}

function loadFavourites(){
  try{const stored=JSON.parse(localStorage.getItem("cjsnow-favourites")||"[]");state.favourites=new Set(Array.isArray(stored)?stored:[])}
  catch(e){state.favourites=new Set()}
}
function persistFavourites(){
  try{localStorage.setItem("cjsnow-favourites",JSON.stringify([...state.favourites]))}
  catch(e){$("#plannerFeedback")&&( $("#plannerFeedback").textContent="Browser storage is unavailable. Saved resorts may not persist after closing this tab.");}
}
function toggleFavourite(id){
  if(state.favourites.has(id))state.favourites.delete(id);else state.favourites.add(id);
  persistFavourites();renderCards();renderFavourites();
  const r=state.resorts.find(x=>x.id===id);
  if(r&&$("#modalName").textContent===r.name)updateModalSaveButton(r);
}
function updateModalSaveButton(r){
  const b=$("#modalSave");if(!b)return;
  b.textContent=state.favourites.has(r.id)?"★ Saved to favourites":"☆ Save resort";
  b.onclick=()=>toggleFavourite(r.id);
}
function renderFavourites(){
  const grid=$("#favouritesGrid");if(!grid)return;
  const saved=state.resorts.filter(r=>state.favourites.has(r.id));
  if(!saved.length){grid.innerHTML='<div class="favourites-empty">No saved resorts yet. Select the ☆ on any resort card to build your shortlist.</div>';return}
  grid.innerHTML=saved.map(r=>`<article class="saved-card"><div><span>${escapeHTML(r.prefecture.toUpperCase())} · ${escapeHTML(r.area)}</span><b>${escapeHTML(r.name)}</b></div><button data-open-saved="${escapeHTML(r.id)}">View ↗</button><button data-remove-saved="${escapeHTML(r.id)}" aria-label="Remove ${escapeHTML(r.name)}">×</button></article>`).join("");
  grid.querySelectorAll("[data-open-saved]").forEach(b=>b.addEventListener("click",()=>openModal(state.resorts.find(r=>r.id===b.dataset.openSaved))));
  grid.querySelectorAll("[data-remove-saved]").forEach(b=>b.addEventListener("click",()=>toggleFavourite(b.dataset.removeSaved)));
}
function initTripPlanner(){
  const sel=$("#tripResort");state.resorts.forEach(r=>{const o=document.createElement("option");o.value=r.id;o.textContent=`${r.name} — ${r.prefecture}`;sel.append(o)});
  const first=state.resorts.find(r=>r.prefecture==="Toyama")||state.resorts[0];state.tripResortId=first?.id;sel.value=state.tripResortId||"";
  sel.addEventListener("change",()=>state.tripResortId=sel.value);
  $("#tripOrigin").addEventListener("input",e=>state.tripOrigin=e.target.value);
  $("#routeButton").addEventListener("click",()=>openRoute());
  $("#nearbyStayButton").addEventListener("click",()=>openStays());
  $("#useLocation").addEventListener("click",()=>getCurrentLocation());
  document.querySelectorAll("[data-nearby]").forEach(b=>b.addEventListener("click",()=>openNearby(b.dataset.nearby)));
  $("#copyTripPlan").addEventListener("click",copyTripPlan);
}
function renderSmartTripMatches(){
  const root=$("#smartTripResults");if(!root)return;
  const level=$("#tripSkill")?.value||"any",style=$("#tripStyle")?.value||"any",date=$("#tripDate")?.value||"";
  const ranked=state.resorts.map(r=>{
    const match=recommendationScore(r,level,style,"any");
    const statCount=Object.entries(r.mountainStats||{}).filter(([k,v])=>k!=="source"&&k!=="sourceName"&&k!=="sourceSeason"&&typeof v==="number"&&v>0).length;
    const confidence=(r.official?1:0)+(r.dataReviewed?1:0)+(statCount?1:0)+(r.profileSources?.length?1:0);
    return {r,score:match.score,confidence,reasons:match.reasons};
  }).filter(x=>x.score>=0).sort((a,b)=>b.score-a.score||b.confidence-a.confidence||a.r.name.localeCompare(b.r.name)).slice(0,5);
  const when=date?new Date(date+"T12:00:00").toLocaleDateString("en-US",{year:"numeric",month:"short",day:"numeric"}):"your selected date";
  root.innerHTML=`<div class="smart-trip-heading">Directory matches for ${escapeHTML(when)} <small>Ranked by recorded riding preferences and profile information — not a live snow or opening-status guarantee.</small></div>`+ranked.map(({r,score,confidence,reasons})=>`<article class="smart-trip-card"><div><b>${escapeHTML(r.name)}</b><span>${escapeHTML(r.area)} · ${escapeHTML(r.prefecture)}</span><small>${reasons.length?reasons.map(escapeHTML).join(" · "):"General match"}</small></div><div><span>${score} preference points</span><small>${confidence}/4 profile signals</small><button type="button" data-smart-select="${escapeHTML(r.id)}">Use this resort</button></div></article>`).join("");
  root.querySelectorAll("[data-smart-select]").forEach(b=>b.addEventListener("click",()=>{const sel=$("#tripResort");if(sel){sel.value=b.dataset.smartSelect;state.tripResortId=sel.value;$("#plannerFeedback").textContent="Destination updated. Check the selected resort's official operating report and forecast before travel.";sel.scrollIntoView({behavior:"smooth",block:"center"})}}));
}

function selectedTripResort(){return state.resorts.find(r=>r.id===state.tripResortId)}
function openRoute(originOverride=null){
  const r=selectedTripResort();if(!r)return;
  const origin=originOverride||$("#tripOrigin").value.trim();
  if(!origin){$("#plannerFeedback").textContent="Enter a starting point or use “Use my current location” first.";return}
  const destination=`${r.name}, ${r.area}, ${r.prefecture}, Japan`;
  const mode=$("#tripTravelMode")?.value||"driving";
  const url=`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=${encodeURIComponent(mode)}`;
  const modeLabel=({driving:"driving",transit:"public-transport",walking:"walking",bicycling:"cycling"})[mode]||mode;
  $("#plannerFeedback").textContent=`Opening ${modeLabel} directions to ${r.name}. Check winter road conditions, timetables and local restrictions before departure.`;
  window.open(url,"_blank","noopener");
}
function openStays(){
  const r=selectedTripResort();if(!r)return;
  const query=`hotels ryokan minshuku near ${r.name} ${r.area} ${r.prefecture} Japan`;
  const url=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  $("#plannerFeedback").textContent=`Opening nearby accommodation search for ${r.name}. Confirm availability and winter access with each property.`;
  window.open(url,"_blank","noopener");
}
function openNearby(kind){
  const r=selectedTripResort();if(!r)return;
  const destination=`${r.name}, ${r.area}, ${r.prefecture}, Japan`;
  const query=`${kind} near ${destination}`;
  const url=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  $("#plannerFeedback").textContent=`Opening a map search for ${kind} near ${r.name}. Check current opening hours, access and availability directly.`;
  window.open(url,"_blank","noopener");
}
async function copyTripPlan(){
  const r=selectedTripResort();if(!r)return;
  const origin=$("#tripOrigin").value.trim()||"Starting point not set";
  const mode=$("#tripTravelMode")?.selectedOptions[0]?.textContent||"Driving · car";
  const destination=`${r.name}, ${r.area}, ${r.prefecture}, Japan`;
  const route=origin==="Starting point not set"?"Add a starting point to create directions.":`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=${encodeURIComponent($("#tripTravelMode").value)}`;
  const details=`CENTRAL JAPAN SNOW GUIDE — TRIP PLAN
Destination: ${destination}
From: ${origin}
Travel mode: ${mode}
Directions: ${route}
Nearby accommodation: https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`hotels ryokan minshuku near ${destination}`)}
Reminder: Confirm resort operation, winter road conditions, parking and transport schedules before departure.`;
  const feedback=$("#tripPlanFeedback");
  try{await navigator.clipboard.writeText(details);feedback.textContent="Trip details copied. Paste them into a message or notes."}
  catch(e){feedback.textContent="Clipboard access is unavailable. Use the route and nearby-place links instead."}
}
function getCurrentLocation(){
  const feedback=$("#plannerFeedback");
  if(!navigator.geolocation){feedback.textContent="Your browser does not support location sharing. Enter a town or station instead.";return}
  feedback.textContent="Requesting your location permission…";
  navigator.geolocation.getCurrentPosition(pos=>{
    const origin=`${pos.coords.latitude},${pos.coords.longitude}`;
    $("#tripOrigin").value=origin;state.tripOrigin=origin;
    feedback.textContent="Location found. Opening your route…";openRoute(origin);
  },err=>{
    feedback.textContent=err.code===1?"Location permission was denied. Enter a town, station or address instead.":"Could not determine your location. Check device location settings or enter a starting point manually.";
  },{enableHighAccuracy:false,timeout:12000,maximumAge:300000});
}
function setupModalTripActions(r){
  const destination=`${r.name}, ${r.area}, ${r.prefecture}, Japan`;
  $("#modalDirections").href=`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}&travelmode=driving`;
  $("#modalStay").href=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`hotels ryokan minshuku near ${destination}`)}`;
  updateModalSaveButton(r);
}

function wireEvents(){
  $("#statusSearch")?.addEventListener("input",renderLiftStatus);$("#statusPrefecture")?.addEventListener("change",renderLiftStatus);
  $("#webcamSearch")?.addEventListener("input",renderWebcams);$("#webcamPrefecture")?.addEventListener("change",renderWebcams);
  $("#smartTripMatch")?.addEventListener("click",renderSmartTripMatches);
  $("#trailSearch")?.addEventListener("input",renderTrailLibrary);$("#trailPrefecture")?.addEventListener("change",renderTrailLibrary);
  $("#searchInput").addEventListener("input",applyFilters);$("#prefectureFilter").addEventListener("change",applyFilters);$("#levelFilter").addEventListener("change",applyFilters);$("#searchButton").addEventListener("click",()=>{applyFilters();$("#resorts").scrollIntoView({behavior:"smooth"})});
  $("#quickFilters").addEventListener("click",e=>{const b=e.target.closest("[data-quick]");if(!b)return;state.quick=b.dataset.quick;document.querySelectorAll("[data-quick]").forEach(x=>x.classList.toggle("active",x===b));applyFilters()});
  $("#activityFilters").addEventListener("click",e=>{const b=e.target.closest("[data-activity]");if(!b)return;state.activityFilter=b.dataset.activity;$("#activityMapFilter").value=state.activityFilter;renderActivityMap(state.activityFilter);document.querySelectorAll("[data-activity]").forEach(x=>x.classList.toggle("active",x===b));state.quick="all";document.querySelectorAll("[data-quick]").forEach(x=>x.classList.toggle("active",x.dataset.quick==="all"));applyFilters();$("#resorts").scrollIntoView({behavior:"smooth"});});
  $("#showMore").addEventListener("click",()=>{state.visible+=9;renderCards()});
  $("#clearFilters").addEventListener("click",()=>{$("#searchInput").value="";$("#prefectureFilter").value="";$("#levelFilter").value="";state.quick="all";state.activityFilter="all";$("#activityMapFilter").value="all";renderActivityMap("all");document.querySelectorAll("[data-activity]").forEach(x=>x.classList.toggle("active",x.dataset.activity==="all"));document.querySelectorAll("[data-quick]").forEach(x=>x.classList.toggle("active",x.dataset.quick==="all"));applyFilters()});
  $("#modalClose").addEventListener("click",closeModal);$("#resortModal").addEventListener("click",e=>{if(e.target===$("#resortModal"))closeModal()});document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
  document.querySelectorAll("[data-region]").forEach(b=>b.addEventListener("click",()=>{state.quick=b.dataset.region;document.querySelectorAll("[data-quick]").forEach(x=>x.classList.toggle("active",x.dataset.quick===state.quick));applyFilters();$("#resorts").scrollIntoView({behavior:"smooth"})}));
  $("#menuToggle").addEventListener("click",()=>{const open=$("#mainNav").classList.toggle("open");$("#menuToggle").setAttribute("aria-expanded",String(open))});
  document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>{$("#mainNav").classList.remove("open");$("#menuToggle").setAttribute("aria-expanded","false")}));
  $("#clearCompare").addEventListener("click",()=>{state.compareIds=[];renderCards();renderCompare()});
  $("#getRecommendations")?.addEventListener("click",renderRecommendations);
}

// PHASE 4 — installable app, offline shell, trip checklist and shortlist portability.
const CHECKLIST_KEY = "cjsnow-trip-checklist";
let deferredInstallPrompt = null;

function updateConnectionStatus() {
  const online = navigator.onLine;
  const wrap = $("#connectionStatus"), text = $("#connectionText");
  if (!wrap || !text) return;
  wrap.classList.toggle("is-offline", !online);
  text.textContent = online
    ? "Online · forecasts and external mountain reports available"
    : "Offline · resort directory and saved checklist remain available";
}
function setupInstallPrompt() {
  const button = $("#installApp");
  if (!button) return;
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault(); deferredInstallPrompt = event; button.hidden = false;
  });
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null; button.hidden = true;
    $("#connectionText").textContent = "Guide installed on this device";
  });
  button.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null; button.hidden = true;
  });
}
function registerOfflineSupport() {
  if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(error => console.warn("Offline support could not be registered:", error));
  });
}
function setupTripChecklist() {
  const container = $("#tripChecklist");
  if (!container) return;
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(CHECKLIST_KEY) || "{}") || {}; } catch (error) {}
  const boxes = [...container.querySelectorAll("[data-check]")];
  boxes.forEach(box => {
    box.checked = saved[box.dataset.check] === true;
    box.addEventListener("change", () => {
      saved[box.dataset.check] = box.checked;
      try { localStorage.setItem(CHECKLIST_KEY, JSON.stringify(saved)); } catch (error) {}
      renderChecklistProgress();
    });
  });
  $("#resetChecklist")?.addEventListener("click", () => {
    boxes.forEach(box => { box.checked = false; });
    try { localStorage.removeItem(CHECKLIST_KEY); } catch (error) {}
    renderChecklistProgress();
  });
  renderChecklistProgress();
}
function renderChecklistProgress() {
  const boxes = [...document.querySelectorAll("#tripChecklist [data-check]")];
  const done = boxes.filter(box => box.checked).length;
  if ($("#checklistProgress")) $("#checklistProgress").textContent = `${done} of ${boxes.length} completed`;
  if ($("#checklistProgressBar")) $("#checklistProgressBar").style.width = `${boxes.length ? done / boxes.length * 100 : 0}%`;
}
function setupShortlistTransfer() {
  const input = $("#importFavouritesFile"), feedback = $("#shortlistFeedback");
  $("#exportFavourites")?.addEventListener("click", () => {
    const payload = {format:"central-japan-snow-guide-shortlist",version:1,exportedAt:new Date().toISOString(),resorts:[...state.favourites]};
    const blob = new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
    const url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href = url; link.download = "central-japan-snow-guide-shortlist.json";
    document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
    if (feedback) feedback.textContent = `${state.favourites.size} saved resort(s) exported.`;
  });
  $("#importFavourites")?.addEventListener("click", () => input?.click());
  input?.addEventListener("change", () => {
    const file = input.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const ids = Array.isArray(parsed) ? parsed : parsed.resorts;
        if (!Array.isArray(ids)) throw new Error("Invalid shortlist");
        const valid = new Set(state.resorts.map(r => r.id));
        const imported = ids.filter(id => typeof id === "string" && valid.has(id));
        state.favourites = new Set([...state.favourites,...imported]);
        persistFavourites(); renderCards(); renderFavourites();
        if (feedback) feedback.textContent = `${imported.length} recognised resort(s) imported.`;
      } catch (error) {
        if (feedback) feedback.textContent = "Could not import this file. Choose a shortlist JSON exported by this guide.";
      }
      input.value = "";
    };
    reader.onerror = () => { if (feedback) feedback.textContent = "The selected file could not be read."; input.value = ""; };
    reader.readAsText(file);
  });
}

async function init(){
  $("#year").textContent=new Date().getFullYear();
  updateConnectionStatus();window.addEventListener("online",updateConnectionStatus);window.addEventListener("offline",updateConnectionStatus);setupInstallPrompt();registerOfflineSupport();
  try{const response=await fetch("data/resorts.json");if(!response.ok)throw new Error("Could not load resort data");state.resorts=await response.json()}
  catch(err){$("#resortGrid").innerHTML="<p>Resort data could not be loaded. Please run this site from a local web server or publish it to a static host.</p>";return}
  $("#resortMapClose")?.addEventListener("click",closeResortMapModal);$("#resortMapModal")?.addEventListener("click",e=>{if(e.target.id==="resortMapModal")closeResortMapModal()});document.addEventListener("keydown",e=>{if(e.key==="Escape")closeResortMapModal()});
  populatePrefectures();loadFavourites();restorePhotoCache();state.filtered=[...state.resorts];renderCards();renderDataAudit();renderLiftStatus();renderTrailLibrary();initMap();initActivityMap();initAnimatedTrailMap();wireEvents();initWeatherPicker();renderCompare();renderWebcams();initTripPlanner();renderFavourites();setupTripChecklist();setupShortlistTransfer();loadAllResortPhotos();
}
document.addEventListener("DOMContentLoaded",init);


/* Phase 13.2: isolated English/Japanese interface layer. Core Phase 12 application logic is unchanged. */
(()=>{
  "use strict";
  const KEY="cjsnow-language-v132";
  const DICT={
    "Activities":"アクティビティ","Find resorts":"スキー場を探す","Snow report":"積雪・天気","Lift & slopes":"リフト・コース","Trail maps":"コースマップ","Map":"マップ","Compare":"比較","Trip planner":"旅行プラン","Saved":"お気に入り","Check snow conditions":"雪の状況を確認",
    "YOUR GUIDE TO JAPAN'S SNOW COUNTRY":"日本の雪山を楽しむガイド","Find your":"自分にぴったりの","mountain.":"山を見つけよう。","Chase the powder.":"最高のパウダーを楽しもう。","Discover ski resorts and snowboard destinations across Hokuriku and Central Japan — from local mountain favourites to legendary powder fields.":"北陸・中部日本のスキー場やスノーボードスポットを紹介。地元で人気の山から極上のパウダーまで探索できます。",
    "Explore ski resorts":"スキー場を探す","Browse the map":"マップを見る","DESTINATIONS TO EXPLORE":"スキー場","PREFECTURES":"都道府県","WINTER ADVENTURE":"冬の冒険","PLAN YOUR NEXT DAY OUT":"次のお出かけを計画","Where do you want to ride?":"どこで滑りますか？","Search resort, city or prefecture...":"スキー場・市町村・都道府県で検索...","All prefectures":"すべての都道府県","All skill levels":"すべてのレベル","Beginner":"初級","Intermediate":"中級","Advanced":"上級","Find resorts":"検索","CHECK BEFORE YOU DRIVE":"出発前に確認","Live mountain":"山の","conditions.":"最新情報。",
    "Compare resorts":"スキー場を比較","Compare up to four resorts":"最大4つのスキー場を比較","Add to compare":"比較に追加","Remove":"削除","Clear comparison":"比較をクリア","Resort comparison":"スキー場比較","Recommendations":"おすすめ","Find my resort":"おすすめを探す","Plan your trip":"旅行を計画","From":"出発地","To":"目的地","Driving":"車","Public transport":"公共交通機関","Walking":"徒歩","Cycling":"自転車","Hotels":"ホテル","Onsen":"温泉","Restaurants":"レストラン","Parking":"駐車場","Fuel":"ガソリンスタンド",
    "Open official website":"公式サイトを開く","Official website":"公式サイト","View details":"詳細を見る","View trail map":"コースマップを見る","Lift status":"リフト運行状況","Slope status":"コース状況","Check official report":"公式情報を確認","Weather forecast":"天気予報","Snowfall forecast":"降雪予報","Temperature":"気温","Wind":"風","Humidity":"湿度","Refresh forecast":"予報を更新","Loading…":"読み込み中…","Search":"検索","Filter":"絞り込み","All":"すべて","Family":"ファミリー","Snowboard":"スノーボード","Night skiing":"ナイター","Freeride":"フリーライド","Scenic":"景色","Downhill skiing":"スキー","Saved resorts":"お気に入りのスキー場","No resorts found":"スキー場が見つかりません","Show more":"もっと見る","Load more":"さらに表示","Reset":"リセット","Close":"閉じる","Cancel":"キャンセル","Save":"保存","Clear":"クリア","Region":"地域","Prefecture":"都道府県","Area":"エリア","Elevation":"標高","Vertical drop":"標高差","Longest run":"最長滑走距離","Courses":"コース数","Lifts":"リフト数","Data sources":"情報源","Last reviewed":"最終確認日"
  };
  Object.assign(DICT,{
    "WINTER DESTINATIONS ACROSS CENTRAL JAPAN":"中部日本の冬の目的地",
    "Checking connection…":"接続を確認しています…","Install guide ↥":"ガイドをインストール ↥",
    "9 PREFECTURES · ONE SNOW PLAYGROUND":"9県に広がる雪のフィールド","JAPAN / WINTER COLLECTION":"日本 / 冬の特集",
    "Use resort-published lift and snow reports. We link to source pages rather than inventing operating status or copying data without permission.":"スキー場が公開するリフト・積雪情報をご確認ください。運行状況を推測したり、許可なく情報を転載したりせず、情報元のページへリンクしています。",
    "Live data policy:":"ライブ情報について:","A resort is not marked open or closed unless its operator publishes a verified status we can access. These links open the source report; always check its update time.":"運営者が確認可能な運行状況を公開していない限り、営業中・休業中とは表示しません。リンク先の情報と更新時刻をご確認ください。",
    "OFFICIAL RESORT NETWORK":"公式スキー場ネットワーク","JAPAN-WIDE STATUS DIRECTORY":"全国の営業状況ディレクトリ","INDEPENDENT DAILY REPORTS":"独立系の日次レポート","RESORT DATA DIRECTORY":"スキー場情報ディレクトリ",
    "Weather, snow depth and lift status for Hakuba-area resorts ↗":"白馬エリアの天気・積雪・リフト運行状況 ↗","Open, partly open and closed resort status, where data is available ↗":"情報があるスキー場の営業・一部営業・休業状況 ↗","Regional daily snow reports, snow-depth charts and webcams ↗":"地域別の日次積雪レポート・積雪グラフ・ライブカメラ ↗","Resort information, lift status and live-camera directory ↗":"スキー場情報・リフト運行状況・ライブカメラの一覧 ↗",
    "BEFORE YOU HEAD UP THE MOUNTAIN":"山へ出発する前に","Find the operator's official mountain information for each destination. Lift and course conditions can change during the day, so confirm the latest report before travelling.":"各スキー場の公式情報を確認できます。リフトやコースの状況は日中にも変わるため、出発前に最新情報をご確認ください。",
    "Important:":"重要:","This guide does not claim that a lift or trail is open or closed unless the resort publishes a verified live feed. The directory below links directly to each resort's official website; look for its 当日の営業情報, リフト運行状況 or ゲレンデ情報 page. Where a dedicated status page is not known, the official homepage is provided rather than an invented deep link.":"このガイドでは、スキー場が確認済みのリアルタイム情報を公開していない限り、リフトやコースの営業状況を断定しません。以下の一覧から各スキー場の公式サイトへ移動し、「当日の営業情報」「リフト運行状況」「ゲレンデ情報」をご確認ください。専用ページが確認できない場合は、推測したリンクではなく公式トップページを掲載しています。",
    "Find a resort":"スキー場を検索","Loading resort reports…":"運行情報を読み込んでいます…","Hakuba Valley — weather, snow depth & lift status ↗":"Hakuba Valley — 天気・積雪・リフト運行状況 ↗","SNOLIO — Japan resort operating reports ↗":"SNOLIO — 国内スキー場の営業情報 ↗","SnowJapan — daily regional reports ↗":"SnowJapan — 地域別の日次レポート ↗",
    "MOUNTAIN NAVIGATION":"山岳ガイド","Find published piste maps and compare mountain scale, vertical drop and run length where the directory has sourced figures.":"公開されているゲレンデマップを探し、データが確認できる場合は山の規模・標高差・最長滑走距離を比較できます。",
    "Map policy:":"マップ掲載方針:","Direct map links are provided only where a published resort or resort-network map was identified. Other resorts link to their operator website and a targeted map search. Trail geometry and individual run details are never fabricated.":"スキー場またはスキー場ネットワークが公開するマップを確認できた場合のみ、マップへ直接リンクしています。それ以外は公式サイトやマップ検索へ案内します。コース形状や個別コース情報を創作することはありません。",
    "Search mountain":"スキー場名で検索","37 resort profiles":"37か所のスキー場プロフィール","Difficulty colours are a general reading aid; each operator's own map legend takes precedence.":"難易度の色分けは一般的な目安です。各スキー場が掲載するマップの凡例を優先してください。",
    "WEATHER & SNOW OUTLOOK":"天気・積雪予報","Seven-day snowfall and weather outlook for the selected resort. Forecast values are model estimates, not official resort measurements.":"選択したスキー場の7日間の降雪・天気予報です。予報値はモデルによる推定であり、スキー場の公式観測値ではありません。",
    "Choose a resort":"スキー場を選択","Loading forecast…":"予報を読み込んでいます…","Hourly snow outlook":"時間ごとの降雪予報","Snowfall · temperature · wind":"降雪・気温・風","Coming days":"今後の日別予報","Daily model forecast":"日ごとのモデル予報","Forecast provider:":"予報提供元:","Open-Meteo":"Open-Meteo",". Weather is modelled for the resort's mapped coordinates and may differ from conditions at the summit or on individual slopes. Always check the resort's official operating and safety updates before travelling.":"。スキー場の地図上の座標を基にした予報のため、山頂や各コースの実際の状況とは異なる場合があります。出発前に公式の営業・安全情報をご確認ください。",
    "MORE THAN SKIING":"スキーだけではない冬の楽しみ","Explore activities offered at destinations across Central Japan. Select an activity to find resorts that list it. Availability can vary by season.":"中部日本のスキー場で楽しめるアクティビティを紹介します。項目を選ぶと、掲載情報のあるスキー場を探せます。実施状況は季節によって異なります。",
    "Show every destination":"すべてのスキー場を表示","Lift-served ski slopes":"リフトで楽しむスキーコース","Snowboard-friendly resorts":"スノーボードに適したスキー場","Guided or marked snow walks":"ガイド付き・整備された雪上ウォーク","Family snow play":"家族向けの雪遊び","Snow-play rides and tubing":"スノーアクティビティ・チュービング","Motorised snow tours":"スノーモービルツアー","Dedicated children's areas":"子ども専用エリア","Snow bike experiences":"スノーバイク体験","Winter zipline activities":"冬のジップライン",
    "Activity listings are sourced from the Japan National Tourism Organization where available. A missing activity means “not verified in this guide”, not necessarily unavailable. Check the resort for current-season operation.":"アクティビティ情報は、確認できる場合に日本政府観光局などの情報を参照しています。掲載がない場合も、利用できないとは限らず「このガイドでは未確認」を意味します。今シーズンの実施状況は各スキー場にご確認ください。",
    "EXPLORE BY LOCATION":"場所から探す","Where can I do it?":"どこで体験できる？","Choose an activity to highlight matching destinations on the map.":"アクティビティを選ぶと、該当する目的地を地図上で強調表示します。","All listed activities":"掲載されているすべてのアクティビティ","All destinations":"すべての目的地","Map pins show resort locations, not activity zones or exact trail routes. Activity availability is seasonal and must be confirmed with each operator.":"地図のピンはスキー場の位置を示すもので、アクティビティの実施区域や正確なコース経路ではありません。実施状況は季節によって異なるため、各運営者にご確認ください。",
    "THE DESTINATION DIRECTORY":"目的地ガイド","Explore the mountains of Hokuriku and neighbouring snow regions. Search by name, prefecture or riding level to find your next destination.":"北陸と周辺の雪山を探しましょう。名称・都道府県・滑走レベルで検索できます。","View all on the map":"すべて地図で見る","Resort photographs are searched by destination and displayed in a sliding gallery. Use the arrows to browse available images; photo credits link to their source.":"スキー場の写真を検索し、スライドギャラリーに表示します。矢印で写真を切り替えられます。写真のクレジットから出典を確認できます。","Try another search or clear your filters.":"別のキーワードで検索するか、絞り込みを解除してください。","Show more resorts":"さらにスキー場を表示",
    "Compare up to four resorts, then get transparent recommendations based on your riding style and priorities.":"最大4か所のスキー場を比較し、滑走スタイルや優先条件に基づくおすすめを確認できます。","Choose what matters most. Recommendations use the directory data available, not user ratings or guaranteed conditions.":"重視する条件を選択してください。おすすめはディレクトリの掲載情報に基づくもので、利用者評価やコンディションを保証するものではありません。","RIDING LEVEL":"滑走レベル","Any level":"すべてのレベル","TRIP STYLE":"旅行スタイル","Any trip":"すべてのスタイル","REGION":"地域","All regions":"すべての地域","Find my resorts ↗":"おすすめのスキー場を探す ↗","Select your preferences and choose “Find my resorts”.":"条件を選択して「おすすめのスキー場を探す」を押してください。","Scores are a simple match against recorded riding levels, activities, tags and region. Missing information is not treated as a negative. Confirm current snow, lift operation, prices and facilities with each resort.":"スコアは、登録された滑走レベル・アクティビティ・タグ・地域との簡易的な一致度です。情報がない項目をマイナス評価にはしません。積雪・リフト運行・料金・施設は各スキー場にご確認ください。","0 of 4 resorts selected":"4か所中0か所を選択中","Clear selection":"選択を解除","Choose resorts using the “Add to compare” controls on resort cards.":"各スキー場カードの「比較に追加」からスキー場を選択してください。",
    "GET YOUR BEARINGS":"位置を確認","Explore the mountain landscape across nine prefectures. Select a pin to see a resort and open its guide.":"9県に広がる山々を地図で確認できます。ピンを選択するとスキー場のガイドを開けます。","Ski resort":"スキー場","Map data © OpenStreetMap":"地図データ © OpenStreetMap","Explore destinations":"スキー場を探す",
    "SEE THE MOUNTAIN BEFORE YOU GO":"出発前に山の様子を確認","Find the official resort pages for camera feeds, lift notices and current mountain announcements.":"ライブカメラ、リフトのお知らせ、最新の山岳情報を各スキー場の公式ページで確認できます。","Camera access varies.":"カメラの公開状況はスキー場によって異なります。","This directory links to each resort's official website; it does not embed or reproduce third-party camera streams.":"この一覧は各スキー場の公式サイトへリンクしています。第三者のカメラ映像を埋め込んだり転載したりするものではありません。",
    "CHOOSE YOUR PLAYGROUND":"行き先を選ぶ","From Toyama's local slopes to the high alpine terrain of Nagano and the powder zones of Niigata.":"富山の身近なゲレンデから、長野の高山エリア、新潟のパウダーエリアまで。","The home":"地元の","mountains.":"山々。","Powder":"パウダーの","country.":"聖地。","Highland":"高原の","escapes.":"雪山へ。","Weekend":"週末の","getaways.":"小旅行。",
    "MORE THAN A SKI DAY":"スキーだけで終わらない一日","Pair a day on the mountain with a steaming onsen, a cosy local stay and a bowl of something delicious. The best days don't end at the last lift.":"山で過ごした一日の後は、温泉や居心地のよい宿、おいしい地元料理も楽しみましょう。リフトの営業終了が一日の終わりとは限りません。","ONSEN":"温泉","LOCAL FOOD":"地元グルメ","STAYS":"宿泊","ROAD TRIPS":"ドライブ旅行",
    "FROM YOUR DOOR TO THE SLOPES":"自宅からゲレンデまで","Plan a drive or public-transport journey, then find useful stops and places around your selected resort.":"車や公共交通機関での移動を計画し、選択したスキー場周辺の便利な施設を探せます。","DESTINATION RESORT":"目的地のスキー場","STARTING POINT":"出発地","TRAVEL MODE":"移動手段","Driving · car":"車","Public transport · train & bus":"公共交通機関・電車とバス","Plan route ↗":"ルートを検索 ↗","Find hotels & stays ↗":"ホテル・宿を探す ↗","◎ Use my current location":"◎ 現在地を使用","Enter a town or station, choose your travel mode, or use your device location. Routes open in Google Maps.":"市町村・駅を入力して移動手段を選択するか、端末の現在地を使用してください。ルートはGoogleマップで開きます。","FIND PLACES NEAR THE RESORT":"スキー場周辺の施設を探す","Copy trip details":"旅行情報をコピー","Make the journey part of the adventure.":"移動時間も旅の楽しみに。","Route times, fares, service schedules and local facilities can change. Google Maps provides route guidance; confirm winter access, shuttle reservations, parking and opening hours with the relevant operator.":"所要時間・運賃・運行時刻・周辺施設の情報は変更される場合があります。Googleマップでルートを確認し、冬季の道路状況・シャトル予約・駐車場・営業時間は各運営者にご確認ください。",
    "BEFORE YOU LEAVE":"出発前の確認","Winter trip checklist":"冬の旅行チェックリスト","Tick off your preparations. Your progress is saved in this browser.":"準備ができた項目にチェックしてください。進捗はこのブラウザーに保存されます。","Reset checklist":"チェックをリセット","Confirm winter tyres are fitted and in good condition":"冬用タイヤを装着し、状態を確認する","Carry compatible snow chains and know how to fit them":"適合するタイヤチェーンを携行し、装着方法を確認する","Check JARTIC road closures and traffic information":"JARTICで通行止め・交通情報を確認する","Check JMA weather warnings and heavy-snow forecasts":"気象庁の警報・大雪予報を確認する","Confirm resort opening, lift status and operating hours":"スキー場の営業・リフト運行・営業時間を確認する","Confirm parking, access road and payment arrangements":"駐車場・アクセス道路・支払い方法を確認する","Pack warm layers, gloves, helmet and essential equipment":"防寒着・手袋・ヘルメット・必要な装備を準備する","Charge your phone and share your travel plan":"携帯電話を充電し、旅行計画を共有する","0 of 8 completed":"8項目中0項目完了","Mountain weather and road conditions can change quickly. This checklist is a planning aid, not a substitute for official warnings or resort instructions.":"山の天候や道路状況は急変することがあります。このチェックリストは準備の補助であり、公式警報やスキー場の案内に代わるものではありません。",
    "YOUR PERSONAL SHORTLIST":"あなたのお気に入りリスト","Save resorts you want to visit. Your shortlist is stored in this browser on this device.":"行きたいスキー場を保存できます。お気に入りリストはこの端末のブラウザーに保存されます。","Export shortlist ↓":"お気に入りをエクスポート ↓","Import shortlist ↑":"お気に入りをインポート ↑",
    "BUILT FOR THE LOVE OF SNOW":"雪を愛する人のために","Your next":"次の","snow day starts":"雪山の一日は","here.":"ここから。","Central Japan Snow Guide is an independent discovery guide for skiers and snowboarders. Find destinations, compare the basics and plan a winter adventure across the region.":"Central Japan Snow Guideは、スキーヤーとスノーボーダーのための独立した情報ガイドです。目的地を探し、基本情報を比較して、この地域の冬の旅を計画しましょう。","INDEPENDENT · REGIONAL · RIDER-FOCUSED":"独立運営 · 地域密着 · 滑る人のために","Back to top ↑":"ページ上部へ ↑","Snow outlook · Resort comparison · Official mountain links":"積雪予報 · スキー場比較 · 公式山岳情報リンク",
    "RESORT FIELD GUIDE":"スキー場ガイド","RESORT PHOTOGRAPH":"スキー場の写真","Loading resort photo…":"スキー場の写真を読み込んでいます…","PREFECTURE":"都道府県","RIDING LEVELS":"滑走レベル","HIGHLIGHTS":"おすすめポイント","Mountain statistics":"山岳データ","Winter activities":"冬のアクティビティ","Trail map & course details":"ゲレンデマップ・コース詳細","Search for official trail map ↗":"公式ゲレンデマップを検索 ↗","Resort official site ↗":"スキー場公式サイト ↗","Trail layouts change by season. This guide links to resort-published map/search results; it does not draw unverified piste routes.":"コースレイアウトはシーズンごとに変わります。このガイドはスキー場が公開するマップや検索結果へリンクしており、未確認のコース経路を描画することはありません。","Lift & slope operating status":"リフト・コースの運行状況","Live lift and trail operation has not been independently verified for this resort. Check the operator's latest daily report for open lifts, open courses, closures, operating hours and weather-related changes.":"このスキー場のリフト・コースのリアルタイム運行状況は独自に確認していません。営業中のリフト・コース、休止情報、営業時間、天候による変更は運営者の最新日報をご確認ください。","Check official operating information ↗":"公式の運行情報を確認 ↗","Course difficulty mix":"コース難易度の割合","Facilities and resort highlights":"施設・スキー場の特徴","Only facilities specifically identified in this guide are shown. Other facilities are not yet verified; check the official resort website.":"このガイドで確認できた施設のみを表示しています。その他の施設は未確認のため、公式サイトをご確認ください。","Data sources and last review":"情報源・最終確認日","Official resort website ↗":"スキー場公式サイト ↗","Show on map":"地図で表示","☆ Save resort":"☆ お気に入りに保存","Directions ↗":"ルート案内 ↗","Nearby stays ↗":"周辺の宿泊施設 ↗","Resort details are a starting point for trip planning. Confirm lift operations, snow conditions, access, prices and seasonal schedules with the resort before travelling.":"スキー場情報は旅行計画の参考情報です。出発前にリフト運行・積雪・アクセス・料金・シーズン日程を各スキー場にご確認ください。"
  });
  const PREF={Toyama:"富山県",Ishikawa:"石川県",Fukui:"福井県",Niigata:"新潟県",Nagano:"長野県",Gifu:"岐阜県",Gunma:"群馬県",Yamanashi:"山梨県",Tochigi:"栃木県"};
  const RESORT={"IOX-AROSA":"イオックス・アローザ","Tateyama Sanroku":"立山山麓","Ushidake Onsen":"牛岳温泉","Taira Ski":"たいらスキー場","Gokayama IO":"五箇山IOX","Ichirino":"一里野温泉","Ski Jam Katsuyama":"スキージャム勝山","Lotte Arai":"ロッテアライリゾート","Naeba":"苗場","GALA Yuzawa":"GALA湯沢","Kagura":"かぐら","Ishiuchi Maruyama":"石打丸山","Myoko Akakura":"妙高赤倉","Myoko Suginohara":"妙高杉ノ原","Maiko":"舞子","Hakuba Happo":"白馬八方尾根","Hakuba Goryu":"エイブル白馬五竜","Hakuba 47":"白馬47","Tsugaike":"つがいけマウンテンリゾート","Nozawa Onsen":"野沢温泉","Shiga Kogen":"志賀高原","Madarao":"斑尾高原","Marunuma":"丸沼高原","Kawaba":"川場","Fujiten":"ふじてんスノーリゾート","Hunter Mountain":"ハンターマウンテン"};
  let lang="en", busy=false, observer=null;
  try{lang=localStorage.getItem(KEY)==="ja"?"ja":"en";}catch(_e){}
  function translate(s){const trimmed=String(s).trim();const translated=DICT[trimmed]||PREF[trimmed]||RESORT[trimmed];if(!translated)return s;const lead=String(s).match(/^\s*/)?.[0]||"";const tail=String(s).match(/\s*$/)?.[0]||"";return lead+translated+tail;}
  function apply(){
    if(busy||!document.body)return;
    busy=true;
    try{
      const ja=lang==="ja"; document.documentElement.lang=ja?"ja":"en";
      const button=document.getElementById("languageToggle");
      if(button){const label=ja?"English":"日本語";if(button.textContent!==label)button.textContent=label;button.setAttribute("aria-label",ja?"Switch website language to English":"ウェブサイトの言語を日本語に切り替え");}
      const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
      let n;while((n=walker.nextNode())){
        if(!n.nodeValue.trim()||n.parentElement?.closest("script,style,noscript"))continue;
        if(!Object.prototype.hasOwnProperty.call(n,"__cjsOriginal"))n.__cjsOriginal=n.nodeValue;
        const original=n.__cjsOriginal;const next=ja?translate(original):original;
        if(n.nodeValue!==next)n.nodeValue=next;
      }
      document.querySelectorAll("input[placeholder],button[aria-label],a[aria-label]").forEach(el=>{
        ["placeholder","aria-label"].forEach(attr=>{if(!el.hasAttribute(attr))return;const key="__cjs_"+attr;if(!Object.prototype.hasOwnProperty.call(el,key))el[key]=el.getAttribute(attr);const next=ja?translate(el[key]):el[key];if(el.getAttribute(attr)!==next)el.setAttribute(attr,next);});
      });
    }finally{busy=false;}
  }
  function setLanguage(next){lang=next;try{localStorage.setItem(KEY,lang);}catch(_e){}apply();}
  document.addEventListener("click",event=>{const target=event.target;if(target instanceof Element&&target.closest("#languageToggle"))setLanguage(lang==="ja"?"en":"ja");});
  function start(){apply();if(!observer&&document.body){observer=new MutationObserver(records=>{if(busy)return;let added=false;for(const record of records){if(record.type==="childList"&&record.addedNodes.length){added=true;break;}}if(added)apply();});observer.observe(document.body,{childList:true,subtree:true});}}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();

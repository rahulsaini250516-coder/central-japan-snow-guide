const state={resorts:[],filtered:[],visible:9,quick:"all",category:"all",sort:"recommended",map:null,markers:new Map(),compareIds:[],weatherResortId:null,weatherCache:new Map(),favourites:new Set(),tripResortId:null,tripOrigin:"",activityFilter:"all",activityMap:null,activityMarkers:new Map()};

const OPEN_METEO_CACHE_KEY = "yukiterra-open-meteo-cache-v1";
const OPEN_METEO_FRESH_MS = 10 * 60 * 1000;
const OPEN_METEO_STALE_MS = 6 * 60 * 60 * 1000;
const OPEN_METEO_MIN_GAP_MS = 1100;
const openMeteoCache = new Map();
const openMeteoInflight = new Map();
let openMeteoQueue = Promise.resolve();
let openMeteoNextRequestAt = 0;
let openMeteoBlockedUntil = 0;
function openMeteoCacheId(url) {
  let hash = 2166136261;
  for (let i = 0; i < url.length; i++) { hash ^= url.charCodeAt(i); hash = Math.imul(hash, 16777619); }
  return "om-" + (hash >>> 0).toString(16);
}
function readOpenMeteoCache(url) {
  const id = openMeteoCacheId(url);
  let entry = openMeteoCache.get(id);
  if (!entry) {
    try {
      const stored = JSON.parse(sessionStorage.getItem(OPEN_METEO_CACHE_KEY) || "{}");
      entry = stored[id];
      if (entry && entry.url === url) openMeteoCache.set(id, entry);
    } catch (_) {}
  }
  return entry && entry.url === url ? entry : null;
}
function writeOpenMeteoCache(url, data) {
  if (data?.__yukiterraCache?.stale) return;
  const id = openMeteoCacheId(url), entry = { url, savedAt: Date.now(), data };
  openMeteoCache.set(id, entry);
  try {
    const stored = JSON.parse(sessionStorage.getItem(OPEN_METEO_CACHE_KEY) || "{}");
    stored[id] = entry;
    const entries = Object.entries(stored).sort((a,b) => b[1].savedAt - a[1].savedAt).slice(0, 24);
    sessionStorage.setItem(OPEN_METEO_CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch (_) {}
}
function openMeteoRetryDelay(response) {
  const value = response.headers.get("Retry-After");
  if (!value) return 5000;
  const seconds = Number(value);
  const ms = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(value) - Date.now();
  return Math.max(1000, Math.min(30000, Number.isFinite(ms) ? ms : 5000));
}
async function fetchOpenMeteo(url, options = {}) {
  const now = Date.now(), cached = readOpenMeteoCache(url);
  if (!options.force && cached && now - cached.savedAt < OPEN_METEO_FRESH_MS) {
    return { ...cached.data, __yukiterraCache: { savedAt: cached.savedAt, stale: false, source: "session-cache" } };
  }
  if (openMeteoInflight.has(url)) return openMeteoInflight.get(url);
  const run = async () => {
    let response;
    for (let attempt = 0; attempt < 2; attempt++) {
      const wait = Math.max(0, openMeteoNextRequestAt - Date.now(), openMeteoBlockedUntil - Date.now());
      if (wait) await new Promise(resolve => setTimeout(resolve, wait));
      openMeteoNextRequestAt = Date.now() + OPEN_METEO_MIN_GAP_MS;
      const upstream = new URL(url);
      const endpoint = new URL("/api/weather/forecast", location.origin);
      endpoint.search = upstream.search;
      if (options.force) endpoint.searchParams.set("refresh", "1");
      response = await fetch(endpoint.toString(), { headers: { Accept: "application/json" }, cache: "no-store" });
      if (response.status !== 429) break;
      const delay = openMeteoRetryDelay(response);
      openMeteoBlockedUntil = Date.now() + delay;
      if (attempt === 1) throw new Error("Open-Meteo rate limit persists after one Retry-After retry");
    }
    if (!response || !response.ok) throw new Error("Open-Meteo returned HTTP " + (response?.status || "network error"));
    const data = await response.json();
    writeOpenMeteoCache(url, data);
    return { ...data, __yukiterraCache: { savedAt: Date.now(), stale: false, source: "network" } };
  };
  const job = openMeteoQueue.then(run, run).catch(error => {
    const stale = readOpenMeteoCache(url);
    if (stale && Date.now() - stale.savedAt <= OPEN_METEO_STALE_MS) {
      return { ...stale.data, __yukiterraCache: { savedAt: stale.savedAt, stale: true, source: "stale-session-cache", error: error.message } };
    }
    throw error;
  }).finally(() => openMeteoInflight.delete(url));
  openMeteoInflight.set(url, job);
  openMeteoQueue = job.catch(() => {});
  return job;
}

const $=s=>document.querySelector(s);
const escapeHTML=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// Resort-specific photo carousels. Images are discovered from Wikimedia Commons only.
const PHOTO_CACHE_KEY = "yukiterra-resort-photos-v14";
const photoCache = new Map();
const photoJobs = new Map();
const photoAttempted = new Set();
// Curated image fallbacks for resorts whose photo-index search can return no results.
// These are direct image URLs from tourism/resort travel pages, with source links retained.
const RESORT_PHOTO_FALLBACKS = {
  "iox-arosa": {thumb:"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/IOX-AROSA_%286984536175%29.jpg/1280px-IOX-AROSA_%286984536175%29.jpg",source:"https://commons.wikimedia.org/wiki/File:IOX-AROSA_(6984536175).jpg",author:"suri",license:"CC BY-SA 2.0",licenseUrl:"https://creativecommons.org/licenses/by-sa/2.0/"},
  "myoko-akakura": {thumb:"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Akakura_Onsen_Ski_Area.jpg/960px-Akakura_Onsen_Ski_Area.jpg",source:"https://commons.wikimedia.org/wiki/File:Akakura_Onsen_Ski_Area.jpg",author:"663highland",license:"CC BY-SA 3.0",licenseUrl:"https://creativecommons.org/licenses/by-sa/3.0/"},
  "myoko-suginohara": {thumb:"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Myoko%2C_Niigata_Prefecture%2C_Japan_-_panoramio.jpg/1280px-Myoko%2C_Niigata_Prefecture%2C_Japan_-_panoramio.jpg",source:"https://commons.wikimedia.org/wiki/File:Myoko,_Niigata_Prefecture,_Japan_-_panoramio.jpg",author:"Алексей Чикишев",license:"CC BY 3.0",licenseUrl:"https://creativecommons.org/licenses/by/3.0/"},
  "gala-yuzawa": {thumb:"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Gala_Yuzawa_01.jpg/1280px-Gala_Yuzawa_01.jpg",source:"https://commons.wikimedia.org/wiki/File:Gala_Yuzawa_01.jpg",author:"Roodee",license:"CC BY 2.0",licenseUrl:"https://creativecommons.org/licenses/by/2.0/"},
  "fujiten": {thumb:"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/Mt._Fuji_from_Fujiten_Snow_Resort_%281%29_Dec_27%2C_2006.jpg/1280px-Mt._Fuji_from_Fujiten_Snow_Resort_%281%29_Dec_27%2C_2006.jpg",source:"https://commons.wikimedia.org/wiki/File:Mt._Fuji_from_Fujiten_Snow_Resort_(1)_Dec_27,_2006.jpg",author:"Derek Springer",license:"CC BY-SA 2.0",licenseUrl:"https://creativecommons.org/licenses/by-sa/2.0/"},
  "naeba": {thumb:"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Naeba_Ski_Resort_01.JPG/960px-Naeba_Ski_Resort_01.JPG",source:"https://commons.wikimedia.org/wiki/File:Naeba_Ski_Resort_01.JPG",author:"Abasaa (あばさー)",license:"Public domain",licenseUrl:"https://commons.wikimedia.org/wiki/File:Naeba_Ski_Resort_01.JPG"},
  "kawaba": {thumb:"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Kawabaski.JPG/960px-Kawabaski.JPG",source:"https://commons.wikimedia.org/wiki/File:Kawabaski.JPG",author:"Takkitakitaki",license:"Public domain",licenseUrl:"https://commons.wikimedia.org/wiki/File:Kawabaski.JPG"},
  "tanigawadake": {thumb:"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Tenjin03.jpg/960px-Tenjin03.jpg",source:"https://commons.wikimedia.org/wiki/File:Tenjin03.jpg",author:"Haruyuki Mase",license:"CC BY-SA 3.0",licenseUrl:"https://creativecommons.org/licenses/by-sa/3.0/"},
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
function photoLibraryEditorialMarkup(r, imageClass) {
  const library = Array.isArray(window.YUKITERRA_PHOTO_LIBRARY) ? window.YUKITERRA_PHOTO_LIBRARY : [];
  if (!library.length) return "";
  const representative = library.filter(photo => photo.resortRepresentative);
  const normalizedId = String(r.id || "").toLowerCase();
  const exactEditorial = normalizedId.includes("hakuba")
    ? representative.find(photo => photo.id === "hakuba-winter-landscape")
    : /yuzawa|naeba|maiko|kandatsu|iwappara/.test(normalizedId)
      ? representative.find(photo => photo.id === "yuzawa-snowmobile")
      : null;
  const index = [...normalizedId].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const editorial = exactEditorial || representative[index % Math.max(1, representative.length)] || library[0];
  if (!editorial) return "";
  const sourceDescription = editorial.location && editorial.location !== "Japan"
    ? editorial.location
    : "Japanese winter editorial collection";
  return `<div class="photo-carousel photo-editorial-fallback">
    <img class="${imageClass}" src="${escapeHTML(editorial.cardSrc || editorial.src)}" alt="${escapeHTML(editorial.description)} Editorial reference for ${escapeHTML(r.name)}; not a verified photograph of this resort." loading="lazy" decoding="async" onerror="this.closest('.photo-carousel')?.classList.add('image-unavailable');this.remove()">
    <span class="photo-credit">Photo: <a href="${escapeHTML(editorial.source)}" target="_blank" rel="noopener">${escapeHTML(editorial.author)}</a> · <a href="${escapeHTML(editorial.licenseUrl)}" target="_blank" rel="noopener">Pexels License</a></span>
    <span class="photo-fallback-note">EDITORIAL REFERENCE · NOT RESORT-SPECIFIC</span>
    <span class="photo-editorial-location">${escapeHTML(sourceDescription)}</span>
  </div>`;
}
function photoMarkup(r, mode="card") {
  const imageClass = mode === "webcam" ? "resort-photo webcam-photo" : "resort-photo";
  if (mode !== "webcam") {
    const editorialMarkup = photoLibraryEditorialMarkup(r, imageClass);
    if (editorialMarkup) return editorialMarkup;
  }
  const photos = photoList(r.id);
  if (photos.length) {
    const slides = photos.map((photo, index) => `<div class="photo-slide${index===0?" active":""}" data-photo-slide="${index}" ${index===0?"":"hidden"}><img class="${imageClass}" ${index===0 && mode==="modal"?'loading="eager"':'loading="lazy"'} decoding="async" src="${escapeHTML(photo.thumb)}" alt="${escapeHTML(photo.title || `${r.name} ski area photograph`)}" onerror="this.closest('.photo-slide')?.classList.add('photo-failed')"><span class="photo-credit">Photo: <a href="${escapeHTML(photo.source)}" target="_blank" rel="noopener">${escapeHTML(photo.author)}</a> · <a href="${escapeHTML(photo.licenseUrl || photo.source)}" target="_blank" rel="noopener">${escapeHTML(photo.license || "Source")}</a></span></div>`).join("");
    const controls = photos.length > 1 ? `<button class="photo-arrow photo-prev" type="button" data-photo-prev aria-label="Previous photo">‹</button><span class="photo-counter" aria-live="polite">1 / ${photos.length}</span><button class="photo-arrow photo-next" type="button" data-photo-next aria-label="Next photo">›</button><div class="photo-dots">${photos.map((_,i)=>`<span class="photo-dot${i===0?" active":""}"></span>`).join("")}</div>` : "";
    return `<div class="photo-carousel" data-photo-index="0">${slides}${controls}</div>`;
  }
  const fallback = RESORT_PHOTO_FALLBACKS[r.id];
  if (fallback) return `<div class="photo-carousel photo-fallback"><img class="${imageClass}" src="${escapeHTML(fallback.thumb)}" alt="${escapeHTML(r.name)} ski area photograph" loading="lazy" decoding="async" onerror="this.closest('.photo-carousel')?.classList.add('image-unavailable')"><span class="photo-credit">Photo: <a href="${escapeHTML(fallback.source)}" target="_blank" rel="noopener">${escapeHTML(fallback.author)}</a> · <a href="${escapeHTML(fallback.licenseUrl || fallback.source)}" target="_blank" rel="noopener">${escapeHTML(fallback.license || "License details")}</a></span></div>`;
  // A curated Pexels editorial image is the visual fallback; it is never claimed
  // to be a documentary photograph of the named resort. Destination search runs lazily.
  const attempted = photoAttempted.has(r.id);
  const library = Array.isArray(window.YUKITERRA_PHOTO_LIBRARY) ? window.YUKITERRA_PHOTO_LIBRARY : [];
  const representative = library.filter(photo => photo.resortRepresentative);
  const normalizedId = String(r.id || "").toLowerCase();
  const exactEditorial = normalizedId.includes("hakuba")
    ? representative.find(photo => photo.id === "hakuba-winter-landscape")
    : normalizedId.includes("yuzawa")
      ? representative.find(photo => photo.id === "yuzawa-snowmobile")
      : null;
  const index = [...normalizedId].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const editorial = exactEditorial || representative[index % Math.max(1, representative.length)] || library[0];
  if (editorial) {
    const photoLabel = "Editorial reference image · not verified as a photograph of this resort";
    return `<div class="photo-carousel photo-editorial-fallback${attempted ? " is-checked" : ""}" ${attempted ? "" : `data-photo-placeholder="${escapeHTML(r.id)}"`}>
      <img class="${imageClass}" src="${escapeHTML(editorial.cardSrc || editorial.src)}" alt="${escapeHTML(editorial.description)} Editorial reference for ${escapeHTML(r.name)}; not a verified photograph of this resort." loading="lazy" decoding="async" onerror="this.closest('.photo-carousel')?.classList.add('image-unavailable');this.remove()">
      <span class="photo-credit">Photo: <a href="${escapeHTML(editorial.source)}" target="_blank" rel="noopener">${escapeHTML(editorial.author)}</a> · <a href="${escapeHTML(editorial.licenseUrl)}" target="_blank" rel="noopener">Pexels License</a></span>
      <span class="photo-fallback-note">EDITORIAL REFERENCE · NOT RESORT-SPECIFIC</span>
    </div>`;
  }
  return `<div class="photo-carousel photo-editorial-placeholder" role="img" aria-label="Resort photograph unavailable for ${escapeHTML(r.name)}"><span class="photo-placeholder-content"><small>YUKITERRA PHOTOGRAPHY</small><strong>Resort photograph unavailable</strong><span>${escapeHTML(r.prefecture || "JAPAN")} · ${escapeHTML(r.name)}</span></span></div>`;
}
function photoLicenseAllowed(value) {
  const license = String(value || "").toLowerCase().replace(/_/g, "-").trim();
  if (/^(cc0|cc0 1\.0|public domain|pd|pdm)(\b|$)/.test(license)) return true;
  // Commercial reuse is allowed only for CC BY / CC BY-SA or public-domain media.
  // Reject NC, ND, unknown, and source-page-only permissions.
  const attribution = /\bcc\s*by(?:-sa)?(?:\s|$|-)/.test(license) ||
    /\bcc-by(?:-sa)?(?:-|\s|$)/.test(license);
  return attribution && !/\b(nc|nd)\b/.test(license);
}
// Wikimedia Commons is a shared public API. Serialize requests and apply
// bounded backoff so scrolling through resort cards does not create bursts.
let photoRequestQueue = Promise.resolve();
let lastPhotoRequestAt = 0;
async function requestPhotoJSON(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" }
    });
    if (response.status === 429) {
      const retryAfter = Number(response.headers.get("Retry-After"));
      const delay = Number.isFinite(retryAfter) && retryAfter > 0
        ? Math.min(30000, retryAfter * 1000)
        : 1800;
      const error = new Error(`Photo source rate limited the request (HTTP 429); retry in ${Math.ceil(delay / 1000)}s`);
      error.retryDelay = delay;
      throw error;
    }
    if (!response.ok) throw new Error(`Photo source returned ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}
async function fetchPhotoJSON(url, timeoutMs = 10000) {
  const run = async () => {
    const spacing = Math.max(0, 350 - (Date.now() - lastPhotoRequestAt));
    if (spacing) await new Promise(resolve => setTimeout(resolve, spacing));
    lastPhotoRequestAt = Date.now();
    try {
      return await requestPhotoJSON(url, timeoutMs);
    } catch (error) {
      if (error.retryDelay) {
        await new Promise(resolve => setTimeout(resolve, error.retryDelay));
        lastPhotoRequestAt = Date.now();
        return requestPhotoJSON(url, timeoutMs);
      }
      throw error;
    }
  };
  const job = photoRequestQueue.then(run, run);
  photoRequestQueue = job.catch(() => {});
  return job;
}

function photoSearchText(value) {
  return String(value || "").toLowerCase().normalize("NFKC")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
function photoRelevanceScore(r, corpus) {
  const normalized = photoSearchText(corpus);
  const compactCorpus = normalized.replace(/\s+/g, "");
  const stop = new Set(["ski","skis","skiing","resort","snow","winter","mountain","japan","area","park","the","and","of","at","on","by","no","in"]);
  const matchKeys = typeof r.photoMatch === "string" ? r.photoMatch.split(/[|,;]/).map(value => value.trim()).filter(Boolean) : [];
  const candidates = [...new Set([r.name, r.nameJa, ...matchKeys, r.photoQuery, ...(Array.isArray(r.photoQueries) ? r.photoQueries : [])].filter(Boolean))];
  let best = 0;
  for (const candidate of candidates) {
    const target = photoSearchText(candidate);
    if (!target) continue;
    const compactTarget = target.replace(/\s+/g, "").replace(/スキー場|スキー|ゲレンデ|日本|雪山|スノーリゾート/g, "");
    if (compactTarget.length >= 2 && compactCorpus.includes(compactTarget)) {
      best = Math.max(best, 125);
      continue;
    }
    const tokens = target.split(/\s+/).filter(token => token.length >= 3 && !stop.has(token) && !/^\d+$/.test(token));
    if (!tokens.length) continue;
    const hits = tokens.filter(token => normalized.includes(token));
    const needed = tokens.length === 1 ? 1 : Math.min(2, tokens.length);
    if (hits.length >= needed) best = Math.max(best, 55 + hits.length * 16 + (hits.length === tokens.length ? 12 : 0));
  }
  const prefecture = photoSearchText(r.prefecture), area = photoSearchText(r.area);
  if (prefecture && normalized.includes(prefecture)) best += 8;
  if (area && area.length >= 2 && normalized.includes(area)) best += 10;
  return best;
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
    const corpus = `${title} ${description} ${objectName}`;
    const license = plainMetadata(meta.LicenseShortName?.value || "");
    const author = plainMetadata(meta.Artist?.value || meta.Credit?.value || "Wikimedia Commons contributor");
    const width = Number(info.width || 0), height = Number(info.height || 0);
    const pixels = width * height, ratio = height ? width / height : 0;
    const relevance = photoRelevanceScore(r, corpus);
    const hasLandscapeResolution = width >= 900 && height >= 550 && ratio >= 1.12 && ratio <= 2.45;
    if (info.thumburl?.startsWith("https://upload.wikimedia.org/") &&
        photoLicenseAllowed(license) && relevance >= 55 && hasLandscapeResolution) {
      found.push({
        title, thumb: info.thumburl,
        source: page.fullurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`,
        license, licenseUrl: plainMetadata(meta.LicenseUrl?.value || ""), author,
        score: relevance + Math.min(24, Math.round(Math.sqrt(pixels) / 120)),
        pixels, width, height, relevance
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
  // Search Japanese and English destination aliases. A result must match the
  // named resort or area, meet landscape-resolution requirements, and carry
  // an explicit reusable licence before it can be displayed.
  const queries = [...new Set([
    r.photoQuery || `${r.name} ${r.prefecture} Japan ski resort`,
    ...(Array.isArray(r.photoQueries) ? r.photoQueries : []),
    `${r.name} ${r.prefecture} Japan ski resort`
  ])].filter(Boolean);
  // Use Wikimedia Commons only. Openverse's public API does not provide
  // browser CORS access for this site, so calling it from workers.dev always
  // fails before a photo can be returned. Wikimedia Commons explicitly
  // supports cross-origin API requests with origin=* (set above).
  const tasks = queries.slice(0, 3).map(phrase => searchCommonsPhrase(r, phrase));
  const results = await Promise.allSettled(tasks);
  const collected = new Map();
  for (const result of results) {
    if (result.status !== "fulfilled") continue;
    for (const photo of result.value) {
      const key = photo.thumb || photo.source;
      if (!collected.has(key)) collected.set(key, photo);
    }
  }
  return [...collected.values()]
    .sort((a, b) => b.score - a.score || b.relevance - a.relevance || b.pixels - a.pixels)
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
  // Phase 72.2A uses the curated Pexels library as the resort-card default;
  // do not let an asynchronous Wikimedia search replace that editorial selection.
  if (Array.isArray(window.YUKITERRA_PHOTO_LIBRARY) && window.YUKITERRA_PHOTO_LIBRARY.length) return [];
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
  [...new Set(state.resorts.map(r=>r.prefecture).filter(Boolean))].sort().forEach(p=>{const o=document.createElement("option");o.value=p;o.textContent=p;select.append(o)});
  const regionSelect=$("#regionFilter");
  if(regionSelect){[...new Set(state.resorts.map(r=>r.region).filter(Boolean))].sort().forEach(region=>{const o=document.createElement("option");o.value=region;o.textContent=region;regionSelect.append(o)});}
  $("#heroCount").textContent=state.resorts.length+"+";
  const familyCount=state.resorts.filter(r=>r.destinationType==="family-snow-park"||(r.destinationFeatures||[]).includes("family-snow-park")).length;
  const counts={"all":state.resorts.length,"major-resort":state.resorts.filter(r=>r.destinationType==="major-resort").length,"local-ski-area":state.resorts.filter(r=>r.destinationType==="local-ski-area").length,"family-snow-park":familyCount};
  Object.entries(counts).forEach(([key,value])=>{const node=$("#typeCount-"+key);if(node)node.textContent=value;});
  const summary=$("#directorySummary");if(summary)summary.textContent=state.resorts.length+" destinations · "+new Set(state.resorts.map(r=>r.prefecture)).size+" prefectures · source-linked information";
}
function applyFilters(){
  const term=$("#searchInput").value.trim().toLocaleLowerCase(),pref=$("#prefectureFilter").value,region=$("#regionFilter")?.value||"",level=$("#levelFilter").value;
  const rows=state.resorts.filter(r=>{
    const searchCorpus=[r.name,r.nameJa,r.prefecture,r.area,r.region,...(r.aliases||[]),...(r.tags||[]),...(r.activities||[]),...(r.photoQueries||[])].filter(Boolean).join(" ").normalize("NFKC").toLocaleLowerCase();
    const matchesText=!term||searchCorpus.includes(term.normalize("NFKC"));
    const matchesPref=!pref||r.prefecture===pref;
    const matchesRegion=!region||r.region===region;
    const matchesLevel=!level||(r.levels||[]).includes(level);
    const matchesActivity=state.activityFilter==="all"||(r.activities||[]).includes(state.activityFilter);
    const matchesQuick=state.quick==="all"||(state.quick==="saved"?state.favourites.has(r.id):r.region===state.quick);
    const matchesType=state.category==="all"||(state.category==="family-snow-park"?(r.destinationType==="family-snow-park"||(r.destinationFeatures||[]).includes("family-snow-park")):r.destinationType===state.category);
    return matchesText&&matchesPref&&matchesRegion&&matchesLevel&&matchesActivity&&matchesQuick&&matchesType;
  });
  const sort=$("#resortSort")?.value||state.sort||"recommended";
  state.sort=sort;
  const numericSort=field=>(a,b)=>{
    const av=a.mountainStats?.[field],bv=b.mountainStats?.[field];
    const ak=av!==undefined&&av!==null&&av!==""&&Number.isFinite(Number(av));
    const bk=bv!==undefined&&bv!==null&&bv!==""&&Number.isFinite(Number(bv));
    if(ak!==bk)return ak?-1:1;
    if(ak&&bk&&Number(av)!==Number(bv))return Number(bv)-Number(av);
    return a.name.localeCompare(b.name);
  };
  if(sort==="name") rows.sort((a,b)=>a.name.localeCompare(b.name));
  else if(sort==="completeness") rows.sort((a,b)=>{
    const fields=["summitElevationM","baseElevationM","verticalDropM","longestRunM","courses","lifts","maxGradientDeg"];
    const score=r=>fields.filter(k=>Number.isFinite(Number(r.mountainStats?.[k]))&&Number(r.mountainStats[k])>0).length+(r.official?1:0)+(r.trailMapUrl?1:0)+(r.profileSources?.length?1:0);
    return score(b)-score(a)||a.name.localeCompare(b.name);
  });
  else if(sort==="prefecture") rows.sort((a,b)=>a.prefecture.localeCompare(b.prefecture)||a.name.localeCompare(b.name));
  else if(sort==="summit") rows.sort(numericSort("summitElevationM"));
  else if(sort==="vertical") rows.sort(numericSort("verticalDropM"));
  else if(sort==="courses") rows.sort(numericSort("courses"));
  else if(sort==="lifts") rows.sort(numericSort("lifts"));
  state.filtered=rows;
  state.visible=9;renderCards();
}
function renderCards(){
  const grid=$("#resortGrid");grid.innerHTML="";
  const items=state.filtered.slice(0,state.visible);
  items.forEach((r,index)=>{
    const stats=r.mountainStats||{};
    const facts=[["SUMMIT",stats.summitElevationM,"m"],["VERTICAL DROP",stats.verticalDropM,"m"],["COURSES",stats.courses,""]]
      .filter(([,value])=>value!==undefined&&value!==null&&value!==""&&Number.isFinite(Number(value))).slice(0,3);
    const factMarkup=facts.length?facts.map(([label,value,unit])=>`<div class="discovery-card-fact"><span>${label}</span><b>${Number(value).toLocaleString("en-US")}${unit?" "+unit:""}</b></div>`).join(""):'<div class="discovery-card-fact discovery-card-fact-empty"><span>MOUNTAIN DATA</span><b>Not recorded</b></div>';
    const levelMarkup=(r.levels||[]).slice(0,3).map(l=>`<span class="level-tag">${escapeHTML(l)}</span>`).join("");
    const tagMarkup=(r.tags||[]).slice(0,2).map(tag=>`<span class="discovery-tag">${escapeHTML(tag)}</span>`).join("");
    const qualityLabel=r.dataQuality==="verified"?"SOURCE VERIFIED":r.dataQuality==="partial"?"PARTIAL DATA":"DATA NOT VERIFIED";
    const qualityClass=r.dataQuality==="verified"?"is-verified":r.dataQuality==="partial"?"is-partial":"is-unverified";
    const qualityMarkup=`<span class="discovery-data-quality ${qualityClass}" title="${escapeHTML(r.statsStatus||"Mountain statistics may be incomplete")}">${qualityLabel}</span>`;
    const typeLabels={"major-resort":"MAJOR RESORT","local-ski-area":"LOCAL SKI AREA","family-snow-park":"FAMILY SNOW PARK"};
    const typeLabel=typeLabels[r.destinationType]||"DESTINATION";
    const typeMarkup=`<span class="destination-type-tag type-${escapeHTML(r.destinationType||"unknown")}" title="${escapeHTML(r.destinationTypeStatus||"Directory category")}">${typeLabel}</span>`;
    const card=document.createElement("article");card.className="resort-card";card.dataset.resortId=r.id;card.tabIndex=0;card.setAttribute("role","group");card.setAttribute("aria-label",`Resort card: ${r.name}. Select this card to open the full resort profile.`);
    card.innerHTML=`<div class="card-image photo-frame" data-photo-mode="card">${photoMarkup(r)}<span class="card-region">${escapeHTML((r.region||"JAPAN").toUpperCase())}</span><span class="card-open" aria-hidden="true">↗</span></div><div class="card-body"><div class="discovery-card-overline"><span>${escapeHTML(r.area||"Area not listed")} · ${escapeHTML(r.prefecture||"Japan")}</span><span>${String(index+1).padStart(2,"0")}</span></div><h3>${escapeHTML(r.name)}</h3><p class="discovery-card-description">${escapeHTML(r.description||"Explore this mountain destination in the official resort guide.")}</p><div class="discovery-card-tags">${typeMarkup}${levelMarkup}${tagMarkup}</div><div class="discovery-card-quality-row">${qualityMarkup}<span class="discovery-card-location">${escapeHTML(r.prefecture||"Japan")}</span></div><div class="discovery-card-facts">${factMarkup}</div><div class="card-actions discovery-card-actions"><a class="card-link card-profile-link discovery-primary-link" href="./?page=resort&amp;id=${encodeURIComponent(r.id)}" aria-label="Explore full resort profile for ${escapeHTML(r.name)}">Explore resort <span aria-hidden="true">↗</span></a><button class="compare-add" data-compare="${escapeHTML(r.id)}" type="button">${state.compareIds.includes(r.id)?"✓ Added":"＋ Compare"}</button><button class="favourite-toggle ${state.favourites.has(r.id)?"saved":""}" data-favourite="${escapeHTML(r.id)}" type="button" aria-label="${state.favourites.has(r.id)?"Remove":"Save"} ${escapeHTML(r.name)}" aria-pressed="${state.favourites.has(r.id)}">${state.favourites.has(r.id)?"★":"☆"}</button></div></div></div>`;
    card.addEventListener("click",e=>{if(e.target.closest("[data-compare],[data-favourite],a"))return;openResortProfile(r)});
    card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){if(e.target.closest("[data-compare],[data-favourite],a"))return;e.preventDefault();openResortProfile(r)}});
    card.querySelector("[data-compare]")?.addEventListener("click",e=>{e.stopPropagation();toggleCompare(r.id)});
    card.querySelector("[data-favourite]")?.addEventListener("click",e=>{e.stopPropagation();toggleFavourite(r.id)});
    grid.append(card);
  });
  $("#resultCount").textContent=`SHOWING ${items.length} OF ${state.filtered.length} DESTINATIONS`;
  $("#emptyState").hidden=state.filtered.length!==0;
  $("#showMore").hidden=state.visible>=state.filtered.length||state.filtered.length===0;
  $("#showMore").textContent=`Show ${Math.min(9,state.filtered.length-state.visible)} more resorts ↓`;
}

function openResortProfile(r){if(!r?.id)return;window.location.assign(`./?page=resort&id=${encodeURIComponent(r.id)}`)}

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
function renderTrailLibrary(){
  const grid=document.querySelector("#trailLibraryGrid"),search=document.querySelector("#trailSearch"),pref=document.querySelector("#trailPrefecture");
  if(!grid||!search||!pref)return;
  const known=new Set([...pref.options].map(o=>o.value));
  [...new Set(state.resorts.map(r=>r.prefecture))].sort().forEach(name=>{if(!known.has(name)){const o=document.createElement("option");o.value=name;o.textContent=name;pref.append(o)}});
  const q=search.value.trim().toLowerCase(),p=pref.value;
  const rows=state.resorts.filter(r=>(!p||r.prefecture===p)&&(!q||(r.name+" "+r.area+" "+r.prefecture).toLowerCase().includes(q))).sort((a,b)=>a.prefecture.localeCompare(b.prefecture)||a.name.localeCompare(b.name));
  $("#trailCount").textContent=rows.length+" of "+state.resorts.length+" resort profiles";
  grid.innerHTML=rows.map(r=>{
    const m=r.mountainStats||{},direct=!!r.trailMapUrl;
    const metrics=[m.courses?m.courses+" courses":null,m.lifts?m.lifts+" lifts":null,m.verticalDropM?Number(m.verticalDropM).toLocaleString()+" m vertical":null,m.longestRunM?Number(m.longestRunM).toLocaleString()+" m longest run":null].filter(Boolean);
    const mapUrl=r.trailMapUrl||r.official||("https://www.google.com/search?q="+encodeURIComponent(r.name+" "+r.prefecture+" official ski trail map"));
    const mapLabel=direct?(r.trailMapLabel||"Published map / resort guide"):"Official resort website";
    return '<article class="trail-library-card"><div class="trail-library-top"><span>'+escapeHTML(r.prefecture)+" · "+escapeHTML(r.area)+'</span><span class="trail-map-badge '+(direct?"verified":"search")+'">'+(direct?"OFFICIAL MAP LINK":"OFFICIAL SOURCE")+'</span></div><div class="resort-mini-map p41-card-map" data-p41-card-map="'+escapeHTML(r.id)+'" role="img" aria-label="Loading real elevation terrain preview for '+escapeHTML(r.name)+'"><div class="p41-card-map-canvas"></div><span class="p41-card-map-mode">3D TERRAIN · LOADING</span><span class="p41-card-map-credit">© OpenStreetMap · CARTO · Mapzen/AWS DEM · OpenTopoMap</span><button type="button" class="p41-card-map-open" data-p41-open-map="'+escapeHTML(r.id)+'" aria-label="Open full 3D terrain map for '+escapeHTML(r.name)+'">Explore map ↗</button></div><h3>'+escapeHTML(r.name)+'</h3><p>'+escapeHTML(r.description||"")+'</p><div class="trail-metrics">'+(metrics.length?metrics.map(x=>"<span>"+escapeHTML(x)+"</span>").join(""):"<span>Mountain figures not verified</span>")+'</div><div class="trail-difficulty-tags">'+(r.levels||[]).map(x=>"<span>"+escapeHTML(x)+"</span>").join("")+'</div><div class="trail-library-actions"><button type="button" class="trail-open-map" data-p41-open-map="'+escapeHTML(r.id)+'">Explore 3D terrain →</button><a href="'+escapeHTML(mapUrl)+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(mapLabel)+' ↗</a></div></article>';
  }).join("")||'<p class="lift-status-empty">No resorts match this search.</p>';
  grid.querySelectorAll("[data-p41-open-map]").forEach(button=>button.addEventListener("click",event=>{
    event.stopPropagation();
    const resort=state.resorts.find(item=>item.id===button.dataset.p41OpenMap);
    if(!resort)return;
    if(window.P41TrailMap&&typeof window.P41TrailMap.selectResort==="function")window.P41TrailMap.selectResort(resort.id,true);
    else openResortMapModal(resort);
  }));
}

let resortDetailMap=null, resortDetailTimer=null, resortDetailMarkers=[];
function openResortMapModal(r){
 const modal=$("#resortMapModal");if(!modal)return;
 const m=r.mountainStats||{};
 $("#resortMapTitle").textContent=r.name;
 $("#resortMapPlace").textContent=(r.area||"")+" · "+(r.prefecture||"");
 $("#resortMapMetrics").innerHTML=[[m.courses,"Courses"],[m.lifts,"Lifts"],[m.verticalDropM?Number(m.verticalDropM).toLocaleString()+" m":null,"Vertical drop"],[m.longestRunM?Number(m.longestRunM).toLocaleString()+" m":null,"Longest run"]].filter(x=>x[0]!==undefined&&x[0]!==null).map(x=>"<span><b>"+escapeHTML(String(x[0]))+"</b>"+escapeHTML(x[1])+"</span>").join("")||"<span>Mountain statistics not verified</span>";
 $("#resortMapAccuracy").textContent="Location marker only. This fallback does not show verified piste or cableway geometry.";
 $("#resortMapOfficial").href=r.official||"#";
 $("#resortMapTrailLink").href=r.trailMapUrl||r.official||"#";
 $("#resortMapStatus").textContent="Opening a two-dimensional resort locator. Use the operator's official map for trail details.";
 modal.hidden=false;document.body.classList.add("map-modal-open");
 setTimeout(()=>{
  if(!window.L){$("#resortDetailMap").innerHTML='<div style="padding:30px;color:#344b57">Map library unavailable.</div>';return;}
  if(resortDetailTimer){clearInterval(resortDetailTimer);resortDetailTimer=null;}
  if(resortDetailMap){resortDetailMap.remove();resortDetailMap=null;}
  resortDetailMap=L.map("resortDetailMap",{scrollWheelZoom:true}).setView([r.lat,r.lng],12);
  L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{maxZoom:17,attribution:'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · OpenTopoMap'}).addTo(resortDetailMap);
  L.marker([r.lat,r.lng]).addTo(resortDetailMap).bindPopup("<b>"+escapeHTML(r.name)+"</b><br>"+escapeHTML(r.area||"")).openPopup();
  setTimeout(()=>resortDetailMap&&resortDetailMap.invalidateSize(),150);
 },120);
 const params=new URLSearchParams({latitude:r.lat,longitude:r.lng,timezone:"Asia/Tokyo",current:"temperature_2m,apparent_temperature,weather_code,snowfall,wind_speed_10m",daily:"snowfall_sum,temperature_2m_min,temperature_2m_max",forecast_days:"1"});
 fetchOpenMeteo("https://api.open-meteo.com/v1/forecast?"+params.toString()).then(data=>{
  const current=data.current||{};
  $("#resortMapStatus").textContent="Current model weather · "+(current.temperature_2m??"—")+"°C · Snowfall "+(current.snowfall??"—")+" cm · Wind "+(current.wind_speed_10m??"—")+" km/h"+(data.__yukiterraCache?.stale?" · Cached data may be out of date":"")+". Lift and trail operation must be checked with the official resort.";
 }).catch(()=>{$("#resortMapStatus").textContent="Current weather is temporarily unavailable. Check the official resort report.";});
}

function closeResortMapModal(){const modal=$("#resortMapModal");if(modal)modal.hidden=true;document.body.classList.remove("map-modal-open");if(resortDetailTimer){clearInterval(resortDetailTimer);resortDetailTimer=null}if(resortDetailMap){resortDetailMap.remove();resortDetailMap=null}}

function renderDataAudit(){
  const summary=$("#dataAuditSummary"),grid=$("#dataAuditGrid");if(!summary||!grid)return;
  const total=state.resorts.length;
  const withOfficial=state.resorts.filter(r=>/^https?:\/\//i.test(r.official||"")).length;
  const fields=["summitElevationM","baseElevationM","verticalDropM","longestRunM","courses","lifts","maxGradientDeg"];
  const withStats=state.resorts.filter(r=>fields.some(k=>Number(r.mountainStats?.[k])>0)).length;
  const verified=state.resorts.filter(r=>String(r.statsStatus||"").toLowerCase()==="verified").length;
  const reviewed=state.resorts.filter(r=>r.dataReviewed).length;
  const directMaps=state.resorts.filter(r=>r.trailMapUrl).length;
  summary.innerHTML=[[total,"RESORT PROFILES"],[withOfficial,"OFFICIAL LINKS"],[withStats,"PROFILES WITH NUMERIC STATS"],[verified,"FULLY VERIFIED STAT SETS"],[directMaps,"DIRECT OFFICIAL MAP LINKS"]].map(([n,l])=>`<article class="data-audit-metric"><b>${n}</b><span>${l}</span></article>`).join("");
  const sorted=[...state.resorts].sort((a,b)=>{
    const score=r=>fields.filter(k=>Number(r.mountainStats?.[k])>0).length+(r.official?1:0)+(r.profileSources?.length?1:0)+(r.trailMapUrl?1:0);
    return score(a)-score(b)||a.name.localeCompare(b.name);
  });
  grid.innerHTML=sorted.map(r=>{
    const stats=r.mountainStats||{},numeric=fields.filter(k=>Number(stats[k])>0).length;
    const stateLabel=r.statsStatus==="verified"?"Verified source set":r.statsStatus==="partially verified"?"Partially verified":"Not verified";
    const sourceCount=(r.profileSources||[]).length;
    return `<article class="data-audit-card"><div><span>${escapeHTML(r.prefecture)} · ${escapeHTML(r.area)}</span><b>${escapeHTML(r.name)}</b></div><div class="data-audit-tags"><span class="${r.official?'audit-good':'audit-missing'}">${r.official?'Official link present':'Official link missing'}</span><span class="${numeric?'audit-good':'audit-missing'}">${numeric}/7 numeric fields</span><span class="${r.dataReviewed?'audit-good':'audit-missing'}">${r.dataReviewed?`Guide review ${escapeHTML(r.dataReviewed)}`:'No review date'}</span><span class="${r.trailMapUrl?'audit-good':'audit-missing'}">${r.trailMapUrl?'Direct map link':'Map search only'}</span></div><p>${escapeHTML(stateLabel)} · ${sourceCount} listed sources. ${escapeHTML(r.dataQuality||'quality not classified')} data record. This guide review date is not an operator confirmation date.</p><a href="${escapeHTML(r.official||'#')}" target="_blank" rel="noopener">${r.official?'Open official source ↗':'Official source unavailable'}</a></article>`;
  }).join("");
}
function renderLiftStatus(){
  const grid=$("#liftStatusGrid"), search=$("#statusSearch"), prefecture=$("#statusPrefecture");
  if(!grid||!search||!prefecture)return;
  const current=new Set([...prefecture.options].map(o=>o.value));
  [...new Set(state.resorts.map(r=>r.prefecture))].sort().forEach(name=>{if(!current.has(name)){const option=document.createElement("option");option.value=name;option.textContent=name;prefecture.append(option)}});
  const q=search.value.trim().toLowerCase(),pref=prefecture.value;
  const matches=state.resorts.filter(r=>(!pref||r.prefecture===pref)&&(!q||`${r.name} ${r.area} ${r.prefecture}`.toLowerCase().includes(q))).sort((a,b)=>a.prefecture.localeCompare(b.prefecture)||a.name.localeCompare(b.name));
  $("#statusCount").textContent=`${matches.length} of ${state.resorts.length} resorts`;
  grid.innerHTML=matches.map(r=>{
    const direct=!!r.conditionPageUrl;
    const href=r.conditionPageUrl||r.official||"#";
    const stat=r.statsStatus||"not verified";
    const known=Object.entries(r.mountainStats||{}).filter(([k,v])=>["summitElevationM","baseElevationM","verticalDropM","longestRunM","courses","lifts","maxGradientDeg"].includes(k)&&typeof v==="number"&&v>0).length;
    return `<article class="lift-status-card"><div class="lift-status-card-top"><span>${escapeHTML(r.prefecture)} · ${escapeHTML(r.area)}</span><span class="${direct?'status-source-operator':'status-unverified'}">${direct?'OPERATOR UPDATE PAGE':'SOURCE LINK ONLY'}</span></div><h3>${escapeHTML(r.name)}</h3><div class="lift-status-lines"><div><span>Lift operation</span><b>Check operator's current report</b></div><div><span>Trail / course status</span><b>Check operator's current report</b></div><div><span>This guide's feed state</span><b>${direct?'Operator page linked · not polled':'No direct status feed integrated'}</b></div></div><div class="condition-card-meta"><span>${known}/7 key mountain fields recorded</span><span>Statistics: ${escapeHTML(stat)}</span></div><div class="lift-status-actions"><a href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer">${direct?'Open operator status page ↗':'Open official resort site ↗'}</a><button type="button" data-status-guide="${escapeHTML(r.id)}">Resort details</button></div></article>`;
  }).join("")||'<p class="lift-status-empty">No resorts match this search. Try another name or prefecture.</p>';
  grid.querySelectorAll("[data-status-guide]").forEach(button=>button.addEventListener("click",()=>{const resort=state.resorts.find(r=>r.id===button.dataset.statusGuide);if(resort)openResortProfile(resort)}));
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
  const fullProfile=$("#modalFullProfile");if(fullProfile)fullProfile.href=`./?page=resort&id=${encodeURIComponent(r.id)}`;
  $("#modalOfficial").href=r.official||"#";setupModalTripActions(r);$("#modalMap").onclick=()=>{closeModal();document.querySelector("#map-section").scrollIntoView({behavior:"smooth"});setTimeout(()=>focusMarker(r.id),450)};
  $("#resortModal").hidden=false;document.body.style.overflow="hidden";$("#modalClose").focus();
}
function closeModal(){$("#resortModal").hidden=true;document.body.style.overflow=""}
function initMap(){
  if(!window.L){$("#resortMap").innerHTML='<div style="padding:30px;color:#344b57">Map library could not load. Please check your internet connection.</div>';return}
  state.map=L.map("resortMap",{scrollWheelZoom:false}).setView([36.55,138.05],7);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(state.map);
  state.resorts.forEach(r=>{
    const marker=L.circleMarker([r.lat,r.lng],{radius:7,color:"#fff",weight:2,fillColor:"#3f8098",fillOpacity:1}).addTo(state.map);
    marker.bindPopup(`<div class="map-popup"><b>${escapeHTML(r.name)}</b><span>${escapeHTML(r.area)}, ${escapeHTML(r.prefecture)}</span><br><a href="./?page=resort&amp;id=${encodeURIComponent(r.id)}">Open full resort profile ↗</a></div>`);
    state.markers.set(r.id,marker);
  });
}
function initActivityMap(){
  const select=$("#activityMapFilter");
  if(!select)return;
  const activities=[...new Set(state.resorts.flatMap(r=>r.activities||[]))].sort();
  activities.forEach(a=>{const o=document.createElement("option");o.value=a;o.textContent=a;select.append(o)});
  if(window.L){
    state.activityMap=L.map("activityMap",{scrollWheelZoom:false}).setView([36.55,138.05],7);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(state.activityMap);
    state.resorts.forEach(r=>{
      const marker=L.circleMarker([r.lat,r.lng],{radius:7,color:"#fff",weight:2,fillColor:"#e66d3e",fillOpacity:1});
      marker.bindPopup(`<div class="map-popup"><b>${escapeHTML(r.name)}</b><span>${escapeHTML(r.area)}, ${escapeHTML(r.prefecture)}</span><br><a href="./?page=resort&amp;id=${encodeURIComponent(r.id)}">Open full resort guide ↗</a></div>`);
      marker.on("click",()=>setActiveActivityCard(r.id,false));
      state.activityMarkers.set(r.id,marker);
    });
  }else{
    $("#activityMap").innerHTML='<div class="activity-map-fallback">The interactive map could not load. Matching resort cards are still available below.</div>';
  }
  select.addEventListener("change",()=>{state.activityFilter=select.value;renderActivityMap(select.value)});
  $("#activityDestinationSearch")?.addEventListener("input",()=>renderActivityMap(state.activityFilter));
  $("#activityDestinationSort")?.addEventListener("change",()=>renderActivityMap(state.activityFilter));
  renderActivityMap(state.activityFilter||"all");
}
function activityDestinationMatches(activity){
  const query=($("#activityDestinationSearch")?.value||"").trim().toLocaleLowerCase();
  let matches=state.resorts.filter(r=>(activity==="all"||(r.activities||[]).includes(activity))&&(!query||[r.name,r.area,r.prefecture,r.region].some(v=>String(v||"").toLocaleLowerCase().includes(query))));
  const sort=$("#activityDestinationSort")?.value||"recommended";
  if(sort==="name")matches.sort((a,b)=>a.name.localeCompare(b.name));
  if(sort==="prefecture")matches.sort((a,b)=>a.prefecture.localeCompare(b.prefecture)||a.name.localeCompare(b.name));
  return matches;
}
function renderActivityCards(matches){
  const grid=$("#activityResortCards");if(!grid)return;
  $("#activityCardCount").textContent=`${matches.length} matching ${matches.length===1?"resort":"resorts"}`;
  $("#activityMatchingCount").textContent=`${matches.length} ${matches.length===1?"destination":"destinations"}`;
  grid.innerHTML=matches.map((r,index)=>{
    const activities=(r.activities||[]).slice(0,4).map(a=>`<span class="activity-resort-tag">${escapeHTML(a)}</span>`).join("");
    const stats=r.mountainStats||{};
    const facts=[[stats.summitElevationM,"m summit"],[stats.courses,"courses"],[stats.lifts,"lifts"]].filter(([v])=>v!==undefined&&v!==null&&v!=="").slice(0,3);
    const factMarkup=facts.map(([v,label])=>`<span><b>${Number(v).toLocaleString("en-US")}</b> ${label}</span>`).join("");
    return `<article class="activity-resort-card" data-activity-card="${escapeHTML(r.id)}">
      <div class="activity-resort-image">${photoMarkup(r)}<span class="activity-resort-region">${escapeHTML((r.region||"JAPAN").toUpperCase())}</span></div>
      <div class="activity-resort-content"><div class="activity-resort-location">${escapeHTML(r.area||"Area not listed")} · ${escapeHTML(r.prefecture||"Japan")}</div>
      <h4>${escapeHTML(r.name)}</h4><p>${escapeHTML(r.description||"Explore this mountain destination in the official resort guide.")}</p>
      <div class="activity-resort-tags">${activities}</div><div class="activity-resort-facts">${factMarkup||"<span>Mountain statistics not verified</span>"}</div>
      <div class="activity-resort-actions"><button type="button" class="activity-locate-button" data-activity-locate="${escapeHTML(r.id)}">Locate on map <span>⌖</span></button><a class="activity-profile-button" href="./?page=resort&amp;id=${encodeURIComponent(r.id)}">Explore resort ↗</a></div></div></article>`;
  }).join("")||'<div class="activity-cards-empty"><b>No matching destinations found.</b><span>Try a different resort name, city or prefecture, or choose another activity.</span></div>';
  grid.querySelectorAll("[data-activity-locate]").forEach(button=>button.addEventListener("click",()=>setActiveActivityCard(button.dataset.activityLocate,true)));
  grid.querySelectorAll("[data-activity-card]").forEach(card=>card.addEventListener("click",event=>{if(event.target.closest("a,button"))return;setActiveActivityCard(card.dataset.activityCard,false)}));
  matches.forEach(r=>loadResortPhoto(r));
}
function setActiveActivityCard(id,scrollToCard=false){
  document.querySelectorAll("[data-activity-card]").forEach(card=>{
    const active=card.dataset.activityCard===id;
    card.classList.toggle("is-map-selected",active);
    if(active){card.setAttribute("aria-current","true");if(scrollToCard)card.scrollIntoView({behavior:"smooth",block:"center"})}
    else{card.removeAttribute("aria-current")}
  });
  const marker=state.activityMarkers.get(id);
  if(marker&&state.activityMap){
    state.activityMap.setView(marker.getLatLng(),10,{animate:true});
    marker.openPopup();
  }
}
function renderActivityMap(activity="all"){
  const matches=activityDestinationMatches(activity);
  state.activityMarkers.forEach((marker,id)=>{
    const r=state.resorts.find(x=>x.id===id);
    const show=matches.some(match=>match.id===id);
    if(show){if(!state.activityMap.hasLayer(marker))marker.addTo(state.activityMap)}
    else if(state.activityMap.hasLayer(marker))state.activityMap.removeLayer(marker);
  });
  $("#activityMapCount").textContent=`${matches.length} ${matches.length===1?"destination":"destinations"} ${activity==="all"?"matching your search":`matching ${activity.toLowerCase()}`}`;
  $("#activityMapList").innerHTML=matches.map(r=>`<button type="button" class="activity-map-result" data-activity-open="${escapeHTML(r.id)}"><b>${escapeHTML(r.name)}</b><span>${escapeHTML(r.area)} · ${escapeHTML(r.prefecture)}</span></button>`).join("")||'<p class="activity-map-empty">No destinations match this search. Try another name or prefecture.</p>';
  $("#activityMapList").querySelectorAll("[data-activity-open]").forEach(b=>b.addEventListener("click",()=>setActiveActivityCard(b.dataset.activityOpen,true)));
  renderActivityCards(matches);
  if(state.activityMap&&matches.length){const bounds=L.latLngBounds(matches.map(r=>[r.lat,r.lng]));state.activityMap.fitBounds(bounds.pad(.12),{maxZoom:8})}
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
  const params=new URLSearchParams({
    latitude:r.lat,longitude:r.lng,timezone:"Asia/Tokyo",forecast_days:"7",
    current:"temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,snowfall,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m",
    hourly:"snow_depth,snowfall,temperature_2m,precipitation_probability,wind_speed_10m,wind_gusts_10m,weather_code,freezing_level_height",
    daily:"weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max"
  });
  const url=`https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  try{
    const data=await fetchOpenMeteo(url,{force});
    state.weatherCache.set(r.id,data);renderWeather(r,data);
  }catch(err){
    const previous=state.weatherCache.get(r.id);
    if(previous){renderWeather(r,{...previous,__yukiterraCache:{stale:true,savedAt:Date.now(),source:"memory-fallback"}});return}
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
  const cacheNote=d.__yukiterraCache?.stale?" · Cached forecast (may be out of date)":d.__yukiterraCache?.source==="session-cache"?" · Recent session cache":"";
  $("#weatherStatus").textContent=`${r.name} · Model update ${updated} JST · Forecast point elevation ${d.elevation??"—"} m${cacheNote}`;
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

const webcamAvailability = new Map();
function webcamKey(resort,camera){return String(resort.id)+"|"+String(camera.url||"");}
function webcamCacheUrl(url,bucket){
  if(!url)return "";
  const join=url.includes("?")?"&":"?";
  return url+join+"cjsnow="+bucket;
}
function webcamVideoId(url){
  try{const u=new URL(url);if(u.hostname.includes("youtube.com"))return u.searchParams.get("v");if(u.hostname==="youtu.be")return u.pathname.slice(1)}catch(e){}
  return null;
}
function webcamSourceKind(camera){
  if(webcamVideoId(camera.url))return "youtube";
  if(camera.previewUrl)return "still";
  return "external";
}
function webcamStatus(camera,resort){
  const kind=webcamSourceKind(camera),state=webcamAvailability.get(webcamKey(resort,camera));
  if(kind==="external")return {key:"external",label:"EXTERNAL VIEWER",detail:"Provider page · not independently checked"};
  if(state==="unavailable")return {key:"unavailable",label:"PREVIEW UNAVAILABLE",detail:"Preview image did not load in this browser"};
  if(state==="responding")return {key:"responding",label:kind==="youtube"?"THUMBNAIL RESPONDING":"PREVIEW RESPONDING",detail:kind==="youtube"?"Thumbnail loaded · stream status not verified":"Camera image endpoint responded"};
  return {key:"checking",label:"CHECKING PREVIEW",detail:"Waiting for preview image response"};
}
function updateWebcamSummary(){
  const node=$("#webcamSummary");if(!node)return;
  const cameras=state.resorts.flatMap(r=>(r.webcams||[]).filter(c=>c&&c.url).map(c=>({r,c})));
  const previews=cameras.filter(({c})=>webcamSourceKind(c)!=="external");
  const external=cameras.length-previews.length;
  const responding=previews.filter(({r,c})=>webcamAvailability.get(webcamKey(r,c))==="responding").length;
  const unavailable=previews.filter(({r,c})=>webcamAvailability.get(webcamKey(r,c))==="unavailable").length;
  node.innerHTML=[
    ["CAMERA LINKS",cameras.length,"Across "+new Set(cameras.map(x=>x.r.id)).size+" resort locations"],
    ["IMAGE PREVIEWS",previews.length,"Still images and YouTube thumbnails"],
    ["EXTERNAL VIEWERS",external,"Operator-hosted camera pages"],
    ["PREVIEWS RESPONDING",responding,unavailable+" preview(s) unavailable in this session"]
  ].map((x,i)=>'<article class="'+(i===3?"p59-stat-emphasis":"")+'"><span>'+x[0]+'</span><b>'+x[1]+'</b><small>'+escapeHTML(x[2])+'</small></article>').join("");
}
function updateWebcamCount(visible,all){
  const node=$("#webcamCount");if(!node)return;
  const responding=all.filter(({r,c})=>webcamAvailability.get(webcamKey(r,c))==="responding").length;
  const unavailable=all.filter(({r,c})=>webcamAvailability.get(webcamKey(r,c))==="unavailable").length;
  node.textContent=visible+" of "+all.length+" camera links shown · "+responding+" previews responding · "+unavailable+" unavailable";
}
function webcamPreviewMarkup(camera,resort,idx){
  const videoId=webcamVideoId(camera.url);
  const refresh=Math.max(30,Number(camera.previewRefreshSeconds)||(videoId?120:60));
  const previewUrl=camera.previewUrl||(videoId?"https://i.ytimg.com/vi/"+videoId+"/hqdefault_live.jpg":null);
  const status=webcamStatus(camera,resort);
  if(!previewUrl){
    return '<div class="webcam-preview webcam-preview-empty p59-camera-empty"><div class="webcam-preview-empty-icon">◉</div><div><strong>Camera hosted by provider</strong><span>Open the operator’s camera page to view the current image or stream.</span></div><span class="webcam-preview-tag">EXTERNAL VIEWER</span></div>';
  }
  const bucket=Math.floor(Date.now()/(refresh*1000));
  const kind=videoId?"youtube":"still";
  const play=videoId?'<button type="button" class="webcam-play-btn" data-webcam-play="'+idx+'" data-video-id="'+escapeHTML(videoId)+'">▶ Open live player</button>':"";
  return '<div class="webcam-preview webcam-preview-'+kind+' p59-camera-preview" data-preview-kind="'+kind+'"><img class="webcam-preview-image" src="'+escapeHTML(webcamCacheUrl(previewUrl,bucket))+'" data-preview-src="'+escapeHTML(previewUrl)+'" data-preview-refresh="'+refresh+'" data-camera-key="'+escapeHTML(webcamKey(resort,camera))+'" loading="lazy" decoding="async" alt="'+escapeHTML(resort.name+" — "+camera.label+" camera preview")+'"><span class="webcam-preview-tag">'+(videoId?"YOUTUBE THUMBNAIL":"OPERATOR IMAGE")+'</span><span class="p59-camera-status p59-status-'+status.key+'" data-camera-status-tag>'+status.label+'</span><span class="webcam-preview-unavailable" hidden>Preview image unavailable</span>'+play+'</div>';
}
function startWebcamPreviewRefresh(){
  if(window.__cjsnowWebcamRefresh)return;
  window.__cjsnowWebcamRefresh=window.setInterval(()=>{
    if(document.hidden)return;
    document.querySelectorAll("#webcamGrid img[data-preview-src]").forEach(img=>{
      const seconds=Math.max(30,Number(img.dataset.previewRefresh)||60);
      if(img.dataset.previewState==="unavailable")return;
      const bucket=Math.floor(Date.now()/(seconds*1000));
      img.src=webcamCacheUrl(img.dataset.previewSrc,bucket);
    });
  },30000);
}
function renderWebcams(){
  const grid=$("#webcamGrid"),search=$("#webcamSearch"),pref=$("#webcamPrefecture"),type=$("#webcamType"),availability=$("#webcamAvailability");
  if(!grid)return;
  if(pref){const existing=new Set([...pref.options].map(o=>o.value));[...new Set(state.resorts.map(r=>r.prefecture))].sort().forEach(name=>{if(!existing.has(name)){const o=document.createElement("option");o.value=name;o.textContent=name;pref.append(o)}})}
  const q=(search?.value||"").trim().toLowerCase(),p=pref?.value||"",t=type?.value||"",av=availability?.value||"";
  const resortRows=state.resorts.filter(r=>(!p||r.prefecture===p)&&(!q||(""+r.name+" "+r.area+" "+r.prefecture).toLowerCase().includes(q)));
  const all=resortRows.flatMap(r=>(r.webcams||[]).filter(c=>c&&c.url).map(c=>({r,c})));
  const noCamera=resortRows.filter(r=>!(r.webcams||[]).some(c=>c&&c.url));
  const rows=all.filter(({r,c})=>{
    const kind=webcamSourceKind(c),status=webcamStatus(c,r).key;
    if(av==="unlisted")return false;
    if(q&&!(String(r.name+" "+r.area+" "+r.prefecture+" "+(c.label||"")).toLowerCase().includes(q)))return false;
    if(t&&kind!==t)return false;
    if(av==="responding"&&status!=="responding")return false;
    if(av==="unavailable"&&status!=="unavailable")return false;
    if(av==="external"&&kind!=="external")return false;
    return true;
  });
  const cards=rows.map(({r,c},idx)=>{
    const key=webcamKey(r,c),kind=webcamSourceKind(c),status=webcamStatus(c,r);
    const preview=webcamPreviewMarkup(c,r,idx);
    const viewer=c.viewerUrl?'<a class="webcam-alternative-link" href="'+escapeHTML(c.viewerUrl)+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(c.viewerLabel||"Alternative camera viewer")+' ↗</a>':"";
    const detail=kind==="youtube"?"YouTube thumbnail preview · the live stream is not verified until opened.":kind==="still"?"Operator-hosted image · refreshes on the provider’s published image URL.":"The camera is hosted by its operator; YUKITERRA links to the original viewer.";
    const profile='<a class="p59-profile-link" href="./?page=resort&id='+encodeURIComponent(r.id)+'">Resort details ↗</a>';
    return '<article class="webcam-card webcam-live-card p59-webcam-card" data-camera-key="'+escapeHTML(key)+'" data-camera-kind="'+kind+'" data-camera-status="'+status.key+'">'+preview+'<div class="webcam-card-body"><div class="p59-card-meta"><span>'+escapeHTML(r.prefecture.toUpperCase())+' · '+escapeHTML(r.area)+'</span><span class="p59-source-kind">'+(kind==="youtube"?"YOUTUBE":kind==="still"?"IMAGE FEED":"EXTERNAL")+'</span></div><h3>'+escapeHTML(r.name)+'</h3><p class="webcam-camera-label">'+escapeHTML(c.label)+'</p><p class="p59-camera-description">'+detail+'</p><div class="p59-card-links"><a class="webcam-open-link" href="'+escapeHTML(c.url)+'" target="_blank" rel="noopener noreferrer">'+(kind==="youtube"?"Open YouTube feed ↗":kind==="still"?"Open original camera ↗":"Open provider camera ↗")+'</a>'+viewer+'</div>'+profile+'</div></article>';
  }).join("");
  const showUnlisted=!t&&(!av||av==="unlisted");
  const unmatched=showUnlisted?noCamera.map(r=>'<article class="webcam-card webcam-unlisted-card p59-webcam-card p59-no-camera"><div class="webcam-preview webcam-preview-empty"><div class="webcam-preview-empty-icon">⌖</div><div><strong>No camera link confirmed</strong><span>No verified camera source is listed for this resort yet.</span></div><span class="p59-camera-status p59-status-unlisted">NO CAMERA LISTED</span></div><div class="webcam-card-body"><div class="p59-card-meta"><span>'+escapeHTML(r.prefecture.toUpperCase())+' · '+escapeHTML(r.area)+'</span><span class="p59-source-kind">NOT LISTED</span></div><h3>'+escapeHTML(r.name)+'</h3><p class="p59-camera-description">No confirmed camera link is currently available in the directory.</p><a class="webcam-open-link" href="'+escapeHTML(r.official||"#")+'" target="_blank" rel="noopener noreferrer">Check official resort site ↗</a><a class="p59-profile-link" href="./?page=resort&id='+encodeURIComponent(r.id)+'">Resort details ↗</a></div></article>').join(""):"";
  grid.innerHTML=cards+unmatched||'<p class="lift-status-empty">No cameras match these filters. Try another prefecture or camera type.</p>';
  grid.querySelectorAll(".webcam-preview-image").forEach(img=>{
    const setStatus=(status)=>{
      const key=img.dataset.cameraKey;if(key)webcamAvailability.set(key,status);
      img.dataset.previewState=status==="unavailable"?"unavailable":"responding";
      const card=img.closest(".p59-webcam-card"),badge=card?.querySelector("[data-camera-status-tag]");
      if(card){card.dataset.cameraStatus=status;if(badge){badge.textContent=status==="responding"?(img.closest(".webcam-preview")?.dataset.previewKind==="youtube"?"THUMBNAIL RESPONDING":"PREVIEW RESPONDING"):"PREVIEW UNAVAILABLE";badge.className="p59-camera-status p59-status-"+status;}}
      if(status==="unavailable"){img.hidden=true;const wrap=img.closest(".webcam-preview");if(wrap){wrap.classList.add("webcam-preview-failed");const note=wrap.querySelector(".webcam-preview-unavailable");if(note)note.hidden=false;}}
      updateWebcamSummary();updateWebcamCount(rows.length,all);
    };
    img.addEventListener("load",()=>setStatus("responding"),{once:true});
    img.addEventListener("error",()=>setStatus("unavailable"),{once:true});
    if(img.complete&&img.naturalWidth>0)setStatus("responding");
    else if(img.complete&&img.naturalWidth===0&&img.currentSrc)setStatus("unavailable");
  });
  grid.querySelectorAll("[data-webcam-play]").forEach(button=>button.addEventListener("click",()=>{
    const id=button.dataset.videoId,wrap=button.closest(".webcam-preview");if(!id||!wrap)return;
    const frame=document.createElement("iframe");
    frame.className="webcam-video-frame";
    frame.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(id)+"?autoplay=1&mute=1&controls=1&rel=0";
    frame.title="YouTube ski resort camera player";
    frame.loading="lazy";
    frame.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.allowFullscreen=true;
    frame.referrerPolicy="strict-origin-when-cross-origin";
    wrap.replaceChildren(frame);
  }));
  updateWebcamSummary();updateWebcamCount(grid.querySelectorAll(".p59-webcam-card").length,all);
  startWebcamPreviewRefresh();
}
function yen(value){return value===null||value===undefined?"Not published":`¥${Number(value).toLocaleString("ja-JP")}`}
function renderRoadCameras(){
  const grid=$("#roadCameraGrid"),search=$("#roadCameraSearch"),pref=$("#roadCameraPrefecture");if(!grid||!Array.isArray(state.roadCameras))return;
  const known=new Set([...pref.options].map(o=>o.value));
  state.roadCameras.map(x=>x.prefecture).sort().forEach(p=>{if(!known.has(p)){const op=document.createElement("option");op.value=p;op.textContent=p;pref.append(op)}});
  const q=search.value.trim().toLowerCase(),p=pref.value;
  const rows=state.roadCameras.filter(x=>(!p||x.prefecture===p)&&(!q||`${x.prefecture} ${x.area} ${(x.sources||[]).map(s=>s.name+' '+s.operator+' '+s.kind).join(' ')}`.toLowerCase().includes(q)));
  $("#roadCameraCount").textContent=`${rows.length} of ${state.roadCameras.length} prefecture portals`;
  grid.innerHTML=rows.map(x=>`<article class="road-camera-card"><div class="road-camera-card-head"><span>${escapeHTML(x.area||"Japan")}</span><b>${escapeHTML(x.prefecture)}</b></div><div class="road-camera-source-list">${(x.sources||[]).map(s=>`<div class="road-camera-source"><span class="road-source-kind">${escapeHTML(s.kind||"Official road information")}</span><h3>${escapeHTML(s.name)}</h3><p>${escapeHTML(s.operator||"Official road authority")}</p><small>${escapeHTML(s.note||"Open the source and check its current camera and update information.")}</small><a href="${escapeHTML(s.url)}" target="_blank" rel="noopener noreferrer">Open official road source ↗</a></div>`).join("")}</div></article>`).join("")||'<p class="lift-status-empty">No road-camera portals match this search.</p>';
}
function getCostRates(pricing,dayType){
  if(!pricing)return null;
  const adult=dayType==="weekend"?(pricing.weekendAdultDay??pricing.adultDay??pricing.onlineAdultDay??pricing.counterAdultDay):(pricing.weekdayAdultDay??pricing.adultDay??pricing.onlineAdultDay??pricing.counterAdultDay);
  const child=dayType==="weekend"?(pricing.weekendChildDay??pricing.childDay??pricing.onlineChildDay??pricing.counterChildDay):(pricing.weekdayChildDay??pricing.childDay??pricing.onlineChildDay??pricing.counterChildDay);
  const senior=dayType==="weekend"?(pricing.weekendSeniorDay??pricing.seniorDay):(pricing.weekdaySeniorDay??pricing.seniorDay);
  return {adult,child,senior,rentalAdult:pricing.rentalAdultDay,rentalChild:pricing.rentalChildDay,wearAdult:pricing.wearAdultDay,wearChild:pricing.wearChildDay};
}
function calculateResortCost(r,pricing){
  if(!pricing)return null;
  const days=Math.max(1,Math.min(3,Number($("#costDays")?.value||1)));
  const dayType=$("#costDayType")?.value||"weekday";
  const adults=Math.max(1,Math.min(8,Number($("#costAdults")?.value||1)));
  const children=Math.max(0,Math.min(8,Number($("#costChildren")?.value||0)));
  const seniors=Math.max(0,Math.min(8,Number($("#costSeniors")?.value||0)));
  const includeRental=$("#costIncludeRental")?.checked;
  const rates=getCostRates(pricing,dayType);
  if(!rates)return null;
  const ticketKnown=Number.isFinite(rates.adult);
  const childKnown=children===0||Number.isFinite(rates.child);
  const seniorKnown=seniors===0||Number.isFinite(rates.senior);
  let subtotal=ticketKnown?rates.adult*adults*days:null;
  if(children&&Number.isFinite(rates.child))subtotal=(subtotal||0)+rates.child*children*days;
  if(seniors&&Number.isFinite(rates.senior))subtotal=(subtotal||0)+rates.senior*seniors*days;
  let rentalKnown=!includeRental||(Number.isFinite(rates.rentalAdult)&&(children===0||Number.isFinite(rates.rentalChild)));
  let rentalTotal=0;
  if(includeRental&&Number.isFinite(rates.rentalAdult)){
    rentalTotal+=rates.rentalAdult*(adults+seniors)*days;
    if(children&&Number.isFinite(rates.rentalChild))rentalTotal+=rates.rentalChild*children*days;
  }
  const totalKnown=ticketKnown&&childKnown&&seniorKnown&&rentalKnown;
  const total=totalKnown?(subtotal||0)+rentalTotal:null;
  return {days,adults,children,seniors,includeRental,rates,ticketKnown,childKnown,seniorKnown,rentalKnown,rentalTotal,totalKnown,total,subtotal,dayType};
}
function renderCostComparison(){
  const grid=$("#costGrid"),search=$("#costSearch"),pref=$("#costPrefecture");if(!grid||!pref)return;
  const known=new Set([...pref.options].map(o=>o.value));
  [...new Set(state.resorts.map(r=>r.prefecture))].sort().forEach(name=>{if(!known.has(name)){const o=document.createElement("option");o.value=name;o.textContent=name;pref.append(o)}});
  const q=(search?.value||"").trim().toLowerCase(),p=pref.value;
  const rows=state.resorts.filter(r=>(!p||r.prefecture===p)&&(!q||`${r.name} ${r.area} ${r.prefecture}`.toLowerCase().includes(q))).map(r=>({r,price:state.pricing?.[r.id]||null})).sort((a,b)=>{
    const pa=getCostRates(a.price,$("#costDayType")?.value||"weekday")?.adult;
    const pb=getCostRates(b.price,$("#costDayType")?.value||"weekday")?.adult;
    if(Number.isFinite(pa)&&Number.isFinite(pb))return pa-pb;
    if(Number.isFinite(pa))return -1;if(Number.isFinite(pb))return 1;
    return a.r.name.localeCompare(b.r.name);
  });
  const knownCount=rows.filter(x=>x.price&&Number.isFinite(getCostRates(x.price,"weekday")?.adult)).length;
  $("#costCount").textContent=`${knownCount} price records · ${rows.length} resorts listed`;
  grid.innerHTML=rows.map(({r,price})=>{
    const rate=price?getCostRates(price,$("#costDayType")?.value||"weekday"):null;
    const est=price?calculateResortCost(r,price):null;
    const lift=rate&&Number.isFinite(rate.adult)?yen(rate.adult):"Not yet verified";
    const child=rate&&Number.isFinite(rate.child)?(rate.child===0?"Free under stated rules":yen(rate.child)):("Not published");
    const senior=rate&&Number.isFinite(rate.senior)?yen(rate.senior):"Not published";
    const rental=rate&&Number.isFinite(rate.rentalAdult)?yen(rate.rentalAdult):"Not published";
    const total=est?.totalKnown?yen(est.total):"Incomplete estimate";
    const priceUrl=price?.ticketUrl||r.official||"#";
    const rentalUrl=price?.rentalUrl;
    return `<article class="cost-card"><div class="cost-card-top"><span>${escapeHTML(r.prefecture)} · ${escapeHTML(r.area)}</span><span class="${price?.priceStatus==='operator-published'?'cost-source-good':'cost-source-pending'}">${price?.priceStatus==='operator-published'?'OPERATOR PRICE FOUND':'PRICE NOT VERIFIED'}</span></div><h3>${escapeHTML(r.name)}</h3><div class="cost-card-rate"><span>Adult 1-day ticket</span><b>${lift}</b></div><div class="cost-card-rate"><span>Child ticket</span><b>${child}</b></div><div class="cost-card-rate"><span>Senior ticket</span><b>${senior}</b></div><div class="cost-card-rate"><span>Adult ski / snowboard set</span><b>${rental}</b></div>${rate&&Number.isFinite(rate.wearAdult)?`<div class="cost-card-rate"><span>Adult jacket + pants</span><b>${yen(rate.wearAdult)}</b></div>`:''}<div class="cost-estimate"><span>Party estimate · ${est?est.days+' day(s)':'—'}</span><b>${total}</b><small>${est?.totalKnown?'Based on available 1-day rates; multi-day packages may differ.':'Some required prices are not available, so a complete total cannot be calculated.'}</small></div><p>${escapeHTML(price?.priceNotes||'No current comparable price has been captured yet. Check the resort operator price page.')}</p><div class="cost-card-actions"><a href="${escapeHTML(priceUrl)}" target="_blank" rel="noopener noreferrer">Official ticket prices ↗</a>${rentalUrl?`<a href="${escapeHTML(rentalUrl)}" target="_blank" rel="noopener noreferrer">Rental prices ↗</a>`:''}</div><small class="cost-review">Season ${escapeHTML(price?.season||'2026–27')} · guide source review ${escapeHTML(price?.reviewedDate||'not checked')}</small></article>`;
  }).join("")||'<p class="lift-status-empty">No resorts match this search.</p>';
  const hint=$("#costCalculatorHint");if(hint){const d=Number($("#costDays")?.value||1),a=Number($("#costAdults")?.value||1),c=Number($("#costChildren")?.value||0),s=Number($("#costSeniors")?.value||0),rent=$("#costIncludeRental")?.checked;hint.textContent=`Estimate settings: ${d} day(s), ${a} adult(s), ${c} child(ren), ${s} senior(s), ${rent?'rental included where published':'own equipment'}. Missing price fields are never assumed to be zero.`;}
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
  persistFavourites();
  if(state.quick==="saved")applyFilters();else renderCards();
  renderFavourites();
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
  grid.querySelectorAll("[data-open-saved]").forEach(b=>b.addEventListener("click",()=>openResortProfile(state.resorts.find(r=>r.id===b.dataset.openSaved))));
  grid.querySelectorAll("[data-remove-saved]").forEach(b=>b.addEventListener("click",()=>toggleFavourite(b.dataset.removeSaved)));
}
function initTripPlanner(){
  const sel=$("#tripResort");state.resorts.forEach(r=>{const o=document.createElement("option");o.value=r.id;o.textContent=`${r.name} — ${r.prefecture}`;sel.append(o)});
  const first=state.resorts.find(r=>r.prefecture==="Toyama")||state.resorts[0];state.tripResortId=first?.id;sel.value=state.tripResortId||"";
  sel.addEventListener("change",()=>state.tripResortId=sel.value);
  $("#tripOrigin").addEventListener("input",e=>state.tripOrigin=e.target.value);
  const tripDate=$("#tripDate");if(tripDate){const today=new Date(),local=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);tripDate.min=local;if(!tripDate.value){const d=new Date(today.getTime()+2*86400000-today.getTimezoneOffset()*60000);tripDate.value=d.toISOString().slice(0,10);}}
  $("#routeButton").addEventListener("click",()=>openRoute());
  $("#nearbyStayButton").addEventListener("click",()=>openStays());
  $("#useLocation").addEventListener("click",()=>getCurrentLocation());
  document.querySelectorAll("[data-nearby]").forEach(b=>b.addEventListener("click",()=>openNearby(b.dataset.nearby)));
  $("#copyTripPlan").addEventListener("click",copyTripPlan);
}
async function renderSmartTripMatches(){
  const root=$("#smartTripResults");if(!root)return;
  const level=$("#tripSkill")?.value||"any",style=$("#tripStyle")?.value||"any",date=$("#tripDate")?.value||"",budget=$("#tripBudget")?.value||"any",needRental=$("#tripRental")?.value==="yes";
  const base=state.resorts.map(r=>{
    const match=recommendationScore(r,level,style,"any");
    const fields=["summitElevationM","baseElevationM","verticalDropM","longestRunM","courses","lifts","maxGradientDeg"];
    const known=fields.filter(k=>Number(r.mountainStats?.[k])>0).length;
    const profileCoverage=Math.round((known+((r.profileSources||[]).length?1:0)+(r.official?1:0))/9*100);
    const pricing=state.pricing?.[r.id],rate=pricing?getCostRates(pricing,"weekday"):null;
    const hasPrice=rate&&Number.isFinite(rate.adult);
    const withinBudget=budget==="any"||!hasPrice||rate.adult<=Number(budget);
    const costPenalty=needRental&&(!rate||!Number.isFinite(rate.rentalAdult))?-0.25:0;
    return {r,score:match.score+costPenalty,profileCoverage,reasons:match.reasons,pricing,hasPrice,withinBudget};
  }).filter(x=>x.withinBudget).sort((a,b)=>b.score-a.score||b.profileCoverage-a.profileCoverage||a.r.name.localeCompare(b.r.name)).slice(0,6);
  if(!base.length){root.innerHTML='<p>No resorts match these preferences and budget. Try increasing the budget or relaxing the filters.</p>';return;}
  const selectedDate=date?new Date(date+"T12:00:00"):new Date();
  const when=selectedDate.toLocaleDateString("en-US",{year:"numeric",month:"short",day:"numeric"});
  const daysAhead=Math.floor((new Date(date+"T12:00:00").getTime()-new Date(new Date().toISOString().slice(0,10)+"T00:00:00").getTime())/86400000);
  const canForecast=!!date&&daysAhead>=0&&daysAhead<=6;
  root.innerHTML=`<div class="smart-trip-heading">Checking resorts for ${escapeHTML(when)} <small>Preference and budget filter first. ${canForecast?'Fetching daily model forecasts for shortlisted resorts…':'Selected date is outside the next 7 days; results will not be ranked by forecast.'}</small></div><div class="smart-trip-loading" aria-live="polite">${canForecast?'Loading forecast comparisons…':'Building preference matches…'}</div>`;
  const weatherJobs=canForecast?await Promise.all(base.map(async item=>{
    const r=item.r;
    try{
      const params=new URLSearchParams({latitude:String(r.lat),longitude:String(r.lng),timezone:'Asia/Tokyo',forecast_days:'7',daily:'snowfall_sum,precipitation_probability_max,wind_gusts_10m_max,temperature_2m_max,weather_code'});
      const d=await fetchOpenMeteo(`https://api.open-meteo.com/v1/forecast?${params.toString()}`),index=(d.daily?.time||[]).indexOf(date);
      if(index<0)throw new Error('Date not present in forecast');
      const snow=Number(d.daily.snowfall_sum?.[index]||0),precip=Number(d.daily.precipitation_probability_max?.[index]||0),gust=Number(d.daily.wind_gusts_10m_max?.[index]||0),max=Number(d.daily.temperature_2m_max?.[index]||0);
      if(d.__yukiterraCache?.stale)reasons.push('using cached forecast; data may be out of date');
      let adjustment=0,reasons=[];
      if(snow>=10){adjustment+=4;reasons.push(`model forecast ${snow.toFixed(1)} cm snow`)}else if(snow>=3){adjustment+=3;reasons.push(`model forecast ${snow.toFixed(1)} cm snow`)}else if(snow>=1){adjustment+=1;reasons.push(`model forecast ${snow.toFixed(1)} cm snow`)}else reasons.push('little forecast snowfall');
      if(gust>=65){adjustment-=4;reasons.push(`strong gust forecast ${Math.round(gust)} km/h`)}else if(gust>=45){adjustment-=2;reasons.push(`wind gusts ${Math.round(gust)} km/h`)}
      if(precip>=80){adjustment-=1;reasons.push(`high precipitation probability ${precip}%`)}
      if(max>=5){adjustment-=1;reasons.push(`mild daytime model temperature ${max}°C`)}
      return {...item,score:item.score+adjustment,weather:{snow,precip,gust,max},weatherReasons:reasons};
    }catch(e){return {...item,weather:null,weatherReasons:['forecast unavailable for this resort']};}
  })):base.map(x=>({...x,weather:null,weatherReasons:[]}));
  weatherJobs.sort((a,b)=>b.score-a.score||b.profileCoverage-a.profileCoverage||a.r.name.localeCompare(b.r.name));
  root.innerHTML=`<div class="smart-trip-heading">Best matches for ${escapeHTML(when)} <small>${canForecast?'Includes Open-Meteo daily model forecast for the selected date; it is not a resort observation.':'Ranked by riding preferences and profile coverage only. Snow and operating conditions have not been forecast for this date.'}</small></div>`+weatherJobs.map(({r,score,profileCoverage,reasons,pricing,hasPrice,weather,weatherReasons})=>{
    const price=pricing?getCostRates(pricing,'weekday'):null;
    const priceText=hasPrice?`Adult ticket ${yen(price.adult)}`:'Ticket price not verified';
    const rentalText=needRental?(price&&Number.isFinite(price.rentalAdult)?` · rental ${yen(price.rentalAdult)}`:' · rental price not captured'):'';
    const weatherText=weather?`${weatherReasons.join(' · ')}`:canForecast?'Forecast unavailable':'Forecast not included';
    const allReasons=[...reasons,...weatherReasons];
    return `<article class="smart-trip-card"><div><b>${escapeHTML(r.name)}</b><span>${escapeHTML(r.area)} · ${escapeHTML(r.prefecture)}</span><small>${escapeHTML(allReasons.join(' · ')||'General match')}</small><small class="smart-cost-line">${escapeHTML(priceText+rentalText)}</small></div><div><span>${score.toFixed(1)} match points</span><small>Profile coverage ${profileCoverage}%</small><button type="button" data-smart-select="${escapeHTML(r.id)}">Use this resort</button></div></article>`;
  }).join("");
  root.querySelectorAll("[data-smart-select]").forEach(b=>b.addEventListener("click",()=>{const sel=$("#tripResort");if(sel){sel.value=b.dataset.smartSelect;state.tripResortId=sel.value;$("#plannerFeedback").textContent="Destination updated. Check the resort's official operating report, source price and winter road cameras before departure.";sel.scrollIntoView({behavior:"smooth",block:"center"});}}));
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
  const details=`YUKITERRA JAPAN — TRIP PLAN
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
  $("#roadCameraSearch")?.addEventListener("input",renderRoadCameras);$("#roadCameraPrefecture")?.addEventListener("change",renderRoadCameras);
  $("#costSearch")?.addEventListener("input",renderCostComparison);$("#costPrefecture")?.addEventListener("change",renderCostComparison);
  ["costDays","costDayType","costAdults","costChildren","costSeniors","costIncludeRental"].forEach(id=>$("#"+id)?.addEventListener("change",renderCostComparison));
  $("#webcamSearch")?.addEventListener("input",renderWebcams);$("#webcamPrefecture")?.addEventListener("change",renderWebcams);
  $("#webcamType")?.addEventListener("change",renderWebcams);$("#webcamAvailability")?.addEventListener("change",renderWebcams);
  $("#webcamReset")?.addEventListener("click",()=>{["webcamSearch","webcamPrefecture","webcamType","webcamAvailability"].forEach(id=>{const node=$("#"+id);if(node)node.value="";});renderWebcams();});
  $("#smartTripMatch")?.addEventListener("click",renderSmartTripMatches);
  $("#trailSearch")?.addEventListener("input",renderTrailLibrary);$("#trailPrefecture")?.addEventListener("change",renderTrailLibrary);
  $("#searchInput").addEventListener("input",applyFilters);$("#prefectureFilter").addEventListener("change",applyFilters);$("#regionFilter")?.addEventListener("change",applyFilters);$("#levelFilter").addEventListener("change",applyFilters);$("#resortSort")?.addEventListener("change",applyFilters);$("#searchButton").addEventListener("click",()=>{applyFilters();$("#resorts").scrollIntoView({behavior:"smooth"})});
  $("#quickFilters").addEventListener("click",e=>{const b=e.target.closest("[data-quick]");if(!b)return;state.quick=b.dataset.quick;document.querySelectorAll("[data-quick]").forEach(x=>{const active=x===b;x.classList.toggle("active",active);x.setAttribute("aria-pressed",String(active))});applyFilters()});
  $("#destinationTypeFilters")?.addEventListener("click",e=>{const b=e.target.closest("[data-destination-type]");if(!b)return;state.category=b.dataset.destinationType;document.querySelectorAll("[data-destination-type]").forEach(x=>{const active=x===b;x.classList.toggle("active",active);x.setAttribute("aria-pressed",String(active))});applyFilters()});
  $("#activityFilters").addEventListener("click",e=>{const b=e.target.closest("[data-activity]");if(!b)return;state.activityFilter=b.dataset.activity;$("#activityMapFilter").value=state.activityFilter;$("#activityDestinationSearch").value="";renderActivityMap(state.activityFilter);document.querySelectorAll("[data-activity]").forEach(x=>x.classList.toggle("active",x===b));state.quick="all";document.querySelectorAll("[data-quick]").forEach(x=>{const active=x.dataset.quick==="all";x.classList.toggle("active",active);x.setAttribute("aria-pressed",String(active))});$(".activity-map-panel")?.scrollIntoView({behavior:"smooth",block:"start"});});
  $("#showMore").addEventListener("click",()=>{state.visible+=9;renderCards()});
  $("#clearFilters").addEventListener("click",()=>{$("#searchInput").value="";$("#prefectureFilter").value="";if($("#regionFilter"))$("#regionFilter").value="";$("#levelFilter").value="";if($("#resortSort"))$("#resortSort").value="recommended";state.sort="recommended";state.quick="all";state.category="all";document.querySelectorAll("[data-destination-type]").forEach(x=>{const active=x.dataset.destinationType==="all";x.classList.toggle("active",active);x.setAttribute("aria-pressed",String(active))});state.activityFilter="all";$("#activityMapFilter").value="all";if($("#activityDestinationSearch"))$("#activityDestinationSearch").value="";state.activityFilter="all";renderActivityMap("all");document.querySelectorAll("[data-activity]").forEach(x=>x.classList.toggle("active",x.dataset.activity==="all"));document.querySelectorAll("[data-quick]").forEach(x=>{const active=x.dataset.quick==="all";x.classList.toggle("active",active);x.setAttribute("aria-pressed",String(active))});applyFilters()});
  $("#modalClose").addEventListener("click",closeModal);$("#resortModal").addEventListener("click",e=>{if(e.target===$("#resortModal"))closeModal()});document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
  document.querySelectorAll("[data-region]").forEach(b=>b.addEventListener("click",()=>{state.quick=b.dataset.region;document.querySelectorAll("[data-quick]").forEach(x=>{const active=x.dataset.quick===state.quick;x.classList.toggle("active",active);x.setAttribute("aria-pressed",String(active))});applyFilters();$("#resorts").scrollIntoView({behavior:"smooth"})}));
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

function setupLazyMapInitialisation(){
  const tasks=[['#resortMap',initMap],['#activityMap',initActivityMap]];
  const run=fn=>{try{fn()}catch(e){console.warn('Map initialisation failed',e)}};
  if(!('IntersectionObserver' in window)){tasks.forEach(([,fn])=>run(fn));return;}
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    const task=tasks.find(([selector])=>document.querySelector(selector)===entry.target);
    if(task){run(task[1]);observer.unobserve(entry.target);}
  }),{rootMargin:'180px'});
  tasks.forEach(([selector])=>{const node=document.querySelector(selector);if(node)observer.observe(node)});
}
function setupLazyPhotoLoading(){
  const queued=new Set();
  const loadNode=node=>{
    const id=node?.dataset?.photoPlaceholder;if(!id||queued.has(id))return;
    const resort=state.resorts.find(r=>r.id===id);if(!resort)return;
    queued.add(id);loadResortPhoto(resort);
  };
  if(!('IntersectionObserver' in window)){
    state.resorts.slice(0,9).forEach(r=>loadResortPhoto(r));return;
  }
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){loadNode(entry.target);observer.unobserve(entry.target)}
  }),{rootMargin:'280px'});
  const scan=root=>root.querySelectorAll?.('[data-photo-placeholder]').forEach(node=>observer.observe(node));
  scan(document);
  const mutation=new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{
    if(node.nodeType!==1)return;if(node.matches?.('[data-photo-placeholder]'))observer.observe(node);scan(node);
  })));
  mutation.observe(document.body,{childList:true,subtree:true});
}

async function init(){
  $("#year").textContent=new Date().getFullYear();
  updateConnectionStatus();window.addEventListener("online",updateConnectionStatus);window.addEventListener("offline",updateConnectionStatus);setupInstallPrompt();registerOfflineSupport();
  try{state.resorts=await CJSnowData.resorts()}
  catch(err){$("#resortGrid").innerHTML="<p>Resort data could not be loaded. Please run this site from a local web server or publish it to a static host.</p>";return}
  const optionalLoads=await Promise.allSettled([CJSnowData.roadCameras(),CJSnowData.pricing()]);
  state.roadCameras=optionalLoads[0].status==="fulfilled"?optionalLoads[0].value:[];
  state.pricing=optionalLoads[1].status==="fulfilled"?optionalLoads[1].value:{};
  $("#resortMapClose")?.addEventListener("click",closeResortMapModal);$("#resortMapModal")?.addEventListener("click",e=>{if(e.target.id==="resortMapModal")closeResortMapModal()});document.addEventListener("keydown",e=>{if(e.key==="Escape")closeResortMapModal()});
  populatePrefectures();loadFavourites();restorePhotoCache();state.filtered=[...state.resorts];renderCards();renderDataAudit();renderLiftStatus();renderTrailLibrary();setupLazyMapInitialisation();wireEvents();if($("#snow-report")?.style.display!=="none")initWeatherPicker();renderCompare();if($("#webcams")?.style.display!=="none")renderWebcams();renderRoadCameras();renderFavourites();setupShortlistTransfer();setupLazyPhotoLoading();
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
    "Search mountain":"スキー場名で検索","60 destination profiles":"60か所のスキー目的地プロフィール","Difficulty colours are a general reading aid; each operator's own map legend takes precedence.":"難易度の色分けは一般的な目安です。各スキー場が掲載するマップの凡例を優先してください。",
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
    "BUILT FOR THE LOVE OF SNOW":"雪を愛する人のために","Your next":"次の","snow day starts":"雪山の一日は","here.":"ここから。","YUKITERRA JAPAN is an independent discovery guide for skiers and snowboarders. Find destinations, compare the basics and plan a winter adventure across Japan’s snow country.":"YUKITERRA JAPANは、スキーヤーとスノーボーダーのための独立した情報ガイドです。目的地を探し、基本情報を比較して、日本の雪国の冬の旅を計画しましょう。","INDEPENDENT · REGIONAL · RIDER-FOCUSED":"独立運営 · 地域密着 · 滑る人のために","Back to top ↑":"ページ上部へ ↑","Snow outlook · Resort comparison · Official mountain links":"積雪予報 · スキー場比較 · 公式山岳情報リンク",
    "RESORT FIELD GUIDE":"スキー場ガイド","RESORT PHOTOGRAPH":"スキー場の写真","Loading resort photo…":"スキー場の写真を読み込んでいます…","PREFECTURE":"都道府県","RIDING LEVELS":"滑走レベル","HIGHLIGHTS":"おすすめポイント","Mountain statistics":"山岳データ","Winter activities":"冬のアクティビティ","Trail map & course details":"ゲレンデマップ・コース詳細","Search for official trail map ↗":"公式ゲレンデマップを検索 ↗","Resort official site ↗":"スキー場公式サイト ↗","Trail layouts change by season. This guide links to resort-published map/search results; it does not draw unverified piste routes.":"コースレイアウトはシーズンごとに変わります。このガイドはスキー場が公開するマップや検索結果へリンクしており、未確認のコース経路を描画することはありません。","Lift & slope operating status":"リフト・コースの運行状況","Live lift and trail operation has not been independently verified for this resort. Check the operator's latest daily report for open lifts, open courses, closures, operating hours and weather-related changes.":"このスキー場のリフト・コースのリアルタイム運行状況は独自に確認していません。営業中のリフト・コース、休止情報、営業時間、天候による変更は運営者の最新日報をご確認ください。","Check official operating information ↗":"公式の運行情報を確認 ↗","Course difficulty mix":"コース難易度の割合","Facilities and resort highlights":"施設・スキー場の特徴","Only facilities specifically identified in this guide are shown. Other facilities are not yet verified; check the official resort website.":"このガイドで確認できた施設のみを表示しています。その他の施設は未確認のため、公式サイトをご確認ください。","Data sources and last review":"情報源・最終確認日","Official resort website ↗":"スキー場公式サイト ↗","Show on map":"地図で表示","☆ Save resort":"☆ お気に入りに保存","Directions ↗":"ルート案内 ↗","Nearby stays ↗":"周辺の宿泊施設 ↗","Resort details are a starting point for trip planning. Confirm lift operations, snow conditions, access, prices and seasonal schedules with the resort before travelling.":"スキー場情報は旅行計画の参考情報です。出発前にリフト運行・積雪・アクセス・料金・シーズン日程を各スキー場にご確認ください。"
  });
  Object.assign(DICT,{
    "Resorts":"スキー場","Conditions":"山の状況","Road cams":"道路カメラ","Costs":"料金比較","Webcams":"ライブカメラ","Plan a snow trip":"スキー旅行を計画",
    "CHECK THE DRIVE BEFORE THE MOUNTAIN":"山へ向かう前に道路を確認","Winter road":"冬の道路","cameras & conditions.":"カメラ・道路状況。","Lift tickets, rentals":"リフト券・レンタル","& trip costs.":"・旅行費用。",
    "Trust policy:":"情報の信頼性について:","Road safety:":"道路安全について:","Price accuracy:":"料金情報について:","Open official road source ↗":"公式道路情報を開く ↗",
    "MLIT national road live-camera directory ↗":"国土交通省・全国道路ライブカメラ一覧 ↗","MLIT winter road information ↗":"国土交通省・冬の道路情報 ↗","JARTIC traffic information ↗":"JARTIC交通情報 ↗",
    "QUICK COST ESTIMATE":"費用の簡易見積もり","Estimate a one-day or multi-day visit":"1日または複数日の費用を試算","Lift-ticket budget / person":"1人あたりのリフト券予算",
    "EQUIPMENT":"装備","Adults":"大人","Children":"子ども","Seniors":"シニア","Weekday":"平日","Weekend / holiday":"週末・祝日","Adult 1-day ticket":"大人1日券","Child ticket":"子ども券","Senior ticket":"シニア券",
    "Adult ski / snowboard set":"大人用スキー・スノーボードセット","PRICE NOT VERIFIED":"料金未確認","OPERATOR PRICE FOUND":"公式料金を確認済み","Not yet verified":"未確認","Not published":"掲載なし","Incomplete estimate":"見積もり未完成",
    "SCHEMATIC PILOT":"模式図・試験版","MAP NOT VERIFIED":"マップ未確認","OFFICIAL MAP LINK":"公式マップリンク","Search road / prefecture":"道路・都道府県を検索","Search resort":"スキー場を検索",
    "Open official road source ↗":"公式道路情報を開く ↗","No camera link found":"カメラリンク未確認","No confirmed camera link is currently listed for this resort.":"このスキー場の確認済みカメラリンクはまだありません。"
  });
  Object.assign(DICT, {"Snow outlook": "降雪予報", "Nearby guide": "周辺ガイド", "Trip budget": "旅行予算", "Mountain notes": "山の記録", "Explore more": "もっと見る", "Estimate trip cost": "旅行費用を試算", "REGIONAL SNOW MODEL": "地域別の降雪モデル", "Find the fresh ": "新雪の", "snow.": "状況を探す。", "Prefecture": "都道府県", "Rank by": "並び替え", "Next 24 hours": "今後24時間", "Next 48 hours": "今後48時間", "Next 7 days": "今後7日間", "Previous 24 hours (model)": "過去24時間（モデル）", "Refresh regional forecast ↻": "地域予報を更新 ↻", "Forecast unavailable": "予報なし", "Next 24h": "今後24時間", "Next 48h": "今後48時間", "Next 7d": "今後7日間", "Previous 24h model": "過去24時間のモデル", "Model output": "モデル出力", "BEYOND THE SLOPES": "ゲレンデの周辺も楽しむ", "Explore the ": "周辺を", "surroundings.": "探索する。", "Choose a resort": "スキー場を選択", "Onsen & hot springs": "温泉", "Hotels, ryokan & minshuku": "ホテル・旅館・民宿", "Restaurants & local food": "レストラン・地元グルメ", "Ski & snowboard rentals": "スキー・スノーボードレンタル", "Nearest train station": "最寄り駅", "Parking": "駐車場", "Convenience stores": "コンビニ", "Fuel stations": "ガソリンスタンド", "PLAN THE WHOLE JOURNEY": "旅全体を計画", "Build your ": "旅行を", "snow trip.": "計画する。", "Destination resort": "目的地のスキー場", "Start date": "開始日", "Days": "日数", "Adults": "大人", "Children": "子ども", "Seniors": "シニア", "Start point": "出発地", "Travel mode": "移動手段", "Driving": "車", "Public transport": "公共交通機関", "Include published equipment rental rates": "公開レンタル料金を含める", "Your travel-cost assumptions": "交通費の前提条件", "Round-trip driving distance (km)": "往復走行距離（km）", "Public transport fare / person, return (¥)": "公共交通機関の往復運賃／人（¥）", "Vehicle efficiency (km/L)": "燃費（km/L）", "Fuel price (¥/L)": "燃料価格（¥/L）", "Round-trip tolls (¥)": "往復高速料金（¥）", "Parking total (¥)": "駐車料金合計（¥）", "Accommodation / room / night (¥)": "宿泊料金／部屋／泊（¥）", "Rooms required": "部屋数", "Meals / person / day (¥)": "食費／人／日（¥）", "Calculate trip estimate ↗": "旅行費用を試算 ↗", "Crowd level": "混雑状況", "Snow feel": "雪質", "Lift queue (min)": "リフト待ち（分）", "Observation note": "観察メモ", "Save private observation": "個人メモを保存", "Export my notes": "メモをエクスポート", "My saved observations": "保存した観察メモ", "Clear all notes": "すべてのメモを削除", "Quiet": "空いている", "Moderate": "普通", "Busy": "混雑", "Fresh powder": "新雪・パウダー", "Packed": "圧雪", "Mixed": "混在", "Icy": "アイスバーン", "Unknown": "不明", "Personal Mountain Journal": "自分の山行記録", "Record the ": "山の状況を", "conditions.": "記録する。", "Private/local storage:": "ローカル保存について:", "Open route in Google Maps ↗": "Googleマップでルートを開く ↗", "Check operator prices ↗": "運営者の料金を確認 ↗", "Check snow outlook ↗": "降雪予報を確認 ↗", "No personal observations saved yet.": "個人の観察メモはまだありません。"});
  Object.assign(DICT,{
    "ALPINE EDITORIAL · JAPAN WINTER COLLECTION":"アルパイン・エディトリアル · 日本の冬",
    "Chase the":"雪を","snow.":"追いかける","Discover Japan.":"日本を発見しよう。",
    "From Toyama’s alpine peaks to the powder fields of Niigata and the slopes beneath Mount Fuji, discover 60 ski resorts, local ski areas and family snow parks across Central Japan. Find the snow, read the conditions and plan your next winter escape.":"富山のアルプスから新潟のパウダースノー、富士山を望むゲレンデまで。中部日本の60のスキーリゾート、ローカルスキー場、ファミリー向けスノーパークを紹介します。積雪予報や現地情報を確認して、次の冬旅を計画しましょう。",
    "Check snow conditions":"積雪状況を確認",
    "FOUR WAYS INTO WINTER":"4つのエリアから冬を楽しむ",
    "Find the mountain":"自分に合う山を","that moves you.":"見つけよう。",
    "Every range has its own rhythm. Start close to Toyama, follow the powder north, or head for the high alpine country. Your next winter story starts here.":"山ごとに異なる冬の魅力。富山から気軽に出かけるか、北へパウダーを追うか、高い山岳エリアを目指すか。次の冬の物語はここから始まります。",
    "START CLOSE TO HOME":"地元の山から","Hokuriku":"北陸","FOLLOW THE POWDER":"パウダーを追いかけて","Niigata":"新潟","GO HIGHER":"高い山へ","Nagano":"長野","WEEKEND ESCAPES":"週末の雪山","Gunma":"群馬","WINTER WITH A VIEW":"絶景と冬を","Yamanashi":"山梨",
    "Explore local mountains ↗":"近くの山を探す ↗","Discover powder country ↗":"パウダーエリアを探す ↗","Explore alpine terrain ↗":"アルプスの山を探す ↗","Explore Kanto slopes ↗":"関東のゲレンデを探す ↗","Find your Fuji view ↗":"富士山の絶景を探す ↗",
    "60 DESTINATIONS":"60のスキー目的地","10 PREFECTURES":"10の県","ONE CENTRAL JAPAN WINTER GUIDE":"中部日本の冬をひとつのガイドに","View all resorts ↗":"すべてのスキー場を見る ↗",
    "YOUR MOUNTAIN TOOLKIT":"山を楽しむためのツール","Know before you go.":"出発前に知っておこう。","Make every run count.":"一滑りをもっと充実させよう。",
    "From the first snowfall forecast to the road home, the essential information for a better day in the mountains — brought together in one place.":"降雪予報から帰り道の道路情報まで。山で過ごす一日をより良くするための情報をひとつにまとめました。",
    "THE DAY IS YOURS":"最高の一日は自分でつくる","A little planning.":"少しの準備で。","A lot more mountain.":"山をもっと楽しもう。",
    "Choose your date, riding level and travel style. Compare matching resorts, check the forecast and map out the journey before you leave.":"日付、レベル、旅のスタイルを選択。条件に合うスキー場を比較し、予報を確認して出発前にルートを計画しましょう。",
    "Find your ski day ↗":"自分に合うスキー場を探す ↗","Plan a route":"ルートを計画","FIND A MOUNTAIN":"山を選ぶ","CHECK CONDITIONS":"状況を確認","HIT THE SNOW":"雪山へ出発"
  });
  Object.assign(DICT, {
  "HOME": "ホーム",
  "FIELD GUIDE": "フィールドガイド",
  "WINTER EXPERIENCES": "冬のアクティビティ",
  "DESTINATION DISCOVERY": "目的地を探す",
  "WEATHER & SNOW": "天気・積雪",
  "REGIONAL MOUNTAIN INTELLIGENCE": "地域別の山岳情報",
  "MOUNTAIN WEATHER NETWORK": "山岳天気ネットワーク",
  "BEYOND THE SLOPES": "ゲレンデの周辺も楽しむ",
  "TRIP PLANNING": "旅行計画",
  "FIELD NOTES": "山の記録",
  "OPERATOR INFORMATION": "運営者の公式情報",
  "MOUNTAIN NAVIGATION": "山岳ナビゲーション",
  "GET YOUR BEARINGS": "位置を確認",
  "MAKE THE CALL": "比較して選ぶ",
  "LOOK AT THE MOUNTAIN": "山の様子を見る",
  "WINTER ACCESS": "冬季アクセス",
  "TICKETS & EQUIPMENT": "リフト券・装備",
  "PLAN YOUR MOUNTAIN DAY": "山で過ごす一日を計画",
  "PERSONALISED DISCOVERY": "条件に合う山を探す",
  "LIVE DATA & OPERATOR REPORTS": "ライブデータ・運営者レポート",
  "THE JOURNEY TO THE SNOW": "雪山への道のり",
  "YOUR MOUNTAIN WATCHLIST": "お気に入りの山をチェック",
  "QUALITY & ACCESSIBILITY": "品質・アクセシビリティ",
  "OFFICIAL MOUNTAIN REPORTS": "公式の山岳レポート",
  "PAST CONDITIONS": "過去のコンディション",
  "MULTI-DAY JOURNEY": "複数日の旅程",
  "TRANSPARENT RESORT MATCHING": "透明性のあるスキー場比較",
  "BEFORE YOU LEAVE": "出発前の準備",
  "YOUR PERSONAL SHORTLIST": "あなたのお気に入りリスト",
  "Winter activities": "冬のアクティビティ",
  "Find your mountain": "自分に合う山を見つけよう",
  "Snow and weather report": "積雪・天気レポート",
  "Snow intelligence": "積雪インテリジェンス",
  "Live mountain conditions": "山の最新状況",
  "Explore around the resort": "スキー場周辺を探索",
  "Build your ski trip budget": "スキー旅行の予算を立てる",
  "Crowd and snow journal": "混雑・雪質の記録",
  "Lift and slope status": "リフト・コースの運行状況",
  "Trail maps and mountain scale": "コースマップ・山の規模",
  "Explore the mountain map": "スキー場マップを見る",
  "Compare your mountains": "スキー場を比較",
  "Mountain webcams": "山のライブカメラ",
  "Winter road cameras": "冬の道路カメラ",
  "Lift tickets and trip costs": "リフト券・旅行費用",
  "Plan a ski day": "スキーの日を計画",
  "Smart ski trip planner": "スマートスキー旅行プランナー",
  "Live resort conditions": "スキー場の最新コンディション",
  "Winter road planner": "冬の道路プランナー",
  "Snow alerts and watchlist": "積雪アラート・お気に入り",
  "Mobile quality check": "モバイル品質チェック",
  "Lift operations and snow reports": "リフト運行・積雪レポート",
  "Snow history": "積雪履歴",
  "Build a ski itinerary": "スキー旅行の日程を作成",
  "Find your best-fit mountain": "自分に合うスキー場を探す",
  "Winter trip checklist": "冬の旅行チェックリスト",
  "Your saved mountains": "保存したスキー場",
  "Explore resorts": "スキー場を探す",
  "Read the snow outlook": "積雪予報を見る",
  "Plan a trip": "旅行を計画",
  "THE CENTRAL JAPAN COLLECTION": "中部日本のスキー場ガイド",
  "RESORT GUIDES": "スキー場ガイド",
  "PREFECTURES": "都道府県",
  "Toyama · Niigata · Nagano · Yamanashi · Gunma and neighbouring regions": "富山・新潟・長野・山梨・群馬と周辺地域",
  "YUKITERRA JAPAN": "YUKITERRA JAPAN",
  "WINTER / JAPAN": "冬 / 日本",
  "Find ways to enjoy the snow beyond the ski run, then discover the resorts that list each experience.": "スキー以外の雪の楽しみ方を見つけ、体験情報を掲載しているスキー場を探しましょう。",
  "Explore 60 resort and snow-park guides across Central Japan. Filter the directory, compare mountain facts and follow each destination to its full profile.": "中部日本の60のスキー場・雪遊び施設ガイドを掲載。ディレクトリを絞り込み、山の情報を比較して、各スキー場の詳細プロフィールを確認できます。",
  "Read the selected mountain’s modelled weather and snowfall outlook, with the forecast kept separate from operator-reported conditions.": "選択した山の天気・降雪予報を確認できます。モデル予報と運営者が発表する現地情報は分けて表示します。",
  "Compare recent and forecast snowfall, wind and model snow-depth estimates across the resort network.": "スキー場ネットワーク全体の過去・予測降雪量、風、モデルによる積雪深を比較できます。",
  "Compare refreshed weather-model readings at resort coordinates and use official resort reports for on-mountain decisions.": "スキー場の座標に基づく最新の気象モデル値を比較できます。現地での判断には公式レポートをご利用ください。",
  "Discover nearby onsen, accommodation, local food, rentals, transport and parking as part of the mountain journey.": "山への旅と合わせて、周辺の温泉、宿泊施設、地元グルメ、レンタル、交通、駐車場を探せます。",
  "Bring known ticket references together with your own travel, accommodation, meal and equipment assumptions.": "確認済みのリフト券情報と、交通・宿泊・食事・装備に関するご自身の条件を組み合わせて予算を試算できます。",
  "Record your own visit observations and review imported reports. Entries are visitor notes, not verified live resort measurements.": "訪問時の状況を記録し、インポートしたレポートを確認できます。記録は利用者のメモであり、スキー場の公式リアルタイム観測値ではありません。",
  "Open the resort operator’s own daily information and confirm lift operation, course closures and schedule changes before travelling.": "出発前にスキー場運営者の当日情報を開き、リフト運行、コース閉鎖、営業時間の変更をご確認ください。",
  "Find operator-published trail maps and compare the mountain figures that have been recorded and source-linked in the guide.": "運営者が公開するコースマップを探し、出典が記録された山のデータを比較できます。",
  "See the resort network across nine prefectures and open a destination guide from its map location.": "9つの都道府県に広がるスキー場を地図で確認し、地図上の位置から各ガイドを開けます。",
  "Compare selected resorts side by side and review recommendations based on recorded data and your trip priorities.": "選択したスキー場を並べて比較し、記録されたデータと旅行の優先条件に基づくおすすめを確認できます。",
  "Browse available camera previews and open the original provider to check whether a feed is currently operating.": "利用可能なカメラプレビューを閲覧し、配信状況を確認するために元の提供元を開けます。",
  "Open official road-camera portals to review relevant roads, snow cover and access information before setting out.": "出発前に公式道路カメラのポータルを開き、道路や積雪、アクセス情報を確認できます。",
  "Compare recorded lift-ticket and rental references. Missing or unverified prices stay clearly marked rather than being estimated.": "記録されたリフト券・レンタル料金を比較できます。未掲載・未確認の料金は推測せず、そのまま表示します。",
  "Choose a resort and date, review the available forecast and known ticket reference, then open directions for your journey.": "スキー場と日付を選び、予報と確認済みのリフト券情報を見てから、目的地までのルートを開けます。",
  "Match resorts to your riding preferences, budget and chosen date using available seasonal records and model forecasts.": "利用可能なシーズン情報とモデル予報を使い、滑走スタイル、予算、日付に合うスキー場を探します。",
  "Review resort-coordinate model weather alongside dated operator-status records, source links and freshness information.": "スキー場の座標に基づく気象モデルと、日付付きの運営者ステータス記録、出典、更新情報を確認できます。",
  "Prepare a winter drive with map directions, official road information and optional travel-cost assumptions.": "地図のルート、公式道路情報、任意の旅費条件を使って冬のドライブを準備できます。",
  "Save resorts and set browser-local snowfall or wind thresholds. Alerts run in this page while it remains open.": "スキー場を保存し、降雪量や風のしきい値を設定できます。アラートはこのページを開いている間、ブラウザー内で動作します。",
  "Run the guide’s in-browser checks for viewport overflow, accessible names, imagery, touch targets and internal links.": "画面幅のはみ出し、アクセシブルネーム、画像、タッチ領域、内部リンクをブラウザー上で確認できます。",
  "Review dated lift-operation and reported snow-depth snapshots where public records are available, then open the original source.": "公開記録がある場合、日付付きのリフト運行・積雪深スナップショットを確認し、元の出典を開けます。",
  "Explore historical snowfall and model snow-depth reanalysis by resort, with charts, daily records and data export.": "スキー場ごとの過去の降雪量やモデルによる積雪深の再解析を、グラフ・日別データ・エクスポートで確認できます。",
  "Plan several ski days across the resort network, add overnight notes and review the known ticket benchmarks.": "複数日のスキー旅行を計画し、宿泊メモを追加して、確認済みのリフト券情報を参照できます。",
  "Rank destinations against your riding level, ticket budget, terrain preferences and trip style, with scoring coverage explained.": "滑走レベル、リフト券予算、地形の好み、旅行スタイルに合わせてスキー場を比較できます。スコアの算出範囲も説明します。",
  "Work through practical preparations for tyres, chains, official road information, weather and resort operating status.": "タイヤ、チェーン、公式道路情報、天気、スキー場の営業状況など、出発前の準備を確認できます。",
  "Keep the resorts you want to visit together in a browser-local shortlist, then export or import your selections.": "訪れたいスキー場をブラウザー内のお気に入りリストにまとめ、選択内容をエクスポート・インポートできます。"
});
  const PREF={Toyama:"富山県",Ishikawa:"石川県",Fukui:"福井県",Niigata:"新潟県",Nagano:"長野県",Gifu:"岐阜県",Gunma:"群馬県",Yamanashi:"山梨県",Tochigi:"栃木県"};
  const RESORT={"IOX-AROSA":"イオックス・アローザ","Tateyama Sanroku":"立山山麓","Ushidake Onsen":"牛岳温泉","Taira Ski":"たいらスキー場","Gokayama IO":"五箇山IOX","Ichirino":"一里野温泉","Ski Jam Katsuyama":"スキージャム勝山","Lotte Arai":"ロッテアライリゾート","Naeba":"苗場","GALA Yuzawa":"GALA湯沢","Kagura":"かぐら","Ishiuchi Maruyama":"石打丸山","Myoko Akakura":"妙高赤倉","Myoko Suginohara":"妙高杉ノ原","Maiko":"舞子","Hakuba Happo":"白馬八方尾根","Hakuba Goryu":"エイブル白馬五竜","Hakuba 47":"白馬47","Tsugaike":"つがいけマウンテンリゾート","Nozawa Onsen":"野沢温泉","Shiga Kogen":"志賀高原","Madarao":"斑尾高原","Marunuma":"丸沼高原","Kawaba":"川場","Fujiten":"ふじてんスノーリゾート","Hunter Mountain":"ハンターマウンテン"};
  window.CJSnowI18n = { ja: DICT, prefectures: PREF, resorts: RESORT };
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

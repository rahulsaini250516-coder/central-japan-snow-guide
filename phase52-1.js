/* YUKITERRA JAPAN — Phase 52.1 premium resort photography and image resilience */
(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  if (params.get("page") !== "resort") return;
  if (window.YUKITERRA_PHASE72B_ACTIVE) return;

  const CACHE_KEY = "yukiterra-resort-photos-v12";
  const OLD_KEYS = ["yukiterra-resort-photos-v11", "cjsnow-resort-photos-v10"];
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const safeUrl = value => {
    try { const url = new URL(String(value || ""), location.href); return url.protocol === "https:" ? url.href : ""; }
    catch (_) { return ""; }
  };
  const text = value => String(value || "").toLowerCase().normalize("NFKC")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();

  // Destination-specific editorial selections. These are photographs from
  // resort/tourism sources, not synthetic snow-condition or webcam claims.
  const CURATED = {
    "tateyama-sanroku": [{
      title: "Tateyama Sanroku ski slopes",
      thumb: "https://tateyama36.co.jp/assets/img/course/pt-course02-01%402x.jpg",
      source: "https://tateyama36.co.jp/course",
      author: "Tateyama Sanroku Ski Resort",
      license: "Official resort photography"
    }],
    "iox-arosa": [{
      title: "IOX-AROSA ski resort, Toyama",
      thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/IOX-AROSA_%286984536175%29.jpg/1280px-IOX-AROSA_%286984536175%29.jpg",
      source: "https://commons.wikimedia.org/wiki/File:IOX-AROSA_(6984536175).jpg",
      author: "suri",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/"
    }],
    "ushidake-onsen": [{
      title: "Ushidake Onsen ski slope",
      thumb: "https://ak-d.tripcdn.com/images/0104g12000gmts188A6E9.jpg",
      source: "https://www.trip.com/travel-guide/attraction/toyama/ushidake-onsen-ski-resort-55845138/",
      author: "Trip.com",
      license: "Travel image · source page"
    }],
    "taira-ski": [{
      title: "Taira Ski Area winter slope",
      thumb: "https://www.info-toyama.com/storage/tourism_attractions/41016/mn1Xg1ThJJBh8tuFz6vVMrc2igavdKinf6i4ZejH.jpeg",
      source: "https://www.tabi-nanto.jp/archives/4634",
      author: "Tabi Tabi Nanto",
      license: "Tourism image · source page"
    }]
  };

  const readCache = id => {
    for (const key of [CACHE_KEY, ...OLD_KEYS]) {
      try {
        const rows = JSON.parse(localStorage.getItem(key) || "[]");
        if (!Array.isArray(rows)) continue;
        const row = rows.find(item => Array.isArray(item) && item[0] === id);
        const photos = Array.isArray(row?.[1]) ? row[1].filter(p => safeUrl(p.thumb) && safeUrl(p.source)) : [];
        if (photos.length) return photos;
      } catch (_) {}
    }
    return [];
  };

  const writeCache = (id, photos) => {
    try {
      const rows = JSON.parse(localStorage.getItem(CACHE_KEY) || "[]");
      const list = Array.isArray(rows) ? rows.filter(row => !Array.isArray(row) || row[0] !== id) : [];
      list.push([id, photos]);
      localStorage.setItem(CACHE_KEY, JSON.stringify(list.slice(-50)));
    } catch (_) {}
  };

  function scorePhoto(resort, corpus) {
    const haystack = text(corpus);
    const aliases = [
      resort.name, resort.photoQuery,
      ...(Array.isArray(resort.photoQueries) ? resort.photoQueries : []),
      resort.area, resort.prefecture
    ].filter(Boolean);
    let score = 0;
    for (const alias of aliases) {
      const needle = text(alias);
      if (!needle) continue;
      if (needle.length > 2 && haystack.includes(needle)) score = Math.max(score, 130);
      const tokens = needle.split(" ").filter(token => token.length > 2 &&
        !["ski","skiing","resort","area","snow","winter","mountain","japan"].includes(token));
      if (tokens.length) {
        const hits = tokens.filter(token => haystack.includes(token)).length;
        if (hits) score = Math.max(score, 52 + hits * 18);
      }
    }
    const winterContext = /ski|snow|winter|slope|lift|滑|スキー|雪|ゲレンデ|冬/i.test(corpus);
    if (winterContext) score += 12;
    return score;
  }

  async function commonsSearch(resort, phrase) {
    const query = new URLSearchParams({
      action: "query", generator: "search", gsrsearch: phrase,
      gsrnamespace: "6", gsrlimit: "35", prop: "imageinfo",
      inprop: "url", iiprop: "url|extmetadata", iiurlwidth: "1800",
      format: "json", origin: "*"
    });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    try {
      const response = await fetch("https://commons.wikimedia.org/w/api.php?" + query.toString(), {
        signal: controller.signal, headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error("Wikimedia image search returned " + response.status);
      const payload = await response.json();
      const found = [];
      for (const page of Object.values(payload.query?.pages || {})) {
        const info = page.imageinfo?.[0] || {};
        const meta = info.extmetadata || {};
        const title = page.title || "";
        const description = meta.ImageDescription?.value || "";
        const corpus = title + " " + description;
        const width = Number(info.width || 0), height = Number(info.height || 0);
        const ratio = height ? width / height : 0;
        const thumb = safeUrl(info.thumburl || info.url);
        const source = safeUrl(page.fullurl);
        const relevance = scorePhoto(resort, corpus);
        if (!thumb || !source || width < 1000 || height < 600 || ratio < 1.2 || ratio > 2.5 || relevance < 55) continue;
        const plain = value => {
          const node = document.createElement("div");
          node.innerHTML = String(value || "");
          return (node.textContent || "").replace(/\s+/g, " ").trim();
        };
        found.push({
          title, thumb, source,
          author: plain(meta.Artist?.value || meta.Credit?.value || "Wikimedia Commons contributor"),
          license: plain(meta.LicenseShortName?.value || "Wikimedia Commons source"),
          licenseUrl: safeUrl(meta.LicenseUrl?.value),
          score: relevance + Math.min(24, Math.round(Math.sqrt(width * height) / 120)),
          width, height
        });
      }
      return found;
    } finally { clearTimeout(timeout); }
  }

  async function discoverPhotos(resort) {
    const curated = CURATED[resort.id] || [];
    const cached = readCache(resort.id);
    if (cached.length) return [...curated, ...cached.filter(photo => !curated.some(item => item.thumb === photo.thumb))].slice(0,5);

    const queries = [...new Set([
      ...(Array.isArray(resort.photoQueries) ? resort.photoQueries : []),
      resort.photoQuery,
      resort.name + " " + (resort.prefecture || "") + " ski resort winter",
      (resort.area || "") + " " + (resort.prefecture || "") + " ski slope winter",
      (resort.prefecture || "") + " Japan ski resort snow mountain"
    ].filter(Boolean))].slice(0, 5);

    const collected = new Map();
    // Query sequentially to avoid burst traffic to the Commons API.
    for (const phrase of queries) {
      try {
        const photos = await commonsSearch(resort, phrase);
        photos.forEach(photo => {
          const key = photo.thumb;
          const previous = collected.get(key);
          if (!previous || photo.score > previous.score) collected.set(key, photo);
        });
        if (collected.size >= 5) break;
      } catch (error) {
        console.warn("Destination photo search failed for " + resort.name + ":", error);
      }
    }
    const result = [...curated, ...[...collected.values()]
      .sort((a,b) => b.score - a.score || (b.width*b.height) - (a.width*a.height))]
      .filter((photo,index,all) => all.findIndex(item => item.thumb === photo.thumb) === index)
      .slice(0,5);
    if (result.length) writeCache(resort.id, result);
    return result;
  }

  function setCredit(photo, target) {
    if (!target || !photo) return;
    target.replaceChildren();
    target.append(document.createTextNode("Photo: "));
    const link = document.createElement("a");
    link.href = safeUrl(photo.source) || "#";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = photo.author || "Image source";
    target.append(link);
    target.append(document.createTextNode(" · " + (photo.license || "Source")));
  }

  function applyPhoto(img, photos, onSuccess) {
    if (!img || !photos?.length) return false;
    const valid = photos.filter(photo => safeUrl(photo.thumb));
    if (!valid.length) return false;
    let index = 0;
    img.hidden = false;
    const tryNext = () => {
      if (index >= valid.length) {
        img.classList.add("p521-image-failed");
        img.dispatchEvent(new CustomEvent("p521:photo-failed"));
        return;
      }
      const photo = valid[index++];
      img.classList.remove("p521-image-failed");
      img.classList.add("p521-image-loading");
      img.onload = () => {
        img.classList.remove("p521-image-loading");
        img.classList.add("p521-image-ready");
        img.dataset.p521PhotoReady = "true";
        img.alt = photo.title || img.alt;
        img.dataset.p521PhotoSource = photo.source || "";
        if (onSuccess) onSuccess(photo);
      };
      img.onerror = tryNext;
      img.src = photo.thumb;
    };
    tryNext();
    return true;
  }

  function fallbackForResort(resort) {
    return CURATED[resort.id] || [];
  }

  function hydrateHero(resort, photos) {
    const hero = $("#profileHeroImage");
    if (!hero) return;
    const credit = $("#profileHeroCredit");
    const frame = $(".profile-hero-media");
    if (frame) frame.classList.add("p521-photo-frame");
    const choices = photos.length ? photos : fallbackForResort(resort);
    if (!choices.length) {
      hero.classList.add("p521-image-failed");
      frame?.classList.add("p521-hero-unavailable");
      return;
    }
    hero.addEventListener("p521:photo-failed", () => frame?.classList.add("p521-hero-unavailable"), { once: true });
    applyPhoto(hero, choices, photo => {
      frame?.classList.remove("p521-hero-unavailable");
      setCredit(photo, credit);
    });
  }

  function showRelatedPlaceholder(media, resort) {
    if (!media || media.querySelector('.p526-photo-placeholder')) return;
    media.classList.add('p526-photo-empty');
    const placeholder = document.createElement('div');
    placeholder.className = 'p526-photo-placeholder';
    const eyebrow = document.createElement('span');
    eyebrow.textContent = 'DESTINATION PHOTOGRAPH';
    const title = document.createElement('strong');
    title.textContent = resort?.name || 'Resort photograph unavailable';
    const note = document.createElement('small');
    note.textContent = 'No verified image loaded · open the resort guide for details';
    placeholder.append(eyebrow, title, note);
    media.append(placeholder);
  }
  function hydrateRelated(resorts, photoMap) {
    $$(".profile-related-card").forEach(card => {
      let id = "";
      try { id = new URL(card.href, location.href).searchParams.get("id") || ""; } catch (_) {}
      const resort = resorts.find(item => item.id === id);
      const img = $("img", card);
      if (!resort || !img) return;
      const cached = readCache(id);
      const photos = photoMap.get(id) || (cached.length ? cached : fallbackForResort(resort));
      img.classList.add("p521-related-image");
      const media = img.closest(".profile-related-media");
      if (photos?.length) {
        applyPhoto(img, photos, photo => {
          if (!media || !safeUrl(photo.source)) return;
          let credit = $(".p521-photo-credit", media);
          if (!credit) {
            credit = document.createElement("a");
            credit.className = "p521-photo-credit";
            credit.target = "_blank";
            credit.rel = "noopener noreferrer";
            media.append(credit);
          }
          credit.href = photo.source;
          credit.textContent = photo.author || "Photo source";
          credit.setAttribute("aria-label", "Photo credit: " + (photo.author || "Image source"));
        });
        img.addEventListener("p521:photo-failed", () => {
          img.hidden = true;
          media?.classList.add("p521-photo-unavailable");
          showRelatedPlaceholder(media, resort);
        }, { once: true });
      } else {
        img.hidden = true;
        media?.classList.add("p521-photo-unavailable");
        showRelatedPlaceholder(media, resort);
      }
    });
  }

  function hydrateWebcams(heroPhotos) {
    const root = $("#profile-cameras");
    if (!root) return;
    const fallbackPhotos = Array.isArray(heroPhotos) ? heroPhotos : [];
    const fallback = fallbackPhotos[0];
    $$(".profile-webcam-card", root).forEach(card => {
      const preview = $(".profile-webcam-preview, .profile-webcam-preview-empty", card);
      if (!preview) return;
      let img = $("img", preview);
      if (!img) {
        if (!fallback) {
          preview.classList.add("p521-camera-unavailable");
          return;
        }
        img = document.createElement("img");
        img.className = "webcam-preview-image p521-camera-fallback";
        img.alt = "Resort photograph; live camera preview is unavailable";
        img.loading = "lazy";
        img.decoding = "async";
        preview.replaceChildren(img);
        const label = document.createElement("span");
        label.className = "webcam-preview-tag p521-camera-label";
        label.textContent = "RESORT PHOTO · NOT LIVE";
        preview.append(label);
        applyPhoto(img, fallbackPhotos);
        img.addEventListener("p521:photo-failed", () => preview.classList.add("p521-camera-unavailable"), { once: true });
        return;
      }

      // YouTube's live-only thumbnail can be a black frame when a stream is
      // offline. Try its stable poster first; if it fails, show a resort photo
      // and explicitly mark it as a photograph rather than a live feed.
      const videoButton = $("[data-profile-webcam-play]", preview);
      const videoId = videoButton?.dataset.profileWebcamPlay;
      if (videoId && img.dataset.p521StablePoster !== "true") {
        img.dataset.p521StablePoster = "true";
        const stable = "https://i.ytimg.com/vi/" + encodeURIComponent(videoId) + "/hqdefault.jpg";
        img.dataset.profilePreviewSrc = stable;
        img.src = stable;
      }
      img.addEventListener("error", () => {
        if (!fallback || img.dataset.p521FallbackApplied === "true") {
          preview.classList.add("p521-camera-unavailable");
          const note = $(".webcam-preview-unavailable", preview);
          if (note) { note.hidden = false; note.textContent = "Camera preview unavailable"; }
          return;
        }
        img.dataset.p521FallbackApplied = "true";
        img.removeAttribute("data-profile-preview-src");
        img.hidden = false;
        applyPhoto(img, fallbackPhotos, () => {
          const tag = $(".webcam-preview-tag", preview);
          if (tag) tag.textContent = "RESORT PHOTO · NOT LIVE";
          const note = $(".webcam-preview-unavailable", preview);
          if (note) note.hidden = true;
          preview.classList.add("p521-camera-photo-fallback");
        });
      }, { once: true });
      img.addEventListener("p521:photo-failed", () => preview.classList.add("p521-camera-unavailable"), { once: true });
    });
  }

  async function run() {
    const mount = $("#profileMount");
    const shell = $(".profile-shell", mount || document);
    if (!shell || shell.dataset.p521Ready === "true") return;
    const data = await window.CJSnowData?.resorts?.().catch?.(() => []) || [];
    const resorts = Array.isArray(data) ? data : [];
    const currentId = params.get("id") || params.get("resort") || "";
    const current = resorts.find(item => item.id === currentId);
    if (!current) return;

    const relatedIds = $$(".profile-related-card").map(card => {
      try { return new URL(card.href, location.href).searchParams.get("id") || ""; } catch (_) { return ""; }
    }).filter(Boolean);
    const targets = [...new Set([currentId, ...relatedIds])].map(id => resorts.find(item => item.id === id)).filter(Boolean);

    const photoMap = new Map();
    for (const resort of targets) {
      const photos = await discoverPhotos(resort);
      if (photos.length) {
        photoMap.set(resort.id, photos);
        writeCache(resort.id, photos);
      }
    }

    const cachedHero = readCache(currentId);
    const heroPhotos = photoMap.get(currentId) || (cachedHero.length ? cachedHero : fallbackForResort(current));
    hydrateHero(current, heroPhotos);
    hydrateRelated(resorts, photoMap);
    hydrateWebcams(heroPhotos);
    shell.dataset.p521Ready = "true";
  }

  function start() {
    const mount = $("#profileMount");
    if (!mount) return;
    let running = false;
    const attempt = () => {
      if (running || !$(".profile-shell", mount)) return;
      running = true;
      run().catch(error => console.error("Phase 52.1 photography enhancement failed:", error))
        .finally(() => { running = false; });
    };
    const observer = new MutationObserver(attempt);
    observer.observe(mount, { childList: true, subtree: true });
    attempt();
    setTimeout(() => { observer.disconnect(); attempt(); }, 18000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();

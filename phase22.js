/* Central Japan Snow Guide — Phase 22.0 individual resort profile pages */
(() => {
  "use strict";
  const params = new URLSearchParams(window.location.search);
  if (params.get("page") !== "resort") return;

  const mount = document.getElementById("profileMount");
  if (!mount) return;
  const requestedId = params.get("id") || params.get("resort") || "";
  const PHOTO_KEYS = ["yukiterra-resort-photos-v12", "yukiterra-resort-photos-v11", "cjsnow-resort-photos-v10"];
  const $ = selector => document.querySelector(selector);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
  const https = value => {
    try { const url = new URL(String(value || "")); return url.protocol === "https:" ? url.href : ""; }
    catch (_) { return ""; }
  };
  const number = (value, digits=0) => Number.isFinite(Number(value))
    ? Number(value).toLocaleString("en-US",{maximumFractionDigits:digits,minimumFractionDigits:digits}) : "—";
  const dateLabel = value => {
    if (!value) return "Not recorded";
    const date = new Date(value + "T12:00:00");
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString("en-US",{year:"numeric",month:"short",day:"numeric"});
  };
  const mapsSearch = resort => "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(resort.name + " " + resort.area + " " + resort.prefecture + " Japan");
  const directions = resort => "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent(resort.lat + "," + resort.lng);

  function weatherLabel(code) {
    const value = Number(code);
    if (value === 0) return "Clear sky";
    if ([1,2,3].includes(value)) return "Partly cloudy";
    if ([45,48].includes(value)) return "Fog";
    if ([51,53,55,56,57].includes(value)) return "Drizzle";
    if ([61,63,65,66,67,80,81,82].includes(value)) return "Rain / showers";
    if ([71,73,75,77,85,86].includes(value)) return "Snow / snow showers";
    if ([95,96,99].includes(value)) return "Thunderstorm";
    return "Mixed conditions";
  }
  function weatherIcon(code) {
    const value = Number(code);
    if ([71,73,75,77,85,86].includes(value)) return "❄";
    if ([61,63,65,66,67,80,81,82].includes(value)) return "🌧";
    if ([1,2,3,45,48].includes(value)) return "☁";
    return "☀";
  }
  function cachedPhotos(id) {
    for (const key of PHOTO_KEYS) {
      try {
        const entries = JSON.parse(localStorage.getItem(key) || "[]");
        if (!Array.isArray(entries)) continue;
        const row = entries.find(item => Array.isArray(item) && item[0] === id);
        const photos = Array.isArray(row && row[1])
          ? row[1].filter(photo => https(photo.thumb) && https(photo.source))
          : [];
        if (photos.length) return photos;
      } catch (_) {}
    }
    return [];
  }
  function heroPhoto(resort) {
    const photos = cachedPhotos(resort.id);
    if (photos.length) {
      const first = photos[0];
      return {
        src:https(first.thumb),
        alt:resort.name + " ski-area photograph",
        credit:"Photo: " + esc(first.author || "Photographer") + " · " + esc(first.license || "Source"),
        creditUrl:https(first.source),
        photos:photos,
        illustrative:false
      };
    }
    return {
      src:"assets/resort-mini/" + encodeURIComponent(resort.id) + ".webp",
      alt:"Illustrative winter mountain visual for " + resort.name,
      credit:"Illustrative resort visual · not a live camera image",
      creditUrl:"",
      photos:[],
      illustrative:true
    };
  }
  function statCard(label, value, unit) {
    return '<article class="profile-stat-card"><span>' + esc(label) + '</span><b>' +
      esc(number(value)) + '</b><small>' + esc(unit) + '</small></article>';
  }
  function linkCard(kicker, title, description, href) {
    return '<a class="profile-link-card" href="' + esc(href) +
      '" target="_blank" rel="noopener noreferrer"><span>' + esc(kicker) +
      '</span><b>' + esc(title) + ' ↗</b><small>' + esc(description) + '</small></a>';
  }

  function renderProfile(resort, allResorts) {
    const stats = resort.mountainStats || {};
    const levels = Array.isArray(resort.levels) ? resort.levels : [];
    const tags = Array.isArray(resort.tags) ? resort.tags : [];
    const photo = heroPhoto(resort);
    const related = (Array.isArray(allResorts) ? allResorts : [])
      .filter(item => item && item.id !== resort.id)
      .sort((a,b) => {
        const aSame = a.prefecture === resort.prefecture ? 0 : (a.region === resort.region ? 1 : 2);
        const bSame = b.prefecture === resort.prefecture ? 0 : (b.region === resort.region ? 1 : 2);
        return aSame-bSame || a.name.localeCompare(b.name);
      }).slice(0,3);
    const official = https(resort.official);
    const trailMap = https(resort.trailMapUrl);
    const trailUrl = trailMap || "https://www.google.com/search?q=" +
      encodeURIComponent(resort.name + " " + resort.prefecture + " official ski trail map");
    const trailLabel = trailMap
      ? (resort.trailMapLabel || "Open resort trail map")
      : "Search for an official trail map";

    const statsList = [
      ["Summit elevation",stats.summitElevationM,"m"],
      ["Base elevation",stats.baseElevationM,"m"],
      ["Vertical drop",stats.verticalDropM,"m"],
      ["Ski courses",stats.courses,"courses"],
      ["Lifts",stats.lifts,"lifts"],
      ["Gondolas",stats.gondolas,"gondolas"],
      ["Longest run",stats.longestRunM,"m"],
      ["Steepest gradient",stats.maxGradientDeg,"degrees"]
    ].filter(item => item[1] !== undefined && item[1] !== null && item[1] !== "");
    const statsMarkup = statsList.length
      ? statsList.map(item => {
          const key = item[0].toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
          return statCard(item[0],item[1],item[2]).replace('<article class="profile-stat-card"', '<article class="profile-stat-card" data-stat-key="' + key + '"');
        }).join("")
      : '<div class="profile-camera-empty">Mountain statistics have not yet been verified for this destination. Review the source links below for any operator-published details.</div>';
    const glanceMarkup = [
      ["SUMMIT ELEVATION",stats.summitElevationM,"m"],
      ["VERTICAL DROP",stats.verticalDropM,"m"],
      ["SKI COURSES",stats.courses,""],
      ["LIFTS",stats.lifts,""]
    ].map(([label,value,unit]) => {
      const shown = value === undefined || value === null || value === ""
        ? "Not recorded" : number(value) + (unit ? " " + unit : "");
      return '<div class="profile-glance-item"><span>' + esc(label) + '</span><b>' +
        esc(shown) + '</b></div>';
    }).join("");
    const relatedMarkup = related.map((item,index) => {
      const scope = item.prefecture === resort.prefecture ? "SAME PREFECTURE" :
        item.region === resort.region ? "SAME REGION" : "MORE IN CENTRAL JAPAN";
      const itemStats = item.mountainStats || {};
      const relatedPhoto = cachedPhotos(item.id)[0];
      const relatedImage = relatedPhoto ? https(relatedPhoto.thumb) : "assets/resort-mini/" + encodeURIComponent(item.id) + ".webp";
      const relatedAlt = relatedPhoto
        ? (relatedPhoto.title || item.name + " ski-area photograph")
        : "Illustrative directory visual for " + item.name + "; verify destination photography with the official operator";
      const meta = [
        item.area || item.prefecture || "Japan",
        itemStats.verticalDropM ? number(itemStats.verticalDropM) + " m vertical" : ""
      ].filter(Boolean).join(" · ");
      return '<a class="profile-related-card" href="./?page=resort&id=' + encodeURIComponent(item.id) +
        '"><div class="profile-related-media"><img src="' + esc(relatedImage) +
        '" alt="' + esc(relatedAlt) + '" loading="lazy" decoding="async"><span>' +
        esc(scope) + '</span><i>' + String(index+1).padStart(2,"0") +
        '</i></div><div class="profile-related-body"><small>' + esc(item.prefecture || "Japan") +
        ' · ' + esc(item.area || "") + '</small><b>' + esc(item.name) +
        '</b><em>' + esc(meta) + '</em><strong>Explore resort ↗</strong></div></a>';
    }).join("");

    const activityMarkup = (resort.activities || []).map(item =>
      '<span class="profile-chip">' + esc(item) + '</span>').join("");
    const levelMarkup = levels.map(item =>
      '<span class="profile-chip">' + esc(item) + '</span>').join("");
    const highlightMarkup = (resort.knownHighlights || []).map(item =>
      '<span class="profile-chip">' + esc(item) + '</span>').join("");

    const difficulty = resort.courseDifficulty;
    let difficultyMarkup = '<p class="profile-data-note">A verified percentage split by difficulty is not available. Riding levels are directory classifications, not measured course distribution.</p>';
    if (difficulty) {
      const rows = [
        ["Beginner",difficulty.beginner],
        ["Intermediate",difficulty.intermediate],
        ["Advanced",difficulty.advanced]
      ].filter(item => Number.isFinite(Number(item[1])));
      if (rows.length) difficultyMarkup = rows.map(item => {
        const width = Math.max(0,Math.min(100,Number(item[1])));
        return '<div class="profile-difficulty-row"><span>' + esc(item[0]) +
          '</span><div class="profile-difficulty-track"><i style="width:' + width +
          '%"></i></div><b>' + esc(number(item[1])) + '%</b></div>';
      }).join("");
    }

    const sources = [...(resort.profileSources || [])];
    if (https(stats.source)) sources.push({
      label:stats.sourceName || "Mountain statistics reference",
      url:stats.source
    });
    const uniqueSources = [...new Map(sources.filter(item => https(item.url))
      .map(item => [https(item.url),item])).values()];
    const sourceMarkup = uniqueSources.length
      ? uniqueSources.map(item => '<div class="profile-source-row"><span>' +
        esc(item.label || "Reference") + '</span><a href="' + esc(https(item.url)) +
        '" target="_blank" rel="noopener">Open source ↗</a></div>').join("")
      : '<div class="profile-source-row"><span>No detailed profile source has been recorded yet.</span></div>';

    const webcams = (Array.isArray(resort.webcams) ? resort.webcams : [])
      .filter(camera => camera && https(camera.url));
    const cameraMarkup = webcams.map((camera,index) => {
      const url = https(camera.url);
      let videoId = "";
      try {
        const cameraUrl = new URL(url);
        if (cameraUrl.hostname.includes("youtube.com")) videoId = cameraUrl.searchParams.get("v") || cameraUrl.pathname.split("/").filter(Boolean).pop() || "";
        else if (cameraUrl.hostname === "youtu.be") videoId = cameraUrl.pathname.split("/").filter(Boolean).pop() || "";
      } catch (_) {}
      const preview = https(camera.previewUrl);
      const previewUrl = preview || (videoId ? "https://i.ytimg.com/vi/" + videoId + "/hqdefault_live.jpg" : "");
      const refresh = Math.max(30,Number(camera.previewRefreshSeconds) || (videoId ? 120 : 60));
      const bucket = Math.floor(Date.now() / (refresh * 1000));
      const previewMarkup = previewUrl
        ? '<div class="webcam-preview profile-webcam-preview" data-profile-webcam-preview><img class="webcam-preview-image" src="' + esc(previewUrl + (previewUrl.includes("?") ? "&" : "?") + "yukiterra=" + bucket) + '" data-profile-preview-src="' + esc(previewUrl) + '" data-profile-preview-refresh="' + refresh + '" alt="' + esc(camera.label || (resort.name + " live camera")) + ' preview" loading="lazy" decoding="async"><span class="webcam-preview-tag">' + (videoId ? "YOUTUBE CAMERA FRAME" : "LIVE CAMERA PREVIEW") + '</span><span class="webcam-preview-unavailable" hidden>Preview is unavailable right now</span>' + (videoId ? '<button class="webcam-play-btn" type="button" data-profile-webcam-play="' + esc(videoId) + '">▶ Play live feed</button>' : '') + '</div>'
        : '<div class="webcam-preview webcam-preview-empty profile-webcam-preview-empty"><div class="webcam-preview-empty-icon">◉</div><div><strong>Preview hosted by camera provider</strong><span>This source does not expose a reusable still image. Open the original or alternative viewer.</span></div><span class="webcam-preview-tag">EXTERNAL VIEWER</span></div>';
      const viewer = https(camera.viewerUrl)
        ? '<a class="webcam-alternative-link" href="' + esc(https(camera.viewerUrl)) + '" target="_blank" rel="noopener noreferrer">' + esc(camera.viewerLabel || "Alternative camera viewer") + ' ↗</a>'
        : "";
      const sourceNote = camera.previewSourceLabel || (videoId ? "YouTube live camera thumbnail" : preview ? "Original camera still" : "Original camera provider");
      return '<article class="profile-camera-card profile-webcam-card">' + previewMarkup +
        '<div class="profile-camera-card-body"><span>' + esc(camera.type || "Camera link") + '</span><b>' + esc(camera.label || ("Camera " + (index+1))) +
        '</b><small>' + esc(sourceNote) + ' · Preview availability depends on the camera provider.</small><div class="webcam-card-actions"><a class="webcam-open-link" href="' + esc(url) +
        '" target="_blank" rel="noopener noreferrer">Open original camera ↗</a>' + viewer + '</div></div></article>';
    }).join("");
    const cameraContent = cameraMarkup ||
      '<div class="profile-camera-empty">No matched camera link is recorded for this resort yet. This does not mean the resort has no webcam. Check the official website for current camera availability.</div>';


    const photoThumbs = photo.photos.length > 1
      ? '<div class="profile-photo-thumbs">' + photo.photos.slice(0,5).map((item,index) =>
        '<button type="button" class="profile-photo-thumb ' + (index===0?"active":"") +
        '" data-profile-photo="' + index + '" aria-label="Show photograph ' + (index+1) +
        '"><img src="' + esc(https(item.thumb)) + '" alt="" loading="lazy"></button>'
      ).join("") + '</div>'
      : "";

    document.title = resort.name + " Ski Resort Guide | YUKITERRA JAPAN";
    const metaDescription = ((resort.description || "Ski resort guide") +
      " Explore " + (resort.area || resort.prefecture || "Japan") + " mountain information, source-linked seasonal details, model weather, maps and trip planning.").slice(0,300);
    const descriptionMeta = document.querySelector('meta[name="description"]');
    if (descriptionMeta) descriptionMeta.setAttribute("content",metaDescription);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content",document.title);
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) ogDescription.setAttribute("content",metaDescription);

    const page = [];
    page.push('<div class="profile-shell">');
    page.push('<nav class="profile-breadcrumbs" aria-label="Breadcrumb"><a href="./">Home</a><span>›</span><a href="./?page=resorts">Resorts</a><span>›</span><span>' + esc(resort.name) + '</span></nav>');
    page.push('<header class="profile-hero"><div class="profile-hero-media"><img id="profileHeroImage" src="' + esc(photo.src) + '" alt="' + esc(photo.alt) + '" fetchpriority="high" decoding="async"></div>' + photoThumbs);
    page.push('<div class="profile-hero-content"><span class="profile-kicker">' + esc(resort.region || "Japan") + ' / ' + esc(resort.prefecture || "") + '</span><h1 id="profilePageTitle">' + esc(resort.name) + '</h1><p class="profile-hero-subtitle">' + esc(resort.area || "Area not specified") + ' · ' + esc(resort.prefecture || "Japan") + '</p>');
    page.push('<div class="profile-hero-tags">' + levels.map(item=>'<span>'+esc(item)+'</span>').join("") + tags.slice(0,3).map(item=>'<span>'+esc(item)+'</span>').join("") + '</div>');
    page.push('<div class="profile-hero-actions">' + (official ? '<a class="button button-light" href="' + esc(official) + '" target="_blank" rel="noopener">Official resort website ↗</a>' : "") + '<button class="button profile-share-button" id="profileCopyLink" type="button">Copy profile link</button><button class="button profile-share-button" id="profileSave" type="button">☆ Save resort</button></div></div>');
    page.push('<div class="profile-photo-credit" id="profileHeroCredit">' + (photo.creditUrl ? 'Photo: <a href="' + esc(photo.creditUrl) + '" target="_blank" rel="noopener">' + photo.credit + '</a>' : esc(photo.credit)) + '</div></header>');

    page.push('<section class="profile-glance" aria-label="Mountain facts at a glance">' + glanceMarkup + '</section>');
    page.push('<nav class="profile-anchor-nav" aria-label="On this resort page"><a href="#profile-overview">Overview</a><a href="#profile-seasonal">Season</a><a href="#profile-mountain">Mountain</a><a href="#profile-weather">Weather</a><a href="#profile-trails">Trail map</a><a href="#profile-cameras">Webcams</a><a href="#profile-access">Access</a><a href="#profile-sources">Sources</a><a href="#profile-related">Explore more</a></nav>');
    page.push('<div class="profile-intro-grid" id="profile-overview"><article class="profile-panel"><span class="profile-section-kicker">DESTINATION OVERVIEW</span><h2>Discover ' + esc(resort.name) + '</h2><p class="profile-description">' + esc(resort.description || "No resort description has yet been added to this guide.") + '</p></article>');
    page.push('<aside class="profile-panel profile-side-facts"><div class="profile-side-fact"><span>Prefecture</span><b>' + esc(resort.prefecture || "—") + '</b></div><div class="profile-side-fact"><span>Area</span><b>' + esc(resort.area || "—") + '</b></div><div class="profile-side-fact"><span>Region</span><b>' + esc(resort.region || "—") + '</b></div><div class="profile-side-fact"><span>Profile completeness</span><b>' + esc((resort.dataQuality || "basic").replace(/-/g," ")) + '</b></div></aside></div>');

    page.push('<section class="profile-content-section" id="profile-seasonal"><div class="profile-section-heading"><div><span class="profile-section-kicker">2026–27 SEASON INTELLIGENCE</span><h2>Opening schedule & ticket reference</h2></div><p>See the dated schedule and price reference captured for this resort. A planned opening date is not live operating confirmation.</p></div><div id="profileSeasonal" class="profile-seasonal-loading">Loading seasonal information…</div></section>');
    page.push('<section class="profile-content-section" id="profile-mountain"><div class="profile-section-heading"><div><span class="profile-section-kicker">MOUNTAIN AT A GLANCE</span><h2>Terrain & mountain statistics</h2></div><p>Only figures recorded in this guide are shown. Check their source and reference season before relying on them.</p></div><div class="profile-stat-grid">' + statsMarkup + '</div>');
    page.push('<p class="profile-source-note">' + (stats.source ? 'Statistics reference: ' + esc(stats.sourceName || "Mountain data source") + '. Reference season: ' + esc(stats.sourceSeason || "not specified") + '. ' : "") + 'Data review date: ' + esc(dateLabel(resort.dataReviewed)) + '. Status: ' + esc(resort.statsStatus || "not yet verified") + '.</p>');
    page.push('<div class="profile-detail-grid" style="margin-top:14px"><article class="profile-panel"><span class="profile-section-kicker">DIRECTORY RIDING LEVELS</span><h2>Who can ride here?</h2><div class="profile-chip-list">' + (levelMarkup || '<span class="profile-data-note">Riding levels not recorded.</span>') + '</div><p class="profile-data-note">Levels are directory classifications, not a guarantee about every open course.</p></article>');
    page.push('<article class="profile-panel"><span class="profile-section-kicker">COURSE DIFFICULTY MIX</span><h2>Terrain distribution</h2><div class="profile-difficulty">' + difficultyMarkup + '</div></article>');
    page.push('<article class="profile-panel"><span class="profile-section-kicker">LISTED ACTIVITIES</span><h2>Winter activities</h2><div class="profile-chip-list">' + (activityMarkup || '<span class="profile-data-note">No activity details recorded.</span>') + '</div><p class="profile-data-note">Seasonal availability and fees must be confirmed with the resort.</p></article>');
    page.push('<article class="profile-panel"><span class="profile-section-kicker">HIGHLIGHTS</span><h2>Resort features</h2><div class="profile-chip-list">' + (highlightMarkup || '<span class="profile-data-note">No additional verified highlights recorded.</span>') + '</div><p class="profile-data-note">A missing highlight is not proof that a facility is unavailable.</p></article></div></section>');

    page.push('<section class="profile-content-section" id="profile-weather"><div class="profile-section-heading"><div><span class="profile-section-kicker">LOCAL WEATHER OUTLOOK</span><h2>Conditions for this mountain</h2></div><p>Model forecast at the resort’s mapped coordinates. This is not an on-slope observation or an operating-status report.</p></div>');
    page.push('<div class="profile-weather-panel"><div class="profile-weather-head"><div><span class="profile-section-kicker">OPEN-METEO MODEL DATA</span><h2>Weather overview</h2></div><button type="button" id="profileWeatherRefresh">Refresh forecast ↻</button></div><p class="profile-weather-status" id="profileWeatherStatus" role="status" aria-live="polite">Loading model weather…</p><div class="profile-weather-current" id="profileWeatherCurrent"></div><div class="profile-forecast-row" id="profileForecast"></div><p class="profile-weather-disclaimer">Forecast output can differ from mountain-top conditions. Use official resort reports and applicable official warnings for lift operation, visibility, avalanche conditions and winter road safety. Source: <a href="https://open-meteo.com/en/docs" target="_blank" rel="noopener">Open-Meteo Forecast API ↗</a>.</p></div></section>');

    page.push('<section class="profile-content-section" id="profile-trails"><div class="profile-section-heading"><div><span class="profile-section-kicker">PLAN THE MOUNTAIN</span><h2>Trail maps & course information</h2></div><p>Operator-published maps are preferred. A search link is clearly labelled when no direct map URL is recorded.</p></div><div class="profile-link-grid">');
    page.push(linkCard(trailMap ? "DIRECT RESORT LINK" : "SEARCH LINK · NOT A VERIFIED MAP",trailLabel,"Open the map source in a new tab. Confirm that it applies to the current operating season.",trailUrl));
    page.push(linkCard("RESORT OPERATOR","Official resort information","Check lift operation, course closures and daily notices with the operator.",official || mapsSearch(resort)));
    page.push('</div><p class="profile-data-note">This page does not present illustrative piste lines as navigational trail geometry.</p></section>');

    page.push('<section class="profile-content-section" id="profile-cameras"><div class="profile-section-heading"><div><span class="profile-section-kicker">LOOK AT THE MOUNTAIN</span><h2>Webcams & live views</h2></div><p>Links open the original camera provider. A saved camera listing does not guarantee that the feed is currently live.</p></div><div class="profile-camera-grid">' + (cameraContent) + '</div>');
    page.push('<p class="profile-data-note">' + esc(resort.webcamSource || "Camera source details are shown with each listing where recorded.") + ' ' + (resort.webcamLinkStatus ? 'Directory status: ' + esc(resort.webcamLinkStatus) + '.' : '') + '</p></section>');

    page.push('<section class="profile-content-section" id="profile-access"><div class="profile-section-heading"><div><span class="profile-section-kicker">FIND YOUR WAY</span><h2>Location & getting there</h2></div><p>Use the mapped resort point as a destination reference; confirm the correct entrance and winter route before departure.</p></div><div class="profile-location-grid">');
    page.push('<article class="profile-location-card"><span>RESORT LOCATION</span><b>' + esc(resort.area || "—") + ' · ' + esc(resort.prefecture || "Japan") + '</b><p>Mapped directory coordinates: ' + esc(number(resort.lat,3)) + ', ' + esc(number(resort.lng,3)) + '. Verify the correct resort entrance before setting off.</p><div class="profile-location-actions"><a href="' + esc(mapsSearch(resort)) + '" target="_blank" rel="noopener">Open map ↗</a><a href="' + esc(directions(resort)) + '" target="_blank" rel="noopener">Driving directions ↗</a></div></article>');
    page.push('<article class="profile-location-card"><span>PLAN YOUR VISIT</span><b>Services around the resort</b><p>Discover nearby accommodation, onsen, restaurants, parking and rental services through location-based map searches.</p><div class="profile-location-actions"><a href="./?page=nearby-guide">Nearby guide ↗</a><a href="./?page=trip-planner">Trip planner ↗</a><a href="./?page=trip-budget">Trip budget ↗</a></div></article></div></section>');

    page.push('<section class="profile-content-section" id="profile-sources"><div class="profile-section-heading"><div><span class="profile-section-kicker">TRANSPARENT RESORT DATA</span><h2>Sources & review record</h2></div><p>Use original sources to confirm current-season details. Review dates describe this guide’s record, not a guarantee that each figure is current.</p></div><div class="profile-source-list">' + sourceMarkup + '</div>');
    page.push('<p class="profile-data-note">Profile reviewed: ' + esc(dateLabel(resort.dataReviewed)) + ' · Data completeness: ' + esc((resort.dataQuality || "basic").replace(/-/g," ")) + ' · Mountain statistics: ' + esc(resort.statsStatus || "not yet verified") + '.</p></section>');
    if (relatedMarkup) {
      page.push('<section class="profile-content-section profile-related-section" id="profile-related"><div class="profile-section-heading"><div><span class="profile-section-kicker">KEEP EXPLORING</span><h2>More mountains to discover</h2></div><p>Explore other destinations in the same prefecture or region. Images here are directory visuals; use each official resort source to confirm the location and current details.</p></div><div class="profile-related-grid">' + relatedMarkup + '</div></section>');
    }

    page.push('<div class="profile-footer-actions"><a class="text-button" href="./?page=resorts">← All resorts</a><div><a class="button button-outline" href="./?page=map">Regional resort map</a><a class="button button-outline" href="./?page=costs">Compare trip costs</a>' + (official ? '<a class="button button-dark" href="' + esc(official) + '" target="_blank" rel="noopener">Official website ↗</a>' : '') + '</div></div></div>');
    mount.innerHTML = page.join("");

    bindProfile(resort,photo.photos);
    initProfileWebcams();
    loadWeather(resort);
  }

  function bindProfile(resort,photos) {
    const save = $("#profileSave");
    function readSaved() {
      try {
        const value = JSON.parse(localStorage.getItem("cjsnow-favourites") || "[]");
        return new Set(Array.isArray(value) ? value : []);
      } catch (_) { return new Set(); }
    }
    function updateSave() {
      if (save) save.textContent = readSaved().has(resort.id) ? "★ Saved to favourites" : "☆ Save resort";
    }
    save?.addEventListener("click",() => {
      const values = readSaved();
      if (values.has(resort.id)) values.delete(resort.id);
      else values.add(resort.id);
      try {
        localStorage.setItem("cjsnow-favourites",JSON.stringify([...values]));
        updateSave();
      } catch (_) { save.textContent = "Could not save in this browser"; }
    });
    updateSave();

    $("#profileCopyLink")?.addEventListener("click",async event => {
      const button = event.currentTarget;
      try {
        await navigator.clipboard.writeText(window.location.href);
        button.textContent = "Link copied ✓";
      } catch (_) {
        const input = document.createElement("textarea");
        input.value = window.location.href;
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.append(input);
        input.select();
        const copied = document.execCommand("copy");
        input.remove();
        button.textContent = copied ? "Link copied ✓" : "Copy link from address bar";
      }
    });

    const hero = $("#profileHeroImage");
    const credit = $("#profileHeroCredit");
    document.querySelectorAll("[data-profile-photo]").forEach(button => {
      button.addEventListener("click",() => {
        const photo = photos[Number(button.dataset.profilePhoto)];
        if (!photo || !https(photo.thumb)) return;
        hero.src = https(photo.thumb);
        if (credit) credit.innerHTML = 'Photo: <a href="' + esc(https(photo.source)) + '" target="_blank" rel="noopener">' +
          esc(photo.author || "Photographer") + '</a> · ' + esc(photo.license || "Source");
        document.querySelectorAll("[data-profile-photo]").forEach(item => item.classList.toggle("active",item === button));
      });
    });
  }

  async function loadWeather(resort) {
    const status = $("#profileWeatherStatus");
    const refresh = $("#profileWeatherRefresh");
    if (!status || !refresh) return;
    if (!Number.isFinite(Number(resort.lat)) || !Number.isFinite(Number(resort.lng))) {
      status.textContent = "Weather coordinates have not been recorded for this resort.";
      refresh.disabled = true;
      return;
    }
    async function request() {
      refresh.disabled = true;
      status.textContent = "Requesting current model weather…";
      const query = new URLSearchParams({
        latitude:String(resort.lat),longitude:String(resort.lng),timezone:"Asia/Tokyo",forecast_days:"3",
        current:"temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m",
        daily:"weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum,precipitation_probability_max"
      });
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(),12000);
      try {
        const response = await fetch("https://api.open-meteo.com/v1/forecast?" + query.toString(),{signal:controller.signal,cache:"no-store"});
        if (!response.ok) throw new Error("Weather service returned HTTP " + response.status);
        const data = await response.json();
        const current = data.current || {}, daily = data.daily || {};
        const updated = current.time
          ? new Date(current.time).toLocaleString("en-US",{timeZone:"Asia/Tokyo",dateStyle:"medium",timeStyle:"short"})
          : "timestamp unavailable";
        status.textContent = "Model update " + updated + " JST · mapped point elevation " + (data.elevation ?? "—") + " m.";
        $("#profileWeatherCurrent").innerHTML =
          '<div class="profile-weather-primary"><span>' + esc(weatherIcon(current.weather_code)) + ' ' + esc(weatherLabel(current.weather_code)) +
          '</span><b>' + esc(current.temperature_2m ?? "—") + '°C</b><small>Feels like ' + esc(current.apparent_temperature ?? "—") + '°C</small></div>' +
          '<div class="profile-weather-metric"><span>WIND</span><b>' + esc(current.wind_speed_10m ?? "—") + ' km/h</b></div>' +
          '<div class="profile-weather-metric"><span>GUSTS</span><b>' + esc(current.wind_gusts_10m ?? "—") + ' km/h</b></div>' +
          '<div class="profile-weather-metric"><span>CONDITION</span><b>' + esc(weatherLabel(current.weather_code)) + '</b></div>';
        const dates = daily.time || [];
        $("#profileForecast").innerHTML = dates.map((date,index) => {
          const label = new Date(date + "T12:00:00").toLocaleDateString("en-US",{timeZone:"Asia/Tokyo",weekday:"short",month:"short",day:"numeric"});
          return '<article class="profile-forecast-day"><span>' + esc(label) + ' · ' + esc(weatherLabel(daily.weather_code?.[index])) +
            '</span><b>' + esc(daily.snowfall_sum?.[index] ?? "—") + ' cm snow</b><small>' +
            esc(daily.temperature_2m_min?.[index] ?? "—") + '° / ' + esc(daily.temperature_2m_max?.[index] ?? "—") +
            '°C · precip. ' + esc(daily.precipitation_probability_max?.[index] ?? "—") + '%</small></article>';
        }).join("");
      } catch (error) {
        status.textContent = "Current model weather is unavailable. " +
          (error.name === "AbortError" ? "The request timed out." : error.message) +
          " Check your connection and try again.";
        $("#profileWeatherCurrent").innerHTML = "";
        $("#profileForecast").innerHTML = "";
      } finally {
        clearTimeout(timer);
        refresh.disabled = false;
      }
    }
    refresh.addEventListener("click",request);
    await request();
  }

  async function init() {
    mount.innerHTML = '<div class="profile-loading"><span class="profile-loading-mark">✳</span><h1>Loading resort profile…</h1><p>Reading the destination directory.</p></div>';
    try {
      const resorts = await CJSnowData.resorts();
      const resort = resorts.find(item => item.id === requestedId);
      if (!resort) {
        mount.innerHTML = '<div class="profile-not-found"><h1>Resort profile not found</h1><p>The resort ID in this link is missing or does not match the current directory.</p><a class="button button-dark" href="./?page=resorts">Browse all resorts ↗</a></div>';
        document.title = "Resort not found | YUKITERRA JAPAN";
        return;
      }
      renderProfile(resort,resorts);
    } catch (error) {
      mount.innerHTML = '<div class="profile-not-found"><h1>Resort profile could not load</h1><p>' + esc(error.message) + '</p><a class="button button-dark" href="./?page=resorts">Return to resorts ↗</a></div>';
    }
  }


  function initProfileWebcams() {
    const root = document.getElementById("profile-cameras");
    if (!root) return;
    const refresh = () => {
      if (document.hidden) return;
      root.querySelectorAll("img[data-profile-preview-src]").forEach(img => {
        const seconds = Math.max(30,Number(img.dataset.profilePreviewRefresh) || 60);
        const bucket = Math.floor(Date.now() / (seconds * 1000));
        const source = img.dataset.profilePreviewSrc;
        img.src = source + (source.includes("?") ? "&" : "?") + "yukiterra=" + bucket;
      });
    };
    root.querySelectorAll("img[data-profile-preview-src]").forEach(img => {
      img.addEventListener("error",() => {
        img.hidden = true;
        const wrap = img.closest(".profile-webcam-preview");
        if (wrap) {
          wrap.classList.add("webcam-preview-failed");
          const note = wrap.querySelector(".webcam-preview-unavailable");
          if (note) note.hidden = false;
        }
      },{once:true});
    });
    root.querySelectorAll("[data-profile-webcam-play]").forEach(button => {
      button.addEventListener("click",() => {
        const id = button.dataset.profileWebcamPlay;
        const wrap = button.closest(".profile-webcam-preview");
        if (!id || !wrap) return;
        const frame = document.createElement("iframe");
        frame.className = "webcam-video-frame";
        frame.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&mute=1&controls=1&rel=0";
        frame.title = "Live " + document.getElementById("profilePageTitle")?.textContent + " resort camera";
        frame.loading = "lazy";
        frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        frame.allowFullscreen = true;
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        wrap.replaceChildren(frame);
      });
    });
    if (!window.__yukiterraProfileWebcamRefresh) {
      window.__yukiterraProfileWebcamRefresh = window.setInterval(refresh,30000);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();

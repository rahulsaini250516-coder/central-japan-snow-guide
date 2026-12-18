/* YUKITERRA JAPAN — Phase 44 brand migration app shell */
const CACHE_NAME = "yukiterra-japan-phase72-2b-resort-photography-r1";
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./slideshow-fix.css",
  "./visual-polish.css",
  "./phase21.js",
  "./phase22.js",
  "./phase23.js",
  "./phase23.css",
  "./phase24.js",
  "./phase24.css",
  "./phase25.js",
  "./phase25.css",
  "./phase26.js",
  "./phase26.css",
  "./phase27.js",
  "./phase27.css",
  "./phase28.js",
  "./phase28.css",
  "./phase29.js",
  "./phase29.css",
  "./data/resort-operations.json",
  "./phase30.js",
  "./phase30.css",
  "./phase31.js",
  "./phase31.css",
  "./phase32.js",
  "./phase32.css",
  "./phase33.js",
  "./phase33.css",
  "./phase34.css",
  "./phase34.js",
  "./phase36.css",
  "./phase39.css",
  "./phase40.css",
  "./phase42.css",
  "./phase42-stage5.css",
  "./phase42-stage6.css",
  "./phase42-stage6.js",
  "./phase42-stage7.css",
  "./phase42-stage7.js",
  "./phase42-stage8.css",
  "./phase42-stage8.js",
  "./phase41-terrain-map.css",
  "./phase41-terrain-map.js",
"./phase43.css",
  "./phase44.css",
  "./phase45.css",
  "./phase46.css",
  "./phase48.css",
  "./phase48.js",
  "./phase49.css",
  "./phase50.css",
  "./phase51.css",
  "./phase51.js",
  "./phase51-1.css",
  "./phase51-1.js",
  "./phase52.css",
  "./phase52.js",
  "./phase52-1.css",
  "./phase52-1.js",
  "./phase52-3.css",
  "./phase52-3.js",
  "./phase52-4.css",
  "./phase52-4.js",
  "./phase52-5.css",
  "./phase52-5.js",
  "./phase52-6.css",
  "./phase52-6.js",
  "./phase52-7.css",
  "./phase52-7.js",
  "./phase52-9.css",
  "./phase53.css",
  "./phase53.js",
  "./phase54.css",
  "./phase54.js",
  "./phase55.css",
  "./phase55.js",
  "./phase60.js",
  "./phase60.css",
  "./phase61.css",
  "./phase62.js",
  "./phase62.css",
  "./phase64.js",
  "./phase65.js",
  "./phase66.js",
  "./phase67.js",
  "./phase68.js",
  "./phase64.css",
  "./phase65.css",
  "./phase66.css",
  "./phase67.css",
  "./phase68.css",
  "./data/resort-trail-network.json",
  "./PHASE65-INTERACTIVE-LIFT-PISTE-EXPLORER.md",
  "./PHASE66-MOUNTAIN-ROUTE-PLANNER.md",
  "./PHASE67-MOUNTAIN-NAVIGATION-INTELLIGENCE.md",
  "./PHASE68-MOUNTAIN-CONDITIONS-SAFETY-INTELLIGENCE.md",
  "./data/phase68-safety-sources.json",
  "./PHASE64-TRAIL-MAP-LIFT-NETWORK.md",
  "./PHASE55-YUKITERRA-SNOW-OUTLOOK.md",
  "./PHASE52-7-DATA-INTEGRITY-VISUAL-QA.md",
  "./PHASE52-6-RESORT-STRUCTURE-PHOTOGRAPHY.md",
  "./PHASE52-5-FINAL-RESORT-VISUAL-POLISH.md",
  "./PHASE52-4-RESORT-DATA-CONFIDENCE-SOURCE-PROVENANCE.md",
  "./PHASE52-3-RESORT-PROFILE-IMAGE-LAYOUT-CONTENT-AUDIT.md",
  "./phase52-2.css",
  "./phase52-2.js",
  "./PHASE52-2-RESORT-PROFILE-VISUAL-RECOVERY.md",
  "./PHASE51-1-RESORT-PROFILE-VISUAL-COMPLETION.md",
  "./PHASE51-RESORT-INTELLIGENCE-DASHBOARD.md",
  "./PHASE50-RESORT-PROFILE-WEBCAM-INTEGRATION.md",
  "./PHASE49-DIRECT-RESORT-PROFILE-EXPERIENCE.md",
  "./PHASE48-RESORT-DISCOVERY-REFINEMENT.md",
  "./phase45.js",
  "./PHASE45-IMPLEMENTATION-AND-AUDIT.md",
  "./PHASE46-PHOTOGRAPHY-TRANSFORMATION.md",
"./phase43.js",
"./PHASE43-CINEMATIC-HOMEPAGE-REDESIGN.md",
  "./PHASE41-3D-TOPOGRAPHIC-SKI-TRAIL-MAP-ENGINE.md",
  "./PHASE42-STAGE8-TRILINGUAL-RESPONSIVE-OPTIMISATION.md",
  "./PHASE42-STAGE7-MOTION-INTERACTION-SYSTEM.md",
  "./PHASE42-STAGE5-RESORT-REDESIGN.md",
  "./PHASE42-STAGE6-WEBSITE-WIDE-REDESIGN.md",
  "./PHASE42-STAGE4-PHOTOGRAPHY-AUDIT.md",
  "./phase36.js",
  "./phase39.js",
  "./data/phase34-photo-credits.json",
  "./PHOTO-CREDITS.md",
  "./resort-profiles.css",
  "./shared-data.js",
  "./phase72-photo-library.js",
  "./phase72-2b-resort-profile-photos.js",
  "./app.js",
  "./data/resorts.json",
  "./data/resort-season.json",
  "./data/road-cameras.json",
  "./data/resort-pricing.json",
  "./manifest.webmanifest",
  "./release-manifest.json",
  "./assets/icon.svg",
  "./assets/yukiterra-logo.svg",
  "./assets/phase45-trail-map-card.svg",
  "./assets/phase45-atlas-feature.svg",
  "./assets/phase45-journal-card.svg",
  "./assets/home-slideshow/slide-ski.webp",
  "./assets/home-slideshow/slide-snowboard.webp",
  "./assets/home-slideshow/slide-chairlift.webp",
  "./assets/home-slideshow/slide-resort.webp",
  "./phase19.js",
  "./phase20.js",
  "./assets/resort-mini/dynaland.webp",
  "./assets/resort-mini/fujiten.webp",
  "./assets/resort-mini/fukui-washigatake.webp",
  "./assets/resort-mini/gala-yuzawa.webp",
  "./assets/resort-mini/gokayama-io.webp",
  "./assets/resort-mini/hakuba-47.webp",
  "./assets/resort-mini/hakuba-goryu.webp",
  "./assets/resort-mini/hakuba-happo.webp",
  "./assets/resort-mini/hirugano.webp",
  "./assets/resort-mini/hunter-mountain.webp",
  "./assets/resort-mini/ichirino.webp",
  "./assets/resort-mini/iox-arosa.webp",
  "./assets/resort-mini/ishuchi-maruyama.webp",
  "./assets/resort-mini/iwatake.webp",
  "./assets/resort-mini/kagura.webp",
  "./assets/resort-mini/kamui-misaka.webp",
  "./assets/resort-mini/kawaba.webp",
  "./assets/resort-mini/lotte-arai.webp",
  "./assets/resort-mini/madarao.webp",
  "./assets/resort-mini/maiko.webp",
  "./assets/resort-mini/marunuma.webp",
  "./assets/resort-mini/mt-jeans.webp",
  "./assets/resort-mini/myoko-akakura.webp",
  "./assets/resort-mini/myoko-suginohara.webp",
  "./assets/resort-mini/naeba.webp",
  "./assets/resort-mini/nozawa.webp",
  "./assets/resort-mini/ryuo.webp",
  "./assets/resort-mini/senjagaoka.webp",
  "./assets/resort-mini/shiga-kogen.webp",
  "./assets/resort-mini/ski-jam-katsuyama.webp",
  "./assets/resort-mini/taira-ski.webp",
  "./assets/resort-mini/takasu.webp",
  "./assets/resort-mini/tanigawadake.webp",
  "./assets/resort-mini/tateyama-sanroku.webp",
  "./assets/resort-mini/tsugaike.webp",
  "./assets/resort-mini/ushidake-onsen.webp",
  "./assets/resort-mini/winghills.webp"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/live/")) {
    event.respondWith(fetch(request).catch(() => caches.match(request)));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put("./index.html", copy));
        }
        return response;
      }).catch(() => caches.match("./index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});

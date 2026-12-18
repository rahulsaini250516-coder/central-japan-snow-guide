/* YUKITERRA JAPAN — Phase 53 premium resort experience refinements */
(() => {
  "use strict";
  const params = new URLSearchParams(window.location.search);
  if (params.get("page") !== "resort") return;

  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches || false;
  function terrainExplorerUrl(){
    const target=new URL("./",window.location.href);
    target.searchParams.set("page","trail-maps");
    const resortId=params.get("id")||params.get("resort");
    if(resortId)target.searchParams.set("resort",resortId);
    return target.toString();
  }

  const reliefArtwork = `
    <svg viewBox="0 0 760 360" role="img" aria-label="Illustrative layered winter mountain relief artwork" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="p53-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#d9e9ec"/><stop offset="1" stop-color="#91b3bd"/>
        </linearGradient>
        <linearGradient id="p53-ridge-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#d8e8e8"/><stop offset="1" stop-color="#789ba5"/>
        </linearGradient>
        <linearGradient id="p53-ridge-b" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#90b3bb"/><stop offset="1" stop-color="#315f70"/>
        </linearGradient>
        <linearGradient id="p53-ridge-c" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#477889"/><stop offset="1" stop-color="#183f52"/>
        </linearGradient>
        <clipPath id="p53-art-clip"><rect width="760" height="360" rx="0"/></clipPath>
      </defs>
      <g clip-path="url(#p53-art-clip)">
        <rect width="760" height="360" fill="url(#p53-sky)"/>
        <circle cx="602" cy="80" r="34" fill="#f4f7f3" opacity=".62"/>
        <path d="M0 244 110 145 188 202 290 86 385 205 494 112 602 220 690 144 760 212V360H0Z" fill="url(#p53-ridge-a)"/>
        <path d="m290 86 36 59 36-27 23 87-95-95Z" fill="#f8fbf9" opacity=".82"/>
        <path d="M0 275 112 205 204 249 320 143 420 248 532 157 646 265 760 194V360H0Z" fill="url(#p53-ridge-b)"/>
        <path d="M320 143 357 191 393 172 420 248 320 143Z" fill="#e7f1ef" opacity=".55"/>
        <path d="M0 304 128 248 236 282 354 195 463 278 580 208 690 285 760 238V360H0Z" fill="url(#p53-ridge-c)"/>
        <g fill="none" stroke="#e3f0ef" stroke-width="1.3" opacity=".62">
          <path d="M-30 268c82-48 115-34 169-13s105 15 157-28 108-53 165-12 121 56 201 10 107-37 140-20"/>
          <path d="M-22 285c82-48 115-34 169-13s105 15 157-28 108-53 165-12 121 56 201 10 107-37 140-20"/>
          <path d="M-18 303c82-48 115-34 169-13s105 15 157-28 108-53 165-12 121 56 201 10 107-37 140-20"/>
          <path d="M-10 322c82-48 115-34 169-13s105 15 157-28 108-53 165-12 121 56 201 10 107-37 140-20"/>
          <path d="M45 235c70-39 101-27 149-9s85 10 126-24 87-39 132-9 97 42 162 8"/>
          <path d="M92 258c69-39 100-27 148-9s85 10 126-24 87-39 132-9 97 42 162 8"/>
        </g>
        <path d="M0 332c94-26 154 8 238-7s124-35 200-14 154 25 322-8v57H0Z" fill="#12394c" opacity=".36"/>
      </g>
    </svg>`;

  function enhanceTerrain(scope) {
    const visual = $(".p511-terrain-visual", scope);
    if (!visual || visual.dataset.phase53Ready === "true") return Boolean(visual);
    const art = $(".p511-terrain-art", visual);
    const summary = $(".p511-terrain-summary", visual);
    if (!art || !summary) return false;

    visual.dataset.phase53Ready = "true";
    visual.classList.add("phase53-terrain-feature");
    art.classList.add("phase53-relief-art");
    art.replaceChildren();
    art.insertAdjacentHTML("afterbegin", reliefArtwork);
    const artLabel = document.createElement("span");
    artLabel.className = "phase53-art-label";
    artLabel.textContent = "ILLUSTRATIVE MOUNTAIN RELIEF";
    art.append(artLabel);

    const facts = $(".p511-terrain-facts", summary);
    facts?.remove();
    summary.replaceChildren();

    const eyebrow = document.createElement("span");
    eyebrow.className = "profile-section-kicker";
    eyebrow.textContent = "MOUNTAIN EXPLORATION";
    const title = document.createElement("h3");
    title.textContent = "Explore the mountain in 3D";
    const copy = document.createElement("p");
    copy.textContent = "Open the interactive terrain explorer to inspect mapped pistes, lift lines and mountain features where available. Map coverage varies by destination.";
    const action = document.createElement("a");
    action.className = "phase53-terrain-cta";
    action.href = terrainExplorerUrl();
    action.textContent = "Open interactive terrain map";
    const note = document.createElement("small");
    note.className = "phase53-art-note";
    note.textContent = "Artwork is illustrative and not a navigational trail map.";
    summary.append(eyebrow, title, copy, action, note);
    return true;
  }

  function enhanceCameraEmpty(scope) {
    const empty = $(".profile-camera-empty", scope);
    if (!empty || empty.dataset.phase53Ready === "true") return Boolean(empty);
    empty.dataset.phase53Ready = "true";
    empty.classList.add("phase53-camera-empty");

    const existing = empty.textContent.replace(/\s+/g, " ").trim();
    empty.replaceChildren();
    const icon = document.createElement("span");
    icon.className = "phase53-camera-mark";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "◎";
    const content = document.createElement("div");
    content.className = "phase53-camera-copy";
    const eyebrow = document.createElement("small");
    eyebrow.textContent = "CAMERA DIRECTORY";
    const heading = document.createElement("h3");
    heading.textContent = "No verified camera link is listed";
    const description = document.createElement("p");
    description.textContent = existing || "This guide has no matched camera feed for this resort yet. That does not mean the resort has no webcam.";
    content.append(eyebrow, heading, description);
    empty.append(icon, content);

    const official = $(".profile-hero-actions a.button-light", scope);
    if (official?.href) {
      const link = document.createElement("a");
      link.className = "phase53-camera-link";
      link.href = official.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Check the resort's official website ↗";
      empty.append(link);
    }
    return true;
  }

  function enhanceMapFeature(scope) {
    const feature = $(".p52-map-explorer-link", scope);
    if (!feature || feature.dataset.phase53Ready === "true") return Boolean(feature);
    feature.dataset.phase53Ready = "true";
    feature.classList.add("phase53-map-feature");
    feature.href = terrainExplorerUrl();
    const art = $(".p52-map-art", feature);
    if (art) {
      art.setAttribute("aria-label", "Illustrative mountain relief artwork; the link opens the interactive terrain map");
      art.classList.add("phase53-map-relief");
      const oldSvg = $("svg", art);
      if (oldSvg) oldSvg.outerHTML = reliefArtwork.replace('role="img" aria-label="Illustrative layered winter mountain relief artwork"', 'aria-hidden="true"').replace(/p53-/g, "p53-map-");
      const label = $("span", art);
      if (label) label.textContent = "INTERACTIVE TERRAIN EXPLORER";
    }
    return true;
  }

  function initActiveNavigation(scope) {
    const nav = $(".profile-anchor-nav", scope);
    if (!nav || nav.dataset.phase53Ready === "true") return Boolean(nav);
    nav.dataset.phase53Ready = "true";
    const links = $$("a[href^='#']", nav).filter(link => $(link.getAttribute("href"), scope));
    if (!links.length) return true;
    const targets = links.map(link => $(link.getAttribute("href"), scope));
    const setActive = target => {
      links.forEach(link => {
        const active = link.getAttribute("href") === "#" + target.id;
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    };
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(entries => {
        const visible = entries.filter(entry => entry.isIntersecting)
          .sort((a,b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target);
      }, {rootMargin:"-22% 0px -64% 0px",threshold:[0,.1,.25,.5]});
      targets.forEach(target => observer.observe(target));
    } else {
      setActive(targets[0]);
    }
    links.forEach(link => link.addEventListener("click", event => {
      const target = $(link.getAttribute("href"), scope);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({behavior:reducedMotion?"auto":"smooth",block:"start"});
      setActive(target);
      if (history.replaceState) history.replaceState(null, "", link.getAttribute("href"));
    }));
    return true;
  }

  function apply(scope) {
    const shell = $(".profile-shell.p52-resort-dashboard", scope);
    if (!shell) return false;
    const terrainDone = enhanceTerrain(shell);
    const cameraDone = enhanceCameraEmpty(shell);
    const mapDone = enhanceMapFeature(shell);
    const navDone = initActiveNavigation(shell);
    return terrainDone && cameraDone && mapDone && navDone;
  }

  function start() {
    const mount = $("#profileMount");
    if (!mount) return;
    if (apply(mount)) return;
    let queued = false;
    const schedule = () => {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(() => {
        queued = false;
        if (apply(mount)) observer.disconnect();
      });
    };
    const observer = new MutationObserver(schedule);
    observer.observe(mount, {childList:true,subtree:true});
    schedule();
    window.setTimeout(() => observer.disconnect(), 20000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, {once:true});
  else start();
})();
/* Phase 21 — accessible homepage hero carousel */
(() => {
  "use strict";
  const hero = document.getElementById("hero");
  const root = document.getElementById("heroSlides");
  if (!hero || !root || hero.style.display === "none" || hero.getAttribute("aria-hidden") === "true") return;

  const slides = [...root.querySelectorAll(".hero-slide")];
  const dots = [...document.querySelectorAll("#heroDots .hero-dot")];
  const previous = document.getElementById("heroPrev");
  const next = document.getElementById("heroNext");
  const pauseButton = document.getElementById("heroPause");
  const counter = document.getElementById("heroCounter");
  const sceneLabel = document.getElementById("heroSceneLabel");
  if (slides.length < 2) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let active = Math.max(0, slides.findIndex(slide => slide.classList.contains("is-active")));
  let timer = null;
  let paused = reducedMotion;
  let pointerInside = false;
  let focusInside = false;

  function stop() {
    if (timer !== null) window.clearInterval(timer);
    timer = null;
  }

  function updateButton() {
    if (!pauseButton) return;
    pauseButton.textContent = paused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
  }

  function show(index) {
    active = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const selected = i === active;
      slide.classList.toggle("is-active", selected);
      slide.setAttribute("aria-hidden", String(!selected));
    });
    dots.forEach((dot, i) => {
      const selected = i === active;
      dot.classList.toggle("is-active", selected);
      if (selected) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    if (counter) counter.textContent = String(active + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
    if (sceneLabel) sceneLabel.textContent = slides[active].dataset.label || "CENTRAL JAPAN / WINTER";
  }

  function start() {
    stop();
    if (!paused && !document.hidden && !pointerInside && !focusInside) {
      timer = window.setInterval(() => show(active + 1), 6500);
    }
  }

  previous?.addEventListener("click", () => { show(active - 1); start(); });
  next?.addEventListener("click", () => { show(active + 1); start(); });
  dots.forEach((dot, index) => dot.addEventListener("click", () => { show(index); start(); }));
  pauseButton?.addEventListener("click", () => { paused = !paused; updateButton(); start(); });

  root.addEventListener("pointerenter", () => { pointerInside = true; stop(); });
  root.addEventListener("pointerleave", () => { pointerInside = false; start(); });
  hero.addEventListener("focusin", () => { focusInside = true; stop(); });
  hero.addEventListener("focusout", event => {
    if (!hero.contains(event.relatedTarget)) { focusInside = false; start(); }
  });
  document.addEventListener("visibilitychange", start);
  hero.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft") { event.preventDefault(); show(active - 1); start(); }
    if (event.key === "ArrowRight") { event.preventDefault(); show(active + 1); start(); }
  });

  show(active);
  updateButton();
  start();
})();

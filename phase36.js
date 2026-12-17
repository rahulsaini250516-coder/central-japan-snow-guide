/* Phase 36 — feature-photo loading, clear fallback labelling and keyboard polish */
(() => {
  "use strict";
  const cards = document.querySelectorAll("#home-tools .home-tool-card");
  cards.forEach((card) => {
    const image = card.querySelector(".home-tool-image");
    if (!image) return;
    const fallback = image.dataset.fallbackSrc;
    let fallbackUsed = false;
    const handleImageError = () => {
      if (!fallbackUsed && fallback) {
        fallbackUsed = true;
        card.classList.add("is-illustrative-fallback");
        image.src = fallback;
        image.alt = image.dataset.fallbackAlt || "Illustrative local winter scene; the main photograph could not be loaded.";
        return;
      }
      card.classList.add("image-source-unavailable");
      image.hidden = true;
      const note = document.createElement("span");
      note.className = "home-tool-image-error";
      note.textContent = "Photo temporarily unavailable";
      note.setAttribute("role", "img");
      note.setAttribute("aria-label", note.textContent);
      image.insertAdjacentElement("afterend", note);
    };
    image.addEventListener("error", handleImageError);
    if (image.complete && image.naturalWidth === 0) handleImageError();
  });
})();

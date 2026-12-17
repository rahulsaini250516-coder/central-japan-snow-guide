/* YUKITERRA JAPAN — Phase 52.7 data integrity and profile QA */
(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  if (params.get("page") !== "resort") return;
  const resortId = params.get("id") || params.get("resort") || "";
  const $ = (selector, root=document) => root.querySelector(selector);

  function addIoxPriceClarification(root) {
    if (resortId !== "iox-arosa" || $("#p527-price-clarification", root)) return;
    const text = (root.innerText || "").replace(/\s+/g, " ");
    // The two figures are supported by different records: the regional
    // comparison benchmark and the operator's ordinary-day ticket page.
    if (!text.includes("¥5,500") || !text.includes("¥5,000")) return;
    const sourceSection = $("#profile-sources", root);
    if (!sourceSection) return;
    const note = document.createElement("aside");
    note.id = "p527-price-clarification";
    note.className = "p527-integrity-note";
    note.setAttribute("aria-labelledby", "p527-price-title");
    const heading = document.createElement("strong");
    heading.id = "p527-price-title";
    heading.textContent = "Ticket references are different products";
    const detail = document.createElement("p");
    detail.textContent = "¥5,500 is the ticket-counter comparison benchmark recorded in the seasonal reference. ¥5,000 is the operator-published ordinary-day adult 1-day ticket. These figures should not be treated as the same fare; date-specific, weekend and holiday pricing may differ.";
    const links = document.createElement("div");
    links.className = "p527-integrity-links";
    const makeLink = (label, href) => {
      const a = document.createElement("a");
      a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer";
      a.textContent = label + " ↗";
      return a;
    };
    links.append(
      makeLink("Operator price page", "https://iox-arosa.jp/price"),
      makeLink("Comparison source", "https://japan-ski.com/lift-ticket-prices")
    );
    note.append(heading, detail, links);
    const provenance = $("#p524-provenance", sourceSection);
    if (provenance) provenance.append(note);
    else sourceSection.append(note);
  }

  function auditImages(root) {
    root.querySelectorAll("img").forEach(img => {
      if (!img.hasAttribute("alt")) img.setAttribute("alt", "");
      if (img.closest("a") && !img.closest("a").hasAttribute("aria-label") &&
          !(img.closest("a").textContent || "").trim() && img.alt.trim()) {
        img.closest("a").setAttribute("aria-label", img.alt.trim());
      }
    });
  }

  function run() {
    const root = $("#profileMount");
    if (!root) return;
    addIoxPriceClarification(root);
    auditImages(root);
  }
  function start() {
    const root = $("#profileMount");
    if (!root) return;
    let queued = false;
    const schedule = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; run(); });
    };
    const observer = new MutationObserver(schedule);
    observer.observe(root, {childList:true, subtree:true});
    run();
    window.addEventListener("pageshow", schedule);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, {once:true});
  else start();
})();

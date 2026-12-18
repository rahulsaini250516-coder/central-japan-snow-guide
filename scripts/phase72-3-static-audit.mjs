#!/usr/bin/env node
/**
 * YUKITERRA Phase 72.3 — dependency-free static photography/repository audit.
 * Run from the repository root: node scripts/phase72-3-static-audit.mjs
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const exists = file => fs.existsSync(path.join(root, file));
const errors = [];
const warnings = [];
const checks = {};

function check(condition, message) {
  if (!condition) errors.push(message);
}
function unique(values) {
  return new Set(values).size === values.length;
}
function localPath(raw) {
  const clean = raw.split(/[?#]/)[0];
  if (!clean || clean.startsWith("#") || clean.startsWith("//")) return null;
  if (/^(?:https?:|data:|blob:|mailto:|tel:|javascript:)/i.test(clean)) return null;
  return decodeURIComponent(clean.replace(/^\.\//, ""));
}

const html = read("index.html");
const app = read("app.js");
const serviceWorker = read("service-worker.js");
const activeResorts = JSON.parse(read("data/resorts.json"));
const photoLibraryWindow = {};
vm.runInNewContext(read("phase72-photo-library.js"), { window: photoLibraryWindow, Object, console });
const photoLibrary = photoLibraryWindow.YUKITERRA_PHOTO_LIBRARY || [];

checks.resortRecords = activeResorts.length;
checks.uniqueResortIds = unique(activeResorts.map(item => item.id));
checks.uniqueResortNames = unique(activeResorts.map(item => item.name));
checks.resortsWithJapanesePhotoQueries = activeResorts.filter(item =>
  Array.isArray(item.photoQueries) && item.photoQueries.some(query => /[ぁ-んァ-ヶ一-龯]/.test(query))
).length;
checks.resortsMissingPhotoQueries = activeResorts.filter(item =>
  !Array.isArray(item.photoQueries) || !item.photoQueries.length
).map(item => item.id);
check(checks.resortRecords === 101, "Expected 101 active resort records; found " + checks.resortRecords);
check(checks.uniqueResortIds, "Duplicate resort IDs found.");
check(checks.uniqueResortNames, "Duplicate resort names found.");
check(checks.resortsWithJapanesePhotoQueries === activeResorts.length, "Japanese photo-query coverage is incomplete.");
check(checks.resortsMissingPhotoQueries.length === 0, "One or more resorts have no photo query.");

checks.photoLibraryCount = photoLibrary.length;
checks.uniquePhotoIds = unique(photoLibrary.map(photo => photo.id));
checks.photoLibraryInvalidUrls = photoLibrary.filter(photo =>
  !/^https:\/\//.test(photo.src || "") ||
  !/^https:\/\//.test(photo.cardSrc || "") ||
  !/^https:\/\//.test(photo.source || "") ||
  !/^https:\/\//.test(photo.licenseUrl || "")
).map(photo => photo.id);
check(checks.photoLibraryCount === 20, "Expected 20 curated editorial photos.");
check(checks.uniquePhotoIds, "Duplicate photo-library IDs found.");
check(checks.photoLibraryInvalidUrls.length === 0, "Photo library has invalid/non-HTTPS image or attribution URLs.");

const heroFigures = [...html.matchAll(/<figure class="hero-slide[^"]*"[\s\S]*?<\/figure>/g)].map(match => match[0]);
checks.heroSlides = heroFigures.length;
checks.heroSlidesWithVisibleCredit = heroFigures.filter(figure =>
  /class="hero-photo-credit"/.test(figure) &&
  /data-photo-author=/.test(figure) &&
  /data-photo-source=/.test(figure) &&
  /data-photo-license-url=/.test(figure)
).length;
checks.homeToolPhotoCredits = (html.match(/class="home-tool-photo-credit"/g) || []).length;
checks.homeExperiencePhotoCredits = (html.match(/class="home-experience-photo-credit"/g) || []).length;
check(checks.heroSlidesWithVisibleCredit === checks.heroSlides, "A hero slide is missing visible author/source/licence credit.");
check(checks.homeToolPhotoCredits === 6, "Expected 6 credited Pexels home-tool photographs.");
check(checks.homeExperiencePhotoCredits === 4, "Expected 4 credited Pexels experience photographs.");

checks.homeImagesMissingAlt = [...html.matchAll(/<img\b[^>]*>/gi)].filter(match => {
  const tag = match[0];
  return !/\balt\s*=/.test(tag);
}).length;
check(checks.homeImagesMissingAlt === 0, "Homepage contains an image without an alt attribute.");

const localHtmlRefs = [];
for (const match of html.matchAll(/(?:src|href)=["']([^"']+)["']/gi)) {
  const value = localPath(match[1]);
  if (value && !value.startsWith("?")) localHtmlRefs.push(value);
}
const missingHtmlRefs = [...new Set(localHtmlRefs)].filter(file => !exists(file));
checks.localHtmlReferences = localHtmlRefs.length;
checks.missingLocalHtmlReferences = missingHtmlRefs;
check(missingHtmlRefs.length === 0, "Missing local HTML references: " + missingHtmlRefs.join(", "));

const precacheBlock = serviceWorker.match(/const APP_SHELL = \[([\s\S]*?)\];/);
check(!!precacheBlock, "Service-worker APP_SHELL array not found.");
const precacheRefs = precacheBlock
  ? [...precacheBlock[1].matchAll(/["']([^"']+)["']/g)].map(match => localPath(match[1])).filter(Boolean)
  : [];
const missingPrecache = [...new Set(precacheRefs)].filter(file => file !== "" && !exists(file));
checks.serviceWorkerCacheName = (serviceWorker.match(/const CACHE_NAME = "([^"]+)"/) || [])[1] || null;
checks.serviceWorkerPrecacheCount = precacheRefs.length;
checks.missingPrecacheAssets = missingPrecache;
check(missingPrecache.length === 0, "Missing service-worker precache assets: " + missingPrecache.join(", "));
check(serviceWorker.includes("./phase72-photo-library.js"), "Photo library is not precached.");
check(serviceWorker.includes("./phase72-2b-resort-profile-photos.js"), "Profile bridge is not precached.");
check(serviceWorker.includes("./phase43.css"), "Homepage photo-credit stylesheet is not precached.");

const profileFiles = ["phase52-1.js", "phase52-2.js", "phase52-3.js", "phase52-5.js"];
checks.legacyFallbackGuards = {};
for (const file of profileFiles) {
  const source = read(file);
  checks.legacyFallbackGuards[file] = source.includes("if (window.YUKITERRA_PHASE72B_ACTIVE) return;");
  check(checks.legacyFallbackGuards[file], file + " can still override the Phase 72.3 photo bridge.");
}

const miniatureAssets = fs.existsSync(path.join(root, "assets/resort-mini"))
  ? fs.readdirSync(path.join(root, "assets/resort-mini")).filter(file => /\.webp$/i.test(file))
  : [];
checks.legacyMiniatureAssetCount = miniatureAssets.length;
warnings.push("Legacy resort-mini assets remain in the repository for backwards compatibility; profile recovery scripts must not use them while Phase 72B is active.");
warnings.push("Static audit cannot verify CDN HTTP responses, actual resort-image identity, image composition/crops, or rendered mobile layout. Run the Playwright preview audit.");

const summary = {
  phase: "72.3-static",
  testedAt: new Date().toISOString(),
  status: errors.length ? "FAIL" : "PASS_STATIC_ONLY",
  checks,
  errors,
  warnings
};
console.log(JSON.stringify(summary, null, 2));
if (errors.length) process.exitCode = 1;

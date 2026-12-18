#!/usr/bin/env node
/**
 * YUKITERRA Phase 72.3 — site-wide photography QA.
 *
 * Usage:
 *   npm install --no-save playwright
 *   npx playwright install chromium
 *   node scripts/phase72-3-photography-qa.mjs https://YOUR-PHASE-72-3-PREVIEW-URL
 *
 * Optional:
 *   --screenshots       Save home, directory and profile screenshots.
 *   --full-directory    Expand and inspect all directory cards (not just first page).
 *   --all-profiles      Visit every profile after the directory checks.
 *
 * Read-only. This runner never deploys, commits, merges or modifies the website.
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const baseArg = process.argv[2];
const screenshots = process.argv.includes("--screenshots");
const fullDirectory = process.argv.includes("--full-directory");
const allProfiles = process.argv.includes("--all-profiles");
if (!baseArg || baseArg.startsWith("--")) {
  console.error("Usage: node scripts/phase72-3-photography-qa.mjs <preview-url> [--screenshots] [--full-directory] [--all-profiles]");
  process.exit(2);
}
let baseUrl;
try {
  baseUrl = new URL(baseArg);
  if (!["http:", "https:"].includes(baseUrl.protocol)) throw new Error("Only HTTP(S) URLs are supported.");
} catch (error) {
  console.error("Invalid preview URL:", error.message);
  process.exit(2);
}

let chromium;
try {
  ({ chromium } = await import("playwright"));
} catch {
  try { ({ chromium } = await import("playwright-core")); }
  catch {
    console.error("Playwright is not installed. Run: npm install --no-save playwright && npx playwright install chromium");
    process.exit(2);
  }
}

const outputDir = path.resolve("phase72-3-artifacts");
fs.mkdirSync(outputDir, { recursive: true });
const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 }
];
const results = [];
const browser = await chromium.launch({ headless: true });

async function waitForImages(page, timeoutMs = 18000) {
  return page.evaluate(async timeout => {
    const images = [...document.images];
    images.forEach(image => { image.loading = "eager"; });
    const wait = Promise.all(images.map(image => {
      if (image.complete) return Promise.resolve();
      return new Promise(resolve => {
        image.addEventListener("load", resolve, { once: true });
        image.addEventListener("error", resolve, { once: true });
      });
    }));
    await Promise.race([wait, new Promise(resolve => setTimeout(resolve, timeout))]);
    return images.map(image => ({
      src: image.currentSrc || image.src,
      alt: image.getAttribute("alt"),
      loaded: image.complete && image.naturalWidth > 0,
      naturalWidth: image.naturalWidth,
      naturalHeight: image.naturalHeight,
      hidden: !!image.closest("[hidden]") || getComputedStyle(image).display === "none"
    }));
  }, timeoutMs);
}

async function capture(page, name, viewport) {
  if (!screenshots) return;
  const dir = path.join(outputDir, viewport);
  fs.mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: path.join(dir, name + ".png"), fullPage: true, animations: "disabled" });
}

try {
  for (const viewport of viewports) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: viewport.name === "mobile" ? 2 : 1,
      isMobile: viewport.name === "mobile",
      hasTouch: viewport.name === "mobile"
    });

    // Homepage: hero, tool cards, experience cards, credits and broken images.
    {
      const page = await context.newPage();
      const pageErrors = [];
      const imageFailures = [];
      page.on("pageerror", error => pageErrors.push(error.message));
      page.on("requestfailed", request => {
        if (request.resourceType() === "image") imageFailures.push({ url: request.url(), error: request.failure()?.errorText });
      });
      const response = await page.goto(baseUrl.toString(), { waitUntil: "domcontentloaded", timeout: 45000 });
      await page.waitForTimeout(1800);
      const images = await waitForImages(page);
      const metrics = await page.evaluate(() => ({
        heroSlides: document.querySelectorAll(".hero-slide").length,
        heroCreditCaptions: document.querySelectorAll(".hero-photo-credit a[href]").length,
        toolPhotoCredits: document.querySelectorAll(".home-tool-photo-credit").length,
        experiencePhotoCredits: document.querySelectorAll(".home-experience-photo-credit").length,
        missingAlt: [...document.images].filter(img => !img.hasAttribute("alt")).length,
        cameraReferenceLabels: [...document.querySelectorAll(".home-tool-card")].filter(card => /NOT LIVE/.test(card.innerText)).length
      }));
      results.push({
        page: "home", viewport: viewport.name, status: response?.status() ?? null,
        metrics, images, failedImageRequests: imageFailures, pageErrors
      });
      await capture(page, "home", viewport.name);
      await page.close();
    }

    // Directory: first-page imagery by default; --full-directory expands all cards.
    {
      const page = await context.newPage();
      const pageErrors = [];
      const imageFailures = [];
      page.on("pageerror", error => pageErrors.push(error.message));
      page.on("requestfailed", request => {
        if (request.resourceType() === "image") imageFailures.push({ url: request.url(), error: request.failure()?.errorText });
      });
      const target = new URL("?page=resorts", baseUrl);
      const response = await page.goto(target.toString(), { waitUntil: "domcontentloaded", timeout: 45000 });
      await page.waitForTimeout(2200);
      if (fullDirectory) {
        let previous = 0;
        for (let step = 0; step < 20; step++) {
          const count = await page.locator("#resortGrid .resort-card").count();
          if (count === previous && step > 0) break;
          previous = count;
          const more = page.locator("#showMore");
          if (!(await more.isVisible().catch(() => false)) || !(await more.isEnabled().catch(() => false))) break;
          await more.click();
          await page.waitForTimeout(450);
        }
      }
      const images = await waitForImages(page, fullDirectory ? 35000 : 18000);
      const metrics = await page.evaluate(() => {
        const cards = [...document.querySelectorAll("#resortGrid .resort-card")];
        const cardImages = cards.flatMap(card => [...card.querySelectorAll("img")]);
        return {
          resortCards: cards.length,
          imageCount: cardImages.length,
          missingAlt: cardImages.filter(img => !img.hasAttribute("alt") || !img.alt.trim()).length,
          brokenImages: cardImages.filter(img => img.complete && img.naturalWidth === 0).length,
          destinationPlaceholders: document.querySelectorAll("#resortGrid [data-photo-placeholder]").length,
          photoCredits: document.querySelectorAll("#resortGrid .photo-credit").length,
          editorialLabels: document.querySelectorAll("#resortGrid .photo-fallback-note").length,
          horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
        };
      });
      results.push({
        page: "resorts", viewport: viewport.name, status: response?.status() ?? null,
        metrics, images, failedImageRequests: imageFailures, pageErrors
      });
      await capture(page, "resorts", viewport.name);
      await page.close();
    }

    // Profile samples cover a Toyama destination, Hakuba, Yuzawa/Naeba and Unazuki.
    {
      const dataPage = await context.newPage();
      await dataPage.goto(baseUrl.toString(), { waitUntil: "domcontentloaded", timeout: 45000 });
      await dataPage.waitForTimeout(700);
      const records = await dataPage.evaluate(async () => {
        try { return await window.CJSnowData?.resorts?.() || []; }
        catch { return []; }
      });
      await dataPage.close();
      const sampleIds = allProfiles
        ? records.map(record => record.id)
        : ["iox-arosa", "hakuba-happo", "naeba", "unazuki-snow-park"];
      const profileIds = sampleIds.filter(id => records.some(record => record.id === id));
      for (const id of profileIds) {
        const page = await context.newPage();
        const pageErrors = [];
        const imageFailures = [];
        page.on("pageerror", error => pageErrors.push(error.message));
        page.on("requestfailed", request => {
          if (request.resourceType() === "image") imageFailures.push({ url: request.url(), error: request.failure()?.errorText });
        });
        const target = new URL("?page=resort&id=" + encodeURIComponent(id), baseUrl);
        const response = await page.goto(target.toString(), { waitUntil: "domcontentloaded", timeout: 45000 });
        await page.waitForTimeout(1500);
        const images = await waitForImages(page, 12000);
        const metrics = await page.evaluate(() => {
          const hero = document.querySelector("#profileHeroImage");
          const related = [...document.querySelectorAll(".profile-related-media img")];
          return {
            heroPresent: !!hero,
            heroLoaded: !!hero && hero.complete && hero.naturalWidth > 0,
            heroAlt: hero?.alt || "",
            heroCredit: document.querySelector("#profileHeroCredit")?.innerText || "",
            relatedImageCount: related.length,
            relatedBrokenImages: related.filter(img => img.complete && img.naturalWidth === 0).length,
            miniatureFallbacks: [...document.images].filter(img => /\/assets\/resort-mini\//i.test(img.currentSrc || img.src)).length,
            editorialLabels: document.querySelectorAll(".p72b-photo-kind").length
          };
        });
        results.push({
          page: "profile:" + id, viewport: viewport.name, status: response?.status() ?? null,
          metrics, images, failedImageRequests: imageFailures, pageErrors
        });
        await capture(page, "profile-" + id, viewport.name);
        await page.close();
      }
    }

    await context.close();
  }
} finally {
  await browser.close();
}

const summary = {
  phase: "72.3",
  previewUrl: baseUrl.toString(),
  testedAt: new Date().toISOString(),
  viewports,
  fullDirectory,
  allProfiles,
  resultCount: results.length,
  failedNavigations: results.filter(item => !item.status || item.status >= 400).length,
  pageErrors: results.reduce((count, item) => count + item.pageErrors.length, 0),
  brokenImages: results.reduce((count, item) => count + item.images.filter(image => !image.loaded && !image.hidden).length, 0),
  failedImageRequests: results.reduce((count, item) => count + item.failedImageRequests.length, 0),
  results
};
fs.writeFileSync(path.join(outputDir, "results.json"), JSON.stringify(summary, null, 2) + "\n");
console.log(JSON.stringify({
  phase: summary.phase,
  resultCount: summary.resultCount,
  failedNavigations: summary.failedNavigations,
  pageErrors: summary.pageErrors,
  brokenImages: summary.brokenImages,
  failedImageRequests: summary.failedImageRequests,
  resultsFile: path.join(outputDir, "results.json")
}, null, 2));
if (summary.failedNavigations || summary.pageErrors || summary.brokenImages) process.exitCode = 1;

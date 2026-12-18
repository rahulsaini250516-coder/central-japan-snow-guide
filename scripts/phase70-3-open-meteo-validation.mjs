#!/usr/bin/env node
/**
 * YUKITERRA Phase 70.3 — Open-Meteo request optimisation validation.
 * Usage: node scripts/phase70-3-open-meteo-validation.mjs <preview-url> [--screenshots]
 * Uses one tab per viewport so sessionStorage survives route navigation.
 * Read-only: never deploys or modifies the website.
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const input = process.argv[2];
const screenshots = process.argv.includes("--screenshots");
if (!input) {
  console.error("Usage: node scripts/phase70-3-open-meteo-validation.mjs <preview-url> [--screenshots]");
  process.exit(2);
}
const base = new URL(input);
if (!["http:", "https:"].includes(base.protocol)) throw new Error("Only HTTP(S) URLs are supported.");
const { chromium } = await import("playwright");
const routes = [
  ["home", ""], ["resorts", "?page=resorts"], ["webcams", "?page=webcams"],
  ["snow-report", "?page=snow-report"], ["live-intelligence", "?page=live-intelligence"],
  ["snow-intelligence", "?page=snow-intelligence"], ["seasonal-status", "?page=seasonal-status"],
  ["live-conditions", "?page=live-conditions"], ["lift-status", "?page=lift-status"],
  ["trail-maps", "?page=trail-maps"], ["map", "?page=map"], ["compare", "?page=compare"],
  ["road-cameras", "?page=road-cameras"], ["data-intelligence", "?page=data-intelligence"]
];
const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 }
];
const browser = await chromium.launch({ headless: true });
const results = [], openMeteoRequests = [], weatherApiResponses = [], resourceFailures = [], failedRequests = [];
try {
  for (const viewport of viewports) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: viewport.name === "mobile" ? 2 : 1,
      isMobile: viewport.name === "mobile",
      hasTouch: viewport.name === "mobile"
    });
    const page = await context.newPage();
    page.on("console", message => {
      if (message.type() === "error") results.push({ type: "console", viewport: viewport.name, message: message.text() });
    });
    page.on("pageerror", error => results.push({ type: "pageerror", viewport: viewport.name, message: error.message }));
    page.on("request", request => {
      if (new URL(request.url()).pathname === "/api/weather/forecast") {
        openMeteoRequests.push({ viewport: viewport.name, url: request.url(), method: request.method() });
      }
    });
    page.on("response", async response => {
      const status = response.status(), url = response.url();
      if (new URL(url).pathname === "/api/weather/forecast") {
        let headers = {};
        try { headers = await response.allHeaders(); } catch {}
        const upstreamStatus = Number(headers["x-yukiterra-upstream-status"] || 0);
        weatherApiResponses.push({viewport:viewport.name,status,cacheStatus:headers["x-yukiterra-cache"]||"unknown",cacheAge:headers["x-yukiterra-cache-age"]||null,upstreamStatus:upstreamStatus||null});
        if (status === 429 || status === 403 || status >= 500 || upstreamStatus === 429) {
          resourceFailures.push({
            viewport: viewport.name, status, url,
            retryAfter: headers["retry-after"] || null,
            rateLimitRemaining: headers["x-ratelimit-remaining"] || headers["ratelimit-remaining"] || null,
            cacheStatus: headers["x-yukiterra-cache"] || null,
            upstreamStatus: headers["x-yukiterra-upstream-status"] || null
          });
        }
      }
    });
    page.on("requestfailed", request => failedRequests.push({
      viewport: viewport.name, url: request.url(),
      error: request.failure()?.errorText || "unknown"
    }));
    for (const [name, route] of routes) {
      const target = new URL(route, base), started = Date.now();
      let status = null, pageErrorCountBefore = results.filter(x => x.type === "pageerror").length;
      try {
        const response = await page.goto(target.toString(), { waitUntil: "domcontentloaded", timeout: 45000 });
        status = response?.status() ?? null;
        await page.waitForTimeout(1800);
        if (screenshots) {
          const dir = path.resolve("phase70-3-artifacts", viewport.name);
          fs.mkdirSync(dir, { recursive: true });
          await page.screenshot({ path: path.join(dir, name + ".png"), fullPage: true, animations: "disabled" });
        }
      } catch (error) {
        results.push({ type: "navigation-error", viewport: viewport.name, page: name, message: error.message });
      }
      const pageErrors = results.filter(x => x.type === "pageerror").length - pageErrorCountBefore;
      results.push({ type: "route", page: name, viewport: viewport.name, status, durationMs: Date.now() - started, pageErrors });
      console.log(`${status && status < 400 ? "PASS" : "CHECK"} ${viewport.name.padEnd(7)} ${name.padEnd(20)} status=${status ?? "n/a"} Open-Meteo requests=${openMeteoRequests.length}`);
    }
    await context.close();
  }
} finally {
  await browser.close();
}
const uniqueUrls = [...new Set(openMeteoRequests.map(x => x.url))];
const report = {
  phase: "70.3", baseUrl: base.origin, testedAt: new Date().toISOString(),
  routeCount: routes.length, viewportCount: viewports.length,
  resultCount: results.filter(x => x.type === "route").length,
  navigationFailures: results.filter(x => x.type === "route" && (!x.status || x.status >= 400)).length,
  pageErrors: results.filter(x => x.type === "pageerror").length,
  consoleErrors: results.filter(x => x.type === "console"),
  weatherApiRequestCount: openMeteoRequests.length,
  openMeteoRequestCount: openMeteoRequests.length,
  openMeteoUniqueUrlCount: uniqueUrls.length,
  duplicateOpenMeteoRequestCount: openMeteoRequests.length - uniqueUrls.length,
  openMeteoRequests, weatherApiResponses, resourceFailures, failedRequests, results
};
fs.mkdirSync("phase70-3-artifacts", { recursive: true });
fs.writeFileSync("phase70-3-artifacts/open-meteo-audit.json", JSON.stringify(report, null, 2) + "\n");
console.log("\nSaved phase70-3-artifacts/open-meteo-audit.json");
console.log(JSON.stringify({
  tested: report.resultCount, navigationFailures: report.navigationFailures,
  pageErrors: report.pageErrors, consoleErrors: report.consoleErrors.length,
  openMeteoRequests: report.openMeteoRequestCount,
  uniqueOpenMeteoUrls: report.openMeteoUniqueUrlCount,
  duplicateOpenMeteoRequests: report.duplicateOpenMeteoRequestCount,
  weatherCacheHits: weatherApiResponses.filter(x => x.cacheStatus === "HIT").length,
  weatherCacheMisses: weatherApiResponses.filter(x => x.cacheStatus === "MISS").length,
  staleWeatherResponses: weatherApiResponses.filter(x => x.cacheStatus === "STALE").length,
  rateLimitResponses: resourceFailures.filter(x => x.status === 429 || x.upstreamStatus === "429").length
}, null, 2));
if (report.navigationFailures || report.pageErrors || resourceFailures.some(x => x.status === 429 || x.upstreamStatus === "429" || x.status >= 500)) process.exitCode = 1;

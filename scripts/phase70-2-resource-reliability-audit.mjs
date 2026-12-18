#!/usr/bin/env node
/**
 * YUKITERRA Phase 70.2 — external resource reliability audit.
 * Usage: node scripts/phase70-2-resource-reliability-audit.mjs <preview-url> [--screenshots]
 * Read-only: captures response status/headers for external resources; never deploys.
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const input = process.argv[2];
const screenshots = process.argv.includes("--screenshots");
if (!input) {
  console.error("Usage: node scripts/phase70-2-resource-reliability-audit.mjs <preview-url> [--screenshots]");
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
const results = [];
const resourceFailures = [];
const failedRequests = [];
try {
  for (const viewport of viewports) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: viewport.name === "mobile" ? 2 : 1,
      isMobile: viewport.name === "mobile",
      hasTouch: viewport.name === "mobile"
    });
    for (const [name, route] of routes) {
      const page = await context.newPage();
      const consoleErrors = [];
      const pageErrors = [];
      page.on("console", m => { if (m.type() === "error") consoleErrors.push(m.text()); });
      page.on("pageerror", e => pageErrors.push(e.message));
      page.on("response", async response => {
        const status = response.status();
        if (status === 429 || status === 403 || status >= 500) {
          let headers = {};
          try { headers = await response.allHeaders(); } catch {}
          resourceFailures.push({
            page: name, viewport: viewport.name, status,
            url: response.url(), host: new URL(response.url()).host,
            resourceType: response.request().resourceType(),
            retryAfter: headers["retry-after"] || null,
            rateLimitRemaining: headers["x-ratelimit-remaining"] || headers["ratelimit-remaining"] || null,
            contentType: headers["content-type"] || null
          });
        }
      });
      page.on("requestfailed", request => failedRequests.push({
        page: name, viewport: viewport.name, url: request.url(),
        resourceType: request.resourceType(), error: request.failure()?.errorText || "unknown"
      }));
      const target = new URL(route, base);
      const started = Date.now();
      let status = null;
      try {
        const response = await page.goto(target.toString(), { waitUntil: "domcontentloaded", timeout: 45000 });
        status = response?.status() ?? null;
        await page.waitForTimeout(2200);
        if (screenshots) {
          const dir = path.resolve("phase70-2-artifacts", viewport.name);
          fs.mkdirSync(dir, { recursive: true });
          await page.screenshot({ path: path.join(dir, name + ".png"), fullPage: true, animations: "disabled" });
        }
      } catch (error) {
        consoleErrors.push("Navigation/test error: " + error.message);
      }
      results.push({
        page: name, viewport: viewport.name, status,
        durationMs: Date.now() - started,
        pageErrors, consoleErrors
      });
      console.log(`${status && status < 400 ? "PASS" : "CHECK"} ${viewport.name.padEnd(7)} ${name.padEnd(20)} status=${status ?? "n/a"} externalFailures=${resourceFailures.length}`);
      await page.close();
    }
    await context.close();
  }
} finally {
  await browser.close();
}
const byHost = {};
for (const item of resourceFailures) {
  byHost[item.host] ||= { count: 0, statuses: {}, urls: new Set(), pages: new Set(), retryAfter: new Set() };
  const row = byHost[item.host];
  row.count++;
  row.statuses[item.status] = (row.statuses[item.status] || 0) + 1;
  row.urls.add(item.url);
  row.pages.add(item.page + "/" + item.viewport);
  if (item.retryAfter) row.retryAfter.add(item.retryAfter);
}
const hostSummary = Object.fromEntries(Object.entries(byHost).map(([host, row]) => [host, {
  count: row.count, statuses: row.statuses,
  sampleUrls: [...row.urls].slice(0, 8),
  affectedPageProfiles: [...row.pages],
  retryAfterValues: [...row.retryAfter]
}]));
const report = {
  phase: "70.2", baseUrl: base.origin, testedAt: new Date().toISOString(),
  routeCount: routes.length, viewportCount: viewports.length,
  resultCount: results.length, navigationFailures: results.filter(x => !x.status || x.status >= 400).length,
  pageErrors: results.reduce((n, x) => n + x.pageErrors.length, 0),
  resourceFailureCount: resourceFailures.length,
  rateLimitCount: resourceFailures.filter(x => x.status === 429).length,
  resourceFailures, failedRequests, hostSummary, results
};
fs.mkdirSync("phase70-2-artifacts", { recursive: true });
fs.writeFileSync("phase70-2-artifacts/resource-audit.json", JSON.stringify(report, null, 2) + "\n");
console.log("\nSaved phase70-2-artifacts/resource-audit.json");
console.log(JSON.stringify({
  tested: report.resultCount, navigationFailures: report.navigationFailures,
  pageErrors: report.pageErrors, resourceFailureCount: report.resourceFailureCount,
  rateLimitCount: report.rateLimitCount, hosts: hostSummary
}, null, 2));
if (report.navigationFailures || report.pageErrors || report.rateLimitCount) process.exitCode = 1;

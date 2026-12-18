#!/usr/bin/env node
/**
 * YUKITERRA Phase 70.1 — live browser + responsive validation.
 *
 * Usage:
 *   npm install --no-save playwright
 *   npx playwright install chromium
 *   node scripts/phase70-1-browser-mobile-validation.mjs https://YOUR-PREVIEW-URL
 *
 * Optional:
 *   node scripts/phase70-1-browser-mobile-validation.mjs https://YOUR-PREVIEW-URL --screenshots
 *
 * The script never deploys or changes the site. It only visits the supplied URL.
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const baseArg = process.argv[2];
const takeScreenshots = process.argv.includes("--screenshots");
if (!baseArg || baseArg.startsWith("--")) {
  console.error("Usage: node scripts/phase70-1-browser-mobile-validation.mjs <preview-url> [--screenshots]");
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
  try {
    ({ chromium } = await import("playwright-core"));
  } catch {
    console.error("Playwright is not installed. Install it with: npm install --no-save playwright && npx playwright install chromium");
    process.exit(2);
  }
}

const routes = [
  ["home", ""],
  ["resorts", "?page=resorts"],
  ["webcams", "?page=webcams"],
  ["snow-report", "?page=snow-report"],
  ["live-intelligence", "?page=live-intelligence"],
  ["snow-intelligence", "?page=snow-intelligence"],
  ["seasonal-status", "?page=seasonal-status"],
  ["live-conditions", "?page=live-conditions"],
  ["lift-status", "?page=lift-status"],
  ["trail-maps", "?page=trail-maps"],
  ["map", "?page=map"],
  ["compare", "?page=compare"],
  ["road-cameras", "?page=road-cameras"],
  ["data-intelligence", "?page=data-intelligence"]
];
const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 }
];
const results = [];
const browser = await chromium.launch({ headless: true });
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
      const pageErrors = [];
      const consoleErrors = [];
      page.on("pageerror", error => pageErrors.push(error.message));
      page.on("console", message => {
        if (message.type() === "error") consoleErrors.push(message.text());
      });
      const target = new URL(route, baseUrl);
      const test = {
        page: name,
        viewport: viewport.name,
        url: target.toString(),
        status: null,
        durationMs: null,
        checks: {},
        pageErrors,
        consoleErrors
      };
      const started = Date.now();
      try {
        const response = await page.goto(target.toString(), { waitUntil: "domcontentloaded", timeout: 45000 });
        test.status = response?.status() ?? null;
        await page.waitForTimeout(1800);
        test.checks.documentLoaded = await page.locator("body").count() === 1;
        test.checks.pageModeApplied = await page.locator("body.page-mode").count() === 1;
        test.checks.mainVisible = await page.locator("main").isVisible().catch(() => false);
        test.checks.horizontalOverflow = await page.evaluate(() =>
          document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
        );
        test.checks.missingImageAlt = await page.locator("img:not([alt])").count();
        test.checks.unnamedButtons = await page.locator("button").evaluateAll(nodes =>
          nodes.filter(node => !(node.innerText || "").trim() && !node.getAttribute("aria-label") && !node.getAttribute("title")).length
        );
        test.checks.visibleSectionCount = await page.locator("main > section").evaluateAll(nodes =>
          nodes.filter(node => getComputedStyle(node).display !== "none" && node.getAttribute("aria-hidden") !== "true").length
        );
        if (name === "webcams") {
          test.checks.webcamGridPresent = await page.locator("#webcamGrid").count() === 1;
          test.checks.webcamCards = await page.locator("#webcamGrid .p59-webcam-card").count();
          test.checks.webcamSummaryPresent = await page.locator("#webcamSummary").count() === 1;
        }
        if (name === "resorts") {
          test.checks.resortGridPresent = await page.locator("#resortGrid").count() === 1;
          test.checks.resortCards = await page.locator("#resortGrid .resort-card").count();
        }
        test.checks.pageErrors = pageErrors.length;
        test.checks.consoleErrors = consoleErrors.length;
        if (takeScreenshots) {
          const dir = path.resolve("phase70-1-artifacts", viewport.name);
          fs.mkdirSync(dir, { recursive: true });
          await page.screenshot({ path: path.join(dir, name + ".png"), fullPage: true, animations: "disabled" });
        }
      } catch (error) {
        test.checks.navigationOrTestError = error.message;
      }
      test.durationMs = Date.now() - started;
      results.push(test);
      await page.close();
      console.log(
        (test.status && test.status < 400 ? "PASS" : "CHECK") + " " +
        viewport.name.padEnd(7) + " " + name.padEnd(20) +
        " status=" + (test.status ?? "n/a") +
        " overflow=" + (test.checks.horizontalOverflow ?? "n/a") +
        " pageErrors=" + pageErrors.length
      );
    }
    await context.close();
  }
} finally {
  await browser.close();
}

const summary = {
  phase: "70.1",
  baseUrl: baseUrl.origin,
  testedAt: new Date().toISOString(),
  viewportMatrix: viewports,
  routeCount: routes.length,
  resultCount: results.length,
  failedNavigations: results.filter(x => !x.status || x.status >= 400 || x.checks.navigationOrTestError).length,
  pageErrors: results.reduce((n, x) => n + x.pageErrors.length, 0),
  horizontalOverflowCases: results.filter(x => x.checks.horizontalOverflow === true).length,
  results
};
fs.mkdirSync("phase70-1-artifacts", { recursive: true });
fs.writeFileSync("phase70-1-artifacts/results.json", JSON.stringify(summary, null, 2) + "\n");
console.log("\nSaved phase70-1-artifacts/results.json");
console.log(JSON.stringify({
  tested: summary.resultCount,
  failedNavigations: summary.failedNavigations,
  pageErrors: summary.pageErrors,
  horizontalOverflowCases: summary.horizontalOverflowCases
}, null, 2));
if (summary.failedNavigations || summary.pageErrors || summary.horizontalOverflowCases) process.exitCode = 1;

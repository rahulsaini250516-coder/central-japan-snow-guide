#!/usr/bin/env node
/**
 * YUKITERRA JAPAN — Phase 70 directory integrity audit.
 * Run from the repository root: node scripts/audit-resort-directory.mjs
 * Structural defects fail the command. Incomplete supporting datasets are warnings.
 */
import { readFile, readdir, access } from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";

const errors = [];
const warnings = [];
const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));
const exists = async (file) => { try { await access(file); return true; } catch { return false; } };
const isHttps = (value) => {
  try { return new URL(value).protocol === "https:"; } catch { return false; }
};
const unique = (values) => new Set(values).size === values.length;
const pct = (n, total) => Number((100 * n / total).toFixed(1));

const [resorts, season, operations, pricing, trailNetwork, html, serviceWorker] = await Promise.all([
  readJson("data/resorts.json"),
  readJson("data/resort-season.json"),
  readJson("data/resort-operations.json"),
  readJson("data/resort-pricing.json"),
  readJson("data/resort-trail-network.json"),
  readFile("index.html", "utf8"),
  readFile("service-worker.js", "utf8")
]);

if (!Array.isArray(resorts) || resorts.length === 0) errors.push("data/resorts.json must be a non-empty array.");
const ids = resorts.map((r) => r.id);
const names = resorts.map((r) => String(r.name || "").trim().toLocaleLowerCase("en"));
if (!unique(ids)) errors.push("Duplicate resort IDs found.");
if (!unique(names)) errors.push("Duplicate resort names found.");

const required = ["id", "name", "prefecture", "area", "region", "official", "dataReviewed"];
for (const resort of resorts) {
  for (const key of required) if (!resort[key]) errors.push(resort.id + ": missing " + key + ".");
  if (!Number.isFinite(resort.lat) || !Number.isFinite(resort.lng) ||
      Math.abs(resort.lat) > 90 || Math.abs(resort.lng) > 180) {
    errors.push(resort.id + ": invalid map coordinates.");
  }
  if (!isHttps(resort.official)) errors.push(resort.id + ": official URL must be valid HTTPS.");
  if (!Array.isArray(resort.profileSources) || resort.profileSources.length === 0) {
    errors.push(resort.id + ": profileSources must be a non-empty array.");
  } else {
    for (const source of resort.profileSources) {
      if (!source.label || !isHttps(source.url)) errors.push(resort.id + ": invalid profile source.");
    }
  }
  if (!(resort.photoQuery || (Array.isArray(resort.photoQueries) && resort.photoQueries.length))) {
    errors.push(resort.id + ": missing photo search query.");
  }
  if (!Array.isArray(resort.tags) || !Array.isArray(resort.activities) || !Array.isArray(resort.webcams)) {
    errors.push(resort.id + ": tags, activities and webcams must be arrays.");
  }
  for (const camera of resort.webcams || []) {
    if (!isHttps(camera.url)) errors.push(resort.id + ": invalid webcam URL.");
  }
  if (resort.mountainStats) {
    if (!isHttps(resort.mountainStats.source)) errors.push(resort.id + ": mountainStats source must be HTTPS.");
    for (const [key, value] of Object.entries(resort.mountainStats)) {
      if (["summitElevationM", "baseElevationM", "verticalDropM", "courses", "lifts", "longestRunM", "maxGradientDeg"].includes(key) &&
          value !== null && value !== undefined && (!Number.isFinite(Number(value)) || Number(value) <= 0)) {
        errors.push(resort.id + ": invalid mountainStats." + key + ".");
      }
    }
  }
}
if (new Set(resorts.map((r) => r.lat + "," + r.lng)).size !== resorts.length) {
  warnings.push("Some resorts share exact coordinates; manually review possible map-pin overlap.");
}

const resortIds = new Set(ids);
const seasonRecords = season.records || {};
const operationRecords = operations.resorts || [];
const priceIds = Object.keys(pricing);
const trailRecords = trailNetwork.resorts || [];
const assertNoOrphans = (label, keys) => {
  const orphaned = keys.filter((id) => !resortIds.has(id));
  if (orphaned.length) errors.push(label + " contains unknown resort IDs: " + orphaned.join(", "));
};
assertNoOrphans("Season data", Object.keys(seasonRecords));
assertNoOrphans("Operations data", operationRecords.map((r) => r.id));
assertNoOrphans("Pricing data", priceIds);
assertNoOrphans("Trail-map data", trailRecords.map((r) => r.id));
if (!unique(operationRecords.map((r) => r.id))) errors.push("Duplicate IDs in operations data.");
if (!unique(trailRecords.map((r) => r.id))) errors.push("Duplicate IDs in trail-map data.");

const seasonCount = Object.keys(seasonRecords).length;
const operationsCount = operationRecords.length;
const pricingCount = priceIds.length;
const trailCount = trailRecords.length;
const coverage = {
  season: { records: seasonCount, missing: resorts.length - seasonCount, percent: pct(seasonCount, resorts.length) },
  operations: { records: operationsCount, missing: resorts.length - operationsCount, percent: pct(operationsCount, resorts.length) },
  pricing: { records: pricingCount, missing: resorts.length - pricingCount, percent: pct(pricingCount, resorts.length) },
  trailMaps: { records: trailCount, missing: resorts.length - trailCount, percent: pct(trailCount, resorts.length) }
};
for (const [key, value] of Object.entries(coverage)) {
  if (value.missing > 0) warnings.push(key + ": " + value.missing + " resorts have no supporting record. Keep this information Unknown; do not infer values.");
}

const localHtmlRefs = [...html.matchAll(/(?:src|href)=["'](?:\.\/)?([^"'?#]+)["']/g)]
  .map((m) => m[1])
  .filter((ref) => !/^https?:\/\//i.test(ref) && !ref.startsWith("#") && !ref.startsWith("mailto:") && !ref.startsWith("tel:") && ref !== ".");
for (const ref of localHtmlRefs) {
  if (!(await exists(path.normalize(ref)))) errors.push("index.html references missing local asset: " + ref);
}
const precacheRefs = [...serviceWorker.matchAll(/["']\.\/([^"']+)["']/g)].map((m) => m[1]);
for (const ref of precacheRefs) {
  if (!(await exists(path.normalize(ref)))) errors.push("service worker precaches missing asset: " + ref);
}

const rootFiles = await readdir(".");
const jsFiles = rootFiles.filter((file) => file.endsWith(".js"));
const syntax = [];
for (const file of jsFiles) {
  const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  syntax.push({ file, ok: result.status === 0 });
  if (result.status !== 0) errors.push("JavaScript syntax check failed for " + file + ": " + (result.stderr || result.stdout).trim());
}

const result = {
  phase: "70",
  resortCount: resorts.length,
  uniqueIds: unique(ids),
  uniqueNames: unique(names),
  coverage,
  staticAssets: { htmlReferences: localHtmlRefs.length, serviceWorkerPrecacheReferences: precacheRefs.length },
  javascriptSyntaxFilesChecked: syntax.length,
  javascriptSyntaxFailures: syntax.filter((x) => !x.ok).map((x) => x.file),
  errors,
  warnings
};
console.log(JSON.stringify(result, null, 2));
if (errors.length) process.exitCode = 1;

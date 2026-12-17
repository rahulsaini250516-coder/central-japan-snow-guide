/* Toyama Central Snow Guide — shared static-data request cache
 * One document-scoped request per dataset. A failed request is evicted so a
 * later user retry can make a fresh network request.
 */
(() => {
  "use strict";

  const requests = new Map();

  function json(path, cacheMode = "no-cache") {
    const url = new URL(path, document.baseURI).href;
    if (!requests.has(url)) {
      const request = fetch(url, { cache: cacheMode })
        .then(response => {
          if (!response.ok) {
            throw new Error("Could not load " + path + " (HTTP " + response.status + ").");
          }
          return response.json();
        })
        .catch(error => {
          requests.delete(url);
          throw error;
        });
      requests.set(url, request);
    }
    return requests.get(url);
  }

  const api = Object.freeze({
    json,
    resorts: () => json("data/resorts.json"),
    season: () => json("data/resort-season.json"),
    pricing: () => json("data/resort-pricing.json"),
    roadCameras: () => json("data/road-cameras.json"),
    operations: () => json("data/resort-operations.json", "no-store")
  });

  Object.defineProperty(window, "CJSnowData", {
    value: api,
    enumerable: false,
    configurable: false,
    writable: false
  });
})();

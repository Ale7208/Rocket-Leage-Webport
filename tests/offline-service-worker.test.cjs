"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const worker = fs.readFileSync(path.join(root, "cache-sw.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");

test("main page registers the root-scoped offline service worker before loading the game", () => {
  assert.match(index, /serviceWorker\.register\("\.\/cache-sw\.js",\s*\{\s*scope:\s*"\.\/"\s*\}\)/);
  assert.ok(index.indexOf("serviceWorker.ready") < index.indexOf("fetch(PAGE_URL"));
});

test("service worker precaches the app shell and live game page", () => {
  assert.ok(worker.includes("cache.put(APP_URL, appResponse)"));
  assert.ok(worker.includes("dataCache.put(LIVE_PAGE, pageResponse)"));
  assert.ok(worker.includes("self.clients.claim()"));
});

test("service worker caches only same-origin app assets and the configured R2 bucket", () => {
  assert.match(worker, /url\.origin === self\.location\.origin/);
  assert.match(worker, /url\.origin === R2_ORIGIN/);
  assert.match(worker, /url\.pathname\.startsWith\("\/assets\/"\)/);
});

test("service worker has offline fallback and handles exact Range requests", () => {
  assert.match(worker, /request\.headers\.get\("Range"\)/);
  assert.ok(worker.includes("__rl_offline_range"));
  assert.match(worker, /status: 206/);
  assert.ok(worker.includes("await cache.match(key)"));
  assert.ok(worker.includes("not been downloaded yet"));
});

test("service worker does not cache non-GET requests", () => {
  assert.match(worker, /if \(request\.method !== "GET"\) return/);
});

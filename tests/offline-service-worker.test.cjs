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
  assert.match(worker, /cache\.put\(APP_URL, appResponse\)/);
  assert.match(worker, /cache\.put\(LIVE_PAGE, pageResponse\)/);
  assert.match(worker, /self\.clients\.claim\(\)/);
});

test("service worker caches only same-origin app assets and the configured R2 bucket", () => {
  assert.match(worker, /url\.origin === self\.location\.origin/);
  assert.match(worker, /url\.origin === R2_ORIGIN/);
  assert.match(worker, /url\.pathname\.startsWith\("\/assets\/"\)/);
  assert.doesNotMatch(worker, /url\.origin !== self\.location\.origin[^\n]*cache/i);
});

test("service worker has offline fallback and handles exact Range requests", () => {
  assert.match(worker, /request\.headers\.get\("Range"\)/);
  assert.match(worker, /__rl_offline_range/);
  assert.match(worker, /status: 206/);
  assert.match(worker, /await cache\.match\(rangeKey \|\| key\)/);
  assert.match(worker, /not been downloaded yet/);
});

test("service worker does not cache non-GET requests", () => {
  assert.match(worker, /if \(request\.method !== "GET"\) return/);
});

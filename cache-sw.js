/* Offline support for the Rocket League Webport.
 * Cache only this site's files and the project's public R2 bucket. Network-first keeps
 * updates fresh; cached responses are used when the network is unavailable.
 */
"use strict";

const VERSION = "rl-webport-offline-v1";
const APP_CACHE = VERSION + "-app";
const DATA_CACHE = VERSION + "-data";
const R2_ORIGIN = "https://pub-b14bfbc58a3a4e4cadd0d6491f2db5dd.r2.dev";
const LIVE_PAGE = R2_ORIGIN + "/live/page.html";
const APP_URL = new URL("./index.html", self.registration.scope).href;

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP_CACHE);
    const appResponse = await fetch(APP_URL, { cache: "reload" });
    if (appResponse.ok) await cache.put(APP_URL, appResponse);
    // Pre-cache the game page so the first offline revisit can still start the app shell.
    try {
      const pageResponse = await fetch(LIVE_PAGE, { mode: "cors", cache: "no-cache" });
      if (pageResponse.ok && pageResponse.type !== "opaque") {
        const dataCache = await caches.open(DATA_CACHE);
        await dataCache.put(LIVE_PAGE, pageResponse);
      }
    } catch (_) {
      // The app shell can still install if R2 is temporarily unavailable.
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keep = new Set([APP_CACHE, DATA_CACHE]);
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith("rl-webport-offline-") && !keep.has(name))
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

function rangeCacheKey(request) {
  const range = request.headers.get("Range");
  if (!range) return null;
  const url = new URL(request.url);
  url.searchParams.set("__rl_offline_range", range);
  return new Request(url.href, { method: "GET" });
}

async function storeResponse(cache, key, response) {
  if (!response || !response.ok || response.type === "opaque") return;
  try { await cache.put(key, response.clone()); }
  catch (error) { console.warn("[offline] Could not store response:", error); }
}

async function networkFirst(request, cache, key, rangeKey) {
  try {
    const response = await fetch(request);
    if (!response.ok && (response.status >= 500 || response.status === 429))
      throw new Error("Temporary upstream HTTP " + response.status);
    if (response.ok && response.type !== "opaque") {
      if (rangeKey && response.status === 206) {
        // Cache API rejects 206 responses. Store the bytes as 200 and restore 206 on replay.
        const bytes = await response.clone().arrayBuffer();
        const headers = new Headers(response.headers);
        headers.delete("Content-Length");
        headers.delete("Vary");
        await storeResponse(cache, rangeKey,
          new Response(bytes, { status: 200, headers }));
      } else if (!rangeKey || response.status === 200) {
        await storeResponse(cache, key, response);
      }
    }
    return response;
  } catch (error) {
    const cached = (rangeKey && await cache.match(rangeKey)) || await cache.match(key);
    if (cached) {
      if (rangeKey) {
        const headers = new Headers(cached.headers);
        const bytes = await cached.arrayBuffer();
        const range = /^bytes=(\d+)-(\d+)$/.exec(request.headers.get("Range") || "");
        if (cached.status === 200 && range) {
          const from = Number(range[1]), to = Math.min(Number(range[2]) + 1, bytes.byteLength);
          if (from >= bytes.byteLength || to <= from) throw new Error("Cached resource does not contain the requested range");
          headers.set("Content-Range", "bytes " + from + "-" + (to - 1) + "/" + bytes.byteLength);
          headers.delete("Content-Length");
          return new Response(bytes.slice(from, to), { status: 206, headers });
        }
        return new Response(bytes, { status: 206, headers });
      }
      return cached;
    }
    throw error;
  }
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const isApp = url.origin === self.location.origin;
  const isR2 = url.origin === R2_ORIGIN;
  if (!isApp && !isR2) return;

  if (isApp && request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(APP_CACHE);
          await storeResponse(cache, APP_URL, response);
        }
        return response;
      } catch (_) {
        const cache = await caches.open(APP_CACHE);
        return (await cache.match(APP_URL)) ||
          new Response("The game page is not available offline yet. Connect to the Internet and open it once.",
            { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
      }
    })());
    return;
  }

  const isLocalAsset = isApp && (url.pathname.startsWith("/assets/") || url.pathname === "/favicon.ico");
  if (!isR2 && !isLocalAsset) return;

  event.respondWith((async () => {
    const cache = await caches.open(DATA_CACHE);
    const key = request;
    const rangeKey = isR2 ? rangeCacheKey(request) : null;
    try {
      return await networkFirst(request, cache, key, rangeKey);
    } catch (_) {
      const cached = (rangeKey && await cache.match(rangeKey)) || await cache.match(key);
      if (cached) {
        if (rangeKey) {
          const headers = new Headers(cached.headers);
          const bytes = await cached.arrayBuffer();
          const range = /^bytes=(\d+)-(\d+)$/.exec(request.headers.get("Range") || "");
          if (cached.status === 200 && range) {
            const from = Number(range[1]), to = Math.min(Number(range[2]) + 1, bytes.byteLength);
            if (from >= bytes.byteLength || to <= from) throw new Error("Cached resource does not contain the requested range");
            headers.set("Content-Range", "bytes " + from + "-" + (to - 1) + "/" + bytes.byteLength);
            headers.delete("Content-Length");
            return new Response(bytes.slice(from, to), { status: 206, headers });
          }
          return new Response(bytes, { status: 206, headers });
        }
        return cached;
      }
      return new Response("This game resource has not been downloaded yet. Connect to the Internet and load it first.",
        { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }
  })());
});

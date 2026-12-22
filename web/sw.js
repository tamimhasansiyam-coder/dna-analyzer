/* DNA Analyzer PWA shell. Bump CACHE_NAME when the shell changes. */
const CACHE_PREFIX = "dna-analyzer-pwa-";
const CACHE_NAME = "dna-analyzer-pwa-v10";
const APP_SHELL = ["./","./index.html","./dna-lab-simulators","./dna-lab-simulators.html","./dna_molecular_suite","./dna_molecular_suite.html","./manifest.json","./theme.css","./animations.css","./app.js","./ui_animations.js","./dna_lab.js","./dna_lab.css","./dna_engine.js","./assets/logo.svg","./assets/pwa-192.svg","./assets/pwa-512.svg","./assets/pwa-maskable-512.svg"];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const shellURLs = APP_SHELL.map(asset => new URL(asset, self.registration.scope).href);
    await cache.addAll(shellURLs);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const requestURL = new URL(request.url);
  const scopeURL = new URL(self.registration.scope);
  if (requestURL.origin !== scopeURL.origin || !requestURL.pathname.startsWith(scopeURL.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === "basic") await cache.put(request, response.clone());
      return response;
    } catch {
      if (request.mode === "navigate") {
        const fallback = await cache.match(new URL("./index.html", self.registration.scope).href);
        if (fallback) return fallback;
      }
      return new Response("DNA Analyzer is offline and this resource is not cached.", {status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
    }
  })());
});

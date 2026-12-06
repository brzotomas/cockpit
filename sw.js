/* Vždy nejdřív síť, ať se každý update ukáže hned. Bez signálu se otevře poslední uložená verze. */
const CACHE = "p226-1";
const CORE = ["./", "./app.css", "./app.js", "./manifest.webmanifest", "./icons/icon-180.png", "./icons/icon-192.png",
  "./fonts/sofia-sans-latin-400-normal.woff2", "./fonts/sofia-sans-latin-ext-400-normal.woff2",
  "./fonts/sofia-sans-latin-600-normal.woff2", "./fonts/sofia-sans-latin-ext-600-normal.woff2",
  "./fonts/sofia-sans-latin-700-normal.woff2", "./fonts/sofia-sans-latin-ext-700-normal.woff2",
  "./fonts/sofia-sans-extra-condensed-latin-900-normal.woff2", "./fonts/sofia-sans-extra-condensed-latin-ext-900-normal.woff2"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE))); });
/* Na stejné doméně běží i jiné appky: mazat jen vlastní staré verze. */
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("p226-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const font = u.pathname.endsWith(".woff2");
  e.respondWith((async () => {
    const c = await caches.open(CACHE), old = await c.match(e.request, { ignoreSearch: true });
    if (font && old) return old;
    const net = fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!old) return net.catch(() => c.match("./"));
    return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 3000))]);
  })());
});

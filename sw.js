/* Zoning Envelope Calculator — offline app shell.
   Everything the app needs is saved on the device at install, so it runs with no signal.
   Change CACHE whenever any file below changes: that is what sends the update to phones. */
const PREFIX = "zoning-envelope-";
const CACHE = PREFIX + "v22.1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./vendor/jspdf/jspdf.umd.min.js",
  "./vendor/pdfjs/pdf.min.js",
  "./vendor/pdfjs/pdf.worker.min.js",
  "./vendor/fonts/inter-latin-400-normal.woff2",
  "./vendor/fonts/inter-latin-500-normal.woff2",
  "./vendor/fonts/inter-latin-600-normal.woff2",
  "./vendor/fonts/saira-condensed-latin-500-normal.woff2",
  "./vendor/fonts/saira-condensed-latin-600-normal.woff2",
  "./vendor/fonts/saira-condensed-latin-700-normal.woff2",
  "./vendor/fonts/ibm-plex-mono-latin-400-normal.woff2",
  "./vendor/fonts/ibm-plex-mono-latin-500-normal.woff2",
  "./vendor/fonts/ibm-plex-mono-latin-600-normal.woff2"
];

self.addEventListener("install", e => {
  // cache:"reload" skips the browser's HTTP cache, so an update never saves stale files.
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  // Only this app's old caches: other apps on the same web address share the storage.
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async c => {
      const hit = await c.match(req, { ignoreSearch: req.mode === "navigate" });
      if (hit) return hit;
      try { return await fetch(req); }
      catch (err) {
        if (req.mode === "navigate") return c.match("./index.html");
        throw err;
      }
    })
  );
});

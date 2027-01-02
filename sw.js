// Service Worker: Foody startet sofort und auch ohne Netz, zum Beispiel im Supermarkt.
// WICHTIG: Bei jeder Änderung an Foody diese Nummer erhöhen. Dann holt sich jedes Handy im Hintergrund
// die neue Version und zeigt sie beim nächsten Öffnen.
const CACHE = "foody-v7", SCHRIFT = "foody-schrift-1";
const SCHALE = ["./", "styles.css", "daten.js", "teller.js", "config.js", "konto.js", "app.js", "manifest.webmanifest", "icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
  "amy/guckt.webp", "amy/satt.webp", "amy/wartet.webp", "amy/freut.webp", "amy/schnueffelt.webp", "amy/schlaeft.webp"];
const SCHRIFTEN = [
  "https://fonts.gstatic.com/s/sansita/v12/QldLNTRRphEb_-V7JLmXWX5-ww.woff2",
  "https://fonts.gstatic.com/s/atkinsonhyperlegiblenext/v7/NaPNcYPdHfdVxJw0IfIP0lvYFqijb-UxCtm5_wdGseiJn3o.woff2"
];

self.addEventListener("install", e => e.waitUntil(caches.open(SCHRIFT).then(c => c.addAll(SCHRIFTEN)).catch(() => {}).then(() => caches.open(CACHE).then(c => c.addAll(SCHALE.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()))));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("foody-") && n !== CACHE && n !== SCHRIFT).map(n => caches.delete(n)))).then(() => self.clients.claim())));

self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET") return;
  if (u.hostname === "fonts.gstatic.com") return e.respondWith(caches.open(SCHRIFT).then(async c => (await c.match(r.url)) || fetch(r).then(a => { if (a.ok) c.put(r.url, a.clone()); return a; })));
  if (u.origin !== location.origin) return;
  const ziel = r.mode === "navigate" ? "./" : r;
  e.respondWith(caches.open(CACHE).then(c => c.match(ziel, { ignoreSearch: true })).then(a => a || fetch(r)));
});

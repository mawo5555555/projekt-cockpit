// Projekt-Cockpit Service Worker: Netz zuerst, Hülle offline aus dem Speicher. Daten (daten.json, Worker) nie cachen.
const P = "projekt-cockpit-", C = P + "0.5.0-c2";
const HUELLE = ["./", "index.html", "cockpit.css", "cockpit.js", "manifest.webmanifest", "icon.svg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(HUELLE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => (n.startsWith(P) || /^cockpit-\d/.test(n)) && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.includes("daten.json") || u.pathname.includes("/api/")) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});

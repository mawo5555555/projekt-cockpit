/* Tunesien-Planer Service Worker – Offline-Speicher.
   Andere Apps auf mawo5555555.github.io teilen sich den Cache-Speicher und löschen teils fremde Caches.
   Darum liegen die App-Dateien zusätzlich in IndexedDB (wird von anderen Apps nicht angefasst). */
const V = "tp-1.0.0";
const DATEIEN = ["index.html", "app.css", "app.js", "inhalt.js", "daten.js", "leaflet.js", "leaflet.css", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
const KACHELN = "tp-kacheln";

function db() { return new Promise((ok, nein) => { const r = indexedDB.open("tp-offline", 1); r.onupgradeneeded = () => r.result.createObjectStore("d"); r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error); }); }
async function idbPut(k, resp) { const buf = await resp.arrayBuffer(); const d = await db(); return new Promise(ok => { const t = d.transaction("d", "readwrite"); t.objectStore("d").put({ buf, typ: resp.headers.get("content-type") || "" }, k); t.oncomplete = ok; t.onerror = ok; }); }
async function idbGet(k) { const d = await db(); return new Promise(ok => { const r = d.transaction("d").objectStore("d").get(k); r.onsuccess = () => ok(r.result ? new Response(r.result.buf, { headers: { "content-type": r.result.typ } }) : null); r.onerror = () => ok(null); }); }
const schluessel = u => { const p = new URL(u).pathname.split("/").pop(); return p === "" ? "index.html" : p; };

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    for (const f of DATEIEN) { const r = await fetch(f, { cache: "reload" }); if (!r.ok) throw new Error(f); await c.put(f, r.clone()); await idbPut(f, r); }
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("tp-") && k !== V && k !== KACHELN).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (u.hostname === "tile.openstreetmap.org") {
    e.respondWith(caches.open(KACHELN).then(async c => {
      const hit = await c.match(e.request); if (hit) return hit;
      try { const r = await fetch(e.request); if (r.ok) { c.put(e.request, r.clone()); c.keys().then(k => { if (k.length > 2500) k.slice(0, 300).forEach(x => c.delete(x)); }); } return r; }
      catch (err) { return new Response("", { status: 504 }); }
    }));
    return;
  }
  if (u.origin !== location.origin || !u.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  const k = schluessel(u.href);
  e.respondWith((async () => {
    const hit = await caches.match(k, { cacheName: V }) || await caches.match(e.request, { ignoreSearch: true });
    const netz = fetch(e.request).then(async r => { if (r.ok && DATEIEN.includes(k)) { (await caches.open(V)).put(k, r.clone()); idbPut(k, r.clone()); } return r; }).catch(() => null);
    if (hit) { e.waitUntil(netz); return hit; }
    const r = await netz; if (r) return r;
    return (await idbGet(k)) || (await idbGet("index.html")) || new Response("offline", { status: 503 });
  })());
});

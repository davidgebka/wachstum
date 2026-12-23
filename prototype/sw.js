// Offline: die Seite selbst (index.html) kommt zuerst frisch vom Netz, damit nach einem Update sofort die neue Version läuft;
// ohne Netz (oder nach 4 Sekunden ohne Antwort) aus dem Cache. Bibliothek und Bilder kommen aus dem Cache und werden im Hintergrund aktualisiert.
// Wetterdaten (Open-Meteo) gehen immer direkt ans Netz und werden nicht gespeichert.
const CACHE = 'wachstum-0.45.1-fcdcdec92c';
const SHELL = ['./', 'index.html', 'lib/three.min.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('wachstum-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const own = u.origin === self.location.origin, font = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (!own && !font) return;
  const page = own && (r.mode === 'navigate' || /\/(index\.html)?$/.test(u.pathname));
  if (page) {
    e.respondWith(caches.open(CACHE).then((c) => {
      const net = fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then((res) => { if (res && res.ok) c.put('index.html', res.clone()); return res; });
      const late = new Promise((ok) => setTimeout(ok, 4000)).then(() => c.match('index.html'));
      return Promise.race([net.catch(() => c.match('index.html')), late.then((hit) => hit || net)]).then((res) => res || net);
    }));
    return;
  }
  e.respondWith(caches.open(CACHE).then((c) => c.match(r, { ignoreSearch: own }).then((hit) => {
    const net = fetch(r).then((res) => { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; }).catch(() => hit);
    if (hit) { e.waitUntil(net); return hit; }
    return net;
  })));
});

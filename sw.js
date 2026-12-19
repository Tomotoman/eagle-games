/* Offline-opslag. Bij installeren wordt alles uit apps.js opgehaald, zodat de tablet daarna zonder wifi werkt.
   Daarna: eerst uit de opslag tonen (snel), en op de achtergrond de nieuwste versie ophalen voor de volgende keer. */
importScripts('apps.js');
const OPSLAG = 'eagle-games-v' + self.VERSIE;
const SCHIL = ['./', 'index.html', 'apps.js', 'platform.js', 'spel.js', 'manifest.webmanifest',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];

self.addEventListener('install', e => {
  const alles = [...SCHIL, ...self.APPS.flatMap(a => a.bestanden)];
  e.waitUntil(caches.open(OPSLAG)
    .then(c => Promise.all(alles.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => null))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('eagle-games-') && k !== OPSLAG).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || !q.url.startsWith('http')) return;
  const eigen = new URL(q.url).origin === location.origin;
  const lettertype = /fonts\.(googleapis|gstatic)\.com/.test(q.url);
  if (!eigen && !lettertype) return;
  e.respondWith(caches.open(OPSLAG).then(async c => {
    const oud = await c.match(q, { ignoreSearch: eigen });
    const vers = fetch(q).then(r => {
      if (r && (r.ok || r.type === 'opaque')) c.put(q, r.clone());
      return r;
    });
    if (oud) { e.waitUntil(vers.catch(() => null)); return oud; }
    return vers;
  }));
});

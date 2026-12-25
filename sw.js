const VERSION = 'luth-2026-12-25g';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
const EXT = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net)\//;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const put = (req, res) => { if (res && (res.ok || res.type === 'opaque')) { const c = res.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;                       // l'API d'Anthropic (POST) n'est jamais mise en cache
  const same = u.origin === self.location.origin;
  if (!same && !EXT.test(r.url)) return;
  if (r.mode === 'navigate') {                          // la page : réseau d'abord, cache si hors ligne
    e.respondWith(fetch(r).then(res => put('index.html', res)).catch(() => caches.match('index.html', { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: same }).then(hit => {
    const net = fetch(r).then(res => put(r, res)).catch(() => hit);
    return hit || net;
  }));
});

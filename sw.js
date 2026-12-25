// Офлайн-робота: спершу мережа (нова версія видна одразу), без мережі — збережена копія. Файли з ?v= — спершу з копії.
const CACHE = 'resonance-4d218129b4', C3 = 'resonance-3d', V = '?v=4d218129b4';
const SHELL = ['./', 'css/styles.css' + V, 'native.css' + V, 'site.js' + V, 'local.js' + V, 'app.js' + V, 'i18n/patterns.json', 'icons/logo.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE && x !== C3).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  if (/\/3d\//.test(u.pathname)) return e.respondWith(caches.open(C3).then(c => c.match(r).then(x => x || fetch(r).then(y => {   // герой і місцевості: незмінні, живуть довше за версію сайту
    if (y.ok) { const z = y.clone(); e.waitUntil(c.delete(r, { ignoreSearch: true }).then(() => c.put(r, z))); } return y;
  }).catch(() => c.match(r, { ignoreSearch: true }).then(y => y || Response.error())))));
  const key = r.mode === 'navigate' && /\/(index\.html)?$/.test(u.pathname) ? './' : r;
  const net = () => fetch(r).then(x => { if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, y))); } return x; });
  e.respondWith(u.search === V ? caches.match(r).then(x => x || net()) : net().catch(() => caches.match(key, { ignoreSearch: true }).then(x => x || Response.error())));
});

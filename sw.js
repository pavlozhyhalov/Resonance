// Офлайн-робота: спершу мережа (нова версія видна одразу), без мережі — збережена копія. Файли з ?v= — спершу з копії.
const CACHE = 'resonance-fe540fbb37', V = '?v=fe540fbb37';
const SHELL = ['./', 'css/styles.css' + V, 'native.css' + V, 'site.js' + V, 'local.js' + V, 'app.js' + V, 'i18n/patterns.json', 'icons/logo.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  const key = r.mode === 'navigate' && /\/(index\.html)?$/.test(u.pathname) ? './' : r;
  const net = () => fetch(r).then(x => { if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, y))); } return x; });
  e.respondWith(u.search === V ? caches.match(r).then(x => x || net()) : net().catch(() => caches.match(key, { ignoreSearch: true }).then(x => x || Response.error())));
});

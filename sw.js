// Офлайн-робота: спершу мережа (нова версія видна одразу), без мережі — збережена копія. Файли з ?v= — спершу з копії.
const CACHE = 'resonance-656a71e602', C3 = 'resonance-3d', V = '?v=656a71e602';
const SHELL = ['./', 'css/styles.css' + V, 'native.css' + V, 'site.js' + V, 'local.js' + V, 'app.js' + V, 'i18n/patterns.json', 'icons/logo.png'];
// під час публікації сервери кілька секунд роздають і стару, і нову версію: зберігаємо лише файли з правильним вмістом, інакше встановлення повториться пізніше
const HASH = {"css/styles.css":"5b3a415896c5e36f","native.css":"d6beafe17618c9fe","site.js":"837f2e4684f52267","local.js":"1900a216b83b53aa","app.js":"d8743d4de7a05fad"}, html = x => x.redirected || /text\/html/.test(x.headers.get('content-type') || '');
const good = async (u, x) => { const k = new URL(u, self.registration.scope).href.slice(self.registration.scope.length).split('?')[0]; if (!x.ok) return false; if (!HASH[k]) return true; const d = new Uint8Array(await crypto.subtle.digest('SHA-256', await x.clone().arrayBuffer())); return [...d.slice(0, 8)].map(b => b.toString(16).padStart(2, '0')).join('') === HASH[k]; };
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => fetch(new Request(u, { cache: 'reload' })).then(async x => { if (await good(u, x)) return c.put(u, x); if (u.endsWith(V)) throw new Error('змішана версія: ' + u); })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE && x !== C3).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  if (/\/3d\//.test(u.pathname)) return e.respondWith(caches.open(C3).then(c => c.match(r).then(x => x && !html(x) ? x : fetch(r).then(y => y.ok && !html(y) ? y : fetch(r.url, { cache: 'reload' })).then(y => {   // герой і місцевості: незмінні, живуть довше за версію сайту
    if (y.ok && !html(y)) { const z = y.clone(); e.waitUntil(c.delete(r, { ignoreSearch: true }).then(() => c.put(r, z))); } return y;
  }).catch(() => c.match(r, { ignoreSearch: true }).then(y => y || Response.error())))));
  const key = r.mode === 'navigate' && /\/(index\.html)?$/.test(u.pathname) ? './' : r;
  const net = () => fetch(r).then(x => { if (x.ok) { const y = x.clone(); e.waitUntil(good(r.url, y.clone()).then(k => k && caches.open(CACHE).then(c => c.put(key, y)))); } return x; });
  e.respondWith(u.search === V ? caches.match(r).then(x => x || net()) : net().catch(() => caches.match(key, { ignoreSearch: true }).then(x => x || Response.error())));
});

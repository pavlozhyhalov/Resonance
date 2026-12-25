// Сайт у корені репозиторію: без мережі, офлайн-робота, перенесення старого акаунта (сервер підставний). node test/site.mjs [--shots]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { seed } from './data.mjs'; import { forbidden } from '../src/patches.mjs';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const here = path.dirname(new URL(import.meta.url).pathname), root = path.join(here, '../..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const missing = [];
const swap = {}; const serve = (q, r) => { const w = q.headers.host.endsWith(':' + srv2.address().port) && swap[q.url.split('?')[0]]; if (w) { r.writeHead(200, { 'content-type': w[0] }); return r.end(w[1]); } const f = path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f)) { missing.push(q.url); r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }, srv = http.createServer(serve).listen(0), srv2 = http.createServer(serve).listen(0);
await Promise.all([srv, srv2].map(x => new Promise(r => x.once('listening', r)))); const base2 = `http://localhost:${srv2.address().port}/`, base = `http://localhost:${srv.address().port}/`;
let bad = 0, good = 0; const ok = (c, m) => { if (c) good++; else { bad++; console.log('✗ ' + m); } };
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), KEY = 'sb-xnfkuflpsbroxzpltvqq-auth-token', U = '00000000-0000-4000-8000-000000000001';
async function open({ lang = 'en', sw = 'block', token, api, dark, flat = true, at = base } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: lang, serviceWorkers: sw, colorScheme: dark ? 'dark' : 'light', reducedMotion: 'reduce' }); const p = await ctx.newPage(); p.ext = []; p.errs = [];
  p.on('pageerror', e => p.errs.push(String(e))); p.on('console', m => m.type() === 'error' && p.errs.push(m.text()));
  p.on('request', r => { if (!r.url().startsWith(at) && !/^(data|blob):/.test(r.url())) p.ext.push(r.method() + ' ' + r.url()); });
  await ctx.route('https://*.supabase.co/**', r => api ? api(r) : r.abort());
  if (token) await p.addInitScript(([k, t]) => { if (!localStorage.getItem('__t')) { localStorage.setItem('__t', '1'); localStorage.setItem(k, JSON.stringify(t)); } }, [KEY, token]);
  if (flat) await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
  await p.goto(at); await p.waitForSelector('.gate'); return p;
}
const pass = async p => { await p.click('.gate-check'); await p.click('.gate .btn.primary'); await p.waitForSelector('.rg-create'); await p.click('.rg-create .btn.primary'); await p.click('.rg-create .btn.primary'); await p.waitForSelector('.rg-home'); const s = await p.$('.rg-story .btn.primary'); if (s) { await s.click(); await p.waitForSelector('.modal-overlay', { state: 'detached' }); } };
const count = p => p.evaluate(async () => (await RSL.client.from('sessions').select('*')).data.length);
const D = seed().data; for (const t of Object.values(D)) for (const r of t) r.user_id = U;
while (D.sessions.length < 1500) D.sessions.push({ ...D.sessions[D.sessions.length % 70], id: 1000 + D.sessions.length });   // більше за одну сторінку відповіді
const server = ({ fail, log = [] } = {}) => async r => {
  const u = new URL(r.request().url()), h = r.request().headers(); log.push(u.pathname + u.search);
  const send = (s, j) => r.fulfill({ status: s, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify(j) });
  if (r.request().method() === 'OPTIONS') return send(200, {});
  if (u.pathname.endsWith('/token')) return send(200, { access_token: 'new', refresh_token: 'r2', expires_at: Date.now() / 1000 + 3600, user: { id: U } });
  if (h.authorization !== 'Bearer new') return send(401, {}); const t = u.pathname.split('/').pop(); if (fail === t) return send(500, {});
  if (u.searchParams.get('user_id') !== 'eq.' + U) return send(400, {});
  const o = +u.searchParams.get('offset'); return send(200, (D[t] || []).slice(o, o + 1000));
};
const token = { access_token: 'old', refresh_token: 'r1', expires_at: 1, user: { id: U } };
const jobs = [
  async () => {   // публікація посеред заходу: частина серверів ще стара — нічого зайвого не зберігається
    const p = await open({ sw: 'allow', at: base2 }); swap['/app.js'] = ['text/javascript', '/* стара */']; swap['/3d/saga.bin'] = ['text/html', '<html>']; const has = () => p.evaluate(async () => { const o = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) o.push(r.url.split('/').slice(3).join('/').split('?')[0]); return o; });
    const st = await p.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); const r = await navigator.serviceWorker.register('sw.js?t=1'), w = r.installing || r.waiting || r.active; await new Promise(ok => { const f = () => /redundant|activated/.test(w.state) && ok(); w.onstatechange = f; f(); }); return w.state; }); ok(st === 'redundant' && !(await has()).includes('app.js'), 'змішана версія не встановлюється: ' + st + ' ' + await has());
    delete swap['/app.js']; await p.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; }); await p.waitForFunction(() => navigator.serviceWorker.controller); ok((await has()).includes('app.js'), 'справжня версія — у копії');
    await p.evaluate(() => fetch('3d/saga.bin?h=1').then(r => r.text())); await p.waitForTimeout(200); ok(!(await has()).includes('3d/saga.bin'), 'сторінка замість моделі не зберігається'); delete swap['/3d/saga.bin']; await p.evaluate(() => fetch('3d/saga.bin?h=1').then(r => r.arrayBuffer())); await p.waitForTimeout(300); ok((await has()).includes('3d/saga.bin'), 'модель збережено'); await p.context().close();
  },
  async () => {   // новий відвідувач + офлайн
    const p = await open({ sw: 'allow', flat: false }); await pass(p); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(700); ok(!await p.$('.modal-overlay'), 'новому не пропонує перенесення');
    await p.evaluate(async () => { await RSL.client.from('books').insert({ title: 'Walden' }); await RSL.flush(); }); await p.reload(); await p.waitForSelector('.rg-scene.ready', { timeout: 25000 }); await p.waitForTimeout(600);
    await p.context().setOffline(true); await p.reload(); await p.waitForSelector('.topbar', { timeout: 8000 }); ok(!await p.$('.gate') && await p.evaluate(async () => (await RSL.client.from('books').select('*')).data.length) === 1, 'офлайн: сайт відкривається, записи на місці'); await p.waitForSelector('.rg-scene.ready', { timeout: 25000 }).then(() => ok(true), () => ok(false, 'офлайн: герой на місці'));
    ok(!p.ext.length, 'зовнішні запити: ' + p.ext); await p.context().close();
  },
  async () => {   // перенесення з простроченим токеном
    const log = [], p = await open({ token, api: server({ log }) }); await pass(p); ok(!log.length, 'до згоди — жодного запиту'); await p.waitForSelector('.modal-overlay'); await p.waitForTimeout(200); ok(!log.length, 'до натискання — жодного запиту');
    await p.click('.modal-actions .btn.primary'); await p.waitForFunction(k => !localStorage.getItem(k) && document.querySelector('.topbar') && window.RSL, KEY, { timeout: 9000 }); await p.waitForTimeout(500);
    ok(await count(p) === 1500, 'перенесено всі заняття: ' + await count(p)); ok(!await p.$('.modal-overlay') && !await p.$('.gate'), 'удруге не питає'); const n = log.length; await p.reload(); await p.waitForTimeout(500); ok(log.length === n, 'після перенесення мережі немає');
    ok(await count(p) === 1500, 'після перезавантаження на місці'); ok(!p.errs.length, 'помилки: ' + p.errs); await p.context().close();
  },
  async () => {   // збій сервера: нічого не змінено, токен цілий, можна повторити з Налаштувань
    let api = server({ fail: 'habits' }); const p = await open({ token, api: r => api(r) }); await pass(p); await p.waitForSelector('.modal-overlay'); await p.click('.modal-actions .btn.primary'); await p.waitForFunction(() => /Couldn’t move/.test((document.getElementById('toast') || {}).textContent || ''));
    ok(await count(p) === 0, 'збій: частково не перенесено'); ok(await p.evaluate(k => JSON.parse(localStorage.getItem(k)).refresh_token, KEY) === 'r2', 'збій: вхід не втрачено'); ok(!/r2|refresh_token/.test(await p.evaluate(() => RSL.exportText())), 'ключ входу не потрапляє в копію');
    api = server(); await p.evaluate(() => { location.hash = '#/settings'; }); await p.click('text=Move from old account'); await p.click('.modal-actions .btn.primary'); await p.waitForFunction(k => !localStorage.getItem(k) && document.querySelector('.topbar'), KEY); await p.waitForTimeout(500); ok(await count(p) === 1500, 'повтор із Налаштувань'); await p.context().close();
  },
  ...['uk', 'ru', 'en', 'pl', 'es', 'fr', 'de'].map(lang => async () => {
    const p = await open({ lang, token, api: server(), dark: lang === 'en' }); await pass(p); await p.waitForSelector('.modal-overlay'); let t = await p.innerText('.modal-overlay'); if (process.argv.includes('--shots') && lang === 'uk') await p.screenshot({ path: path.join(here, 'shots/site-move.png') }); await p.click('.modal-actions .btn.ghost');
    for (const r of ['settings', 'privacy', 'support', 'home']) { await p.evaluate(r => { location.hash = '#/' + r; }, r); await p.waitForTimeout(350); t += await p.innerText('#view'); if (r === 'settings') ok(await p.$$eval('.switch', l => l.length) === 2, lang + ': нагадувань на сайті немає'); if (process.argv.includes('--shots') && ['uk', 'en'].includes(lang)) await p.screenshot({ path: path.join(here, `shots/site-${lang}-${r}.png`), fullPage: true }); }
    ok(!/iPhone|undefined|\[object/.test(t), lang + ': зайве ' + (t.match(/.{20}(iPhone|undefined|\[object).{20}/) || [])[0]); for (const f of forbidden) if (!f.test('account')) ok(!f.test(t), lang + ': заборонене ' + f);
    if (!['uk', 'ru'].includes(lang)) { const c = t.replace(/Українська|Русский/g, '').match(/[^\n]*[а-яіїєґ][^\n]*/i); ok(!c, `${lang}: не перекладено «${c && c[0]}»`); }
    ok(!p.ext.length, lang + ': запити без згоди'); ok(!p.errs.length, lang + ': ' + p.errs); await p.context().close();
  })];
await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift());) await j().catch(e => ok(false, String(e).slice(0, 300))); }));
ok(!missing.length, 'немає файлів: ' + [...new Set(missing)]);
await b.close(); srv.close(); srv2.close(); console.log(`${bad ? 'Є ЗБОЇ' : 'САЙТ ГАРАЗД'}: ${good} пройдено, ${bad} збоїв`); process.exit(bad ? 1 : 0);

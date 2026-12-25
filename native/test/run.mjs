// Перевірка застосунку iOS у Chromium: node test/run.mjs [--shots] [--only=crawl|data|game|fight|saga] [--langs=uk,en]   (частини можна пускати паралельно)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { forbidden } from '../src/patches.mjs';
import { native, seed, ymd } from './data.mjs';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const here = path.dirname(new URL(import.meta.url).pathname), www = path.join(here, '../www');
const shots = process.argv.includes('--shots');
const arg = n => (process.argv.find(a => a.startsWith(`--${n}=`)) || '').split('=')[1], only = arg('only');
const LANGS = arg('langs') ? arg('langs').split(',') : ['uk', 'ru', 'en', 'pl', 'es', 'fr', 'de'];
const ROUTES = ['home', 'breathing', 'pattern?type=box', 'pattern?type=coherent', 'antistress', 'jacobson', 'grounding', 'bodyscan', 'autogenic',
  'exercises', 'exrun?type=plank', 'exrun?type=sideplank', 'exrun?type=wallsit', 'yoga', 'cardio', 'strength',
  'exrun?type=run', 'exrun?type=jumprope', 'exrun?type=cycling', 'exrun?type=hiit', 'exrun?type=walk', 'exrun?type=pushups', 'exrun?type=squats', 'exrun?type=pullups', 'exrun?type=lunges', 'exrun?type=weights',
  'books', 'languages', 'craft', 'water', 'habits', 'tasks', 'calendar', 'analytics', 'rozvytok', 'map', 'hero', 'gear', 'pet', 'shadow', 'camp', 'chronicle', 'lands', 'finds', 'tower', 'fight', 'daily', 'depths', 'run', 'tech', 'games', 'game?id=stars', 'game?id=stream', 'game?id=pairs', 'branch?id=exercise', 'branch?id=calm', 'branch?id=knowledge', 'branch?id=craft',
  'xpinfo', 'skilltree', 'classtree', 'profile', 'settings', 'safety', 'privacy', 'support', 'about', 'daynote'];
const MOVED = { 'pattern?type=r478': 'breathing', 'exrun?type=hang': 'exercises', 'exrun?type=backbend': 'exercises' };   // прибрані вправи → список
const GONE = ['cold', 'coldrun?type=bath', 'wimhof', 'frequencies', 'freq?id=theta', 'community', 'facts', 'read', 'challenges', 'member'];
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => {
  const f = path.join(www, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(www) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r);
}).listen(0);
await new Promise(r => srv.once('listening', r));
const base = `http://localhost:${srv.address().port}/`;
let bad = 0, good = 0;
const ok = (c, m) => { if (c) good++; else { bad++; console.log('✗ ' + m); } };
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function open({ lang, vp = { width: 390, height: 844 }, dark, mock, scale = 1, still = true, flat } = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: scale, isMobile: true, hasTouch: true, locale: { uk: 'uk-UA', en: 'en-US' }[lang] || lang || 'en-US', colorScheme: dark ? 'dark' : 'light', timezoneId: 'Europe/Warsaw', reducedMotion: still ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage(); p.errs = []; p.ext = [];
  p.on('pageerror', e => p.errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
  p.on('request', r => { if (!r.url().startsWith(base) && !/^(data|blob):/.test(r.url())) p.ext.push(r.url()); });
  if (mock) await p.addInitScript(native);
  if (flat) await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
  await p.goto(base); await p.waitForSelector('.gate, .topbar');
  return p;
}
const pass = async (p, calm) => {
  await p.click('.gate-check'); await p.click('.gate .btn.primary'); await p.waitForSelector('.rg-create');
  if (calm) await p.click('.rg-plain'); else { await p.click('.rg-create .btn.primary'); await p.click('.rg-path >> nth=1'); await p.click('.rg-create .btn.primary'); }
  await p.waitForSelector('.topbar'); if (!calm) { await p.click('.rg-story .btn.primary'); await p.waitForSelector('.modal-overlay', { state: 'detached' }); }
};
const go = async (p, r) => { await p.evaluate(r => { location.hash = '#/' + r; }, r); await p.waitForTimeout(60); await p.waitForFunction(() => !document.querySelector('#view .spinner'), null, { timeout: 5000 }).catch(() => {}); await p.waitForTimeout(40); };
const fill = async (p, data) => { await p.evaluate(async t => { await RSL.importData(RSL.readImport(t)); }, JSON.stringify(data)); await p.reload(); await p.waitForSelector('.topbar'); await p.waitForTimeout(300); };

const parts = [];
const part = (f, kind = 'data') => { if (!only || only === kind) parts.push(f().catch(e => ok(false, `${kind}: ${String(e.stack).slice(0, 600)}`))); };
/* 1. вікно безпеки */
part(async () => {
  const p = await open({ lang: 'uk', flat: true });
  ok(await p.isDisabled('.gate .btn.primary'), 'без позначки почати не можна');
  await p.reload(); await p.waitForSelector('.gate'); ok(true, '');
  await pass(p); await p.reload(); await p.waitForSelector('.topbar'); ok(!await p.$('.gate'), 'вікно безпеки — один раз');
  ok(!p.errs.length, 'помилки: ' + p.errs); await p.context().close();
});
/* 2. усі сторінки × мови, порожньо і з даними */
const seen = new Set();
const crawl = async (lang, full) => {
  const p = await open({ lang, flat: true, vp: full ? { width: 390, height: 844 } : { width: 320, height: 568 }, dark: full && lang !== 'uk' });
  ok(await p.evaluate(() => localStorage.getItem('rsrc_lang')) === lang, `мова пристрою ${lang}`);
  const gateText = await p.innerText('body');
  await pass(p);
  if (full) await fill(p, seed());
  const check = (text, where) => {
    if (/\bnull\b|undefined|\[object|NaN/.test(text)) ok(false, `${where}: сміття «${text.match(/.{0,30}(\bnull\b|undefined|\[object|NaN).{0,20}/)[0]}»`);
    for (const f of forbidden) if (f.test(text)) ok(false, `${where}: заборонене ${f}: ${text.match(new RegExp('.{0,30}(?:' + f.source + ').{0,20}', f.flags))[0]}`);
    if (!['uk', 'ru'].includes(lang)) { const t = text.replace(/Українська|Русский/g, ''); for (const c of t.match(/[^\n]*[а-яіїєґ][^\n]*/gi) || []) if (!seen.has(lang + c)) { seen.add(lang + c); ok(false, `${where}: не перекладено «${c}»`); } }
    if (lang === 'ru') { for (const c of text.replace(/Українська/g, '').match(/[^\n]*[іїєґ][^\n]*/gi) || []) if (!seen.has(lang + c)) { seen.add(lang + c); ok(false, `${where}: не перекладено «${c}»`); } }
  };
  check(gateText, lang + ' gate');
  await p.click('.hamburger'); await p.waitForTimeout(80); check(await p.innerText('.drawer'), lang + ' меню'); await p.click('.drawer-close');
  for (const r of ROUTES) {
    await go(p, r);
    const text = await p.evaluate(() => { const v = document.getElementById('view'); return v.innerText + '\n' + [...v.querySelectorAll('[placeholder],[title],[aria-label]')].map(e => [e.placeholder, e.title, e.ariaLabel].filter(Boolean).join('\n')).join('\n'); });
    ok(text.trim().length > 20, `${lang} ${r}: порожньо`);
    ok(!/error-card/.test(await p.innerHTML('#view')), `${lang} ${r}: картка помилки`);
    check(text, `${lang} ${r}${full ? '' : ' (порожньо)'}`);
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(wide <= 0, `${lang} ${r}: ширше екрана на ${wide}`);
  }
  for (const r in MOVED) { await go(p, r); await p.waitForTimeout(80); ok(await p.evaluate(() => location.hash) === '#/' + MOVED[r], `${r} має вести на ${MOVED[r]}`); }
  for (const r of GONE) { await go(p, r); ok(await p.$('.rg-home'), `${r} має вести на головну`); }
  ok(!p.errs.length, `${lang}: помилки ${[...new Set(p.errs)].slice(0, 3)}`); ok(!p.ext.length, `${lang}: зовнішні запити ${p.ext.slice(0, 3)}`);
  await p.context().close();
};
const jobs = LANGS.flatMap(l => [[l, false], [l, true]]);
for (let i = 0; i < 4; i++) part(async () => { for (let j; (j = jobs.shift());) await crawl(...j); }, 'crawl');
/* 3. дії й збереження після перезапуску */
part(async () => {
  const p = await open({ lang: 'en', mock: true, flat: true }); await pass(p);
  await go(p, 'exrun?type=run'); await p.click('.ex-min-chip >> nth=2'); await p.click('.ex-log-card .btn.primary'); await p.click('.rg-reward .btn.primary');
  await go(p, 'water'); await p.evaluate(() => RSL.client.rpc('water_add', { p_day: '2026-01-02', p_delta: 500 })); await p.evaluate(() => RSL.client.rpc('water_add', { p_day: '2026-01-02', p_delta: -700 }));
  await p.evaluate(async () => { const c = RSL.client; await c.from('habits').insert({ name: 'H', kind: 'bad' }).select('id').single(); await c.from('habit_days').upsert({ user_id: 'local', habit_id: 1, day: '2026-01-01', used: true }, { onConflict: 'user_id,habit_id,day' }); await c.from('habit_days').upsert({ user_id: 'local', habit_id: 1, day: '2026-01-01', used: false }, { onConflict: 'user_id,habit_id,day' }); });
  await go(p, 'exrun?type=plank'); const t0 = Date.now(); await p.click('.btn.primary.big'); await p.waitForTimeout(3700); await p.click('.cold-running .btn.primary'); const held = (Date.now() - t0) / 1000;   // повільна машина тримає довше: звіряємо зі справжнім часом
  await p.waitForTimeout(300);
  await p.evaluate(() => { localStorage.setItem('rsrc_water_goal', '2500'); }); await p.waitForTimeout(2600);   // без flush: зберігається саме
  await p.evaluate(() => localStorage.clear());   // iOS прибрав localStorage
  await p.reload(); await p.waitForSelector('.topbar');
  const st = await p.evaluate(async () => { const c = RSL.client; return { s: (await c.from('sessions').select('*').order('started_at')).data, w: (await c.from('water_intake').select('ml').eq('day', '2026-01-02').maybeSingle()).data, h: (await c.from('habit_days').select('*')).data, goal: localStorage.getItem('rsrc_water_goal'), one: await c.from('books').select('*').eq('id', 'x').single(), files: Object.keys(JSON.parse(sessionStorage.getItem('__fs'))) }; });
  ok(st.s.length === 2 && st.s.some(x => x.duration_seconds === 900) && st.s.some(x => x.duration_seconds >= 3 && x.duration_seconds <= Math.ceil(held)), 'заняття збереглись: ' + JSON.stringify(st.s));
  ok(new Set(st.s.map(x => x.id)).size === 2, 'унікальні id'); ok(st.w.ml === 0, 'вода не менша за нуль'); ok(st.h.length === 1 && st.h[0].used === false, 'день звички — один рядок');
  ok(st.goal === '2500', 'налаштування відновлено після очищення localStorage'); ok(st.one.error && st.one.data === null, 'single() без рядка — помилка'); ok(st.files.length === 2, 'два файли копій: ' + st.files);
  // нагадування
  await go(p, 'settings'); await p.click('.card:not(.rg-game) .switch'); await p.waitForTimeout(200);
  const yes = await p.$('.modal-overlay .btn.primary'); if (yes) await yes.click(); await p.waitForTimeout(900);
  const ln = await p.evaluate(() => ({ perm: __ln.perm, n: __ln.list.length, body: __ln.list[0] && __ln.list[0].body, ids: new Set(__ln.list.map(x => x.id)).size }));
  ok(ln.perm === 'granted' && ln.n === 13 && ln.ids === 13, 'сьогодні вже займався — 13 нагадувань: ' + JSON.stringify(ln)); ok(/No practice yet/.test(ln.body), 'текст нагадування мовою застосунку');
  const dates = await p.evaluate(async () => { const at = new Date(2026, 5, 10, 9, 0), l = RSL.reminders.dates(at).map(d => d.getTime()); return { n: l.length, first: new Date(l[0]).getHours(), gap: l.every((x, i) => !i || x > l[i - 1]), late: RSL.reminders.dates(new Date(2026, 5, 10, 23, 0)).length }; });
  ok(dates.n === 14 && dates.first === 20 && dates.gap && dates.late === 13, 'дати нагадувань: ' + JSON.stringify(dates));
  await p.click('.card:not(.rg-game) .switch'); await p.waitForTimeout(900); ok(await p.evaluate(() => __ln.list.length) === 0, 'вимкнення скасовує всі');
  // копія → стерти → відновити
  await p.click('.priv-actions .btn.primary'); await p.waitForTimeout(300);
  const file = await p.evaluate(() => __shared[0].body); ok(JSON.parse(file).data.sessions.length === 2, 'копія містить заняття');
  await p.click('.priv-actions .btn.danger'); await p.waitForTimeout(150); await p.click('.modal-actions .btn.danger'); await p.waitForSelector('.gate');
  ok(await p.evaluate(() => Object.keys(JSON.parse(sessionStorage.getItem('__fs') || '{}')).length) === 0, 'стирання прибирає файли'); await pass(p);
  await go(p, 'settings'); await p.setInputFiles('.priv-actions input[type=file]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') }); await p.waitForTimeout(150);
  ok(/isn’t a Resonance/.test(await p.innerText('#toast')), 'чужий файл відхилено');
  await p.setInputFiles('.priv-actions input[type=file]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(file) }); await p.waitForTimeout(200); await p.click('.modal-actions .btn.danger, .modal-actions .btn.primary'); await p.waitForTimeout(700); await p.waitForSelector('.topbar');
  ok(await p.evaluate(async () => (await RSL.client.from('sessions').select('*')).data.length) === 2, 'відновлено з копії'); ok(!await p.$('.gate'), 'після відновлення згоду не питає знову');
  // обрив запису: новіший файл зіпсовано → береться попередній
  await p.evaluate(async () => { await RSL.client.from('books').insert({ title: 'A' }); await RSL.flush(); const f = JSON.parse(sessionStorage.getItem('__fs')); let top = null, m = 0; for (const k in f) { try { const s = JSON.parse(f[k]).seq; if (s > m) { m = s; top = k; } } catch {} } f[top] = f[top].slice(0, 50); sessionStorage.setItem('__fs', JSON.stringify(f)); });
  await p.reload(); await p.waitForSelector('.topbar'); ok(await p.evaluate(async () => (await RSL.client.from('sessions').select('*')).data.length) === 2, 'зіпсований файл → попередня копія');
  // запис не вдався → повідомлення; наступний вдалий зберігає все
  await p.evaluate(async () => { window.__failWrite = true; await RSL.client.from('books').insert({ title: 'B' }); }); await p.waitForTimeout(300); ok(/Couldn’t save/.test(await p.innerText('#toast')), 'збій запису видно');
  await p.evaluate(async () => { window.__failWrite = false; await RSL.client.from('books').insert({ title: 'C' }); await RSL.flush(); }); ok(await p.evaluate(() => Object.values(JSON.parse(sessionStorage.getItem('__fs'))).some(t => /"B"/.test(t) && /"C"/.test(t))), 'після збою збережено все');
  // тека є, але недоступна; файл є, але не читається → не починати з нуля
  const p2 = await p.context().newPage(); await p2.addInitScript(native); await p2.addInitScript(() => { window.__failDir = true; }); await p2.goto(base); await p2.waitForSelector('[aria-label=Retry]'); ok(!await p2.$('.gate'), 'недоступна тека не сприймається як перший запуск'); await p2.close();
  await p.addInitScript(() => { window.__failRead = true; }); await p.reload(); await p.waitForSelector('[aria-label=Retry]'); ok(!await p.$('.gate'), 'недоступний файл — не перший запуск');
  const kept = await p.evaluate(() => sessionStorage.getItem('__fs')); await p.waitForTimeout(2600); await p.evaluate(async () => { window.dispatchEvent(new Event('pagehide')); await RSL.flush(); }); ok(await p.evaluate(() => sessionStorage.getItem('__fs')) === kept && kept.length > 1000, 'недоступний файл не затирається');
  ok(p.errs.filter(e => !/locked/.test(e)).length === 0, 'помилки: ' + p.errs); await p.context().close();
});
/* 4. експорт із вебверсії */
part(async () => {
  const p = await open({ lang: 'uk', mock: true, flat: true }); await pass(p);
  const web = { app: 'Resonance', account: { id: 'u', email: 'a@b.c' }, data: { profiles: [{ user_id: 'u', name: 'X' }], settings: [{ user_id: 'u', data: { persona: { name: 'X', avatar: 'javascript:alert(1)' }, assistant: { name: 'Q' }, nav: ['cold'] } }],
    sessions: [{ id: 5, user_id: 'u', type: 'wimhof', duration_seconds: 600, started_at: '2026-10-01T07:00:00+00:00', details: { rounds: 3, retentions: [60, 90], max: 90 } }, { id: 6, user_id: 'u', type: 'cold', duration_seconds: 120, started_at: '2026-10-02T07:00:00+00:00', details: { mode: 'shower' } }, { id: 7, user_id: 'u', type: 'lang', duration_seconds: 600, started_at: '2026-10-02T08:00:00+00:00', details: { item_id: 'z', name: 'English' } }, { id: 8, type: 'frequency', started_at: 'хибна', details: null }], assistant_threads: [{ id: 1, messages: ['secret'] }], habits: [{ id: 3, name: 'H', kind: 'bad', active: true, sort_order: 1 }] } };
  await fill(p, web);
  const r = await p.evaluate(async () => ({ s: (await RSL.client.from('sessions').select('*')).data, l: (await RSL.client.from('learn_items').select('*')).data, set: (await RSL.client.from('settings').select('data').maybeSingle()).data.data, next: (await RSL.client.from('sessions').insert({ type: 'exercise', duration_seconds: 60, details: {} }).select().single()).data.id, dump: RSL.exportText() }));
  ok(r.s.length === 3 && r.s.every(x => x.user_id === 'local'), 'заняття з вебу'); ok(r.l.length === 1 && r.l[0].name === 'English', 'мову відновлено із занять'); ok(!r.set.persona.avatar && !r.set.assistant && !r.set.nav, 'зайве відкинуто'); ok(r.next === 9, 'нові id після найбільшого: ' + r.next); ok(!/secret|a@b\.c/.test(r.dump), 'листування й пошта не потрапляють у копію');
  for (const x of ['home', 'calendar', 'analytics', 'rozvytok']) { await go(p, x); const t = await p.innerText('#view'); ok(!/Хоф|Холод|Частоти/i.test(t), x + ': старі назви після перенесення'); }
  await p.evaluate(() => { history.replaceState(null, '', '#/calendar?'); }); ok(!p.errs.length, 'помилки: ' + p.errs); await p.context().close();
});
/* 5. гра */
part(async () => {   // створення, квести, межі досвіду, нагорода, карта, зміна вигляду
  const p = await open({ lang: 'en', mock: true }), st = () => p.evaluate(async () => ({ set: (await RSL.client.from('settings').select('data').maybeSingle()).data.data, s: (await RSL.client.from('sessions').select('*')).data.length, h: (await RSL.client.from('habits').select('*')).data }));
  const lvl = async () => { await go(p, 'rozvytok'); return p.$$eval('.rg-sheet >> nth=0', () => 0).catch(() => 0).then(() => p.$$eval('.rg-line .rg-lvl', l => l.map(x => +x.textContent))); };
  const run = async min => { await go(p, 'home'); await go(p, 'exrun?type=run'); await p.click('.ex-min-chip >> nth=' + ({ 15: 2, 30: 4 }[min] ?? 2)); await p.click('.ex-log-card .btn.primary'); await p.waitForTimeout(500); };
  await p.click('.gate-check'); await p.click('.gate .btn.primary'); await p.waitForSelector('.rg-stage.ready', { timeout: 25000 }); ok(await p.$$eval('.rg-sw img', l => l.length) === 6, 'шість зачісок картинками');
  await p.click('.rg-sw-block >> nth=0 >> .rg-sw >> nth=2'); await p.click('.rg-sw-block >> nth=1 >> .rg-sw >> nth=4'); await p.click('.rg-chip'); await p.fill('.rg-create .input', '<b>Emma</b>'); await p.click('.rg-create .btn.primary');
  await p.click('.rg-path >> nth=2'); await p.click('.rg-chip >> nth=0'); await p.click('.rg-create .btn.primary'); await p.waitForSelector('.rg-story'); await p.click('.rg-story .btn.primary');
  let x = await st(); ok(x.set.hero.skin === 2 && x.set.hero.hair === 4 && x.set.hero.beard === true && x.set.hero.path === 2 && !x.set.hero.calm, 'героя збережено: ' + JSON.stringify(x.set.hero)); ok(x.h.length === 1, 'одна обрана звичка'); ok(await p.innerText('.rg-name') === '<b>Emma</b>', 'імʼя — текстом');
  ok(await p.$$eval('.rg-q', l => l.length) === 3, 'три квести'); const q1 = await p.$$eval('.rg-q b', l => l.map(x => x.textContent)); await p.reload(); await p.waitForSelector('.rg-quests'); ok(JSON.stringify(await p.$$eval('.rg-q b', l => l.map(x => x.textContent))) === JSON.stringify(q1), 'квести дня не міняються після перезапуску'); ok(!await p.$('.modal-overlay'), 'історія — один раз');
  await run(15); ok(await p.$('.rg-reward'), 'перша практика дня — нагорода'); ok(/\+15/.test(await p.innerText('.rg-reward')), 'нагорода показує +15'); await p.click('.rg-reward .btn.primary');
  await run(15); await p.waitForTimeout(100); const w = await p.evaluate(() => [...document.querySelectorAll('.rg-reward,.rg-banner')].map(e => e.innerText).join('|')); ok(/\+15/.test(w), 'друга практика: ' + w); if (await p.$('.rg-reward')) await p.click('.rg-reward .btn.primary');
  for (let i = 0; i < 4; i++) { await run(15); if (await p.$('.rg-reward')) await p.click('.rg-reward .btn.primary'); } ok(/today’s experience/.test(await p.innerText('.rg-banner')), 'понад 60 хв — межа досвіду'); ok((await st()).s === 6, 'усі заняття записано, хоч досвід і вичерпано');
  const many = await lvl(); await p.evaluate(async () => { const c = RSL.client; for (let i = 0; i < 4; i++) await c.from('sessions').insert({ type: 'exercise', duration_seconds: 7200, details: { exercise: 'run' } }); }); ok(JSON.stringify(await lvl()) === JSON.stringify(many), 'за межею рівень не росте');
  await go(p, 'map'); ok(await p.$$eval('.rg-node', l => l.length) === 15 && await p.$$eval('.rg-node.now', l => l.length) === 1, 'карта: 15 місць, одне поточне'); await p.click('.rg-node.now'); await p.waitForSelector('.rg-story'); await p.click('.rg-story .btn.primary'); await p.waitForTimeout(300);
  await go(p, 'hero'); await p.click('.rg-sw-block >> nth=3 >> .rg-sw >> nth=3'); await p.click('.btn.primary.big'); await p.waitForTimeout(300); ok((await st()).set.hero.cloak === 3, 'плащ змінено');
  // спокійний вигляд і назад: герой не губиться
  await go(p, 'settings'); await p.click('.rg-game .switch >> nth=1'); await p.waitForTimeout(100); await p.click('.rg-game .switch >> nth=0'); await p.waitForFunction(() => document.querySelector('.topbar') && !document.documentElement.classList.contains('rpg')); await go(p, 'home'); ok(!await p.$('.rg-home') && await p.$('.home-hero'), 'спокійний вигляд — без гри'); ok(!await p.evaluate(() => performance.getEntriesByType('resource').some(r => /\/3d\//.test(r.name))), 'у спокійному вигляді 3D не завантажується');
  for (const r of ['rozvytok', 'profile', 'xpinfo']) { await go(p, r); ok(!/undefined|NaN|×/.test(await p.innerText('#view')), 'спокійний ' + r); }
  await go(p, 'settings'); await p.click('.rg-game .switch >> nth=0'); await p.waitForFunction(() => document.querySelector('.topbar') && document.documentElement.classList.contains('rpg')); x = await st(); ok(x.set.hero.cloak === 3 && x.set.hero.mute === true, 'герой і звук збереглись');
  // перемикач у шапці й у меню: туди й назад, фон розділу є лише у грі
  const inGame = v => p.waitForFunction(v => document.querySelector('.topbar') && document.documentElement.classList.contains('rpg') === v, v), head = () => p.evaluate(() => getComputedStyle(document.querySelector('.page-head')).backgroundImage);
  await go(p, 'breathing'); ok(/\/3d\/[was]?1[dn]\.webp/.test(await head()), 'ігрова шапка розділу: ' + await head());
  await p.click('.topbar .rg-switch'); await p.waitForTimeout(150); await inGame(false); ok(await head() === 'none', 'звичайна шапка — без картинки'); ok(/breathing/.test(p.url()), 'перемикач лишає на тій самій сторінці');
  await p.click('.hamburger'); await p.waitForTimeout(500); await p.click('.drawer .rg-switch'); await p.waitForTimeout(150); await inGame(true); x = await st(); ok(x.set.hero.cloak === 3 && !x.set.hero.calm, 'перемикач у меню повертає гру й героя');
  // копія зі зіпсованим героєм
  await p.evaluate(async () => { const f = JSON.parse(RSL.exportText()); f.data.settings[0].data.hero = { skin: 99, hair: '"><img src=x onerror=alert(1)>', path: -4, cloak: 2 }; await RSL.importData(RSL.readImport(JSON.stringify(f))); location.hash = '#/home'; }); await p.reload(); await p.waitForSelector('.rg-home .rg-3d.ready', { timeout: 25000 }); ok(await p.innerText('.rg-count') !== '', 'чужий герой не ламає');
  ok(!p.errs.length, 'гра, помилки: ' + p.errs); ok(!p.ext.length, 'гра, зовнішні: ' + p.ext); await p.context().close();
}, 'game');
part(async () => {   // анімація наживо, перехід день/ніч, звільнення пам’яті
  const p = await open({ lang: 'uk', mock: true, still: false, vp: { width: 320, height: 568 } }); await pass(p); await fill(p, seed()); await p.waitForSelector('.rg-scene.ready', { timeout: 25000 });
  const px = () => p.evaluate(() => { const c = document.querySelector('.rg-scene .rg-cv'); return c.toDataURL().length + ':' + c.toDataURL().slice(5000, 9000); }); const a = await px(); await p.waitForTimeout(700); ok(await px() !== a, 'герой рухається');
  const bg = await p.getAttribute('.rg-scene .rg-bg', 'src'); await p.click('.topbar .theme-btn, .topbar [aria-label*="тем" i]').catch(() => p.evaluate(() => document.documentElement.setAttribute('data-mode', 'dark'))); await p.waitForTimeout(200); const bg2 = await p.getAttribute('.rg-scene .rg-bg', 'src'); ok(bg !== bg2 && /n\.webp/.test(bg2), 'ніч міняє фон: ' + bg2);
  for (let i = 0; i < 6; i++) { await go(p, i % 2 ? 'home' : 'rozvytok'); await p.waitForTimeout(150); } ok(await p.$$eval('canvas.rg-cv', l => l.length) === 1, 'старі сцени прибрано');
  await p.evaluate(() => RS3D.lose()); await p.waitForTimeout(500); const z1 = await px(); await p.waitForTimeout(900); const z2 = await px(); ok(z1 !== z2 && parseInt(z2) > 30000, 'після втрати графічного контексту герой повертається: ' + parseInt(z2));
  await go(p, 'rozvytok'); await p.waitForSelector('.rg-stage.ready'); const b = await p.$('.rg-stage .rg-cv'), r = await b.boundingBox(); await p.mouse.move(r.x + 80, r.y + 100); await p.mouse.down(); await p.mouse.move(r.x + 200, r.y + 100, { steps: 4 }); await p.mouse.up(); ok(!p.errs.length, 'наживо, помилки: ' + p.errs); await p.context().close();
}, 'game');
part(async () => {   // пори року, дихання разом із героєм, звуки природи
  const p = await open({ lang: 'pl', mock: true }); await pass(p); const bg = () => p.$eval('.rg-home .rg-bg', i => i.getAttribute('src')), at = async d => { await p.clock.setFixedTime(new Date(d)); await go(p, 'home'); await p.reload(); await p.waitForSelector('.rg-quests'); return bg(); };
  ok(/^3d\/w0[dn]/.test(await at('2027-01-10T12:00:00')), 'січень — зима: ' + await bg()); ok(/^3d\/s0[dn]/.test(await at('2027-04-10T12:00:00')), 'квітень — весна'); ok(/^3d\/a0[dn]/.test(await at('2027-10-10T12:00:00')), 'жовтень — осінь'); ok(/^3d\/0[dn]/.test(await at('2027-07-10T12:00:00')), 'липень'); ok(/^3d\/w0[dn]/.test(await at('2027-12-01T12:00:00')), 'грудень — зима');
  await p.context().close();
  const q = await open({ lang: 'fr', mock: true }); await pass(q); await go(q, 'pattern?type=box'); await q.click('.wh-config .toggle-row >> nth=1 >> .switch'); await q.waitForTimeout(300); ok(await q.evaluate(async () => (await RSL.client.from('settings').select('data').maybeSingle()).data.data.hero.amb) === true, 'звуки природи ввімкнено');
  await q.click('#view .btn.primary.big'); await q.waitForSelector('.rg-breath-scene.ready', { timeout: 25000 }); await q.waitForSelector('.rg-breath-box .orb.inhale', { timeout: 15000 }); await q.waitForSelector('.rg-breath-box .orb.exhale', { timeout: 15000 }); ok(true, 'коло дихає'); await go(q, 'home');
  for (const r of ['jacobson', 'bodyscan', 'autogenic']) { await go(q, r); await q.click('#view .btn.primary.big'); await q.waitForSelector('.rg-rest .rg-rest-scene.ready', { timeout: 25000 }); ok(await q.innerText('.cold-time') !== '', r + ': таймер іде'); }
  await go(q, 'settings'); await q.click('.rg-game .switch >> nth=2'); await q.waitForTimeout(200); ok(await q.evaluate(async () => (await RSL.client.from('settings').select('data').maybeSingle()).data.data.hero.amb) === false, 'звуки вимкнено'); ok(!q.errs.length && !p.errs.length, 'спокій, помилки: ' + q.errs + p.errs); ok(!q.ext.length, 'спокій, зовнішні: ' + q.ext); await q.context().close();
}, 'saga');
part(async () => {   // супутник, тінь, відкладена справа, спорядження, табір, літопис
  const p = await open({ lang: 'en', mock: true }), S = () => p.evaluate(async () => (await RSL.client.from('settings').select('data').maybeSingle()).data.data);
  const put = async d => { await p.evaluate(async d => { const s = (await RSL.client.from('settings').select('data').maybeSingle()).data.data; for (const k in d) s[k] = Object.assign({}, s[k], d[k]); await RSL.client.from('settings').upsert({ data: s }, { onConflict: 'user_id' }); await RSL.flush(); location.hash = '#/home'; }, d); await p.reload(); await p.waitForSelector('.rg-quests'); };
  const until = f => p.waitForFunction(f, null, { timeout: 20000 });
  await pass(p); ok(/waiting by the path/.test(await p.innerText('.rg-side:not(.rg-tower)')), 'спершу на головній кличе супутник'); await p.click('.rg-side:not(.rg-tower)'); await p.waitForSelector('.rg-petpick'); await p.click('.rg-petpick .rg-chip >> nth=2'); ok((await S()).hero.pet == null, 'до підтвердження вибір не записано');
  await p.fill('#view .input', '<i>Hoot</i>'); await p.click('#view .btn.primary.big'); await p.waitForSelector('.rg-quests'); let s = await S(); ok(s.hero.pet === 2 && s.hero.petName === '<i>Hoot</i>', 'супутника збережено'); ok(!await p.$('.rg-side:not(.rg-tower)'), 'у перший день тіней ще немає');
  await go(p, 'pet'); ok(await p.innerText('.page-title') === '<i>Hoot</i>', 'імʼя супутника — текстом'); await p.click('#view .btn.primary.big'); await p.click('.rg-petpick .rg-chip >> nth=0'); await p.waitForTimeout(200); ok((await S()).hero.pet === 0, 'супутника можна змінити');
  await put({ quest: { sparks: 23 } }); await go(p, 'pet'); const item = n => p.locator('.rg-sheet .rg-line').nth(n).locator('.btn'); await item(2).click(); await p.waitForTimeout(200); ok(!(await S()).saga?.own, 'на шапку іскор бракує — нічого не списано'); await item(0).click(); await p.waitForFunction(() => document.querySelector('.rg-sheet [aria-pressed=true]')); s = await S(); ok(s.saga.own === 1 && s.saga.spent === 8 && s.hero.petWear[0] === 0, 'дзвіночок куплено й одягнено');
  await item(1).click(); await p.waitForFunction(() => document.querySelectorAll('.rg-sheet [aria-pressed]').length === 2); s = await S(); ok(s.saga.own === 3 && s.saga.spent === 23 && s.hero.petWear[0] === 1, 'шарф замінив дзвіночок'); await item(1).click(); await p.waitForTimeout(300); s = await S(); ok(s.hero.petWear[0] === -1 && s.saga.own === 3 && s.saga.spent === 23, 'зняте лишається своїм');
  await go(p, 'home'); await p.reload(); await p.waitForSelector('.rg-say.on'); const l1 = await p.innerText('.rg-say'); ok(l1.length > 5, 'супутник вітається сам'); await p.click('.rg-petbtn'); const l2 = await p.innerText('.rg-say'); ok(l2.length > 5 && l2 !== l1 && await p.evaluate(() => /^#\/?(home)?$/.test(location.hash)), 'дотик — інший рядок, сторінка та сама');
  await go(p, 'rozvytok'); await p.waitForSelector('.rg-stage.ready', { timeout: 25000 }); await p.click('.rg-share'); await p.waitForSelector('.rg-poster', { timeout: 25000 }); ok(await p.$eval('.rg-poster', async i => { await i.decode(); return i.naturalWidth === 1080 && i.naturalHeight === 1350; }), 'картка героя 1080×1350'); await p.click('.rg-story .btn.primary'); await p.waitForFunction(() => __shared.length === 1); ok(await p.evaluate(() => /hero\.jpg$/.test(__shared[0].files[0]) && __shared[0].body.startsWith('/9j/')), 'картка йде в системне «Поділитися»');
  await put({ quest: { sparks: 0 }, saga: { own: 0, spent: 0 } });
  await p.evaluate(async () => { await RSL.client.from('sessions').insert({ type: 'exercise', duration_seconds: 900, details: { exercise: 'run' } }); await RSL.client.from('water_intake').insert({ day: new Date().toLocaleDateString('sv'), ml: 250 }); }); await put({ quest: { ids: ['move', 'walk', 'water'], n: 0, sparks: 8, d: await p.evaluate(() => new Date().toLocaleDateString('sv')) } });
  s = await S(); ok(s.quest.n === 3 && s.quest.sparks === 11 && s.saga.l === 3, 'три квести — три іскри й три світла: ' + JSON.stringify([s.quest, s.saga])); await go(p, 'home'); s = await S(); ok(s.saga.l === 3 && s.quest.sparks === 11, 'повторне відкриття нічого не додає');
  ok(/The Later/.test(await p.innerText('.rg-side:not(.rg-tower)')) && /3/.test(await p.innerText('.rg-side:not(.rg-tower) small')), 'картка тіні на головній'); await p.click('.rg-side:not(.rg-tower)'); await p.waitForSelector('.rg-duel.ready', { timeout: 25000 }); await p.click('.rg-center .btn.primary'); await until(() => /3 \/ 9/.test(document.querySelector('.rg-center').innerText)); s = await S(); ok(s.saga.u === 3 && s.saga.l === 0 && s.saga.i === 0, 'світло надіслано: ' + JSON.stringify(s.saga));
  await p.fill('.rg-deed .input', '  <b>Call</b>  '); await p.click('.rg-deed .btn'); await p.waitForSelector('.rg-deed-t'); ok(await p.innerText('.rg-deed-t') === '<b>Call</b>', 'справа — текстом'); await p.click('.rg-deed .btn.primary'); await p.waitForSelector('.rg-deed .input'); s = await S(); ok(s.saga.l === 3 && !s.saga.deed, 'зроблена справа дає +3');
  await p.fill('.rg-deed .input', 'x'); await p.click('.rg-deed .btn'); await p.click('.rg-deed .btn.primary'); await p.waitForSelector('.rg-deed .input'); ok((await S()).saga.l === 3, 'друга того ж дня світла не додає');
  await put({ saga: { l: 10 } }); await go(p, 'shadow'); await p.waitForSelector('.rg-duel.ready', { timeout: 25000 }); await p.click('.rg-center .btn.primary'); await p.waitForTimeout(150); s = await S(); ok(s.saga.i === 1 && s.saga.l === 4 && s.saga.u === 0, 'перемогу записано одразу, зайве світло лишилось: ' + JSON.stringify(s.saga));
  await p.waitForSelector('.rg-won', { timeout: 25000 }); await p.click('.rg-story .btn.primary'); await p.waitForSelector('.rg-items'); s = await S(); ok(s.hero.gear[0] === 0, 'вінок вдягнуто'); ok(await p.$$eval('.rg-item', l => l.length) === 10 && await p.$$eval('.rg-item.lock', l => l.length) === 9, 'десять речей, одна відкрита');
  await p.click('.rg-item >> nth=4'); await p.waitForTimeout(100); ok((await S()).hero.gear[1] === -1, 'закриту річ не вдягнути'); await p.click('.rg-item >> nth=0'); await p.waitForTimeout(200); ok((await S()).hero.gear[0] === -1, 'річ можна зняти');
  await go(p, 'shadow'); ok(!await p.$('.rg-deed') && /another day/.test(await p.innerText('#view')), 'наступна тінь — іншого дня'); await go(p, 'home'); ok(!await p.$('.rg-side:not(.rg-tower)'), 'на головній сьогодні вільно');
  await go(p, 'camp'); await p.click('.rg-camp ~ * .btn, .rg-sheet .btn >> nth=1'); ok((await S()).saga.camp === 0, 'без іскор не купити'); await p.click('.rg-sheet .btn.primary'); await p.waitForSelector('.rg-own'); s = await S(); ok(s.saga.camp === 1 && s.saga.spent === 10, 'намет за 10 іскор'); ok(/Sparks: 1$/.test((await p.innerText('.page-sub')).trim()), 'залишок іскор: ' + await p.innerText('.page-sub')); ok(await p.$$eval('.rg-camp .rg-bg', l => l.length) === 2, 'намет видно в таборі');
  await go(p, 'chronicle'); ok(await p.$$eval('.rg-medal', l => l.length) === 6, 'шість відзнак'); await p.click('.card .btn.ghost'); ok(await p.$$eval('.rg-medal', l => l.length) === 16, 'усі відзнаки'); ok(await p.$$eval('.rg-shade.on', l => l.length) === 1, 'одна розсіяна тінь');
  await go(p, 'lands'); ok(await p.$$eval('.rg-land.lock', l => l.length) === 5, 'далекі землі ще закриті'); await go(p, 'land?id=3'); await p.waitForSelector('.rg-land'); ok(true, 'у закриту землю не потрапити й адресою'); await go(p, 'finds'); ok(/distant lands/i.test(await p.innerText('#view')), 'знахідки: порожній стан веде до земель');
  // бос: після двох тіней, кольори вертаються поступово, перемога відкриває землю
  await put({ saga: { i: 2, l: 5, u: 0, d: '' } }); ok(/Old Dozer/.test(await p.innerText('.rg-side:not(.rg-tower)')), 'бос на головній'); await go(p, 'shadow'); await p.waitForSelector('.rg-duel.ready', { timeout: 25000 }); ok(/Mushroom Grove/.test(await p.innerText('.rg-center')), 'нагорода боса відома наперед'); await p.click('.rg-center .btn.primary'); await until(() => /5 \/ 12/.test(document.querySelector('.rg-center').innerText)); s = await S(); ok(s.saga.bu === 5 && s.saga.b === 0 && s.saga.i === 2 && s.saga.u === 0, 'світло босові: ' + JSON.stringify(s.saga));
  await put({ saga: { l: 9 } }); await go(p, 'shadow'); await p.waitForSelector('.rg-duel.ready', { timeout: 25000 }); await p.click('.rg-center .btn.primary'); await p.waitForTimeout(150); s = await S(); ok(s.saga.b === 1 && s.saga.bu === 0 && s.saga.l === 2 && s.saga.i === 2, 'боса заспокоєно, тіні не зачеплено: ' + JSON.stringify(s.saga)); await p.waitForSelector('.rg-land-pic', { timeout: 25000 }); await p.click('.rg-story .btn.primary'); await p.waitForSelector('.rg-tale'); ok(await p.innerText('.page-title') === 'Mushroom Grove', 'земля відкрита');
  await p.waitForSelector('.rg-duel.ready', { timeout: 25000 }); await p.click('#view .btn.big'); await p.waitForSelector('.rg-quests'); ok((await S()).saga.land === 0 && /Mushroom Grove/.test(await p.innerText('.rg-home')), 'герой зупинився в гаю'); await p.waitForSelector('.rg-story'); s = await S(); ok(s.saga.find === 1 && s.saga.fd, 'три квести в далекій землі — знахідка'); await p.click('.rg-story .btn.primary'); await go(p, 'home'); await p.waitForTimeout(300); ok((await S()).saga.find === 1 && !await p.$('.rg-story'), 'одна на день');
  await put({ saga: { find: 3, fd: '', bonus: 0 } }); await p.waitForSelector('.rg-story'); s = await S(); ok(s.saga.find === 7 && s.saga.bonus === 10, 'повний набір — десять іскор: ' + JSON.stringify(s.saga)); await p.click('.rg-story .btn.primary'); await go(p, 'finds'); ok(await p.$$eval('.rg-line:not(.rg-unk)', l => l.length) === 3, 'три знахідки'); await go(p, 'land?id=0'); await p.click('.rg-friend .rg-petbtn'); await p.waitForSelector('.rg-friend .rg-say.on'); ok(/Roots/.test(await p.innerText('.rg-friend .rg-say')), 'друг говорить'); await p.click('.rg-sheet .btn'); await p.waitForSelector('.rg-taleb'); ok(await p.$$eval('.rg-taleb p', l => l.length) === 4, 'казка за повний набір'); await p.click('.rg-taleb .btn'); await p.click('#view .btn.big'); await p.waitForTimeout(300); ok((await S()).saga.land === -1, 'повернення на шлях');
  await put({ saga: { i: 10, l: 40, d: '', b: 5, bonus: 0 } }); await go(p, 'shadow'); await p.waitForSelector('.rg-duel.ready', { timeout: 25000 }); await p.click('.rg-center .btn.primary'); await p.waitForTimeout(150); s = await S(); ok(s.saga.i === 11 && s.saga.bonus === 5 && s.saga.l === 25, 'після всіх речей — іскри: ' + JSON.stringify(s.saga)); await p.waitForSelector('.rg-won', { timeout: 25000 }); await p.click('.rg-story .btn.primary');
  // копії: стара без гри нічого не забирає, зіпсована не ламає
  await p.evaluate(async () => { const f = JSON.parse(RSL.exportText()); delete f.data.settings[0].data.saga; delete f.data.settings[0].data.quest; await RSL.importData(RSL.readImport(JSON.stringify(f))); }); s = await S(); ok(s.saga.i === 11 && s.quest.sparks === 11, 'стара копія лишає здобуте');
  await put({ saga: { i: 'x', l: -5, u: 1e9, d: '<b>', deed: { a: 1 }, camp: 1e9, spent: 'no', b: 77, bu: -4, land: 'x', find: 1e12, fd: 5 }, hero: { gear: [3, 'a', 99, 6], petWear: [2, 'x'], pet: 77, petName: {} } }); for (const r of ['home', 'rozvytok', 'gear', 'pet', 'shadow', 'camp', 'chronicle', 'lands', 'land?id=4', 'land?id=<b>', 'finds']) { await go(p, r); ok(!/undefined|NaN|\[object/.test(await p.innerText('#view')), 'зіпсована гра: ' + r); }
  ok(!p.errs.length, 'частина 2, помилки: ' + p.errs); ok(!p.ext.length, 'частина 2, зовнішні: ' + p.ext); await p.context().close();
}, 'saga');
part(async () => {   // телефон без WebGL: лишаються малюнки
  const p = await open({ lang: 'de', flat: true }); await pass(p); await p.waitForSelector('.rg-scene .rg-flat svg'); await go(p, 'rozvytok'); await p.waitForSelector('.rg-stage .rg-flat svg'); await go(p, 'map'); ok(await p.$('.pin svg'), 'без 3D — фішка малюнком'); for (const r of ['gear', 'pet', 'shadow', 'camp', 'chronicle']) { await go(p, r); ok(await p.$('#view .rg-flat, #view .rg-shade svg'), 'без 3D: ' + r); if (r === 'gear') ok(await p.$('.locked svg'), 'без 3D — силует малюнком'); } ok(!p.errs.length, 'без 3D, помилки: ' + p.errs); ok(!await p.evaluate(() => performance.getEntriesByType('resource').some(r => /hero\.(js|bin)/.test(r.name))), 'без 3D — зайвого не вантажить'); await p.context().close();
}, 'game');
part(async () => { const p = await open({ lang: 'pl' }); await pass(p, true); ok(!await p.$('.rg-home') && !await p.$('.rg-story'), 'від гри можна відмовитись одразу'); await p.reload(); await p.waitForSelector('.topbar'); ok(!await p.$('.rg-create'), 'і не питає знову'); ok(!p.errs.length, 'спокійний, помилки: ' + p.errs); await p.context().close(); }, 'game');
/* файл записів для симулятора в CI */
if (process.argv.includes('--fixture')) part(async () => {
  const p = await open({ lang: 'en', mock: true, flat: true }); await pass(p); await fill(p, seed()); await p.evaluate(() => RSL.flush());
  fs.writeFileSync(path.join(here, 'fixture.json'), await p.evaluate(() => Object.values(JSON.parse(sessionStorage.getItem('__fs'))).sort((a, b) => JSON.parse(b).seq - JSON.parse(a).seq)[0])); await p.context().close();
});
part(async () => {   // ігри біля вогнища: кожна загадка має розвʼязок і проходиться дотиком
  const G = new Function('T7', '__rgPage', 'M', fs.readFileSync(path.join(here, '../src/games.js'), 'utf8') + ';return { __rgSky, __rgStreamMake, __rgWet, __rgTurn };')(() => '', () => {}, {});
  const euler = i => { const E = G.__rgSky[i][2].split(' '), n = G.__rgSky[i][1].split(' ').length, go = (at, used, w) => { if (w.length === E.length + 1) return w; for (let e = 0; e < E.length; e++) if (!used[e] && E[e].includes(at)) { const to = +(E[e][0] == at ? E[e][1] : E[e][0]); used[e] = 1; const r = go(to, used, [...w, to]); if (r) return r; used[e] = 0; } return null; }; for (let a = 0; a < n; a++) { const r = go(a, E.map(() => 0), [a]); if (r) return r; } return null; };
  ok(G.__rgSky.length === 15 && G.__rgSky.every((x, i) => euler(i) && new Set(x[2].split(' ').map(e => [...e].sort().join(''))).size === x[2].split(' ').length), 'усі сузірʼя проводяться одним рухом');
  let st = 0; for (let l = 0; l < 400; l++) { const g = G.__rgStreamMake(l); if (!g.full || G.__rgWet({ ...g, m: g.sol }).includes(0)) st++; } ok(!st, '400 струмків мають розвʼязок');
  const p = await open({ lang: 'en', mock: true }), S = () => p.evaluate(async () => (await RSL.client.from('settings').select('data').maybeSingle()).data.data); await pass(p); await fill(p, seed());
  await go(p, 'games'); ok(await p.$$eval('.rg-sheet .rg-line', l => l.length) === 3 && !await p.$('.rg-sky'), 'три гри, небо ще порожнє'); await go(p, 'game?id=stars'); await p.waitForSelector('.rg-stars');
  for (const k of euler(0)) await p.locator('.rg-stars g').nth(k).click({ force: true }); await p.waitForSelector('.rg-fin'); let s = await S(); ok(s.saga.ps === 1 && s.saga.bonus === 1 && /Leaf/.test(await p.innerText('.rg-fin')) && /\+1/.test(await p.innerText('.rg-fin')), 'сузірʼя складено, перша іскра');
  await p.click('.rg-fin .btn'); for (const k of [0, 1]) { await p.locator('.rg-stars g').nth(k).focus(); await p.keyboard.press('Enter'); } ok(await p.$$eval('.rg-stars line.on', l => l.length) === 1, 'сузірʼя з клавіатури'); for (let i = 0; i < 2; i++) { await p.click('.rg-play .btn.ghost'); await p.locator('.rg-stars g').nth(0).click({ force: true }); await p.locator('.rg-stars g').nth(1).click({ force: true }); } await p.click('.rg-play .btn.ghost'); ok(await p.$$eval('.rg-stars .tip', l => l.length) >= 1, 'після двох спроб — підказка, звідки почати');
  await go(p, 'game?id=stream'); await p.waitForSelector('.rg-pipes'); const g = G.__rgStreamMake(0); for (let c = 0; c < g.m.length; c++) { let x = g.m[c]; while (x !== g.sol[c] && !await p.$('.rg-fin')) { await p.locator('.rg-pipes button').nth(c).click(); x = G.__rgTurn(x); } } await p.waitForSelector('.rg-fin'); s = await S(); ok(s.saga.pw === 1 && s.saga.bonus === 1, 'струмок зібрано, друга розгадка дня без іскри');
  await p.click('.rg-fin .btn'); await p.waitForFunction(() => /2/.test(document.querySelector('.rg-play h2').innerText)); ok(true, 'наступний струмок');
  await go(p, 'game?id=pairs'); await p.waitForSelector('.rg-cards'); const ks = await p.$$eval('.rg-flip', l => l.map(b => b.dataset.k)); ok(ks.length === 16, 'шістнадцять карток'); for (const k of new Set(ks)) for (let i = 0; i < 16; i++) if (ks[i] === k) await p.locator('.rg-flip').nth(i).click(); await p.waitForSelector('.rg-fin'); ok((await S()).saga.pm === 1, 'пари знайдено');
  await go(p, 'games'); ok(await p.$$eval('.rg-sky button', l => l.length) === 1, 'сузірʼя на небі'); await go(p, 'game?id=nope'); await p.waitForSelector('.rg-sheet'); ok(true, 'невідома гра повертає до списку'); ok(!p.errs.length, 'ігри, помилки: ' + p.errs); await p.context().close();
}, 'game');
part(async () => {   // похід до Вежі: суперники, загадки, перемога, поразка
  const src = fs.readFileSync(path.join(here, '../src/fight.js'), 'utf8'), load = (k, gear = -1) => new Function('T7', '__rgPage', '__rgGear', '__rgFinds', 'M', src + ';return { __rgFoes, __rgFoe, __rgMight, __rgRiddle };')((...a) => a[k], () => {}, () => Array(4).fill(gear), Array.from({ length: 15 }, (_, i) => ['i' + i]), { heart: 1, shield: 1 });
  ok([0, 1, 2, 3, 4, 5, 6].every(k => { const F = load(k); return F.__rgFoes.length === 30 && new Set(F.__rgFoes.map(f => f[5]())).size === 30 && F.__rgFoes.every(f => f[5]() && /^[AHGR]+$/.test(f[3]) && /A|H/.test(f[3]) && ['hit', 'mind'].includes(f[2])); }), '30 різних суперників сімома мовами');
  const F = load(0); let wrong = 0; for (let n = 0; n < 6000; n++) { const q = F.__rgRiddle(n % 60, n % 13, Math.random), grid = !!q.grid; if (!(q.right >= 0 && q.right < q.opt.length) || q.opt.length < 2 || !grid && new Set(q.opt).size !== q.opt.length) wrong++; else if (/×/.test(q.opt[0])) { const v = q.opt.map(x => eval(x.replace('×', '*'))); if (v[q.right] !== Math.max(...v)) wrong++; } } ok(!wrong, '6000 загадок мають одну правильну відповідь: ' + wrong);
  const far = (lvl, gear) => { const G = load(0, gear), H = G.__rgMight({ will: { level: lvl }, branches: ['calm', 'exercise', 'knowledge', 'craft'].map(id => ({ id, level: Math.max(1, Math.round(lvl * .7)) })) }); let i = 0; for (; i < 90; i++) { const f = G.__rgFoe(i); let hp = H.hp, e = f.hp, en = 0, t = 0; while (hp > 0 && e > 0 && t < 80) { const p = f.p[t % f.p.length], burst = en >= 3; if (p === 'H' && !burst) { hp = Math.min(H.hp, hp + H.guard) - f.atk * .54; en++; t++; continue; } e -= burst ? H.burst * 1.5 : (f.weak === 'hit' ? H.hit * 1.1 : H.mind * 1.2) * 1.35 * (p === 'G' ? .5 : 1); en = burst ? 0 : en + 1; if (e <= 0) break; if (!burst) { if (p === 'R') e = Math.min(f.hp, e + f.hp * .08); else if (p !== 'G') hp -= f.atk * (p === 'H' ? 1.8 : 1) * .6; } t++; } if (e > 0) break; } return i; }, a = far(1, -1), b = far(5, 0), c = far(14, 0); ok(a >= 4 && a < 15 && b > a && b < 30 && c >= 30, 'прокачка веде далі: ' + [a, b, c]);
}, 'fight');
const duel = async run => {   // сам бій — без 3D, щоб не чекати на програмний WebGL; 3D-бій проходить webkit.mjs
  const p = await open({ lang: 'en', mock: true, flat: true }), S = () => p.evaluate(async () => (await RSL.client.from('settings').select('data').maybeSingle()).data.data), put = async w => { await p.evaluate(async w => { const s = (await RSL.client.from('settings').select('data').maybeSingle()).data.data; s.saga = { ...s.saga, bonus: 0, b: 1, ...(typeof w === 'object' ? w : { w }) }; await RSL.client.from('settings').upsert({ data: s }, { onConflict: 'user_id' }); await RSL.flush(); }, w); await p.reload(); await p.waitForSelector('.topbar'); };
  const play = async kinds => { for (let n = 0; n < 60 && !await p.$('.rg-fin'); n++) { await p.waitForSelector('.rg-moves, .rg-fin'); if (await p.$('.rg-fin')) break; const burst = kinds.length > 1 && await p.$('.rg-move.burst:enabled'); await (burst || await p.$('.rg-move.' + kinds[n % kinds.length])).click(); for (;;) { const h = await p.waitForSelector('.rg-moves, .rg-fin, .rg-time:not(.good):not(.best):not(.miss), .rg-opt:enabled', { timeout: 20000 }), c = await h.evaluate(e => e.className); if (/rg-moves|rg-fin/.test(c)) break; await h.click({ force: true, timeout: 1500 }).catch(() => {}); await p.waitForTimeout(450); } } await p.waitForSelector('.rg-fin', { timeout: 25000 }); return p.innerText('.rg-fin'); };
  await pass(p); await fill(p, seed()); await run(p, S, put, play); ok(!p.errs.length && !p.ext.length, 'похід, помилки: ' + p.errs + p.ext); await p.context().close();
};
part(() => duel(async (p, S, put, play) => {
  await put(0); await go(p, 'rozvytok'); await p.click('.rg-tower'); await p.waitForSelector('.modal-overlay .rg-story'); ok(/Tower/.test(await p.innerText('.modal-overlay')), 'історія походу'); await p.click('.modal-overlay .btn.primary');
  ok(/Prickler/.test(await p.innerText('#view')) && /\+3 sparks/.test(await p.innerText('#view')), 'суперник і нагорода відомі наперед'); await p.click('.rg-center .btn.primary'); await p.waitForSelector('.rg-moves'); ok(await p.$('.rg-move.mind.weak') && await p.$('.rg-move.burst:disabled') && /Attack 7/.test(await p.innerText('.rg-plan')), 'слабке місце й намір видно');
  ok(/Victory/.test(await play(['mind', 'hit'])), 'перемога'); let s = await S(); ok(s.saga.w === 1 && s.saga.bonus === 3, 'перемогу записано: ' + JSON.stringify([s.saga.w, s.saga.bonus])); await p.click('.rg-fin .btn.primary'); await p.waitForSelector('.rg-center'); ok(/Jellyblob/.test(await p.innerText('#view')), 'наступний суперник');
  await go(p, 'fight?id=9'); await p.waitForSelector('.rg-center'); ok(!await p.$('.rg-moves'), 'уперед не перескочити й адресою'); await go(p, 'fight?id=0'); await p.waitForSelector('.rg-moves'); await p.click('.rg-panel .btn.ghost'); await p.click('.rg-panel .rg-line'); await p.waitForSelector('.rg-moves'); ok(!await p.$('.rg-panel .btn.ghost'), 'друг допомагає раз за бій'); await play(['hit']); s = await S(); ok(s.saga.w === 1 && s.saga.bonus === 3, 'повторний бій іскор не додає');
}), 'fight');
part(() => duel(async (p, S, put, play) => {
  await put(150); await go(p, 'fight'); await p.waitForSelector('.rg-moves'); ok(/Time to fall back/.test(await play(['hit'])), 'поразка'); let s = await S(); ok(s.saga.w === 150 && s.saga.bonus === 0, 'поразка нічого не забирає'); await p.click('.rg-fin .btn.primary'); await p.waitForSelector('.rg-moves'); ok(true, 'можна одразу ще раз');
  await go(p, 'tower'); ok(/night watch/i.test(await p.innerText('#view')) && await p.$$eval('#view .rg-sheet:last-child .rg-line', l => l.length) === 4, 'після фіналу — варта'); await p.click('#view .rg-sheet:last-child .btn'); ok(await p.$$eval('#view .rg-sheet:last-child .rg-line', l => l.length) === 30, 'усі переможені');
  await put('<b>'); await go(p, 'tower'); await go(p, 'fight?id=x'); await p.waitForSelector('.rg-moves'); ok(true, 'зіпсований поступ не ламає');
}), 'fight');
part(() => duel(async (p, S, put, play) => {   // підземелля: двері, реліквії, продовження, страж, поразка
  const src = ['fight.js', 'depths.js'].map(f => fs.readFileSync(path.join(here, '../src/' + f), 'utf8')).join('\n'), load = k => new Function('T7', '__rgPage', '__rgGear', 'M', 'X', '__rgFinds', '__rg', src + ';function __rgInt(v, m) { v = Math.round(+v); return v >= 0 && v <= m ? v : 0; };return { __rgTechs, __rgTwists, __rgDepths, __rgRelics, __rgDoors, __rgOffer, __rgDaily, __rgRunClean };')((...a) => a[k], () => {}, () => [], { heart: 1, shield: 1 }, () => '2026-12-25', [], { saga: { w: 7 } });
  ok([0, 1, 2, 3, 4, 5, 6].every(k => { const G = load(k), u = l => new Set(l).size === l.length && l.every(Boolean); return u(G.__rgTechs.map(x => x.n())) && u(G.__rgTechs.map(x => x.d())) && u(G.__rgTwists.map(x => x[3]())) && u(G.__rgDepths.map(x => x[3]())) && u(G.__rgRelics.map(x => x[1]())) && u(G.__rgRelics.map(x => x[2]())) && G.__rgDaily().t; }), 'прийоми, реліквії, підземелля — сімома мовами');
  const G = load(0); let w = 0; for (let n = 1; n < 400; n++) for (let d = 0; d < 5; d++) for (let k = 0; k < 7; k++) { const run = { d, k, hp: 9, r: [n % 9], n }, D = G.__rgDoors(run), O = G.__rgOffer(run); if (D.length !== (k === 6 ? 1 : k % 2 ? 3 : 2) || k < 6 && k % 2 === 0 && D[0].f.name === D[1].f.name || O.length !== 3 || new Set(O).size !== 3 || O.includes(n % 9)) w++; } ok(!w, 'двері й реліквії завжди різні: ' + w);
  ok(!G.__rgRunClean('x') && !G.__rgRunClean({ hp: -1 }) && G.__rgRunClean({ hp: 5, d: 99, k: 'x', r: [1, 1, 77, 'a'], n: 1e99 }).r.length === 1, 'зіпсований спуск відкидається');
  await put({ w: 3, run: null, dc: 0 }); await go(p, 'depths'); ok(await p.$$eval('.rg-sheet .rg-line:enabled', l => l.length) === 1 && /\+10 sparks/.test(await p.innerText('.rg-sheet')), 'перше підземелля відкрите, нагорода відома'); await p.click('.rg-sheet .rg-line:enabled'); await p.waitForSelector('.rg-hpc'); ok(await p.$$eval('.rg-sheet .rg-line', l => l.length) === 2 && /Weak to/.test(await p.innerText('.rg-sheet')), 'за дверима — видно хто');
  await p.click('.rg-sheet .rg-line'); await p.waitForSelector('.rg-moves'); ok(/Victory/.test(await play(['mind', 'hit'])), 'перша кімната'); await p.reload(); await p.waitForSelector('.topbar'); await go(p, 'run'); await p.waitForSelector('.rg-sheet'); ok(/Choose a relic/.test(await p.innerText('.rg-sheet')) && await p.$$eval('.rg-sheet .rg-line', l => l.length) === 3, 'реліквія чекає й після перезапуску'); await p.click('.rg-sheet .rg-line'); await p.waitForFunction(() => /Room 2/.test(document.querySelector('#view').innerText)); let s = await S(); ok(s.saga.run.k === 1 && s.saga.run.r.length === 1 && await p.$$eval('.rg-bag span[role=img]', l => l.length) === 1, 'реліквія з тобою');
  await p.click('.rg-sheet .rg-line >> nth=2'); await p.waitForFunction(() => /Room 3/.test(document.querySelector('#view').innerText)); ok(true, 'привал'); s = await S();
  await put({ run: { d: 0, k: 1, hp: 20, r: [], n: 5 } }); await go(p, 'run'); await p.click('.rg-sheet .rg-line >> nth=1'); for (let n = 0; n < 3; n++) { await p.waitForFunction(n => document.querySelector('.rg-sheet .rg-count')?.innerText.startsWith(n + 1 + ' /'), n); await p.locator('.rg-opt').first().click(); await p.waitForTimeout(750); } await p.waitForFunction(() => /\d \/ 3|Choose a relic/.test(document.querySelector('.rg-sheet').innerText)); ok((await S()).saga.run, 'кімната загадок');
  await put({ run: { d: 0, k: 6, hp: 58, r: [0, 1, 2, 4, 8], n: 5 }, dc: 0 }); await go(p, 'run'); ok(/Old Root/.test(await p.innerText('.rg-sheet')), 'страж'); await p.click('.rg-sheet .rg-line'); await p.waitForSelector('.rg-moves'); ok(/cleared/i.test(await play(['mind', 'hit'])), 'стража подолано'); s = await S(); ok(s.saga.dc === 1 && !s.saga.run && s.saga.bonus === 10, 'нагорода за підземелля: ' + JSON.stringify([s.saga.dc, s.saga.bonus]));
}), 'fight');
part(() => duel(async (p, S, put, play) => {   // поразка в підземеллі, виклик дня, прийоми
  await put({ w: 28, run: { d: 4, k: 0, hp: 5, r: [], n: 9 }, dc: 0 }); await go(p, 'run'); await p.click('.rg-sheet .rg-line'); await p.waitForSelector('.rg-moves'); ok(/Rooms cleared: 0/.test(await play(['hit'])), 'спуск закінчено'); let s = await S(); ok(!s.saga.run && s.saga.bonus === 0 && s.saga.w === 28, 'поразка нічого не забирає');
  await put({ w: 6, tq: 0 }); await go(p, 'tech'); ok(await p.$$eval('.rg-line:enabled', l => l.length) === 3 && await p.$$eval('.rg-line', l => l.length) === 11, 'прийоми з походу'); await p.click('.rg-line >> nth=2'); await p.waitForFunction(() => document.querySelectorAll('.rg-line')[2].getAttribute('aria-pressed') === 'true'); ok((await S()).saga.tq === 2, 'прийом обрано'); await go(p, 'fight'); await p.waitForSelector('.rg-moves'); ok(/Stone Shield/.test(await p.innerText('.rg-move.burst')), 'прийом у бою');
  await put({ w: 1, ch: '' }); await go(p, 'daily'); ok(/\+2 sparks/.test(await p.innerText('#view')), 'виклик дня'); await p.click('.rg-center .btn.primary'); await p.waitForSelector('.rg-moves'); const kinds = await p.$$eval('.rg-move.hit:enabled, .rg-move.mind:enabled', l => l.map(b => b.classList.contains('hit') ? 'hit' : 'mind')); const res = await play(kinds); s = await S(); ok(/complete/.test(res) ? s.saga.bonus === 2 && s.saga.ch : s.saga.bonus === 0 && !s.saga.ch, 'виклик: ' + res.slice(0, 40));
  await put({ w: 9, run: { d: 'x', hp: '<b>' }, tq: 99, dc: -4, ch: 5 }); for (const r of ['tower', 'depths', 'run', 'tech', 'daily']) await go(p, r); ok(true, 'зіпсовані записи не ламають');
}), 'fight');
/* 6. знімки для перегляду */
if (shots) {
  fs.mkdirSync(path.join(here, 'shots'), { recursive: true });
  for (const [lang, dark] of [['uk', false], ['en', true]]) part(async () => {
    const p = await open({ lang, dark, mock: true }); await p.screenshot({ path: path.join(here, `shots/${lang}-gate.png`), fullPage: true }); await pass(p); await fill(p, seed());
    for (const r of ['home', 'breathing', 'pattern?type=box', 'antistress', 'exercises', 'rozvytok', 'map', 'hero', 'branch?id=calm', 'habits', 'tasks', 'calendar', 'analytics', 'settings', 'privacy', 'water', 'books', 'yoga', 'xpinfo', 'support']) { await go(p, r); await p.waitForTimeout(900); await p.screenshot({ path: path.join(here, `shots/${lang}-${r.replace(/\W+/g, '-')}.png`), fullPage: true }); }
    await go(p, 'home'); await p.click('.hamburger'); await p.waitForTimeout(600); await p.screenshot({ path: path.join(here, `shots/${lang}-menu.png`) }); await p.context().close();
  });
}
await Promise.all(parts);
await browser.close(); srv.close();
console.log(`${bad ? 'Є ЗБОЇ' : 'УСЕ ГАРАЗД'}: ${good} перевірок пройдено, ${bad} збоїв`);
process.exit(bad ? 1 : 0);

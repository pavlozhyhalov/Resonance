// Перевірка застосунку iOS у Chromium: node test/run.mjs [--shots]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { forbidden } from '../src/patches.mjs';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const here = path.dirname(new URL(import.meta.url).pathname), www = path.join(here, '../www');
const shots = process.argv.includes('--shots');
const LANGS = ['uk', 'ru', 'en', 'pl', 'es', 'fr', 'de'];
const ROUTES = ['home', 'breathing', 'pattern?type=box', 'pattern?type=r478', 'pattern?type=coherent', 'antistress', 'jacobson', 'grounding', 'bodyscan', 'autogenic',
  'exercises', 'exrun?type=plank', 'exrun?type=sideplank', 'exrun?type=wallsit', 'exrun?type=backbend', 'exrun?type=hang', 'yoga', 'cardio', 'strength',
  'exrun?type=run', 'exrun?type=jumprope', 'exrun?type=cycling', 'exrun?type=hiit', 'exrun?type=walk', 'exrun?type=pushups', 'exrun?type=squats', 'exrun?type=pullups', 'exrun?type=lunges', 'exrun?type=weights',
  'books', 'languages', 'craft', 'water', 'habits', 'tasks', 'calendar', 'analytics', 'rozvytok', 'branch?id=breath', 'branch?id=exercise', 'branch?id=calm', 'branch?id=knowledge',
  'xpinfo', 'skilltree', 'classtree', 'profile', 'settings', 'safety', 'privacy', 'support', 'about', 'daynote'];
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
const browser = await pw.chromium.launch();

// Capacitor у пам'яті: файли й сповіщення, як на iPhone
const native = () => {
  const load = () => JSON.parse(sessionStorage.getItem('__fs') || '{}'), save = f => sessionStorage.setItem('__fs', JSON.stringify(f));
  window.__ln = { perm: window.__perm || 'prompt', list: [] }; window.__shared = [];
  window.Capacitor = { isNativePlatform: () => true, Plugins: {
    Filesystem: {
      async readdir({ path }) { const n = Object.keys(load()).filter(k => k.startsWith(path + '/')); if (!n.length) throw new Error('does not exist'); return { files: n.map(k => ({ name: k.slice(path.length + 1) })) }; },
      async readFile({ path }) { if (window.__failRead) throw new Error('locked'); const f = load(); if (!(path in f)) throw new Error('does not exist'); return { data: f[path] }; },
      async writeFile({ path, data }) { if (window.__failWrite) throw new Error('no space'); const f = load(); f[path] = data; save(f); return { uri: 'file:///' + path }; },
      async deleteFile({ path }) { const f = load(); delete f[path]; save(f); }, async rmdir({ path }) { const f = load(); Object.keys(f).filter(k => k.startsWith(path)).forEach(k => delete f[k]); save(f); }
    },
    Share: { async share(o) { window.__shared.push({ ...o, body: load()[o.files[0].replace('file:///', '')] }); } },
    LocalNotifications: { async checkPermissions() { return { display: __ln.perm }; }, async requestPermissions() { __ln.perm = window.__grant === false ? 'denied' : 'granted'; return { display: __ln.perm }; },
      async cancel() { __ln.list = []; }, async schedule({ notifications }) { __ln.list = notifications; } }
  } };
};
const day = n => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function seed(names = {}) {   // правдоподібний місяць користування
  const N = { habit: 'Coffee', good: 'Walk', book: 'Atomic Habits', author: 'James Clear', lang: 'Español', craft: 'CAD', name: 'Alex', ...names };
  let id = 1; const s = [], hd = [], dr = [], w = [];
  for (let i = 27; i >= 0; i--) {
    if (i === 19) continue;
    const at = h => { const d = day(i); d.setHours(h, 10, 0, 0); return d.toISOString(); };
    s.push({ id: id++, type: 'wimhof', duration_seconds: 300 + (i % 4) * 60, started_at: at(7), details: { practice: ['coherent', 'box', 'r478'][i % 3], partial: false } });
    if (i % 2) s.push({ id: id++, type: 'exercise', duration_seconds: 60 + i * 5, started_at: at(8), details: { practice: 'plank', title: 'Планка', group: 'static' } });
    if (i % 3 === 0) s.push({ id: id++, type: 'exercise', duration_seconds: 1800, started_at: at(17), details: { practice: 'run', title: 'Біг', group: 'cardio' } });
    if (i % 3 === 1) s.push({ id: id++, type: 'meditation', duration_seconds: 480, started_at: at(21), details: { practice: 'bodyscan', title: 'Сканування тіла' } });
    if (i % 2 === 0) s.push({ id: id++, type: 'book', duration_seconds: 1500, started_at: at(20), details: { title: N.book } });
    if (i % 4 === 0) s.push({ id: id++, type: 'lang', duration_seconds: 1200, started_at: at(12), details: { item_id: 'l1', name: N.lang } });
    hd.push({ habit_id: 1, day: ymd(day(i)), used: i === 21, slip: false, slip_count: 0 }, { habit_id: 2, day: ymd(day(i)), used: i !== 9, slip: false, slip_count: 0 });
    dr.push({ day: ymd(day(i)), r_morning: 60 + (i * 7) % 30, r_noon: 62 + (i * 5) % 30, r_evening: i ? 65 + (i * 3) % 30 : null });
    w.push({ day: ymd(day(i)), ml: 1200 + (i * 170) % 1100 });
  }
  return { app: 'Resonance', data: {
    settings: [{ data: { persona: { name: N.name, sex: '' } } }], sessions: s,
    habits: [{ id: 1, name: N.habit, kind: 'bad', active: true, sort_order: 1, slip_limit: 0 }, { id: 2, name: N.good, kind: 'good', active: true, sort_order: 2, slip_limit: 0 }], habit_days: hd,
    goals: [{ id: 'g1', title: N.goal || '30 days', type: 'practice_streak', target: 30, params: {}, archived: false, created_at: day(20).toISOString() }, { id: 'g2', title: N.goal2 || '600 min', type: 'practice_minutes', target: 600, params: { ptypes: [] }, archived: false, created_at: day(20).toISOString() }],
    books: [{ id: 'b1', title: N.book, author: N.author, status: 'reading', minutes: 350, kind: 'reading', chapters: [], created_at: day(25).toISOString() }, { id: 'b2', title: 'Deep Work', author: 'Cal Newport', status: 'read', minutes: 420, kind: 'reading', chapters: [], created_at: day(40).toISOString(), finished_at: day(26).toISOString() }],
    learn_items: [{ id: 'l1', kind: 'lang', name: N.lang }, { id: 'c1', kind: 'craft', name: N.craft }], day_ratings: dr, water_intake: w, reminders: [{ enabled: true, hour: 20, minute: 0 }] },
    local: { rs_onb_hidden: '1' } };
}
async function open({ lang, vp = { width: 390, height: 844 }, dark, mock, scale = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: scale, isMobile: true, hasTouch: true, locale: { uk: 'uk-UA', en: 'en-US' }[lang] || lang || 'en-US', colorScheme: dark ? 'dark' : 'light', timezoneId: 'Europe/Warsaw' });
  const p = await ctx.newPage(); p.errs = []; p.ext = [];
  p.on('pageerror', e => p.errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
  p.on('request', r => { if (!r.url().startsWith(base) && !/^(data|blob):/.test(r.url())) p.ext.push(r.url()); });
  if (mock) await p.addInitScript(native);
  await p.goto(base); await p.waitForSelector('.gate, .topbar');
  return p;
}
const pass = async p => { await p.click('.gate-check'); await p.click('.gate .btn.primary'); await p.waitForSelector('.topbar'); };
const go = async (p, r) => { await p.evaluate(r => { location.hash = '#/' + r; }, r); await p.waitForTimeout(60); await p.waitForFunction(() => !document.querySelector('#view .spinner'), null, { timeout: 5000 }).catch(() => {}); await p.waitForTimeout(40); };
const fill = async (p, data) => { await p.evaluate(async t => { await RSL.importData(RSL.readImport(t)); }, JSON.stringify(data)); await p.reload(); await p.waitForSelector('.topbar'); await p.waitForTimeout(300); };

const parts = [];
const part = f => parts.push(f());
/* 1. вікно безпеки */
part(async () => {
  const p = await open({ lang: 'uk' });
  ok(await p.isDisabled('.gate .btn.primary'), 'без позначки почати не можна');
  await p.reload(); await p.waitForSelector('.gate'); ok(true, '');
  await pass(p); await p.reload(); await p.waitForSelector('.topbar'); ok(!await p.$('.gate'), 'вікно безпеки — один раз');
  ok(!p.errs.length, 'помилки: ' + p.errs); await p.context().close();
});
/* 2. усі сторінки × мови, порожньо і з даними */
const seen = new Set();
const crawl = async (lang, full) => {
  const p = await open({ lang, vp: full ? { width: 390, height: 844 } : { width: 320, height: 568 }, dark: full && lang !== 'uk' });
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
  for (const r of GONE) { await go(p, r); ok(await p.$('.home-hero'), `${r} має вести на головну`); }
  ok(!p.errs.length, `${lang}: помилки ${[...new Set(p.errs)].slice(0, 3)}`); ok(!p.ext.length, `${lang}: зовнішні запити ${p.ext.slice(0, 3)}`);
  await p.context().close();
};
const jobs = LANGS.flatMap(l => [[l, false], [l, true]]);
for (let i = 0; i < 6; i++) part(async () => { for (let j; (j = jobs.shift());) await crawl(...j); });
/* 3. дії й збереження після перезапуску */
part(async () => {
  const p = await open({ lang: 'en', mock: true }); await pass(p);
  await go(p, 'exrun?type=run'); await p.click('.ex-min-chip >> nth=2'); await p.click('.ex-log-card .btn.primary'); await p.waitForTimeout(150);
  await go(p, 'water'); await p.evaluate(() => RSL.client.rpc('water_add', { p_day: '2026-01-02', p_delta: 500 })); await p.evaluate(() => RSL.client.rpc('water_add', { p_day: '2026-01-02', p_delta: -700 }));
  await p.evaluate(async () => { const c = RSL.client; await c.from('habits').insert({ name: 'H', kind: 'bad' }).select('id').single(); await c.from('habit_days').upsert({ user_id: 'local', habit_id: 1, day: '2026-01-01', used: true }, { onConflict: 'user_id,habit_id,day' }); await c.from('habit_days').upsert({ user_id: 'local', habit_id: 1, day: '2026-01-01', used: false }, { onConflict: 'user_id,habit_id,day' }); });
  await go(p, 'exrun?type=plank'); await p.click('.btn.primary.big'); await p.waitForTimeout(3700); await p.click('.cold-running .btn.primary'); await p.waitForTimeout(300);
  await p.evaluate(() => { localStorage.setItem('rsrc_water_goal', '2500'); }); await p.evaluate(() => RSL.flush());
  await p.evaluate(() => localStorage.clear());   // iOS прибрав localStorage
  await p.reload(); await p.waitForSelector('.topbar');
  const st = await p.evaluate(async () => { const c = RSL.client; return { s: (await c.from('sessions').select('*').order('started_at')).data, w: (await c.from('water_intake').select('ml').eq('day', '2026-01-02').maybeSingle()).data, h: (await c.from('habit_days').select('*')).data, goal: localStorage.getItem('rsrc_water_goal'), one: await c.from('books').select('*').eq('id', 'x').single(), files: Object.keys(JSON.parse(sessionStorage.getItem('__fs'))) }; });
  ok(st.s.length === 2 && st.s.some(x => x.duration_seconds === 900) && st.s.some(x => x.duration_seconds >= 3 && x.duration_seconds < 6), 'заняття збереглись: ' + JSON.stringify(st.s));
  ok(new Set(st.s.map(x => x.id)).size === 2, 'унікальні id'); ok(st.w.ml === 0, 'вода не менша за нуль'); ok(st.h.length === 1 && st.h[0].used === false, 'день звички — один рядок');
  ok(st.goal === '2500', 'налаштування відновлено після очищення localStorage'); ok(st.one.error && st.one.data === null, 'single() без рядка — помилка'); ok(st.files.length === 2, 'два файли копій: ' + st.files);
  // нагадування
  await go(p, 'settings'); await p.click('.toggle-row .switch, .switch'); await p.waitForTimeout(200);
  const yes = await p.$('.modal-overlay .btn.primary'); if (yes) await yes.click(); await p.waitForTimeout(900);
  const ln = await p.evaluate(() => ({ perm: __ln.perm, n: __ln.list.length, body: __ln.list[0] && __ln.list[0].body, ids: new Set(__ln.list.map(x => x.id)).size }));
  ok(ln.perm === 'granted' && ln.n === 13 && ln.ids === 13, 'сьогодні вже займався — 13 нагадувань: ' + JSON.stringify(ln)); ok(/No practice yet/.test(ln.body), 'текст нагадування мовою застосунку');
  const dates = await p.evaluate(async () => { const at = new Date(2026, 5, 10, 9, 0), l = RSL.reminders.dates(at).map(d => d.getTime()); return { n: l.length, first: new Date(l[0]).getHours(), gap: l.every((x, i) => !i || x > l[i - 1]), late: RSL.reminders.dates(new Date(2026, 5, 10, 23, 0)).length }; });
  ok(dates.n === 14 && dates.first === 20 && dates.gap && dates.late === 13, 'дати нагадувань: ' + JSON.stringify(dates));
  await p.click('.switch'); await p.waitForTimeout(900); ok(await p.evaluate(() => __ln.list.length) === 0, 'вимкнення скасовує всі');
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
  // файл є, але не читається → не починати з нуля
  await p.addInitScript(() => { window.__failRead = true; }); await p.reload(); await p.waitForSelector('[aria-label=Retry]'); ok(!await p.$('.gate'), 'недоступний файл не затирається');
  ok(p.errs.filter(e => !/locked/.test(e)).length === 0, 'помилки: ' + p.errs); await p.context().close();
});
/* 4. експорт із вебверсії */
part(async () => {
  const p = await open({ lang: 'uk', mock: true }); await pass(p);
  const web = { app: 'Resonance', account: { id: 'u', email: 'a@b.c' }, data: { profiles: [{ user_id: 'u', name: 'X' }], settings: [{ user_id: 'u', data: { persona: { name: 'X', avatar: 'javascript:alert(1)' }, assistant: { name: 'Q' }, nav: ['cold'] } }],
    sessions: [{ id: 5, user_id: 'u', type: 'wimhof', duration_seconds: 600, started_at: '2026-10-01T07:00:00+00:00', details: { rounds: 3, retentions: [60, 90], max: 90 } }, { id: 6, user_id: 'u', type: 'cold', duration_seconds: 120, started_at: '2026-10-02T07:00:00+00:00', details: { mode: 'shower' } }, { id: 7, user_id: 'u', type: 'lang', duration_seconds: 600, started_at: '2026-10-02T08:00:00+00:00', details: { item_id: 'z', name: 'English' } }, { id: 8, type: 'frequency', started_at: 'хибна', details: null }], assistant_threads: [{ id: 1, messages: ['secret'] }], habits: [{ id: 3, name: 'H', kind: 'bad', active: true, sort_order: 1 }] } };
  await fill(p, web);
  const r = await p.evaluate(async () => ({ s: (await RSL.client.from('sessions').select('*')).data, l: (await RSL.client.from('learn_items').select('*')).data, set: (await RSL.client.from('settings').select('data').maybeSingle()).data.data, next: (await RSL.client.from('sessions').insert({ type: 'exercise', duration_seconds: 60, details: {} }).select().single()).data.id, dump: RSL.exportText() }));
  ok(r.s.length === 3 && r.s.every(x => x.user_id === 'local'), 'заняття з вебу'); ok(r.l.length === 1 && r.l[0].name === 'English', 'мову відновлено із занять'); ok(!r.set.persona.avatar && !r.set.assistant && !r.set.nav, 'зайве відкинуто'); ok(r.next === 9, 'нові id після найбільшого: ' + r.next); ok(!/secret|a@b\.c/.test(r.dump), 'листування й пошта не потрапляють у копію');
  for (const x of ['home', 'calendar', 'analytics', 'rozvytok']) { await go(p, x); const t = await p.innerText('#view'); ok(!/Хоф|Холод|Частоти/i.test(t), x + ': старі назви після перенесення'); }
  await p.evaluate(() => { history.replaceState(null, '', '#/calendar?'); }); ok(!p.errs.length, 'помилки: ' + p.errs); await p.context().close();
});
/* файл записів для симулятора в CI */
if (process.argv.includes('--fixture')) part(async () => {
  const p = await open({ lang: 'en', mock: true }); await pass(p); await fill(p, seed()); await p.evaluate(() => RSL.flush());
  fs.writeFileSync(path.join(here, 'fixture.json'), await p.evaluate(() => Object.values(JSON.parse(sessionStorage.getItem('__fs'))).sort((a, b) => JSON.parse(b).seq - JSON.parse(a).seq)[0])); await p.context().close();
});
/* 5. знімки для перегляду */
if (shots) {
  fs.mkdirSync(path.join(here, 'shots'), { recursive: true });
  for (const [lang, dark] of [['uk', false], ['en', true]]) part(async () => {
    const p = await open({ lang, dark, mock: true }); await p.screenshot({ path: path.join(here, `shots/${lang}-gate.png`), fullPage: true }); await pass(p); await fill(p, seed());
    for (const r of ['home', 'breathing', 'pattern?type=box', 'antistress', 'exercises', 'rozvytok', 'branch?id=breath', 'habits', 'tasks', 'calendar', 'analytics', 'settings', 'privacy', 'water', 'books', 'yoga', 'xpinfo', 'support']) { await go(p, r); await p.waitForTimeout(350); await p.screenshot({ path: path.join(here, `shots/${lang}-${r.replace(/\W+/g, '-')}.png`), fullPage: true }); }
    await go(p, 'home'); await p.click('.hamburger'); await p.waitForTimeout(600); await p.screenshot({ path: path.join(here, `shots/${lang}-menu.png`) }); await p.context().close();
  });
}
await Promise.all(parts);
await browser.close(); srv.close();
console.log(`${bad ? 'Є ЗБОЇ' : 'УСЕ ГАРАЗД'}: ${good} перевірок пройдено, ${bad} збоїв`);
process.exit(bad ? 1 : 0);
export { seed };

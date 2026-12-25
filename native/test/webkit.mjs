// Сайт на рушії Safari (WebKit; LIVE=адреса — живий сайт): тривимірний герой, перемикач вигляду, збереження після перезапуску. Знімки — у test/webkit/
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
import { seed } from './data.mjs';
const { webkit, devices } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), www = path.join(here, '../..'), out = path.join(here, 'webkit'); fs.mkdirSync(out, { recursive: true });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => {
  const f = path.join(www, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(www) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0); await new Promise(r => srv.once('listening', r));
let bad = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) bad++; };
const b = await webkit.launch(), c = await b.newContext({ ...devices['iPhone 14'], locale: 'uk-UA' }), p = await c.newPage(), errs = [];
p.on('pageerror', e => errs.push(String(e))); p.setDefaultTimeout(60000);
const shot = async n => { await p.screenshot({ path: path.join(out, n + '.png') }); console.log('@@' + n + ' ' + (await p.screenshot({ type: 'jpeg', quality: 45, scale: 'css' })).toString('base64')); }, go = async r => { await p.evaluate(r => { location.hash = '#/' + r; }, r); await p.waitForTimeout(1500); };
try {
  await p.goto(process.env.LIVE || `http://localhost:${srv.address().port}/`); await p.click('.gate-check'); await p.click('.gate .btn.primary'); await p.waitForSelector('.rg-create');
  const gl = await p.evaluate(() => !!document.createElement('canvas').getContext('webgl2')); console.log('WebGL2:', gl);
  if (gl) await p.waitForSelector('.rg-stage.ready'); await shot('1-create');
  await p.click('.rg-create .btn.primary'); await p.click('.rg-create .btn.primary'); await p.click('.rg-skip'); await p.waitForSelector('.rg-quests');
  await p.evaluate(async t => { await RSL.importData(RSL.readImport(t)); }, JSON.stringify(seed())); await p.reload(); await p.waitForSelector('.rg-quests');
  if (gl) await p.waitForSelector('.rg-home .rg-3d.ready'); ok(true, 'головна з героєм'); await p.waitForTimeout(3000); await shot('2-home');
  for (const [i, r] of ['breathing', 'yoga', 'calendar', 'map'].entries()) { await go(r); await shot(`${i + 3}-${r}`); }
  await go('pattern?type=box'); await p.click('#view .btn.primary.big'); if (gl) await p.waitForSelector('.rg-breath-scene.ready'); await p.waitForSelector('.orb.inhale'); await p.waitForTimeout(2500); await shot('p3-breath'); ok(true, 'дихання зі сценою');
  await go('breathing'); ok(/\/3d\/[was]?1[dn]\.webp/.test(await p.evaluate(() => getComputedStyle(document.querySelector('.page-head')).backgroundImage)), 'шапка розділу');
  await p.evaluate(async () => { const s = (await RSL.client.from('settings').select('data').maybeSingle()).data.data; Object.assign(s.hero, { pet: 0, gear: [2, 3, -1, -1] }); s.saga = { i: 4, l: 2, u: 0, b: 1, land: 0, camp: 63 }; await RSL.client.from('settings').upsert({ data: s }, { onConflict: 'user_id' }); await RSL.flush(); });
  for (const r of ['shadow', 'camp', 'gear', 'chronicle', 'lands', 'land?id=0', 'home']) { await go(r); if (gl && r !== 'chronicle' && r !== 'lands') await p.waitForSelector('#view .rg-3d.ready'); await p.waitForTimeout(1500); await shot('p2-' + r.split('?')[0]); }
  await p.waitForSelector('.rg-story'); ok(true, 'знахідка в далекій землі'); await p.click('.rg-story .btn.primary'); await p.waitForTimeout(600);
  await go('shadow'); await p.click('.rg-center .btn.primary'); await p.waitForFunction(() => / [2-5] \/ 15/.test(document.querySelector('.rg-center').innerText)); ok(true, 'тінь отримала світло');
  await go('tower'); await p.click('.modal-overlay .btn.primary'); if (gl) await p.waitForSelector('#view .rg-3d.ready'); await p.waitForTimeout(1500); await shot('p4-tower'); await p.click('.rg-center .btn.primary'); await p.waitForSelector('.rg-moves'); if (gl) await p.waitForSelector('#view .rg-3d.ready'); await p.waitForTimeout(1500); await shot('p4-fight');
  await p.click('.rg-move.hit'); await p.waitForTimeout(500); await p.locator('.rg-time').dispatchEvent('pointerdown'); await p.waitForFunction(() => { const [a, b] = document.querySelector('.rg-hp.foe small').innerText.split(' / '); return +a < +b; }); await shot('p4-hit'); ok(true, 'удар у бою зменшує сили суперника');
  await p.evaluate(async () => { const s = (await RSL.client.from('settings').select('data').maybeSingle()).data.data; s.saga = { ...s.saga, w: 4 }; await RSL.client.from('settings').upsert({ data: s }, { onConflict: 'user_id' }); await RSL.flush(); }); await go('depths'); await p.click('.rg-sheet .rg-line:enabled'); await p.waitForSelector('.rg-hpc'); await p.waitForTimeout(2500); await shot('p5-room'); await p.click('.rg-sheet .rg-line'); await p.waitForSelector('.rg-moves'); ok(true, 'бій у підземеллі');
  await go('intro'); await p.waitForSelector('.rg-film-p'); await shot('p6-intro'); await go('place?id=0'); if (gl) await p.waitForSelector('#view .rg-3d.ready'); await p.waitForTimeout(1500); await shot('p6-place'); await go('zone?id=0&z=0'); await p.waitForSelector('.rg-glim');
  for (let i = 0; i < 3; i++) { const g = p.locator('.rg-glim').nth(i), b = await g.boundingBox(); await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); if (i === 0) await shot('p6-lantern'); await p.waitForTimeout(250); } await p.waitForSelector('.rg-fin'); ok(true, 'ліхтар знаходить іскри');
  const mode = v => p.waitForFunction(v => document.querySelector('.topbar') && document.documentElement.classList.contains('rpg') === v, v);
  await Promise.all([p.waitForEvent('load'), p.click('.topbar .rg-switch')]); await mode(false); ok(true, 'звичайний вигляд'); await go('home'); await shot('7-classic');
  await Promise.all([p.waitForEvent('load'), p.click('.topbar .rg-switch')]); await mode(true); ok(true, 'назад у гру');
} catch (e) { ok(false, String(e.stack).slice(0, 700)); await shot('fail').catch(() => {}); }
ok(!errs.length, 'без помилок: ' + errs); await b.close(); srv.close(); process.exit(bad ? 1 : 0);

// Знімки App Store 6,9" (1320×2868): node store/shots.mjs → store/shots/<мова>/1…5.png
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { listing } from './listing.mjs'; import { seed, native } from '../test/data.mjs';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const here = path.dirname(new URL(import.meta.url).pathname), www = path.join(here, '../www');
const N = {
  uk: { habit: 'Соцмережі ввечері', good: 'Прогулянка', book: 'Кобзар', author: 'Тарас Шевченко', lang: 'Іспанська', craft: 'Малювання', name: 'Оксана', goal: '30 днів практики', goal2: '10 годин за місяць' },
  ru: { habit: 'Соцсети вечером', good: 'Прогулка', book: 'Вишнёвый сад', author: 'Антон Чехов', lang: 'Испанский', craft: 'Рисование', name: 'Анна', goal: '30 дней практики', goal2: '10 часов за месяц' },
  en: { habit: 'Late-night scrolling', good: 'Evening walk', book: 'Walden', author: 'Henry David Thoreau', lang: 'Spanish', craft: 'Drawing', name: 'Emma', goal: '30 days of practice', goal2: '10 hours this month' },
  pl: { habit: 'Telefon w nocy', good: 'Spacer', book: 'Lalka', author: 'Bolesław Prus', lang: 'Hiszpański', craft: 'Rysunek', name: 'Anna', goal: '30 dni praktyki', goal2: '10 godzin w miesiącu' },
  es: { habit: 'Móvil por la noche', good: 'Paseo', book: 'Don Quijote', author: 'Miguel de Cervantes', lang: 'Inglés', craft: 'Dibujo', name: 'Lucía', goal: '30 días de práctica', goal2: '10 horas al mes' },
  fr: { habit: 'Téléphone le soir', good: 'Promenade', book: 'Les Misérables', author: 'Victor Hugo', lang: 'Espagnol', craft: 'Dessin', name: 'Emma', goal: '30 jours de pratique', goal2: '10 heures ce mois-ci' },
  de: { habit: 'Handy am Abend', good: 'Spaziergang', book: 'Faust', author: 'Johann Wolfgang von Goethe', lang: 'Spanisch', craft: 'Zeichnen', name: 'Emma', goal: '30 Übungstage', goal2: '10 Stunden im Monat' },
};
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const f = path.join(www, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!f.startsWith(www) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
await new Promise(r => srv.once('listening', r)); const base = `http://localhost:${srv.address().port}/`;
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const only = process.argv[2] && process.argv[2].split(',');   // node store/shots.mjs uk,en — лише ці мови
await Promise.all(Object.keys(listing).filter(l => !only || only.includes(l)).map(async lang => {
  const dir = path.join(here, 'shots', lang); fs.mkdirSync(dir, { recursive: true });
  const ctx = await b.newContext({ viewport: { width: 400, height: 770 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: lang, colorScheme: 'light', timezoneId: 'Europe/Kyiv' });
  const p = await ctx.newPage(); await p.addInitScript(native); await p.goto(base); await p.waitForSelector('.gate'); await p.click('.gate-check'); await p.click('.gate .btn.primary'); await p.waitForSelector('.rg-create'); await p.click('.rg-sw-block >> nth=1 >> .rg-sw >> nth=3'); await p.click('.rg-create .btn.primary'); await p.click('.rg-create .btn.primary'); await p.waitForSelector('.topbar');
  await p.evaluate(async t => { await RSL.importData(RSL.readImport(t)); }, JSON.stringify(seed(N[lang]))); await p.reload(); await p.waitForSelector('.topbar');
  const frame = await b.newPage({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3 }); let i = 0;
  for (const r of ['home', 'habits', 'calendar', 'pattern?type=coherent', 'rozvytok']) {
    await p.evaluate(r => { location.hash = '#/' + r; }, r); if (/home|rozvytok/.test(r)) await p.waitForSelector('.rg-3d.ready'); await p.waitForTimeout(900); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(150);
    const img = (await p.screenshot()).toString('base64');
    await frame.setContent(`<body style="margin:0;background:#0A2116;height:956px;overflow:hidden;font-family:Inter,'Noto Sans',sans-serif"><div style="height:150px;display:flex;align-items:center;justify-content:center;padding:0 28px;text-align:center;color:#F3E3C8;font-size:32px;line-height:1.18;font-weight:700">${listing[lang].shots[i]}</div><img style="display:block;margin:0 auto;width:400px;border-radius:30px" src="data:image/png;base64,${img}">`);
    await frame.waitForTimeout(100); await frame.screenshot({ path: path.join(dir, `${++i}.png`) });
  }
  await ctx.close(); await frame.close();
}));
await b.close(); srv.close();

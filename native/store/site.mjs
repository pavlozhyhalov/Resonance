// Публічні сторінки для App Store Connect із тих самих текстів, що в застосунку: node store/site.mjs → ../ios/{privacy,support}.html
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const here = path.dirname(new URL(import.meta.url).pathname), www = path.join(here, '../www'), out = path.join(here, '../../ios');
const L = { en: 'English', uk: 'Українська', ru: 'Русский', pl: 'Polski', es: 'Español', fr: 'Français', de: 'Deutsch' };
const DEV = { en: 'Provider: the developer named on the app’s App Store page.', uk: 'Надавач: розробник, указаний на сторінці застосунку в App Store.', ru: 'Поставщик: разработчик, указанный на странице приложения в App Store.', pl: 'Dostawca: deweloper wskazany na stronie aplikacji w App Store.', es: 'Proveedor: el desarrollador indicado en la página de la app en App Store.', fr: 'Fournisseur : le développeur indiqué sur la page de l’app dans l’App Store.', de: 'Anbieter: der auf der App-Store-Seite der App genannte Entwickler.' };
const srv = http.createServer((q, r) => { const f = path.join(www, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!f.startsWith(www) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
await new Promise(r => srv.once('listening', r));
const b = await pw.chromium.launch(), pages = { privacy: {}, support: {} };
await Promise.all(Object.keys(L).map(async lang => {
  const p = await (await b.newContext({ locale: lang })).newPage(); await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForSelector('.gate'); await p.click('.gate-check'); await p.click('.gate .btn.primary'); await p.waitForSelector('.topbar');
  for (const r of Object.keys(pages)) { await p.evaluate(r => { location.hash = '#/' + r; }, r); await p.waitForTimeout(400);
    pages[r][lang] = await p.evaluate(() => { const v = document.getElementById('view'), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); let h = '';
      v.querySelectorAll('h1,h2,h3,h4,p,a[href^=mailto]').forEach(e => { const t = e.textContent.trim(); if (!t || (e.tagName === 'P' && e.querySelector('a'))) return; h += e.tagName === 'A' ? `<p><a href="${e.getAttribute('href')}">${esc(t)}</a></p>\n` : e.tagName === 'P' ? `<p>${esc(t)}</p>\n` : e.tagName === 'H1' ? `<h1>${esc(t)}</h1>\n` : `<h2>${esc(t)}</h2>\n`; }); return h; }); }
}));
await b.close(); srv.close(); fs.mkdirSync(out, { recursive: true });
for (const [r, t] of Object.entries(pages)) fs.writeFileSync(path.join(out, r + '.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Resonance for iPhone — ${r}</title>
<style>:root{color-scheme:light dark}body{font:17px/1.6 system-ui,sans-serif;max-width:680px;margin:0 auto;padding:24px 20px 60px;background:#FBF3EA;color:#221813}a{color:#1B7A3E}nav{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:15px}section+section{border-top:1px solid #8885;margin-top:36px}h1{line-height:1.2}h2{font-size:19px;margin-bottom:0}@media(prefers-color-scheme:dark){body{background:#221813;color:#F3E9DD}a{color:#8FD08A}}</style></head><body>
<nav>${Object.entries(L).map(([k, n]) => `<a href="#${k}">${n}</a>`).join('')}</nav>
${Object.keys(L).map(k => `<section id="${k}" lang="${k}">\n${t[k]}<p>${DEV[k]}</p>\n</section>`).join('\n')}
</body></html>\n`);

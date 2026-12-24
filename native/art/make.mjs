// Іконка 1024 і екран запуску (світлий/темний) з одного векторного знака: node art/make.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const cat = path.join(path.dirname(new URL(import.meta.url).pathname), '../ios/App/App/Assets.xcassets');
const rad = d => d * Math.PI / 180, pt = (d, r = 310) => `${(512 + r * Math.cos(rad(d))).toFixed(1)} ${(512 + r * Math.sin(rad(d))).toFixed(1)}`;
const mark = (a, b, c) => `<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="200" y1="380" x2="824" y2="640"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
<g fill="none" stroke="url(#g)" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"><path d="M ${pt(-24)} A 310 310 0 1 1 ${pt(-32)}"/>
<path d="M202 512 H318 C362 512 362 436 394 436 C430 436 418 560 444 560 C474 560 462 318 512 318 C562 318 546 576 582 576 C614 576 604 456 636 456 C664 456 660 512 700 512 H822"/>
<path d="M512 202 V276 M512 640 V822"/></g>`;
const svg = (size, view, bg, m) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${view}" style="display:block"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${m}</svg>`;
const b = await pw.chromium.launch();
const shot = async (html, size, file) => { const p = await b.newPage({ viewport: { width: size, height: size } }); await p.setContent(`<body style="margin:0">${html}`); await p.screenshot({ path: path.join(cat, file) }); await p.close(); };
await shot(svg(1024, '0 0 1024 1024', '#0A2116', mark('#F3E3C8', '#8FD08A', '#1FA557')), 1024, 'AppIcon.appiconset/AppIcon-512@2x.png');
// знак ~1/9 ширини картинки: на iPhone scaleAspectFill показує середину
const v = '-4096 -4096 9216 9216';
await shot(svg(2732, v, '#FBF3EA', mark('#0B4A28', '#1B7A3E', '#2FA052')), 2732, 'Splash.imageset/splash-light.png');
await shot(svg(2732, v, '#221813', mark('#F3E3C8', '#8FD08A', '#3FB36B')), 2732, 'Splash.imageset/splash-dark.png');
// сайт: іконки й картинка для посилань
const S = path.join(cat, '../../../../src/site/icons/'), M = mark('#F3E3C8', '#8FD08A', '#1FA557');
for (const n of [180, 192, 512]) await shot(svg(n, '64 64 896 896', '#0A2116', M), n, path.relative(cat, S + `icon-${n}.png`));
await shot(svg(512, '-64 -64 1152 1152', '#0A2116', M), 512, path.relative(cat, S + 'icon-512-maskable.png'));
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(`<body style="margin:0;background:#0A2116;height:630px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Inter,sans-serif;color:#F3E3C8">${svg(260, '182 182 660 660', '#0A2116', M)}<div style="font-size:92px;font-weight:700;margin-top:18px">Resonance</div></body>`);
await p.screenshot({ path: S + 'og-image.png' });
await b.close();

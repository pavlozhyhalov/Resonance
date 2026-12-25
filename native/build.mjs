// Збирає native/www (застосунок iOS) і сайт у корені репозиторію з одного джерела — web-src/.
//  1. src/patches.mjs   — точкові заміни тексту бандла; кожна мусить знайтися рівно стільки разів, скільки вказано;
//  2. src/overrides.js  — функції й змінні з тими самими іменами замінюють оригінальні;
//  3. esbuild викидає все, на що більше немає посилань (Supabase, спільноти, AI, вхід, частоти, холод, метод Віма Хофа);
//  4. перевірка: немає невідомих змінних, заборонених слів, зовнішніх адрес.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import * as acorn from 'acorn';
import * as esbuild from 'esbuild';
import * as eslintScope from 'eslint-scope';
import { patches, dropRoutes, strings, patterns, forbidden } from './src/patches.mjs';

const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.join(here, '..'), web = path.join(root, 'web-src'), www = path.join(here, 'www');
const cfg = JSON.parse(fs.readFileSync(path.join(here, 'config.json'), 'utf8'));
const read = p => fs.readFileSync(p, 'utf8');
const errors = [];
const count = (s, x) => s.split(x).length - 1;

let src = read(path.join(web, 'app.bundle.js'));
for (const patch of patches) {
  if (patch.obj) {                                                 // набір мов {uk:"…",…} цілком
    const a = src.indexOf(`{uk:${JSON.stringify(patch.obj)},`);
    if (a < 0) { errors.push('немає набору мов: ' + patch.obj); continue; }
    while (src.includes(`{uk:${JSON.stringify(patch.obj)},`)) { const i = src.indexOf(`{uk:${JSON.stringify(patch.obj)},`); src = src.slice(0, i) + patch.to + src.slice(src.indexOf('}', i) + 1); }
    continue;
  }
  if (patch.slot) {                                                // початок + набір мов + «)»
    const i = src.indexOf(`${patch.slot[0]}{uk:${JSON.stringify(patch.slot[1])},`);
    if (i < 0) { errors.push('немає місця: ' + patch.slot[1]); continue; }
    src = src.slice(0, i) + patch.to + src.slice(src.indexOf('})', i) + 2); continue;
  }
  if (patch.cut) {                                                 // вирізати від початку до кінця (кінець лишається)
    const i = src.indexOf(patch.cut[0]), j = src.indexOf(patch.cut[1], i);
    if (i < 0 || j < 0 || count(src, patch.cut[0]) !== 1) { errors.push('немає меж вирізу: ' + patch.cut[0].slice(0, 60)); continue; }
    src = src.slice(0, i) + src.slice(j); continue;
  }
  const [from, to, n = 1] = patch;
  const c = count(src, from);
  if (c !== n) { errors.push(`заміна: очікував ${n}, знайшов ${c}: ${from.slice(0, 110)}`); continue; }
  src = src.split(from).join(to);
}
if (errors.length) fail();

const over = ['overrides.js', 'rpg-art.js', 'rpg.js', 'saga.js', 'calm.js', 'card.js', 'talk.js', 'lands.js', 'tales.js', 'games.js', 'fight.js', 'depths.js', 'forge.js', 'quest.js'].map(f => read(path.join(here, 'src', f))).join('\n').replaceAll('__SUPPORT_EMAIL__', cfg.supportEmail).replaceAll('__VERSION__', cfg.version);
const parse = (code, type = 'script') => acorn.parse(code, { ecmaVersion: 'latest', sourceType: type });
const iife = parse(src).body[0].expression.callee.body.body;
const overAst = parse(over).body;

const overVars = new Map(), overFns = new Set();
for (const s of overAst) {
  if (s.type === 'FunctionDeclaration') overFns.add(s.id.name);
  if (s.type === 'VariableDeclaration') for (const d of s.declarations) overVars.set(d.id.name, over.slice(d.init.start, d.init.end));
}

const names = s => s.type === 'FunctionDeclaration' || s.type === 'ClassDeclaration' ? [s.id.name] : s.type === 'VariableDeclaration' ? s.declarations.map(d => d.id.name) : [];
const iIr = iife.findIndex(s => names(s).includes('Ir')), iP = iife.findIndex(s => names(s).includes('P'));
if (iIr < 0 || iP < iIr) errors.push('не знайдено межі бібліотеки Supabase (Ir … P)');
const usedVars = new Set(), usedFns = new Set(), out = [];
const isRoute = e => e.type === 'CallExpression' && e.callee.name === 'V' && dropRoutes.includes(e.arguments[0].value);
iife.forEach((s, i) => {
  if (i > iIr && i < iP) return;                                   // supabase-js
  const code = src.slice(s.start, s.end);
  if (s.type === 'FunctionDeclaration') {
    if (overFns.has(s.id.name)) { usedFns.add(s.id.name); return; }
    out.push(code);
  } else if (s.type === 'VariableDeclaration') {
    const ds = s.declarations.map(d => {
      if (!overVars.has(d.id.name)) return src.slice(d.start, d.end);
      usedVars.add(d.id.name);
      return `${d.id.name}=${overVars.get(d.id.name)}`;
    });
    out.push(`${s.kind} ${ds.join(',')};`);
  } else if (s.type === 'ExpressionStatement') {
    const list = s.expression.type === 'SequenceExpression' ? s.expression.expressions : [s.expression];
    const keep = list.filter(e => !isRoute(e));
    if (keep.length) out.push(keep.map(e => src.slice(e.start, e.end)).join(',') + ';');
  } else out.push(code);
});
out.unshift(...[...overVars.keys()].filter(n => !usedVars.has(n)).map(n => `var ${n}=${overVars.get(n)};`));   // нові змінні — першими, їх використовують замінені
const added = [...overFns].filter(n => !usedFns.has(n));
if (process.env.DEBUG) console.log('нові функції:', added.join(', '), '\nнові змінні:', [...overVars.keys()].filter(n => !usedVars.has(n)).join(', '));
for (const s of overAst) if (s.type !== 'VariableDeclaration') out.push(over.slice(s.start, s.end));
const base = out.join('\n');
fs.writeFileSync(path.join(here, '.base.js'), base);

const res = await esbuild.build({ entryPoints: [path.join(here, '.base.js')], bundle: true, format: 'iife', treeShaking: true, minify: true, charset: 'utf8', write: false, target: 'safari15', logLevel: 'error', legalComments: 'none' });
const app = res.outputFiles[0].text;

// невідомі змінні: після вирізання бібліотек нічого не має лишитися без оголошення
const ast = acorn.parse(app, { ecmaVersion: 'latest', sourceType: 'script', ranges: true, locations: true });
const sm = eslintScope.analyze(ast, { ecmaVersion: 2022, sourceType: 'script' });
const known = new Set('window Float32Array document navigator location history localStorage sessionStorage console Math Date JSON Promise Object Array String Number Boolean RegExp Error Map Set Symbol Intl URL URLSearchParams Blob FileReader Image Audio Node NodeFilter MutationObserver IntersectionObserver ResizeObserver Element HTMLElement CustomEvent Event Notification AudioContext requestAnimationFrame cancelAnimationFrame setTimeout clearTimeout setInterval clearInterval parseInt parseFloat isNaN isFinite encodeURIComponent decodeURIComponent fetch undefined NaN Infinity arguments prompt confirm alert matchMedia getComputedStyle RSL globalThis Uint8Array atob btoa crypto performance'.split(' '));
const unknown = new Set(sm.globalScope.through.map(r => r.identifier).filter(id => !known.has(id.name)).map(id => id.name));
if (unknown.size) errors.push('невідомі змінні: ' + [...unknown].join(', '));

/* ---------- www ---------- */
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });
const cp = (a, b = a) => fs.cpSync(path.join(web, a), path.join(www, b), { recursive: true });
for (const d of ['css', 'fonts', 'audio']) cp(d);
fs.cpSync(path.join(here, 'src/fonts'), path.join(www, 'fonts'), { recursive: true });
// тривимірний герой: three.js і модель; адреса з хешем вмісту, щоб після оновлення не вантажити те саме
fs.mkdirSync(path.join(www, '3d'));
await esbuild.build({ entryPoints: [path.join(here, 'src/hero3d.js')], bundle: true, minify: true, format: 'iife', target: 'safari15', legalComments: 'none', banner: { js: '/* three.js © 2010-2026 three.js authors, MIT */' }, outfile: path.join(www, '3d/hero.js'), logLevel: 'warning' });
fs.copyFileSync(path.join(here, 'src/hero.bin'), path.join(www, '3d/hero.bin')); for (const f of ['saga.bin', 'boss.bin', 'foe.bin', 'lord.bin']) fs.copyFileSync(path.join(here, 'src', f), path.join(www, '3d', f)); fs.cpSync(path.join(here, 'src/places'), path.join(www, '3d'), { recursive: true });
fs.copyFileSync(path.join(here, 'node_modules/three/LICENSE'), path.join(www, '3d/three-LICENSE.txt'));
const h3 = createHash('sha256'); for (const f of fs.readdirSync(path.join(www, '3d')).sort()) h3.update(fs.readFileSync(path.join(www, '3d', f)));
const v3 = h3.digest('hex').slice(0, 10);
fs.mkdirSync(path.join(www, 'icons'));
cp('icons/logo.png');
fs.mkdirSync(path.join(www, 'icons/poses'));
for (const f of fs.readdirSync(path.join(web, 'icons/poses'))) if (!/^(wimhof|cold|icebath|backbend|hang)\./.test(f)) cp('icons/poses/' + f);
fs.mkdirSync(path.join(www, 'i18n'));
const texts = [app];
for (const lang of ['ru', 'en', 'pl', 'es', 'fr', 'de']) {
  const d = JSON.parse(read(path.join(web, `i18n/${lang}.json`)));
  for (const [uk, tr] of Object.entries(strings)) { if (!tr[lang]) errors.push(`немає перекладу ${lang}: ${uk}`); d[uk] = tr[lang]; }
  // рядки про вирізане не потрібні
  const kept = Object.fromEntries(Object.entries(d).filter(([k, v]) => !forbidden.some(f => f.test(k) || f.test(v))));
  fs.writeFileSync(path.join(www, `i18n/${lang}.json`), JSON.stringify(kept));
  texts.push(Object.values(kept).join('\n'));
}
const pats = patterns.concat(JSON.parse(read(path.join(web, 'i18n/patterns.json'))).filter(p => !forbidden.some(f => f.test(JSON.stringify(p)))));
fs.writeFileSync(path.join(www, 'i18n/patterns.json'), JSON.stringify(pats));
fs.writeFileSync(path.join(www, 'app.js'), app.replaceAll('__3D_V__', v3));
fs.copyFileSync(path.join(here, 'src/index.html'), path.join(www, 'index.html'));
const mini = async (file, loader) => (await esbuild.transform(read(file), { loader, minify: true, charset: 'utf8', target: 'safari15', legalComments: 'none' })).code;
fs.writeFileSync(path.join(www, 'local.js'), await mini(path.join(here, 'src/local.js'), 'js'));
fs.writeFileSync(path.join(www, 'native.css'), await mini(path.join(here, 'src/native.css'), 'css'));
fs.writeFileSync(path.join(www, 'css/styles.css'), await mini(path.join(web, 'css/styles.css'), 'css'));

const all = texts.join('\n') + read(path.join(www, 'css/styles.css')) + read(path.join(www, 'local.js'));
for (const f of forbidden) {
  const m = [...all.matchAll(new RegExp(`.{0,60}(?:${f.source}).{0,50}`, f.flags + 'g'))];
  if (m.length) errors.push(`заборонене ${f} ×${m.length}: ` + m.slice(0, 4).map(x => '…' + x[0] + '…').join('\n      '));
}
const urls = [...new Set(all.match(/https?:\/\/[^\s"'`)<\\]+/g) || [])].filter(u => !u.startsWith('http://www.w3.org/'));
if (urls.length) errors.push('зовнішні адреси: ' + urls.join(' '));
if (errors.length) fail();
site();
console.log(`www зібрано: app.js ${(app.length / 1024).toFixed(0)} КБ (вебверсія ${(src.length / 1024).toFixed(0)} КБ), версія ${cfg.version}`);

/* ---------- сайт youresonance.com: та сама збірка + src/site (перенесення старого акаунта, офлайн-робота) ---------- */
function site() {
  const names = ['app.js', 'local.js', 'native.css', '3d', 'css', 'fonts', 'audio', 'icons', 'i18n'], S = path.join(here, 'src/site');
  for (const n of [...names, 'site.js', 'index.html', 'sw.js', 'manifest.webmanifest']) fs.rmSync(path.join(root, n), { recursive: true, force: true });
  for (const n of names) fs.cpSync(path.join(www, n), path.join(root, n), { recursive: true });
  fs.cpSync(path.join(S, 'icons'), path.join(root, 'icons'), { recursive: true });
  const js = esbuild.transformSync(read(path.join(S, 'site.js')).replaceAll('__SUPPORT_EMAIL__', cfg.supportEmail), { loader: 'js', minify: true, charset: 'utf8', target: 'safari15' }).code;
  const h = createHash('sha256'); for (const t of [js, ...texts, read(path.join(S, 'index.html')), read(path.join(S, 'sw.js')), ...['app.js', 'local.js', 'native.css', 'css/styles.css'].map(f => read(path.join(www, f)))]) h.update(t);
  const v = h.digest('hex').slice(0, 10), put = (n, t) => fs.writeFileSync(path.join(root, n), t.replaceAll('__V__', v));
  put('site.js', js);
  const H = Object.fromEntries(['css/styles.css', 'native.css', 'site.js', 'local.js', 'app.js'].map(f => [f, createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 16)]));
  for (const n of ['index.html', 'sw.js', 'manifest.webmanifest']) put(n, read(path.join(S, n)).replace('__H__', JSON.stringify(H)));
}

function fail() { console.error('ЗБІРКА ЗУПИНЕНА\n- ' + errors.join('\n- ')); process.exit(1); }

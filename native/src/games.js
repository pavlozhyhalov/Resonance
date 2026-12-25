/* Гра: спокійні ігри біля вогнища — без часу, балів і програшу.
   settings.saga: ps — складені сузірʼя (біти), pw — пройдені струмки, pm — зіграні пари, pd — день останньої винагороди (перша розгадка дня — одна іскра). */
var __rgSky = [   // точки (0…100) і лінії; кожне сузірʼя можна провести одним рухом — це перевіряє тест
  [() => T7('Листок', 'Листок', 'Leaf', 'Listek', 'Hoja', 'Feuille', 'Blatt'), '50,14 20,76 80,76', '01 12 20'],
  [() => T7('Рибка', 'Рыбка', 'Little fish', 'Rybka', 'Pececito', 'Petit poisson', 'Fischlein'), '14,50 45,24 64,50 45,76 88,28 88,72', '01 12 23 30 24 45 52'],
  [() => T7('Кораблик', 'Кораблик', 'Little boat', 'Stateczek', 'Barquito', 'Petit bateau', 'Schiffchen'), '14,62 86,62 70,84 30,84 50,62 50,14 80,48', '04 41 12 23 30 45 56 64'],
  [() => T7('Чашка', 'Чашка', 'Cup', 'Filiżanka', 'Taza', 'Tasse', 'Tasse'), '22,28 62,28 57,78 27,78 86,38 80,60', '01 12 23 30 14 45 52'],
  [() => T7('Хатинка', 'Домик', 'Cottage', 'Chatka', 'Casita', 'Maisonnette', 'Häuschen'), '24,86 76,86 76,44 24,44 50,14', '01 12 23 30 34 42 02 13'],
  [() => T7('Ключ', 'Ключ', 'Key', 'Klucz', 'Llave', 'Clé', 'Schlüssel'), '40,10 60,27 40,44 20,27 40,64 40,88 64,88 64,64', '01 12 23 30 24 45 56 67 74'],
  [() => T7('Дві гори', 'Две горы', 'Two peaks', 'Dwie góry', 'Dos cumbres', 'Deux sommets', 'Zwei Gipfel'), '8,82 33,26 50,54 68,14 92,82 50,82', '01 12 23 34 45 50 25'],
  [() => T7('Метелик', 'Бабочка', 'Butterfly', 'Motyl', 'Mariposa', 'Papillon', 'Schmetterling'), '50,50 20,16 10,46 18,62 34,86 80,16 90,46 82,62 66,86', '01 12 20 03 34 40 05 56 60 07 78 80'],
  [() => T7('Котик', 'Котик', 'Kitten', 'Kotek', 'Gatito', 'Chaton', 'Kätzchen'), '22,12 38,30 62,30 78,12 86,54 50,90 14,54 50,62', '01 12 23 34 45 56 60 67 74'],
  [() => T7('Кит', 'Кит', 'Whale', 'Wieloryb', 'Ballena', 'Baleine', 'Wal'), '8,52 28,30 56,30 76,52 56,76 28,76 94,28 94,68', '01 12 23 34 45 50 36 67 73 14'],
  [() => T7('Зоря', 'Звезда', 'Star', 'Gwiazda', 'Estrella', 'Étoile', 'Stern'), '50,10 90,40 75,86 25,86 10,40', '01 12 23 34 40 02 24 41 13 30'],
  [() => T7('Черепаха', 'Черепаха', 'Turtle', 'Żółw', 'Tortuga', 'Tortue', 'Schildkröte'), '44,18 72,34 72,66 44,82 16,66 16,34 44,50 94,50', '01 12 23 34 45 50 17 72 16 62 46 65'],
  [() => T7('Сова', 'Сова', 'Owl', 'Sowa', 'Búho', 'Chouette', 'Eule'), '24,12 50,28 76,12 86,50 50,90 14,50 34,46 50,64 66,46', '01 12 23 34 45 50 16 67 78 81 57 73'],
  [() => T7('Сніжинка', 'Снежинка', 'Snowflake', 'Śnieżynka', 'Copo de nieve', 'Flocon', 'Schneeflocke'), '50,10 86,30 86,70 50,90 14,70 14,30', '01 12 23 34 45 50 02 24 40 13 35 51'],
  [() => T7('Вогнище', 'Костёр', 'Campfire', 'Ognisko', 'Hoguera', 'Feu de camp', 'Lagerfeuer'), '50,8 74,42 62,68 38,68 26,42 50,46 16,88 84,88', '01 12 23 34 40 15 54 25 53 36 67 72']
];
function __rgGamesWord() { return T7('Ігри біля вогнища', 'Игры у костра', 'Campfire games', 'Gry przy ognisku', 'Juegos junto al fuego', 'Jeux au coin du feu', 'Spiele am Lagerfeuer'); }
var __rgGameList = [
  { id: 'stars', icon: 'star', n: () => T7('Сузірʼя', 'Созвездия', 'Constellations', 'Gwiazdozbiory', 'Constelaciones', 'Constellations', 'Sternbilder'), t: () => T7('Проведи всі лінії, не проходячи жодною двічі.', 'Проведи все линии, не проходя ни по одной дважды.', 'Trace every line without repeating one.', 'Przejdź każdą linię dokładnie raz.', 'Traza todas las líneas sin repetir ninguna.', 'Trace toutes les lignes sans repasser.', 'Zieh jede Linie genau einmal nach.') },
  { id: 'stream', icon: 'water', n: () => T7('Струмок', 'Ручей', 'The stream', 'Strumyk', 'El arroyo', 'Le ruisseau', 'Der Bach'), t: () => T7('Повертай русла, щоб вода дійшла всюди.', 'Поворачивай русла, чтобы вода дошла везде.', 'Turn the channels so water reaches everywhere.', 'Obracaj koryta, aż woda dotrze wszędzie.', 'Gira los cauces para que el agua llegue a todo.', 'Tourne les lits pour que l’eau aille partout.', 'Dreh die Rinnen, bis das Wasser überall ankommt.') },
  { id: 'pairs', icon: 'diamond', n: () => T7('Пари', 'Пары', 'Pairs', 'Pary', 'Parejas', 'Paires', 'Paare'), t: () => T7('Знайди однакові знахідки.', 'Найди одинаковые находки.', 'Find the matching treasures.', 'Znajdź takie same znaleziska.', 'Encuentra los hallazgos iguales.', 'Retrouve les trouvailles identiques.', 'Finde die gleichen Fundstücke.') }
];
function __rgBits(n) { var k = 0; while (n) { k += n & 1; n >>= 1; } return k; }
function __rgDice(seed) { var s = (seed * 7919 + 17) >>> 0; return function () { s = s + 0x6D2B79F5 >>> 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function __rgNext() { return T7('Далі', 'Далее', 'Continue', 'Dalej', 'Seguir', 'Continuer', 'Weiter'); }
function __rgAnew() { return T7('Спочатку', 'Сначала', 'Start over', 'Od nowa', 'De nuevo', 'Recommencer', 'Von vorn'); }
async function __rgSolved(p) {   // записати розгадку; перша за день дає іскру
  await __rgSync(); var first = __rg.saga.pd !== X(); await __rgSagaSave(Object.assign(p(__rg.saga), first ? { pd: X(), bonus: __rg.saga.bonus + 1 } : {})); __rgSound(first); return first;
}
function __rgSvg(html, vb, cls) { return o('div', { class: cls, html: '<svg viewBox="' + vb + '" aria-hidden="true">' + html + '</svg>' }); }   // лише власні числа, без тексту людини
function __rgSkyPic(i) { var P = __rgSky[i][1].split(' ').map(function (x) { return x.split(','); }); return __rgSvg(__rgSky[i][2].split(' ').map(function (e) { var a = P[e[0]], b = P[e[1]]; return '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>'; }).join('') + P.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5"/>'; }).join(''), '0 0 100 100', 'rg-sky-pic'); }
function __rgGameHead(t, title, sub) { t.append(o('header', { class: 'page-head' }, __rgBack('games', __rgGamesWord()), o('h1', { class: 'page-title', text: title }), o('p', { class: 'page-sub', text: sub }))); }
async function __rgGamesPage(t) {
  var s = __rg.saga; __rgHead(t, __rgGamesWord(), s.pd === X() ? T7('Іскру за сьогодні вже здобуто', 'Искра за сегодня уже получена', 'Today’s spark is already yours', 'Dzisiejsza iskra już zdobyta', 'La chispa de hoy ya es tuya', 'L’étincelle du jour est déjà à toi', 'Der Funke für heute ist schon da') : T7('Перша розгадка дня: +1 іскра', 'Первая разгадка дня: +1 искра', 'First solve of the day: +1 spark', 'Pierwsza zagadka dnia: +1 iskra', 'Primera solución del día: +1 chispa', 'Première réussite du jour : +1 étincelle', 'Erste Lösung des Tages: +1 Funke'));
  var c = o('div', { class: 'card rg-sheet' }), cnt = [__rgBits(s.ps) + ' / 15', String(s.pw), String(s.pm)];
  __rgGameList.forEach(function (g, i) { c.append(o('button', { class: 'rg-line', onclick: function () { C('game?id=' + g.id); } }, __rgIcon(g.icon), o('span', { class: 'rg-line-t' }, o('b', { text: g.n() }), o('small', { text: g.t() })), o('span', { class: 'rg-count', text: cnt[i] }))); }); t.append(c);
  if (s.ps) { var g = o('div', { class: 'rg-sky' }); __rgSky.forEach(function (x, i) { if (s.ps >> i & 1) g.append(o('button', { type: 'button', 'aria-label': x[0](), onclick: function () { C('game?id=stars&n=' + i); } }, __rgSkyPic(i), o('span', { text: x[0]() }))); }); t.append(o('div', { class: 'card rg-night' }, o('h2', { text: T7('Твоє небо', 'Твоё небо', 'Your sky', 'Twoje niebo', 'Tu cielo', 'Ton ciel', 'Dein Himmel') }), g)); }
}
async function __rgGamePage(t) {
  var q = new URLSearchParams(location.hash.split('?')[1] || ''), g = __rgGameList.find(function (x) { return x.id === q.get('id'); }); if (!g) { C('games'); return; }
  __rgGameHead(t, g.n(), g.t()); var box = o('div', { class: 'card rg-play' + (g.id === 'stars' ? ' rg-night' : '') }); t.append(box);
  ({ stars: __rgStars, stream: __rgStream, pairs: __rgPairs })[g.id](box, q.get('n'));
}
function __rgFinish(box, title, first, next) {   // розгадано: назва, іскра, далі
  box.append(o('div', { class: 'rg-fin', role: 'status' }, o('b', { text: title }), first ? o('span', { class: 'rg-up', text: '+1 ' + T7('іскра', 'искра', 'spark', 'iskra', 'chispa', 'étincelle', 'Funke') }) : '', o('button', { class: 'btn primary block', onclick: next, text: __rgNext() })));
}
function __rgStars(box, want) {
  var s = __rg.saga, i = want == null || want === '' ? 0 : __rgInt(want, 14); if (want == null || want === '') { while (i < 15 && s.ps >> i & 1) i++; if (i > 14) i = new Date().getDate() % 15; }
  var P = __rgSky[i][1].split(' ').map(function (x) { return x.split(',').map(Number); }), E = __rgSky[i][2].split(' '), used, at, fails = 0, end = false;
  var NS = 'http://www.w3.org/2000/svg', el = function (n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }, svg = el('svg', { viewBox: '-4 -4 108 108', class: 'rg-stars' });
  var L = E.map(function (e) { var a = P[e[0]], b = P[e[1]], l = el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }); svg.append(l); return l; });
  var D = P.map(function (p, k) { var g = el('g', { role: 'button', tabindex: '0', 'aria-label': String(k + 1) }); g.append(el('circle', { cx: p[0], cy: p[1], r: 9, class: 'hit' }), el('circle', { cx: p[0], cy: p[1], r: 3.4, class: 'dot' })); svg.append(g); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); step(k); } }); return g; });
  var odd = P.map(function (_p, k) { return E.filter(function (e) { return e.indexOf(k) >= 0; }).length % 2; }), good = odd.map(function (x) { return odd.indexOf(1) < 0 || x; });
  function draw() { L.forEach(function (l, k) { l.classList.toggle('on', !!used[k]); }); D.forEach(function (d, k) { d.classList.toggle('at', at === k); d.classList.toggle('tip', at < 0 && fails > 1 && !!good[k]); }); }
  function reset() { used = E.map(function () { return 0; }); at = -1; draw(); }
  async function step(k) {
    if (end || k === at) return; if (at < 0) { at = k; draw(); return; }
    var e = E.findIndex(function (x, n) { return !used[n] && (x === '' + at + k || x === '' + k + at); }); if (e < 0) return;
    used[e] = 1; at = k; draw(); if (used.indexOf(0) >= 0) return;
    end = true; svg.classList.add('won'); again.remove(); var first = await __rgSolved(function (s) { return { ps: s.ps | 1 << i }; }); __rgFinish(box, __rgSky[i][0](), first, function () { A(box); __rgStars(box); });
  }
  var near = function (ev) { var r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 108 - 4, y = (ev.clientY - r.top) / r.height * 108 - 4; return P.findIndex(function (p) { return Math.hypot(p[0] - x, p[1] - y) < 9; }); }, held = false;
  svg.addEventListener('pointerdown', function (ev) { held = true; var k = near(ev); if (k >= 0) step(k); }); svg.addEventListener('pointermove', function (ev) { if (!held || !ev.buttons) return; var k = near(ev); if (k >= 0) step(k); }); svg.addEventListener('pointerup', function () { held = false; });
  var again = o('button', { class: 'btn ghost block', onclick: function () { if (used.indexOf(1) >= 0) fails++; reset(); }, text: __rgAnew() }); box.append(svg, again); reset();
}
function __rgStreamMake(level) { for (var k = 0, g; k < 40; k++) { g = __rgStreamTry(level, k); if (g.full) break; } return g; }
function __rgStreamTry(level, k0) {   // дерево русел по всій сітці, потім кожне повернуто; те саме число — та сама загадка
  var n = level < 3 ? 4 : level < 10 ? 5 : 6, R = __rgDice(level + 1 + k0 * 10007), m = Array(n * n).fill(0), seen = Array(n * n).fill(0), src = Math.floor(R() * n * n), st = [src]; seen[src] = 1;
  while (st.length) { var c = R() < .7 ? st[st.length - 1] : st[Math.floor(R() * st.length)], op = [0, 1, 2, 3].filter(function (d) { var k = __rgSide(c, d, n); return k >= 0 && !seen[k] && __rgBits(m[c]) < 3; }); if (!op.length) { st.splice(st.indexOf(c), 1); continue; } var d = op[Math.floor(R() * op.length)], k = __rgSide(c, d, n); m[c] |= 1 << d; m[k] |= 1 << (d + 2) % 4; seen[k] = 1; st.push(k); }
  return { n: n, src: src, sol: m, m: m.map(function (x) { for (var r = Math.floor(R() * 4); r > 0; r--) x = __rgTurn(x); return x; }), full: seen.indexOf(0) < 0 };
}
function __rgSide(c, d, n) { var x = c % n, y = Math.floor(c / n); x += [0, 1, 0, -1][d]; y += [-1, 0, 1, 0][d]; return x < 0 || y < 0 || x >= n || y >= n ? -1 : y * n + x; }   // 0 угору, 1 праворуч, 2 донизу, 3 ліворуч
function __rgTurn(x) { return (x << 1 | x >> 3) & 15; }
function __rgWet(g) { var w = Array(g.m.length).fill(0), q = [g.src]; w[g.src] = 1; while (q.length) { var c = q.pop(); for (var d = 0; d < 4; d++) { var k = __rgSide(c, d, g.n); if (g.m[c] >> d & 1 && k >= 0 && !w[k] && g.m[k] >> (d + 2) % 4 & 1) { w[k] = 1; q.push(k); } } } return w; }
function __rgStream(box) {
  var lvl = __rg.saga.pw, g = __rgStreamMake(lvl), end = false, turn = g.m.map(function () { return 0; }), grid = o('div', { class: 'rg-pipes', style: '--n:' + g.n });
  if (__rgWet(g).indexOf(0) < 0) { var j = g.m.findIndex(function (x) { return __rgTurn(x) !== x; }); g.m[j] = __rgTurn(g.m[j]); }   // уже складене не показуємо
  var D = ['M50 50V0', 'M50 50H100', 'M50 50V100', 'M50 50H0'], cells = g.m.map(function (x, c) {
    var end1 = __rgBits(x) === 1, h = '<path d="' + D.filter(function (_d, d) { return x >> d & 1; }).join('') + '"/>' + (c === g.src ? '<circle class="src" cx="50" cy="50" r="27"/>' : end1 ? '<circle class="bud" cx="50" cy="50" r="20"/>' : '<circle cx="50" cy="50" r="12"/>');
    var b = o('button', { type: 'button', 'aria-label': (Math.floor(c / g.n) + 1) + ', ' + (c % g.n + 1), onclick: function () { if (end) return; g.m[c] = __rgTurn(g.m[c]); turn[c]++; draw(); check(); }, html: '<svg viewBox="0 0 100 100" aria-hidden="true">' + h + '</svg>' }); grid.append(b); return b;
  });
  function draw() { var w = __rgWet(g); cells.forEach(function (b, c) { b.classList.toggle('wet', !!w[c]); b.firstChild.style.transform = 'rotate(' + turn[c] * 90 + 'deg)'; }); return w; }
  async function check() { if (__rgWet(g).indexOf(0) >= 0) return; end = true; grid.classList.add('won'); var first = await __rgSolved(function (s) { return { pw: Math.min(9999, s.pw + 1) }; }); __rgFinish(box, T7('Вода всюди', 'Вода везде', 'Water everywhere', 'Woda dotarła wszędzie', 'Agua por todas partes', 'L’eau est partout', 'Überall Wasser'), first, function () { A(box); __rgStream(box); }); }
  box.append(o('div', { class: 'rg-h' }, o('h2', { text: T7('Струмок', 'Ручей', 'Stream', 'Strumyk', 'Arroyo', 'Ruisseau', 'Bach') + ' ' + (lvl + 1) })), grid); draw();
}
function __rgPairs(box) {
  var R = __rgDice(Math.floor(Math.random() * 1e6)), sh = function (l) { for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }, ids = sh(__rgFinds.map(function (_f, i) { return i; })).slice(0, 8), deck = sh(ids.concat(ids)), open = [], left = 8, tm = 0, grid = o('div', { class: 'rg-cards' });
  var hid = T7('Закрита', 'Закрыта', 'Face down', 'Zakryta', 'Boca abajo', 'Cachée', 'Verdeckt'), set = function (c, on) { B[c].classList.toggle('on', on); B[c].setAttribute('aria-label', on ? __rgFinds[deck[c]][1]() : hid + ' ' + (c + 1)); };
  function shut() { clearTimeout(tm); tm = 0; open.forEach(function (c) { set(c, false); }); open = []; }
  async function flip(c) {
    if (B[c].classList.contains('on')) return; if (open.length === 2) shut(); set(c, true); open.push(c); if (open.length < 2) return;
    if (deck[open[0]] !== deck[open[1]]) { tm = setTimeout(shut, 1300); return; }
    open.forEach(function (x) { B[x].classList.add('ok'); }); open = []; if (--left) return;
    var first = await __rgSolved(function (s) { return { pm: Math.min(9999, s.pm + 1) }; }); __rgFinish(box, T7('Усі пари разом', 'Все пары вместе', 'All pairs together', 'Wszystkie pary razem', 'Todas las parejas juntas', 'Toutes les paires réunies', 'Alle Paare beisammen'), first, function () { A(box); __rgPairs(box); });
  }
  var B = deck.map(function (k, c) { return o('button', { type: 'button', class: 'rg-flip', 'aria-label': hid + ' ' + (c + 1), 'data-k': String(k), onclick: function () { flip(c); } }, o('span', {}, M[__rgFinds[k][0]]())); }); grid.append(...B); box.append(grid);
}
__rgPage('games', __rgGamesPage); __rgPage('game', __rgGamePage);
M.puzzle = M.puzzle || function () { return nf('<path d="M220.27,158.54a8,8,0,0,0-7.7-.46,20,20,0,1,1,0-36.16A8,8,0,0,0,224,114.69V72a16,16,0,0,0-16-16H171.78a35.36,35.36,0,0,0,.22-4,36.11,36.11,0,0,0-11.36-26.24,36,36,0,0,0-60.55,23.62,36.56,36.56,0,0,0,.14,6.62H64A16,16,0,0,0,48,72v32.22a35.36,35.36,0,0,0-4-.22,36.12,36.12,0,0,0-26.24,11.36,35.7,35.7,0,0,0-9.69,27,36.08,36.08,0,0,0,33.31,33.6,35.68,35.68,0,0,0,6.62-.14V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V165.31A8,8,0,0,0,220.27,158.54ZM208,208H64V165.31a8,8,0,0,0-11.43-7.23,20,20,0,1,1,0-36.16A8,8,0,0,0,64,114.69V72h46.69a8,8,0,0,0,7.23-11.43,20,20,0,1,1,36.16,0A8,8,0,0,0,161.31,72H208v32.23a35.68,35.68,0,0,0-6.62-.14A36,36,0,0,0,204,176a35.36,35.36,0,0,0,4-.22Z"/>'); };

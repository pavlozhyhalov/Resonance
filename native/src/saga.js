/* Гра, частина 2: супутник, тіні, спорядження, табір, літопис.
   settings.saga: i — скільки тіней розсіяно, l — зібране світло, u — уже надіслане нинішній тіні, d — день останньої перемоги,
   deed/dd — відкладена справа й день останньої зарахованої, bonus/spent — іскри понад квести й витрачені, camp — споруди (біти).
   Правила ті самі: без термінів і втрат, нагорода відома наперед, випадковості й покупок за гроші немає. */
var __rgNeed = [9, 9, 9, 12, 12, 12, 15, 15, 15, 15], __rgDeedLight = 3, __rgWinSparks = 5;
function __rgSagaClean(s) {
  s = s && typeof s === 'object' ? s : {}; var day = function (v) { return typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) ? v : ''; };
  return { i: __rgInt(s.i, 9999), l: __rgInt(s.l, 99999), u: __rgInt(s.u, 15), d: day(s.d), deed: typeof s.deed === 'string' ? s.deed.slice(0, 80) : '', dd: day(s.dd), bonus: __rgInt(s.bonus, 99999), spent: __rgInt(s.spent, 99999), camp: __rgInt(s.camp, 63), own: __rgInt(s.own, 7), b: __rgInt(s.b, 5), bu: __rgInt(s.bu, 24), land: s.land === 0 ? 0 : __rgInt(s.land, 4) || -1, find: __rgInt(s.find, 32767), fd: day(s.fd), ps: __rgInt(s.ps, 32767), pw: __rgInt(s.pw, 9999), pm: __rgInt(s.pm, 9999), pd: day(s.pd), w: __rgInt(s.w, 9999), tq: __rgInt(s.tq, 10), dc: __rgInt(s.dc, 31), dd2: day(s.dd2), ch: day(s.ch), run: __rgRunClean(s.run), fg: __rgInts(s.fg, 4, 5), sp: __rgInts(s.sp, 3, 3), fa: __rgInt(s.fa, 3), fad: day(s.fad), fx: __rgInt(s.fx, 1e9) };
}
function __rgInts(l, n, max) { return Array.from({ length: n }, function (_x, i) { return __rgInt(Array.isArray(l) ? l[i] : 0, max); }); }
async function __rgSagaSave(p) { __rg.saga = Object.assign({}, __rg.saga, p); await Y.save({ saga: __rg.saga }); }
function __rgWon() { return Math.min(10, (__rg.saga || {}).i || 0); }
// ---------- речі ----------
// s — місце в hero.gear: 0 голова, 1 рука, 2 спина, 3 плащ
var __rgItems = [
  { s: 0, icon: 'crown', n: () => T7('Вінок галявини', 'Венок поляны', 'Glade Wreath', 'Wianek z polany', 'Corona del claro', 'Couronne de la clairière', 'Lichtungskranz') },
  { s: 2, icon: 'backpack', n: () => T7('Рюкзак мандрівника', 'Рюкзак странника', 'Traveller’s Pack', 'Plecak wędrowca', 'Mochila de viaje', 'Sac du voyageur', 'Reiserucksack') },
  { s: 0, icon: 'crown', n: () => T7('Гостроверхий капелюх', 'Остроконечная шляпа', 'Pointed Hat', 'Spiczasty kapelusz', 'Sombrero puntiagudo', 'Chapeau pointu', 'Spitzhut') },
  { s: 1, icon: 'sword', n: () => T7('Лютня', 'Лютня', 'Lute', 'Lutnia', 'Laúd', 'Luth', 'Laute') },
  { s: 1, icon: 'sword', n: () => T7('Кришталевий посох', 'Хрустальный посох', 'Crystal Staff', 'Kryształowa laska', 'Báculo de cristal', 'Bâton de cristal', 'Kristallstab') },
  { s: 0, icon: 'crown', n: () => T7('Роги лісу', 'Рога леса', 'Forest Antlers', 'Leśne poroże', 'Astas del bosque', 'Bois de la forêt', 'Waldgeweih') },
  { s: 3, icon: 'sparkle', n: () => T7('Зоряний плащ', 'Звёздный плащ', 'Star Cloak', 'Gwiezdny płaszcz', 'Capa estelar', 'Cape étoilée', 'Sternenumhang') },
  { s: 1, icon: 'sword', n: () => T7('Меч світанку', 'Меч рассвета', 'Sword of Dawn', 'Miecz świtu', 'Espada del alba', 'Épée de l’aube', 'Schwert der Dämmerung') },
  { s: 3, icon: 'sparkle', n: () => T7('Листяний плащ', 'Лиственный плащ', 'Leaf Cloak', 'Liściasty płaszcz', 'Capa de hojas', 'Cape de feuilles', 'Blätterumhang') },
  { s: 2, icon: 'sparkle', n: () => T7('Крила', 'Крылья', 'Wings', 'Skrzydła', 'Alas', 'Ailes', 'Flügel') }
];
function __rgGearClean(g) { return [0, 1, 2, 3].map(function (s) { var v = Array.isArray(g) ? g[s] : -1; return Number.isInteger(v) && __rgItems[v] && __rgItems[v].s === s ? v : -1; }); }
function __rgGear() { return ((__rg.hero && __rg.hero.gear) || [-1, -1, -1, -1]).map(function (v) { return v < __rgWon() ? v : -1; }); }
function __rgItemPic(i, w, h) {
  var b = o('span', { class: 'rg-hero rg-item-pic', 'aria-hidden': 'true' });
  __rgMore().then(function (R) { return new Promise(requestAnimationFrame).then(function () {
    var c = __rgItems[i].s === 3, H = __rg.hero || {};
    b.append(o('img', { alt: '', src: c ? R.shot({ look: { skin: H.skin || 0, hair: H.hair || 0, hairC: H.hairC || 0, cloak: H.cloak || 0, beard: 0 }, path: H.path || 0, tier: 1, gear: [-1, -1, -1, i] }, w, h, 'full', { dark: false, turn: 2.7 }) : R.item(i, w, h) }));
  }); }).catch(function () { b.append(M[__rgItems[i].icon]()); });
  return b;
}
function __rgFoeBin() { return __rgMore().then(function (R) { return R.foe('3d/foe.bin?h=__3D_V__').then(function () { return R; }); }); }   // противники
function __rgLordBin() { return __rgMore().then(function (R) { return R.lord('3d/lord.bin?h=__3D_V__').then(function () { return R; }); }); }   // стражі підземель
function __rgBig() { return __rgMore().then(function (R) { return R.boss('3d/boss.bin?h=__3D_V__').then(function () { return R; }); }); }   // боси
function __rgMore() { return __rg3d().then(function (R) { return R.more('3d/saga.bin?h=__3D_V__').then(function () { return R; }); }); }

// ---------- супутник ----------
var __rgPets = [() => T7('Лисеня', 'Лисёнок', 'Fox cub', 'Lisek', 'Zorrito', 'Renardeau', 'Fuchswelpe'), () => T7('Ведмежа', 'Медвежонок', 'Bear cub', 'Niedźwiadek', 'Osezno', 'Ourson', 'Bärenjunges'), () => T7('Совеня', 'Совёнок', 'Owlet', 'Sówka', 'Búho joven', 'Petite chouette', 'Eulenküken')];
var __rgBond = [0, 6, 18, 40, 80, 150];   // виконаних квестів до рівня дружби
function __rgPet() { var p = __rg.hero && __rg.hero.pet; return p == null ? -1 : p; }
function __rgBondOf(n) { var k = 0; while (k < 5 && n >= __rgBond[k + 1]) k++; return { n: k + 1, fill: k === 5 ? 1 : (n - __rgBond[k]) / (__rgBond[k + 1] - __rgBond[k]), left: k === 5 ? 0 : __rgBond[k + 1] - n, size: .75 + .05 * k }; }
function __rgPetName() { return (__rg.hero && __rg.hero.petName) || (__rgPet() < 0 ? '' : __rgPets[__rgPet()]()); }
function __rgPetWord() { return T7('Супутник', 'Спутник', 'Companion', 'Towarzysz', 'Compañero', 'Compagnon', 'Begleiter'); }
function __rgBack(to, label) { return o('button', { class: 'back-link', onclick: function () { C(to); }, text: '‹ ' + label }); }
function __rgHeroWord() { return T7('Герой', 'Герой', 'Hero', 'Bohater', 'Héroe', 'Héros', 'Held'); }
function __rgHead(t, title, sub, back, word) { t.append(o('header', { class: 'page-head' }, __rgBack(back || 'rozvytok', word || __rgHeroWord()), o('h1', { class: 'page-title', text: title }), sub ? o('p', { class: 'page-sub', text: sub }) : '')); }
function __rgPage(name, fn) { V(name, { theme: 'cosmic', navKey: 'rozvytok', render: async function (t) { if (!__rg.on) { C('home'); return; } await __rgSync(); return fn(t); } }); }
async function __rgSync() { var set = await Y.get(); __rg.saga = __rgSagaClean(set.saga); __rg.quests = Math.max(0, Math.floor(+(set.quest || {}).sparks) || 0); __rg.bond = __rgBondOf(__rg.quests); }
function __rgSparks() { return Math.max(0, (__rg.quests || 0) + __rg.saga.bonus - __rg.saga.spent); }

// речі супутника: куплені за іскри назавжди; дзвіночок і шарф — на шию, шапка — на голову
var __rgPetItems = [
  { s: 0, p: 8, icon: 'bell', n: () => T7('Дзвіночок', 'Колокольчик', 'Little bell', 'Dzwoneczek', 'Cascabel', 'Clochette', 'Glöckchen') },
  { s: 0, p: 15, icon: 'scarf', n: () => T7('Теплий шарф', 'Тёплый шарф', 'Warm scarf', 'Ciepły szalik', 'Bufanda cálida', 'Écharpe chaude', 'Warmer Schal') },
  { s: 1, p: 25, icon: 'beanie', n: () => T7('Вʼязана шапка', 'Вязаная шапка', 'Knitted hat', 'Czapka z pomponem', 'Gorro de lana', 'Bonnet en laine', 'Strickmütze') }];
function __rgWearClean(w) { return [0, 1].map(function (s) { var v = Array.isArray(w) ? w[s] : -1; return __rgPetItems[v] && __rgPetItems[v].s === s ? v : -1; }); }
function __rgPetWear() { var own = (__rg.saga || {}).own || 0; return ((__rg.hero || {}).petWear || [-1, -1]).map(function (v) { return v >= 0 && own >> v & 1 ? v : -1; }); }
function __rgShort(left) { return T7('Ще іскор: ' + left + '. Кожен квест дає одну.', 'Ещё искр: ' + left + '. Каждый квест даёт одну.', 'Sparks to go: ' + left + '. Each quest gives one.', 'Brakuje iskier: ' + left + '. Każdy quest daje jedną.', 'Faltan chispas: ' + left + '. Cada misión da una.', 'Étincelles manquantes : ' + left + '. Chaque quête en donne une.', 'Noch Funken: ' + left + '. Jede Quest gibt einen.'); }
function __rgPetShop(redraw) {
  var card = o('div', { class: 'card rg-sheet' });
  function draw() {
    A(card); var have = __rgSparks(), own = __rg.saga.own, wear = __rgPetWear();
    card.append(o('div', { class: 'rg-id-top' }, o('b', { text: T7('Речі', 'Вещи', 'Outfit', 'Ubranka', 'Accesorios', 'Tenue', 'Ausstattung') }), o('span', { class: 'rg-lvl', text: T7('Іскор: ', 'Искр: ', 'Sparks: ', 'Iskry: ', 'Chispas: ', 'Étincelles : ', 'Funken: ') + have })));
    var put = async function (k, v) { var w = __rgPetWear(); w[__rgPetItems[k].s] = v; await __rgSave({ petWear: w }); draw(); redraw(); };
    __rgPetItems.forEach(function (x, k) {
      var has = own >> k & 1, on = wear[x.s] === k, left = x.p - have;
      card.append(o('div', { class: 'rg-line' }, __rgIcon(x.icon), o('span', { class: 'rg-line-t' }, o('b', { text: x.n() }), has ? '' : __rgBar(have / x.p)),
        has ? o('button', { class: 'btn small ghost', type: 'button', 'aria-pressed': String(on), 'aria-label': x.n(), onclick: function () { this.disabled = true; put(k, on ? -1 : k); }, text: on ? T7('Зняти', 'Снять', 'Take off', 'Zdejmij', 'Quitar', 'Retirer', 'Ablegen') : T7('Одягти', 'Надеть', 'Wear', 'Załóż', 'Poner', 'Mettre', 'Anlegen') })
          : o('button', { class: 'btn small ' + (left > 0 ? 'ghost' : 'primary'), type: 'button', 'aria-label': x.n() + ': ' + x.p + ' ' + __rgSparkWord(), onclick: async function () {
            if (left > 0) { $(__rgShort(left)); return; }
            this.disabled = true; await __rgSync(); if (__rg.saga.own >> k & 1 || __rgSparks() < x.p) { draw(); return; }
            await __rgSagaSave({ own: __rg.saga.own | 1 << k, spent: __rg.saga.spent + x.p }); __rgSound(true); await put(k, k);
          } }, M.sparkle(), o('span', { text: String(x.p) }))));
    });
  }
  draw(); return card;
}
async function __rgPetPage(t) {
  var st = await Ts(), reg = __rgTier(st.will.level), b = __rg.bond, cur = Math.max(0, __rgPet()), had = __rgPet() >= 0;
  __rgHead(t, had ? __rgPetName() : T7('Обери супутника', 'Выбери спутника', 'Choose a companion', 'Wybierz towarzysza', 'Elige un compañero', 'Choisis un compagnon', 'Wähle einen Begleiter'));
  var box = o('div', {}), row = o('div', { class: 'rg-petpick', role: 'group', 'aria-label': __rgPetWord() }), stage;
  function show() { var n = __rgScene('rg-stage', { reg: reg, tier: reg, empty: 1, pet: cur, petX: 0, petTurn: .1, petK: 1, z: 1.95, px: .5, py: .93 }); if (stage) stage.replaceWith(n); else box.append(n); stage = n; }
  async function pick(i) { cur = i; row.querySelectorAll('button').forEach(function (x, k) { x.classList.toggle('on', k === i); x.setAttribute('aria-pressed', String(k === i)); }); show(); if (had) await __rgSave({ pet: i }); }
  __rgPets.forEach(function (n, i) { row.append(o('button', { class: 'rg-chip' + (i === cur ? ' on' : ''), type: 'button', 'aria-pressed': String(i === cur), text: n(), onclick: function () { pick(i); } })); });
  show(); t.append(box, row);
  var name = o('input', { class: 'input', type: 'text', maxlength: '20', autocomplete: 'off', 'aria-label': T7('Ім’я супутника', 'Имя спутника', 'Companion’s name', 'Imię towarzysza', 'Nombre del compañero', 'Nom du compagnon', 'Name des Begleiters'), placeholder: T7('Ім’я супутника', 'Имя спутника', 'Companion’s name', 'Imię towarzysza', 'Nombre del compañero', 'Nom du compagnon', 'Name des Begleiters') });
  name.value = __rg.hero.petName || '';
  if (!had) { t.append(name, o('button', { class: 'btn primary big', onclick: async function () { this.disabled = true; await __rgSave({ pet: cur, petName: name.value.trim().slice(0, 20) }); __rgSound(true); C('home'); }, text: T7('Вирушити разом', 'Отправиться вместе', 'Set out together', 'Ruszajcie razem', 'Partir juntos', 'Partir ensemble', 'Gemeinsam aufbrechen') })); return; }
  name.onchange = function () { __rgSave({ petName: name.value.trim().slice(0, 20) }); };
  t.append(o('button', { class: 'btn primary big', onclick: function () { stage.cheer(); __rgSound(false); }, text: T7('Погладити', 'Погладить', 'Pet', 'Pogłaszcz', 'Acariciar', 'Caresser', 'Streicheln') }),
    o('div', { class: 'card rg-bond' }, o('div', { class: 'rg-id-top' }, o('b', { text: T7('Дружба', 'Дружба', 'Friendship', 'Przyjaźń', 'Amistad', 'Amitié', 'Freundschaft') }), o('span', { class: 'rg-lvl', text: __rgLevel(b.n) })), __rgBar(b.fill), o('p', { class: 'rg-next', text: b.left ? __rgQuestsLeft(b.left) : T7('Ви нерозлучні', 'Вы неразлучны', 'You’re inseparable', 'Jesteście nierozłączni', 'Sois inseparables', 'Vous êtes inséparables', 'Ihr seid unzertrennlich') })), __rgPetShop(function () { show(); stage.scrollIntoView({ block: 'center', behavior: 'smooth' }); }), name);
}
function __rgQuestsLeft(n) { return T7('Ще квестів: ' + n, 'Ещё квестов: ' + n, 'Quests to go: ' + n, 'Pozostało questów: ' + n, 'Misiones que faltan: ' + n, 'Quêtes restantes : ' + n, 'Noch Quests: ' + n); }
__rgPage('pet', __rgPetPage);

// ---------- тіні ----------
var __rgShades = [
  [() => T7('Відкладень', 'Откладун', 'The Later', 'Odkładacz', 'El Luego', 'Le Plus-Tard', 'Der Späterling'), () => T7('Шепоче «потім». Боїться першого маленького кроку.', 'Шепчет «потом». Боится первого маленького шага.', 'It whispers “later”. It fears the first small step.', 'Szepcze „potem”. Boi się pierwszego małego kroku.', 'Susurra «luego». Teme el primer paso pequeño.', 'Il murmure « plus tard ». Il craint le premier petit pas.', 'Er flüstert „später“. Er fürchtet den ersten kleinen Schritt.')],
  [() => T7('Гомін', 'Гомон', 'The Din', 'Zgiełk', 'El Bullicio', 'Le Vacarme', 'Das Getöse'), () => T7('Говорить сотнею голосів. Замовкає поруч із тишею.', 'Говорит сотней голосов. Умолкает рядом с тишиной.', 'It speaks in a hundred voices. Silence quiets it.', 'Mówi setką głosów. Milknie obok ciszy.', 'Habla con cien voces. Calla junto al silencio.', 'Il parle de cent voix. Le silence l’apaise.', 'Es spricht mit hundert Stimmen. Stille lässt es verstummen.')],
  [() => T7('Поспіх', 'Спешка', 'Haste', 'Pośpiech', 'La Prisa', 'La Hâte', 'Die Hast'), () => T7('Біжить, сам не знає куди. Не вміє робити одну справу за раз.', 'Бежит, сама не зная куда. Не умеет делать одно дело за раз.', 'It runs without knowing where. It can’t do one thing at a time.', 'Biegnie, sam nie wie dokąd. Nie umie robić jednej rzeczy naraz.', 'Corre sin saber adónde. No sabe hacer una sola cosa a la vez.', 'Elle court sans savoir où. Elle ne sait pas faire une chose à la fois.', 'Sie rennt und weiß nicht wohin. Eins nach dem anderen kann sie nicht.')],
  [() => T7('Сплутень', 'Путаник', 'The Tangle', 'Plątacz', 'El Enredo', 'L’Embrouille', 'Der Wirrling'), () => T7('Зав’язує думки у вузли. Розплутується по одній нитці.', 'Завязывает мысли в узлы. Распутывается по одной нитке.', 'It ties thoughts in knots. One thread at a time undoes it.', 'Wiąże myśli w supły. Rozplątuje się po jednej nitce.', 'Hace nudos con las ideas. Se deshace hilo a hilo.', 'Elle noue les pensées. Elle se défait fil après fil.', 'Er verknotet Gedanken. Faden für Faden löst er sich.')],
  [() => T7('Сумнів', 'Сомнение', 'Doubt', 'Zwątpienie', 'La Duda', 'Le Doute', 'Der Zweifel'), () => T7('Питає: «А чи зможеш?» Кожен пройдений день йому відповідає.', 'Спрашивает: «А сможешь ли?» Каждый пройденный день ему отвечает.', 'It asks, “Can you, though?” Every day you walk is an answer.', 'Pyta: „A dasz radę?” Każdy przebyty dzień mu odpowiada.', 'Pregunta: «¿Y podrás?» Cada día recorrido le responde.', 'Il demande : « En es-tu capable ? » Chaque jour parcouru lui répond.', 'Er fragt: „Schaffst du das?“ Jeder gegangene Tag antwortet ihm.')]
];
function __rgShadeName(i) { return __rgShades[i % 5][0]() + (i >= 5 && i < 10 ? ' II' : ''); }
function __rgShadeNow() {   // null — сьогодні вже розсіяно, наступна прийде іншого дня
  var s = __rg.saga; if (s.d === X()) return null; var big = __rgBossNow(); if (big) return big; var need = __rgNeed[s.i] || 15; return { i: s.i, m: s.i % 5, need: need, u: Math.min(s.u, need), send: Math.max(0, Math.min(s.l, need - s.u)), item: s.i < 10 ? s.i : -1 };
}
function __rgShadeWord() { return T7('Тінь на шляху', 'Тень на пути', 'A shadow on the path', 'Cień na ścieżce', 'Una sombra en el camino', 'Une ombre sur le chemin', 'Ein Schatten auf dem Weg'); }
function __rgLight(u, need) { return T7('Світло', 'Свет', 'Light', 'Światło', 'Luz', 'Lumière', 'Licht') + ' ' + u + ' / ' + need; }
function __rgPrize(i) { return i < 0 ? T7('Нагорода', 'Награда', 'Reward', 'Nagroda', 'Recompensa', 'Récompense', 'Belohnung') + ': +' + __rgWinSparks + ' ' + __rgSparkWord() : T7('Нагорода', 'Награда', 'Reward', 'Nagroda', 'Recompensa', 'Récompense', 'Belohnung') + ': ' + __rgItems[i].n(); }
function __rgSparkWord() { return T7('іскор', 'искр', 'sparks', 'iskier', 'chispas', 'étincelles', 'Funken'); }
function __rgGone() { return T7('Шлях вільний. Наступна тінь прийде іншого дня.', 'Путь свободен. Следующая тень придёт в другой день.', 'The path is clear. The next shadow will come another day.', 'Droga wolna. Następny cień przyjdzie innego dnia.', 'El camino está libre. La próxima sombra llegará otro día.', 'La voie est libre. La prochaine ombre viendra un autre jour.', 'Der Weg ist frei. Der nächste Schatten kommt an einem anderen Tag.'); }
function __rgSagaCard(will) {   // картка на головній: спершу супутник, потім тіні
  if (__rgPet() < 0) return o('button', { class: 'card rg-line rg-side', onclick: function () { C('pet'); } }, __rgIcon('paw'), o('span', { class: 'rg-line-t' }, o('b', { text: T7('Хтось чекає на тебе біля стежки', 'Кто-то ждёт тебя у тропы', 'Someone is waiting by the path', 'Ktoś czeka na ciebie przy ścieżce', 'Alguien te espera junto al sendero', 'Quelqu’un t’attend au bord du sentier', 'Am Weg wartet jemand auf dich') }), o('small', { text: T7('Обери супутника', 'Выбери спутника', 'Choose a companion', 'Wybierz towarzysza', 'Elige un compañero', 'Choisis un compagnon', 'Wähle einen Begleiter') })), o('span', { class: 'rg-q-c', text: '›' }));
  if (will.activeDays < 1 && !__rg.saga.i && !__rg.saga.l) return '';
  var c = __rgShadeNow(); if (!c) return '';
  return o('button', { class: 'card rg-line rg-side', onclick: function () { C('shadow'); } }, __rgIcon(c.boss == null ? 'ghost' : 'crown'), o('span', { class: 'rg-line-t' }, o('b', { text: c.boss == null ? __rgShadeName(c.i) : __rgBosses[c.boss][0]() }), __rgBar(c.u / c.need), o('small', { text: c.send ? T7('Можна надіслати світла: ' + c.send, 'Можно отправить света: ' + c.send, 'Light ready to send: ' + c.send, 'Światło do wysłania: ' + c.send, 'Luz lista para enviar: ' + c.send, 'Lumière à envoyer : ' + c.send, 'Licht zum Senden: ' + c.send) : __rgLight(c.u, c.need) })), o('span', { class: 'rg-q-c', text: '›' }));
}
async function __rgShadowPage(t) {
  var st = await Ts(), reg = __rgTier(st.will.level), c = __rgShadeNow(), busy = false;
  var big = c && c.boss != null; __rgHead(t, big ? __rgBosses[c.boss][0]() : c ? __rgShadeName(c.i) : __rgShadeWord(), big ? __rgBosses[c.boss][1]() : c ? __rgShades[c.m][1]() : '');
  var scene = __rgScene('rg-stage rg-duel', { reg: reg, tier: reg, x: -.62, turn: .55, petX: -1.12, petZ: .30, petTurn: .5, z: 1, px: .5, py: .93, shade: big ? { b: c.boss, calm: c.u / c.need * .8, x: .74, z: -1.0, s: .94, turn: -.42 } : c ? { i: c.m, x: .66, z: -.15, s: c.i < 5 ? .92 : c.m === 4 ? .97 : 1.02 } : null });
  t.append(scene);
  if (!c) { t.append(o('div', { class: 'card rg-center' }, o('p', { text: __rgGone() }), o('button', { class: 'btn primary block', onclick: function () { C('chronicle'); }, text: __rgChronicleWord() }))); return; }
  var bar = o('div', {}), send = o('button', { class: 'btn primary block', onclick: strike });
  function draw() { A(bar); bar.append(o('div', { class: 'rg-id-top' }, o('b', { text: __rgLight(c.u, c.need) }), o('span', { class: 'rg-lvl' })), __rgBar(c.u / c.need)); send.disabled = busy; send.textContent = c.send ? T7('Надіслати світло', 'Отправить свет', 'Send light', 'Wyślij światło', 'Enviar luz', 'Envoyer la lumière', 'Licht senden') + ' · ' + c.send : T7('Зібрати світло в квестах', 'Собрать свет в квестах', 'Gather light from quests', 'Zbierz światło w questach', 'Reunir luz en las misiones', 'Récolter la lumière des quêtes', 'Licht in Quests sammeln'); }
  async function strike() {
    if (busy) return; if (!c.send) { C('home'); return; } busy = true;
    var n = c.send, kill = c.u + n >= c.need, s = __rg.saga, i = s.i;   // спершу записуємо, потім показуємо: закритий застосунок нічого не втратить
    if (big) await __rgSagaSave(kill ? { b: s.b + 1, bu: 0, l: s.l - n, d: X() } : { bu: s.bu + n, l: s.l - n }); else if (kill) await __rgSagaSave({ i: i + 1, l: s.l - n, u: 0, d: X(), bonus: s.bonus + (i >= 10 ? __rgWinSparks : 0) }); else await __rgSagaSave({ l: s.l - n, u: s.u + n });
    c.u += n; c.send = 0; draw(); if (kill) send.remove(); __rgSound(false);
    scene.strike(n, kill, function () { if (!kill) { busy = false; draw(); return; } __rgSound(true); setTimeout(function () { if (scene.isConnected) big ? __rgBossVictory(c.boss) : __rgVictory(i); }, scene.live() ? 2300 : 300); }, big ? c.u / c.need * .8 : null);
  }
  draw(); t.append(o('div', { class: 'card rg-center' }, bar, send, o('div', { class: 'rg-prize' }, big ? o('span', { class: 'rg-prize-land' }, __rgLandPic(c.boss)) : c.item >= 0 ? __rgItemPic(c.item, 56, 56) : __rgIcon('sparkle'), o('span', { text: big ? T7('Нагорода: нова земля — ', 'Награда: новая земля — ', 'Reward: a new land, ', 'Nagroda: nowa kraina — ', 'Recompensa: una tierra nueva, ', 'Récompense : une terre nouvelle, ', 'Belohnung: ein neues Land – ') + __rgLands[c.boss][0]() : __rgPrize(c.item) }))), __rgDeedCard(c, function () { var k = __rgShadeNow(); if (k) { c.send = k.send; draw(); } }));
}
function __rgDeedCard(c, changed) {   // одна справа, яку людина сама відкладає
  var box = o('div', { class: 'card rg-deed' }), s = __rg.saga, paid = function () { return __rg.saga.dd === X(); };
  function draw() {
    A(box); s = __rg.saga; box.append(o('div', { class: 'rg-h' }, o('h2', { text: T7('Відкладена справа', 'Отложенное дело', 'Something you’ve put off', 'Odkładana sprawa', 'Algo que vas dejando', 'Une chose remise à plus tard', 'Etwas Aufgeschobenes') }), paid() ? '' : o('span', { class: 'rg-count', text: '+' + __rgDeedLight })));
    if (!s.deed) {
      var ph = T7('Наприклад, подзвонити майстрові', 'Например, позвонить мастеру', 'For example, call the plumber', 'Na przykład zadzwonić do fachowca', 'Por ejemplo, llamar al fontanero', 'Par exemple, appeler le plombier', 'Zum Beispiel den Handwerker anrufen'), f = o('input', { class: 'input', type: 'text', maxlength: '80', autocomplete: 'off', placeholder: ph, 'aria-label': ph }), b = o('button', { class: 'btn ghost block', onclick: async function () { var v = f.value.trim(); if (!v) { f.focus(); return; } b.disabled = true; await __rgSagaSave({ deed: v.slice(0, 80) }); draw(); }, text: T7('Записати', 'Записать', 'Write it down', 'Zapisz', 'Anotar', 'Noter', 'Notieren') });
      box.append(f, b); return;
    }
    box.append(o('p', { class: 'rg-deed-t', text: s.deed }), o('div', { class: 'rg-two' }, o('button', { class: 'btn primary', onclick: async function () { this.disabled = true; var p = paid(); await __rgSagaSave({ deed: '', dd: X(), l: __rg.saga.l + (p ? 0 : __rgDeedLight) }); if (!p) __rgBanner({ icon: 'sparkle' }, '+' + __rgDeedLight + ' ' + T7('світла', 'света', 'light', 'światła', 'de luz', 'de lumière', 'Licht')); draw(); changed(); }, text: T7('Зроблено', 'Сделано', 'Done', 'Zrobione', 'Hecho', 'C’est fait', 'Erledigt') }),
      o('button', { class: 'btn ghost', onclick: async function () { await __rgSagaSave({ deed: '' }); draw(); }, text: T7('Прибрати', 'Убрать', 'Remove', 'Usuń', 'Quitar', 'Retirer', 'Entfernen') })));
  }
  draw(); return box;
}
function __rgVictory(i) {
  var it = i < 10 ? i : -1, m = $e(o('div', { class: 'rg-story' }, it >= 0 ? o('div', { class: 'rg-won' }, __rgItemPic(it, 180, 180)) : o('div', { class: 'rg-won small' }, __rgIcon('sparkle')), o('h2', { text: T7('Тінь розсіялась', 'Тень рассеялась', 'The shadow is gone', 'Cień się rozwiał', 'La sombra se ha disipado', 'L’ombre s’est dissipée', 'Der Schatten ist verflogen') }), o('p', { text: it >= 0 ? __rgItems[it].n() : '+' + __rgWinSparks + ' ' + __rgSparkWord() }),
    o('button', { class: 'btn primary block', onclick: async function () { this.disabled = true; if (it >= 0) await __rgWear(it, true); m.close(); C(it >= 0 ? 'gear' : 'home'); }, text: it >= 0 ? T7('Вдягнути', 'Надеть', 'Put it on', 'Załóż', 'Ponértelo', 'L’équiper', 'Anlegen') : T7('Далі', 'Далее', 'Continue', 'Dalej', 'Seguir', 'Continuer', 'Weiter') }), it >= 0 ? o('button', { class: 'btn ghost block', onclick: function () { m.close(); C('home'); }, text: T7('Далі', 'Далее', 'Continue', 'Dalej', 'Seguir', 'Continuer', 'Weiter') }) : ''));
}
__rgPage('shadow', __rgShadowPage);

// ---------- спорядження ----------
function __rgGearWord() { return T7('Спорядження', 'Снаряжение', 'Gear', 'Ekwipunek', 'Equipo', 'Équipement', 'Ausrüstung'); }
async function __rgWear(i, on) { var g = __rgGear(); g[__rgItems[i].s] = on ? i : -1; await __rgSave({ gear: g }); }
async function __rgGearPage(t) {
  var st = await Ts(), w = st.will, reg = __rgTier(w.level), grid = o('div', { class: 'rg-items' });
  __rgHead(t, __rgGearWord(), __rgWon() + ' / 10');
  var stage = __rgScene('rg-stage tall', { reg: reg, tier: reg, spin: 1, z: 1, turn: .3, py: .97, noPet: 1 }); t.append(stage, grid);
  __rgItems.forEach(function (x, i) {
    var open = i < __rgWon(), b = o('button', { class: 'rg-item' + (open ? '' : ' lock'), type: 'button', onclick: async function () {
      if (!open) { $(T7('Її береже тінь: ', 'Её хранит тень: ', 'Guarded by a shadow: ', 'Strzeże jej cień: ', 'Lo guarda una sombra: ', 'Gardé par une ombre : ', 'Ein Schatten bewacht es: ') + __rgShadeName(i)); return; }
      await __rgWear(i, __rgGear()[x.s] !== i); mark(); stage.update(__rg.hero); if (x.s >= 2 && __rgGear()[x.s] === i) stage.hop(); } }, __rgItemPic(i, 84, 84), o('span', { text: x.n() }));
    b.__i = i; grid.append(b);
  });
  function mark() { var g = __rgGear(); [].forEach.call(grid.children, function (b) { var on = g.indexOf(b.__i) >= 0; b.classList.toggle('on', on); if (b.__i < __rgWon()) b.setAttribute('aria-pressed', String(on)); }); }
  mark();
  if (reg < 4) t.append(o('div', { class: 'card rg-nextlook' }, __rgFigure(__rg.hero, __rg.hero.path, reg + 1, 'locked', 100, 120), o('div', {}, o('b', { text: T7('Наступне вбрання', 'Следующий наряд', 'Next outfit', 'Następny strój', 'Próximo atuendo', 'Prochaine tenue', 'Nächste Kleidung') }), o('p', { class: 'rg-next', text: __rgLevel(reg * 3 + 4) + ' · ' + __rgDays(gi[reg * 3 + 3] - w.activeDays) }))));
}
__rgPage('gear', __rgGearPage);

// ---------- табір ----------
var __rgCamp = [
  { p: 10, n: () => T7('Намет', 'Палатка', 'Tent', 'Namiot', 'Tienda', 'Tente', 'Zelt') },
  { p: 20, n: () => T7('Лава з пледом', 'Скамья с пледом', 'Bench and blanket', 'Ławka z kocem', 'Banco con manta', 'Banc et plaid', 'Bank mit Decke') },
  { p: 45, n: () => T7('Ліхтарики', 'Фонарики', 'Lanterns', 'Lampiony', 'Farolillos', 'Lampions', 'Laternen') },
  { p: 30, n: () => T7('Грядка', 'Грядка', 'Garden bed', 'Grządka', 'Huerto', 'Potager', 'Gartenbeet') },
  { p: 70, n: () => T7('Телескоп', 'Телескоп', 'Telescope', 'Teleskop', 'Telescopio', 'Télescope', 'Teleskop') },
  { p: 120, n: () => T7('Хатинка', 'Домик', 'Cottage', 'Chatka', 'Casita', 'Maisonnette', 'Häuschen') }
];
var __rgCampOrder = [5, 2, 0, 4, 1, 3];   // від найдальшого до найближчого
function __rgCampWord() { return T7('Табір', 'Лагерь', 'Camp', 'Obóz', 'Campamento', 'Campement', 'Lager'); }
async function __rgCampPage(t) {
  var st = await Ts(), tier = __rgTier(st.will.level), list = o('div', { class: 'card rg-sheet' }), box = o('div', {}), sub = o('p', { class: 'page-sub' }), stage;
  __rgHead(t, __rgCampWord()); t.querySelector('.page-head').append(sub); t.append(box, list);
  function draw(fresh) {
    var s = __rg.saga, have = __rgSparks(), layers = __rgCampOrder.filter(function (k) { return s.camp >> k & 1; });
    sub.textContent = T7('Іскор: ', 'Искр: ', 'Sparks: ', 'Iskry: ', 'Chispas: ', 'Étincelles : ', 'Funken: ') + have;
    var n = __rgScene('rg-stage rg-camp', { reg: 5, tier: tier, x: -.16, turn: .22, fx: .96, fz: .5, fire: 2, petX: .42, petZ: .7, petTurn: -.2, layers: layers, fresh: fresh, z: 1, px: .5, py: .5 }); if (stage) stage.replaceWith(n); else box.append(n); stage = n;
    A(list); __rgCamp.map(function (x, k) { return [x, k]; }).sort(function (a, b) { return a[0].p - b[0].p; }).forEach(function (q) {
      var x = q[0], k = q[1], own = s.camp >> k & 1, left = x.p - have;
      list.append(o('div', { class: 'rg-line' }, __rgIcon(k === 2 ? 'bulb' : k === 5 ? 'home' : k === 3 ? 'tree' : k === 4 ? 'telescope' : k === 1 ? 'bench' : 'tent'), o('span', { class: 'rg-line-t' }, o('b', { text: x.n() }), o('small', { text: __rgCampGives[k]() }), own ? '' : __rgBar(have / x.p)),
        own ? o('span', { class: 'rg-q-c rg-own', text: '✓' }) : o('button', { class: 'btn small ' + (left > 0 ? 'ghost' : 'primary'), type: 'button', 'aria-label': x.n() + ': ' + x.p + ' ' + __rgSparkWord(), onclick: async function () {
          if (left > 0) { $(__rgShort(left)); return; }
          this.disabled = true; await __rgSync(); if (__rg.saga.camp >> k & 1 || __rgSparks() < x.p) { draw(); return; }
          await __rgSagaSave({ camp: __rg.saga.camp | 1 << k, spent: __rg.saga.spent + x.p }); __rgSound(true); draw(k); stage.scrollIntoView({ block: 'center', behavior: 'smooth' });
        } }, M.sparkle(), o('span', { text: String(x.p) }))));
    });
  }
  draw();
}
__rgPage('camp', __rgCampPage);

// ---------- літопис ----------
function __rgChronicleWord() { return T7('Літопис', 'Летопись', 'Chronicle', 'Kronika', 'Crónica', 'Chronique', 'Chronik'); }
function __rgMedals(st) {
  var d = st.will.activeDays, n = st.stat, q = __rg.quests, s = __rg.saga, camp = [0, 1, 2, 3, 4, 5].filter(function (k) { return s.camp >> k & 1; }).length, know = n.knowledge.min + n.craft.min;
  var days = function (k) { return T7('Днів практики: ' + k, 'Дней практики: ' + k, 'Practice days: ' + k, 'Dni praktyki: ' + k, 'Días de práctica: ' + k, 'Jours de pratique : ' + k, 'Übungstage: ' + k); }, quests = function (k) { return T7('Квестів: ' + k, 'Квестов: ' + k, 'Quests: ' + k, 'Questy: ' + k, 'Misiones: ' + k, 'Quêtes : ' + k, 'Quests: ' + k); };
  var hrs = function (i, k) { return __rgStats[i].name() + ': ' + T7(k + ' год', k + ' ч', k + ' h', k + ' godz.', k + ' h', k + ' h', k + ' Std.'); }, sh = function (k) { return T7('Тіней: ' + k, 'Теней: ' + k, 'Shadows: ' + k, 'Cienie: ' + k, 'Sombras: ' + k, 'Ombres : ' + k, 'Schatten: ' + k); };
  return [['compass', days(1), d, 1], ['compass', days(7), d, 7], ['sparkle', quests(10), q, 10], ['ghost', sh(1), s.i, 1], ['breath', hrs(0, 5), n.calm.min, 300], ['fitness', hrs(1, 10), n.exercise.min, 600], ['book', hrs(2, 10), n.knowledge.min, 600], ['craft', hrs(3, 10), n.craft.min, 600], ['compass', days(30), d, 30], ['sparkle', quests(100), q, 100], ['ghost', sh(10), s.i, 10], ['tent', __rgCampWord() + ': 6 / 6', camp, 6], ['island', __rgLandsWord() + ': 5 / 5', s.b, 5], ['diamond', __rgFindsWord() + ': 15 / 15', __rgFound(), 15], ['star', __rgGameList[0].n() + ': 15 / 15', __rgBits(s.ps), 15], ['crown', __rgTowerWord() + ': 30 / 30', s.w, 30], ['key', __rgDepthWord() + ': 5 / 5', __rgBits(s.dc), 5], ['hammer', __rgForgeWord() + ': 20 / 20', s.fg.reduce(function (a, b) { return a + b; }, 0), 20]].map(function (x) { return { icon: x[0], name: x[1], k: Math.min(1, x[2] / x[3]) }; });
}
async function __rgChroniclePage(t) {
  var st = await Ts(), list = __rgMedals(st), won = list.filter(function (x) { return x.k >= 1; }).length, grid = o('div', { class: 'rg-medals' }), all = false;
  __rgHead(t, __rgChronicleWord(), T7('Відзнаки: ', 'Награды: ', 'Badges: ', 'Odznaki: ', 'Insignias: ', 'Insignes : ', 'Abzeichen: ') + won + ' / ' + list.length);
  var order = list.filter(function (x) { return x.k >= 1; }).concat(list.filter(function (x) { return x.k < 1; }).sort(function (a, b) { return b.k - a.k; }));
  function draw() { A(grid); order.slice(0, all ? order.length : 6).forEach(function (x) { grid.append(o('div', { class: 'rg-medal' + (x.k >= 1 ? ' on' : '') }, __rgIcon(x.icon), o('span', { text: x.name }), x.k >= 1 ? o('span', { class: 'rg-medal-ok', text: '✓' }) : __rgBar(x.k))); }); }
  draw(); var more = o('button', { class: 'btn ghost block', onclick: function () { all = true; draw(); more.remove(); }, text: T7('Показати всі', 'Показать все', 'Show all', 'Pokaż wszystkie', 'Ver todas', 'Tout afficher', 'Alle anzeigen') }); t.append(o('div', { class: 'card' }, grid, more));
  var tr = o('div', { class: 'card rg-trophies' }, o('div', { class: 'rg-h' }, o('h2', { text: T7('Розсіяні тіні', 'Рассеянные тени', 'Shadows dispelled', 'Rozwiane cienie', 'Sombras disipadas', 'Ombres dissipées', 'Vertriebene Schatten') }), o('span', { class: 'rg-count', text: String(__rg.saga.i) }))), row = o('div', { class: 'rg-shades' });
  __rgShades.forEach(function (x, i) { var seen = __rg.saga.i > i; row.append(o('div', { class: 'rg-shade' + (seen ? ' on' : '') }, __rgShadePic(i, 84, 100), o('span', { text: seen ? x[0]() : '?' }))); }); tr.append(row); t.append(tr);
  var hs = o('div', { class: 'card rg-sheet' }, o('div', { class: 'rg-h' }, o('h2', { text: T7('Історія шляху', 'История пути', 'Story so far', 'Historia drogi', 'Historia del camino', 'Récit du voyage', 'Geschichte des Weges') }), o('span', { class: 'rg-count', text: st.will.level + ' / 15' })));
  for (var L = st.will.level, k = 0; L >= 1; L--, k++) (function (L, k) { hs.append(o('button', { class: 'rg-line' + (k > 3 ? ' hide' : ''), onclick: function () { __rgStory(L); } }, o('span', { class: 'rg-line-t' }, o('b', { text: __rgPlaces[L - 1][0]() })), o('span', { class: 'rg-q-c', text: '›' }))); })(L, k);
  if (st.will.level > 4) { var m2 = o('button', { class: 'btn ghost block', onclick: function () { hs.querySelectorAll('.hide').forEach(function (x) { x.classList.remove('hide'); }); m2.remove(); }, text: T7('Показати всі', 'Показать все', 'Show all', 'Pokaż wszystkie', 'Ver todas', 'Tout afficher', 'Alle anzeigen') }); hs.append(m2); }
  t.append(hs);
}
function __rgShadePic(i, w, h) {
  var b = o('span', { class: 'rg-hero', 'aria-hidden': 'true' });
  __rgMore().then(function (R) { return new Promise(requestAnimationFrame).then(function () { b.append(o('img', { alt: '', src: R.shot({ look: { skin: 0, hair: 0, hairC: 0, cloak: 0, beard: 0 }, path: 0, tier: 0 }, w, h, 'shade', { dark: false, empty: 2, shade: { i: i, x: 0, z: 0, s: 1, turn: .15 } }) })); }); }).catch(function () { b.append(M.ghost()); }); return b;
}
__rgPage('chronicle', __rgChroniclePage);

// Phosphor (MIT)
M.paw = function () { return nf('<path d="M212,80a28,28,0,1,0,28,28A28,28,0,0,0,212,80Zm0,40a12,12,0,1,1,12-12A12,12,0,0,1,212,120ZM72,108a28,28,0,1,0-28,28A28,28,0,0,0,72,108ZM44,120a12,12,0,1,1,12-12A12,12,0,0,1,44,120ZM92,88A28,28,0,1,0,64,60,28,28,0,0,0,92,88Zm0-40A12,12,0,1,1,80,60,12,12,0,0,1,92,48Zm72,40a28,28,0,1,0-28-28A28,28,0,0,0,164,88Zm0-40a12,12,0,1,1-12,12A12,12,0,0,1,164,48Zm23.12,100.86a35.3,35.3,0,0,1-16.87-21.14,44,44,0,0,0-84.5,0A35.25,35.25,0,0,1,69,148.82,40,40,0,0,0,88,224a39.48,39.48,0,0,0,15.52-3.13,64.09,64.09,0,0,1,48.87,0,40,40,0,0,0,34.73-72ZM168,208a24,24,0,0,1-9.45-1.93,80.14,80.14,0,0,0-61.19,0,24,24,0,0,1-20.71-43.26,51.22,51.22,0,0,0,24.46-30.67,28,28,0,0,1,53.78,0,51.27,51.27,0,0,0,24.53,30.71A24,24,0,0,1,168,208Z"/>'); };
M.tent = function () { return nf('<path d="M255.31,188.75l-64-144A8,8,0,0,0,184,40H72a8,8,0,0,0-7.27,4.69.21.21,0,0,0,0,.06l0,.12,0,0L.69,188.75A8,8,0,0,0,8,200H248a8,8,0,0,0,7.31-11.25ZM64,184H20.31L64,85.7Zm16,0V85.7L123.69,184Zm61.2,0L84.31,56H178.8l56.89,128Z"/>'); };
M.ghost = function () { return nf('<path d="M112,116a12,12,0,1,1-12-12A12,12,0,0,1,112,116Zm44-12a12,12,0,1,0,12,12A12,12,0,0,0,156,104Zm68,16v96a8,8,0,0,1-13.07,6.19l-24.26-19.85L162.4,222.19a8,8,0,0,1-10.13,0L128,202.34l-24.27,19.85a8,8,0,0,1-10.13,0L69.33,202.34,45.07,222.19A8,8,0,0,1,32,216V120a96,96,0,0,1,192,0Zm-16,0a80,80,0,0,0-160,0v79.12l16.27-13.31a8,8,0,0,1,10.13,0l24.27,19.85,24.26-19.85a8,8,0,0,1,10.14,0l24.26,19.85,24.27-19.85a8,8,0,0,1,10.13,0L208,199.12Z"/>'); };
M.sparkle = function () { return nf('<path d="M197.58,129.06,146,110l-19-51.62a15.92,15.92,0,0,0-29.88,0L78,110l-51.62,19a15.92,15.92,0,0,0,0,29.88L78,178l19,51.62a15.92,15.92,0,0,0,29.88,0L146,178l51.62-19a15.92,15.92,0,0,0,0-29.88ZM137,164.22a8,8,0,0,0-4.74,4.74L112,223.85,91.78,169A8,8,0,0,0,87,164.22L32.15,144,87,123.78A8,8,0,0,0,91.78,119L112,64.15,132.22,119a8,8,0,0,0,4.74,4.74L191.85,144ZM144,40a8,8,0,0,1,8-8h16V16a8,8,0,0,1,16,0V32h16a8,8,0,0,1,0,16H184V64a8,8,0,0,1-16,0V48H152A8,8,0,0,1,144,40ZM248,88a8,8,0,0,1-8,8h-8v8a8,8,0,0,1-16,0V96h-8a8,8,0,0,1,0-16h8V72a8,8,0,0,1,16,0v8h8A8,8,0,0,1,248,88Z"/>'); };
M.backpack = function () { return nf('<path d="M168,40.58V32A24,24,0,0,0,144,8H112A24,24,0,0,0,88,32v8.58A56.09,56.09,0,0,0,40,96V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V96A56.09,56.09,0,0,0,168,40.58ZM112,24h32a8,8,0,0,1,8,8v8H104V32A8,8,0,0,1,112,24Zm56,136H88v-8a8,8,0,0,1,8-8h64a8,8,0,0,1,8,8ZM88,176h48v8a8,8,0,0,0,16,0v-8h16v40H88Zm112,40H184V152a24,24,0,0,0-24-24H96a24,24,0,0,0-24,24v64H56V96A40,40,0,0,1,96,56h64a40,40,0,0,1,40,40V216ZM152,88a8,8,0,0,1-8,8H112a8,8,0,0,1,0-16h32A8,8,0,0,1,152,88Z"/>'); };
M.sword = function () { return nf('<path d="M216,32H152a8,8,0,0,0-6.34,3.12l-64,83.21L72,108.69a16,16,0,0,0-22.64,0l-12.69,12.7a16,16,0,0,0,0,22.63l20,20-28,28a16,16,0,0,0,0,22.63l12.69,12.68a16,16,0,0,0,22.62,0l28-28,20,20a16,16,0,0,0,22.64,0l12.69-12.7a16,16,0,0,0,0-22.63l-9.64-9.64,83.21-64A8,8,0,0,0,224,104V40A8,8,0,0,0,216,32ZM52.69,216,40,203.32l28-28L80.68,188Zm70.61-8L48,132.71,60.7,120,136,195.31ZM208,100.06l-81.74,62.88L115.32,152l50.34-50.34a8,8,0,0,0-11.32-11.31L104,140.68,93.07,129.74,155.94,48H208Z"/>'); };
M.crown = function () { return nf('<path d="M248,80a28,28,0,1,0-51.12,15.77l-26.79,33L146,73.4a28,28,0,1,0-36.06,0L85.91,128.74l-26.79-33a28,28,0,1,0-26.6,12L47,194.63A16,16,0,0,0,62.78,208H193.22A16,16,0,0,0,209,194.63l14.47-86.85A28,28,0,0,0,248,80ZM128,40a12,12,0,1,1-12,12A12,12,0,0,1,128,40ZM24,80A12,12,0,1,1,36,92,12,12,0,0,1,24,80ZM193.22,192H62.78L48.86,108.52,81.79,149A8,8,0,0,0,88,152a7.83,7.83,0,0,0,1.08-.07,8,8,0,0,0,6.26-4.74l29.3-67.4a27,27,0,0,0,6.72,0l29.3,67.4a8,8,0,0,0,6.26,4.74A7.83,7.83,0,0,0,168,152a8,8,0,0,0,6.21-3l32.93-40.52ZM220,92a12,12,0,1,1,12-12A12,12,0,0,1,220,92Z"/>'); };
M.telescope = function () { return nf('<path d="M237.2,151.87v0a47.1,47.1,0,0,0-2.35-5.45L193.26,51.8a7.82,7.82,0,0,0-1.66-2.44,32,32,0,0,0-45.26,0A8,8,0,0,0,144,55V80H112V55a8,8,0,0,0-2.34-5.66,32,32,0,0,0-45.26,0,7.82,7.82,0,0,0-1.66,2.44L21.15,146.4a47.1,47.1,0,0,0-2.35,5.45v0A48,48,0,1,0,112,168V96h32v72a48,48,0,1,0,93.2-16.13ZM76.71,59.75a16,16,0,0,1,19.29-1v73.51a47.9,47.9,0,0,0-46.79-9.92ZM64,200a32,32,0,1,1,32-32A32,32,0,0,1,64,200ZM160,58.74a16,16,0,0,1,19.29,1l27.5,62.58A47.9,47.9,0,0,0,160,132.25ZM192,200a32,32,0,1,1,32-32A32,32,0,0,1,192,200Z"/>'); };
M.tree = function () { return nf('<path d="M247.63,47.89a8,8,0,0,0-7.52-7.52c-51.76-3-93.32,12.74-111.18,42.22-11.8,19.49-11.78,43.16-.16,65.74a71.34,71.34,0,0,0-14.17,27L98.33,159c7.82-16.33,7.52-33.35-1-47.49-13.2-21.79-43.67-33.47-81.5-31.25a8,8,0,0,0-7.52,7.52c-2.23,37.83,9.46,68.3,31.25,81.5A45.82,45.82,0,0,0,63.44,176,54.58,54.58,0,0,0,87,170.33l25,25V224a8,8,0,0,0,16,0V194.51a55.61,55.61,0,0,1,12.27-35,73.91,73.91,0,0,0,33.31,8.4,60.9,60.9,0,0,0,31.83-8.86C234.89,141.21,250.67,99.65,247.63,47.89ZM47.81,155.6C32.47,146.31,23.79,124.32,24,96c28.32-.24,50.31,8.47,59.6,23.81,4.85,8,5.64,17.33,2.46,26.94L61.65,122.34a8,8,0,0,0-11.31,11.31l24.41,24.41C65.14,161.24,55.82,160.45,47.81,155.6Zm149.31-10.22c-13.4,8.11-29.15,8.73-45.15,2l53.69-53.7a8,8,0,0,0-11.31-11.31L140.65,136c-6.76-16-6.15-31.76,2-45.15,13.94-23,47-35.82,89.33-34.83C232.94,98.34,220.14,131.44,197.12,145.38Z"/>'); };
M.bench = function () { return nf('<path d="M216,88.8V72a40,40,0,0,0-40-40H80A40,40,0,0,0,40,72V88.8a40,40,0,0,0,0,78.4V200a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V167.2a40,40,0,0,0,0-78.4ZM80,48h96a24,24,0,0,1,24,24V88.8A40.07,40.07,0,0,0,168,128H88A40.07,40.07,0,0,0,56,88.8V72A24,24,0,0,1,80,48ZM208.39,152H208a8,8,0,0,0-8,8v40H56V160a8,8,0,0,0-8-8h-.39A24,24,0,1,1,72,128v40a8,8,0,0,0,16,0V144h80v24a8,8,0,0,0,16,0V128a24,24,0,1,1,24.39,24Z"/>'); };
M.bell = function () { return nf('<path d="M221.8,175.94C216.25,166.38,208,139.33,208,104a80,80,0,1,0-160,0c0,35.34-8.26,62.38-13.81,71.94A16,16,0,0,0,48,200H88.81a40,40,0,0,0,78.38,0H208a16,16,0,0,0,13.8-24.06ZM128,216a24,24,0,0,1-22.62-16h45.24A24,24,0,0,1,128,216ZM48,184c7.7-13.24,16-43.92,16-80a64,64,0,1,1,128,0c0,36.05,8.28,66.73,16,80Z"/>'); };
M.scarf = function () { return nf('<path d="M223.77,150.09a8,8,0,0,1-5.86,9.68l-24.64,6,6.46,24.11a8,8,0,0,1-5.66,9.8A8.25,8.25,0,0,1,192,200a8,8,0,0,1-7.72-5.93l-7.72-28.8L136,141.86v46.83l21.66,21.65a8,8,0,0,1-11.32,11.32L128,203.31l-18.34,18.35a8,8,0,0,1-11.32-11.32L120,188.69V141.86L79.45,165.27l-7.72,28.8A8,8,0,0,1,64,200a8.25,8.25,0,0,1-2.08-.27,8,8,0,0,1-5.66-9.8l6.46-24.11-24.64-6a8,8,0,0,1,3.82-15.54l29.45,7.23L112,128,71.36,104.54l-29.45,7.23A7.85,7.85,0,0,1,40,112a8,8,0,0,1-1.91-15.77l24.64-6L56.27,66.07a8,8,0,0,1,15.46-4.14l7.72,28.8L120,114.14V67.31L98.34,45.66a8,8,0,0,1,11.32-11.32L128,52.69l18.34-18.35a8,8,0,0,1,11.32,11.32L136,67.31v46.83l40.55-23.41,7.72-28.8a8,8,0,0,1,15.46,4.14l-6.46,24.11,24.64,6A8,8,0,0,1,216,112a7.85,7.85,0,0,1-1.91-.23l-29.45-7.23L144,128l40.64,23.46,29.45-7.23A8,8,0,0,1,223.77,150.09Z"/>'); };
M.beanie = function () { return nf('<path d="M224,162.16V144a96.18,96.18,0,0,0-72.34-93,28,28,0,1,0-47.32,0A96.18,96.18,0,0,0,32,144v18.16A16,16,0,0,0,24,176v32a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V176A16,16,0,0,0,224,162.16ZM116,36a12,12,0,1,1,12,12A12,12,0,0,1,116,36Zm12,28a80.09,80.09,0,0,1,80,80v16H48V144A80.09,80.09,0,0,1,128,64Zm-8,112v32H80V176Zm16,0h40v32H136Zm-96,0H64v32H40Zm176,32H192V176h24v32Z"/>'); };
M.share = function () { return nf('<path d="M176,160a39.89,39.89,0,0,0-28.62,12.09l-46.1-29.63a39.8,39.8,0,0,0,0-28.92l46.1-29.63a40,40,0,1,0-8.66-13.45l-46.1,29.63a40,40,0,1,0,0,55.82l46.1,29.63A40,40,0,1,0,176,160Zm0-128a24,24,0,1,1-24,24A24,24,0,0,1,176,32ZM64,152a24,24,0,1,1,24-24A24,24,0,0,1,64,152Zm112,72a24,24,0,1,1,24-24A24,24,0,0,1,176,224Z"/>'); };
M.image = function () { return nf('<path d="M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,16V158.75l-26.07-26.06a16,16,0,0,0-22.63,0l-20,20-44-44a16,16,0,0,0-22.62,0L40,149.37V56ZM40,172l52-52,80,80H40Zm176,28H194.63l-36-36,20-20L216,181.38V200ZM144,100a12,12,0,1,1,12,12A12,12,0,0,1,144,100Z"/>'); };

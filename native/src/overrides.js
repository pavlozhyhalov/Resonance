/* Застосунок iOS: замінює однойменні функції й змінні app.bundle.js (див. build.mjs).
   Правило: нічого не відправляє в мережу, не обіцяє користі для здоров'я, не згадує акаунт. */
function T7(uk, ru, en, pl, es, fr, de) { return __rsT({ uk: uk, ru: ru, en: en, pl: pl, es: es, fr: fr, de: de }); }

// переклад складеного рядка тим самим словником, що й сторінка
function __rsTx(s) { var d = o('div', { text: s }); __rsTr(d); return d.textContent; }

var P = window.RSL.client;
var Ht = '__VERSION__';
var ze = { _u: { id: 'local' }, _uSet: true, async session() { return { user: ze._u }; }, async user() { return ze._u; } };
var __rsAuthSub = null;

/* ---------- старт ---------- */
async function Os() {
  RSL.text.reminder = function () { return T7('Сьогодні практики ще не було. Кілька хвилин — і день зараховано.', 'Сегодня практики ещё не было. Несколько минут — и день засчитан.', 'No practice yet today. A few minutes and the day counts.', 'Dziś jeszcze nie było praktyki. Kilka minut i dzień zaliczony.', 'Hoy aún no has practicado. Unos minutos y el día cuenta.', 'Pas encore de pratique aujourd’hui. Quelques minutes et la journée compte.', 'Heute noch keine Übung. Ein paar Minuten, und der Tag zählt.'); };
  window.addEventListener('rsl-save-error', function () { $(T7('Не вдалося зберегти на пристрій. Перевір вільне місце.', 'Не удалось сохранить на устройство. Проверь свободное место.', 'Couldn’t save to the device. Check your free storage.', 'Nie udało się zapisać na urządzeniu. Sprawdź wolne miejsce.', 'No se pudo guardar en el dispositivo. Comprueba el espacio libre.', 'Enregistrement impossible sur l’appareil. Vérifie l’espace libre.', 'Speichern auf dem Gerät fehlgeschlagen. Prüfe den freien Speicher.'), 'err'); });
  await __rsGate(); await __rgLoad();
  Zl(); Ir();
}
function Zl() {
  Ut.forEach(function (x) { if (x.route === 'rozvytok') { x.label = __rg.on ? 'Герой' : 'Розвиток'; x.icon = __rg.on ? 'user' : 'dev'; } });
  var app = document.getElementById('app'); app.innerHTML = '';
  var bar = o('div', { class: 'topbar' },
    o('div', { class: 'topbar-left' },
      o('button', { class: 'hamburger', title: 'Меню', 'aria-label': 'Меню', onclick: function () { __rsDrawerOpen(); }, text: '☰' }),
      o('button', { class: 'brand', onclick: function () { C('home'); } }, o('img', { class: 'brand-logo', src: 'icons/logo.png', alt: 'Resonance' }), o('span', { class: 'brand-name', text: 'Resonance' }))),
    o('div', { class: 'topbar-actions' }, __rgSwitchBtn('rg-switch'), __rsThemeToggle(), __rsLangPicker()));
  var view = o('main', { id: 'view', class: 'view' }), nav = o('nav', { class: 'bottom-nav' });
  wi(nav); br(yr); app.append(bar, view, nav); __rsDrawerBuild(app); app.querySelector('.drawer').append(__rgSwitchBtn('rg-switch wide')); __rsTr(app); Rs();
}

/* ---------- вікно безпеки перед першим користуванням ---------- */
var __rsGateVersion = 1;
async function __rsGate() {
  var set = {}; try { set = await Y.get(); } catch (_e) {}
  if (set.safety_ack && set.safety_ack.v >= __rsGateVersion) return;
  await new Promise(function (done) {
    var app = document.getElementById('app'); app.innerHTML = '';
    var box = o('input', { type: 'checkbox', id: 'gate-ok' });
    var go = o('button', { class: 'btn primary big', disabled: true, text: T7('Почати', 'Начать', 'Start', 'Zacznij', 'Empezar', 'Commencer', 'Starten') });
    box.addEventListener('change', function () { go.disabled = !box.checked; });
    go.onclick = async function () { go.disabled = true; await Y.save({ safety_ack: { v: __rsGateVersion, at: new Date().toISOString() } }); await RSL.flush(); done(); };
    app.append(o('div', { class: 'gate' },
      o('div', { class: 'gate-top' }, o('img', { class: 'gate-logo', src: 'icons/logo.png', alt: '' }), __rsLangPicker()),
      o('h1', { class: 'page-title', text: T7('Перш ніж почати', 'Прежде чем начать', 'Before you start', 'Zanim zaczniesz', 'Antes de empezar', 'Avant de commencer', 'Bevor du startest') }),
      __rsSafetyList(),
      o('label', { class: 'gate-check' }, box, o('span', { text: T7('Мені є 18 років, я ознайомлений(-а) з цими правилами', 'Мне есть 18 лет, я ознакомлен(-а) с этими правилами', 'I am 18 or older and have read these rules', 'Mam ukończone 18 lat i znam te zasady', 'Tengo 18 años o más y he leído estas normas', 'J’ai 18 ans ou plus et j’ai lu ces règles', 'Ich bin mindestens 18 Jahre alt und habe diese Regeln gelesen') })),
      go));
  });
}
function __rsSafetyList() {
  return o('div', { class: 'gate-list' }, ...[
    [T7('Не медичний застосунок', 'Не медицинское приложение', 'Not a medical app', 'To nie jest aplikacja medyczna', 'No es una app médica', 'Pas une app médicale', 'Keine medizinische App'),
      T7('Resonance — щоденник і таймер для власних практик. Він не діагностує, не лікує й не замінює лікаря.', 'Resonance — дневник и таймер для личных практик. Он не ставит диагнозы, не лечит и не заменяет врача.', 'Resonance is a journal and timer for your own practice. It doesn’t diagnose, treat or replace a doctor.', 'Resonance to dziennik i minutnik do własnych praktyk. Nie diagnozuje, nie leczy i nie zastępuje lekarza.', 'Resonance es un diario y un temporizador para tus propias prácticas. No diagnostica, no trata y no sustituye a un médico.', 'Resonance est un journal et un minuteur pour tes propres pratiques. Il ne diagnostique pas, ne soigne pas et ne remplace pas un médecin.', 'Resonance ist ein Tagebuch und Timer für deine eigene Praxis. Es stellt keine Diagnosen, behandelt nicht und ersetzt keinen Arzt.')],
    [T7('Лише в безпечному місці', 'Только в безопасном месте', 'Only in a safe place', 'Tylko w bezpiecznym miejscu', 'Solo en un lugar seguro', 'Uniquement dans un endroit sûr', 'Nur an einem sicheren Ort'),
      T7('Дихальні практики й релаксацію роби сидячи або лежачи. Ніколи за кермом, у воді чи біля неї, на висоті або біля механізмів.', 'Дыхательные практики и релаксацию делай сидя или лёжа. Никогда за рулём, в воде или рядом с ней, на высоте или возле механизмов.', 'Do breathing and relaxation sitting or lying down. Never while driving, in or near water, at height or near machinery.', 'Oddech i relaksację wykonuj na siedząco lub leżąco. Nigdy za kierownicą, w wodzie ani przy niej, na wysokości ani przy maszynach.', 'Haz la respiración y la relajación sentado o tumbado. Nunca al volante, en el agua o cerca de ella, en altura ni junto a maquinaria.', 'Pratique la respiration et la relaxation assis ou allongé. Jamais au volant, dans l’eau ou à proximité, en hauteur ni près de machines.', 'Atem- und Entspannungsübungen nur im Sitzen oder Liegen. Niemals am Steuer, im oder am Wasser, in der Höhe oder an Maschinen.')],
    [T7('Зупинись, якщо стало зле', 'Остановись, если стало плохо', 'Stop if you feel unwell', 'Przerwij, jeśli źle się poczujesz', 'Para si te encuentras mal', 'Arrête si tu te sens mal', 'Hör auf, wenn du dich unwohl fühlst'),
      T7('Запаморочення, біль, задишка чи слабкість — сигнал припинити й дихати як звично. Якщо не минає — звернись по допомогу.', 'Головокружение, боль, одышка или слабость — сигнал прекратить и дышать как обычно. Если не проходит — обратись за помощью.', 'Dizziness, pain, breathlessness or weakness mean stop and breathe normally. If it doesn’t pass, get help.', 'Zawroty głowy, ból, duszność lub osłabienie to sygnał, by przerwać i oddychać normalnie. Jeśli nie mija — szukaj pomocy.', 'Mareo, dolor, falta de aire o debilidad: para y respira con normalidad. Si no se pasa, pide ayuda.', 'Vertige, douleur, essoufflement ou faiblesse : arrête et respire normalement. Si cela persiste, demande de l’aide.', 'Schwindel, Schmerzen, Atemnot oder Schwäche: aufhören und normal atmen. Wenn es nicht nachlässt, hol dir Hilfe.')],
    [T7('Спершу до лікаря', 'Сначала к врачу', 'See a doctor first', 'Najpierw lekarz', 'Primero, el médico', 'D’abord le médecin', 'Zuerst zum Arzt'),
      T7('Якщо ти вагітна, маєш хворобу серця, легень чи судин, епілепсію, психічний розлад, травму або просто сумніваєшся.', 'Если ты беременна, есть болезнь сердца, лёгких или сосудов, эпилепсия, психическое расстройство, травма или просто сомневаешься.', 'If you are pregnant, have a heart, lung or vascular condition, epilepsy, a mental health condition or an injury, or are simply unsure.', 'Jeśli jesteś w ciąży, masz chorobę serca, płuc lub naczyń, padaczkę, zaburzenie psychiczne, uraz albo po prostu masz wątpliwości.', 'Si estás embarazada, tienes una enfermedad cardíaca, pulmonar o vascular, epilepsia, un trastorno mental o una lesión, o simplemente dudas.', 'Si tu es enceinte, si tu as une maladie cardiaque, pulmonaire ou vasculaire, une épilepsie, un trouble psychique, une blessure, ou simplement un doute.', 'Wenn du schwanger bist, eine Herz-, Lungen- oder Gefäßerkrankung, Epilepsie, eine psychische Erkrankung oder eine Verletzung hast oder einfach unsicher bist.')],
    [T7('Дані лише на пристрої', 'Данные только на устройстве', 'Data stays on your device', 'Dane tylko na urządzeniu', 'Los datos se quedan en tu dispositivo', 'Les données restent sur l’appareil', 'Daten bleiben auf dem Gerät'),
      T7('Без реєстрації. Ми не отримуємо твоїх записів. Копію можна зберегти самостійно в Налаштуваннях.', 'Без регистрации. Мы не получаем твоих записей. Копию можно сохранить самостоятельно в Настройках.', 'No sign-up. We never receive your entries. You can save your own copy in Settings.', 'Bez rejestracji. Nie otrzymujemy twoich wpisów. Kopię możesz zapisać samodzielnie w Ustawieniach.', 'Sin registro. No recibimos tus registros. Puedes guardar tu propia copia en Ajustes.', 'Sans inscription. Nous ne recevons pas tes entrées. Tu peux enregistrer ta propre copie dans les Réglages.', 'Keine Registrierung. Wir erhalten deine Einträge nicht. Eine Kopie kannst du selbst in den Einstellungen sichern.')],
  ].map(function (x) { return o('div', { class: 'gate-item' }, o('b', { text: x[0] }), o('p', { text: x[1] })); }));
}

/* ---------- меню ---------- */
var Ut = [{ route: 'home', label: 'Головна', icon: 'home' }, { route: 'rozvytok', label: __rg.on ? 'Герой' : 'Розвиток', icon: 'dev' }, { route: 'breathing', label: 'Дихання', icon: 'breath' }, { route: 'exercises', label: 'Статичні', icon: 'exercise' }, { route: 'cardio', label: 'Кардіо', icon: 'cardio' }, { route: 'strength', label: 'Силові', icon: 'strength' }, { route: 'antistress', label: 'Релаксація', icon: 'antistress' }, { route: 'books', label: 'Книги', icon: 'book' }, { route: 'languages', label: 'Мови', icon: 'lang' }, { route: 'craft', label: 'Ремесло', icon: 'craft' }, { route: 'calendar', label: 'Календар', icon: 'calendar' }, { route: 'habits', label: 'Звички', icon: 'habit' }, { route: 'tasks', label: 'Цілі', icon: 'tasks' }, { route: 'water', label: 'Гідратація', icon: 'water' }];
var yr = ['home', 'breathing', 'habits', 'rozvytok', 'calendar', 'tasks'];
function __rsDrawerBuild(app) {
  var nk = document.body.dataset.navkey || '';
  var items = [{ route: 'home', label: 'Головна', icon: 'home' }, { divider: 1 },
    { route: 'rozvytok', label: __rg.on ? 'Герой' : 'Розвиток', icon: 'dev' }, ...(__rg.on ? [{ route: 'map', label: 'Карта шляху', icon: 'compass' }] : []), { route: 'profile', label: 'Профіль', icon: 'user' }, { divider: 1 },
    { label: 'Саморозвиток', icon: 'practices', children: [
      { route: 'breathing', label: 'Дихання', icon: 'breath' }, { route: 'antistress', label: 'Релаксація', icon: 'antistress' },
      { label: 'Вправи', icon: 'fitness', children: [{ route: 'exercises', label: 'Статичні', icon: 'exercise' }, { route: 'yoga', label: __rsT(__RS_EXX.yoga.t), icon: 'yoga' }, { route: 'cardio', label: 'Кардіо', icon: 'cardio' }, { route: 'strength', label: 'Силові', icon: 'strength' }] },
      { label: 'Знання', icon: 'knowledge', children: [{ route: 'books', label: 'Книги', icon: 'book' }, { route: 'languages', label: 'Мови', icon: 'lang' }, { route: 'craft', label: 'Ремесло', icon: 'craft' }] }] },
    { route: 'water', label: 'Гідратація', icon: 'water' }, { route: 'habits', label: 'Звички', icon: 'habit' }, { route: 'tasks', label: 'Цілі', icon: 'tasks' }, { route: 'calendar', label: 'Календар', icon: 'calendar' }, { divider: 1 },
    { route: 'settings', label: 'Налаштування', icon: 'gear' }];
  function active(it) { return it.route === nk || (it.children && it.children.some(active)); }
  function node(box, it, depth) {
    if (it.divider) { box.append(o('div', { class: 'drawer-div' })); return; }
    var ic = o('span', { class: 'drawer-glyph' }, M[it.icon] ? M[it.icon]() : '•'), lb = o('span', { class: 'drawer-label', text: it.label });
    if (it.children) {
      var act = depth === 0 || it.children.some(active);
      var sub = o('div', { class: 'drawer-sub' + (act ? ' open' : '') });
      it.children.forEach(function (ch) { node(sub, ch, depth + 1); });
      var gb = o('button', { class: 'drawer-item drawer-group' + (depth > 0 ? ' drawer-subgroup' : '') + (act ? ' open' : '') }, ic, lb, o('span', { class: 'drawer-caret', text: '▾' }));
      gb.onclick = function () { gb.classList.toggle('open', sub.classList.toggle('open')); };
      box.append(gb, sub); return;
    }
    box.append(o('button', { class: 'drawer-item' + (depth >= 2 ? ' drawer-subitem2' : depth === 1 ? ' drawer-subitem' : '') + (it.route === nk ? ' active' : ''), 'data-route': it.route, onclick: function () { C(it.route); __rsDrawerClose(); } }, ic, lb));
  }
  var list = o('div', { class: 'drawer-list' }); items.forEach(function (it) { node(list, it, 0); });
  var panel = o('aside', { class: 'drawer' }, o('div', { class: 'drawer-head' }, o('span', { class: 'brand-name', text: 'Resonance' }), o('button', { class: 'drawer-close', 'aria-label': 'Закрити', onclick: function () { __rsDrawerClose(); }, text: '✕' })), list);
  app.append(o('div', { class: 'drawer-root' }, o('div', { class: 'drawer-overlay', onclick: function () { __rsDrawerClose(); } }), panel));
}

/* ---------- доступ: усе відкрито, покупок немає ---------- */
async function __rsEntitled() { return true; }
function __rsPaywall() {}
function __rsDemoActive() { return false; }
function __rsDemoNudge() {}

/* ---------- поради: правила на пристрої, без AI ---------- */
function __rsSuggest(td) {
  var has = function (t) { return (td || []).some(function (s) { return s.type === t; }); };
  if (!has('wimhof')) return { route: 'breathing', label: 'Дихальна практика' };
  if (!has('exercise')) return { route: 'exercises', label: 'Статичні вправи' };
  return { route: 'antistress', label: 'Релаксація' };
}
function __rsPickEvent(c) {
  var td = c.td || [], hr = new Date().getHours(), zero = (c.habits || []).filter(function (h) { return h.streak <= 0 && h.kind !== 'good'; });
  if (c.fresh) return { kind: 'welcome', badge: 'Ласкаво просимо' };
  if (c.goalDone) return { kind: 'goal', badge: '🎉 Ціль досягнута' };
  if (zero.length) return { kind: 'relapse', badge: 'Тримайся' };
  if (!td.length && hr >= 19 && c.streak > 0) return { kind: 'risk', badge: 'Не втрать серію' };
  if (c.toNext > 0 && c.toNext <= 3) return { kind: 'level', badge: 'Майже там' };
  if (td.length && c.streak > 0 && c.streak % 10 === 0) return { kind: 'milestone', badge: 'Віха серії' };
  return { kind: 'tip', badge: 'порада на сьогодні' };
}
function __rsAssistTip(c) {
  var td = c.td || [], rec = c.rec || null, streak = c.streak || 0, sug = c.sug, st = c.st || {}, hr = new Date().getHours();
  var go = function (msg, action, route) { return { msg: msg, action: action || sug.label, route: route || sug.route }; };
  var zero = (c.habits || []).find(function (h) { return h.streak <= 0 && h.kind !== 'good'; });
  if (zero) return go(T7('Сьогодні позначено зрив у звичці «' + zero.name + '». Це не поразка, а початок нової серії.', 'Сегодня отмечен срыв в привычке «' + zero.name + '». Это не поражение, а начало новой серии.', 'A slip in “' + zero.name + '” is logged today. That’s not failure — it’s the start of a new streak.', 'Dziś zapisano potknięcie w nawyku „' + zero.name + '”. To nie porażka, lecz początek nowej serii.', 'Hoy hay un desliz en «' + zero.name + '». No es un fracaso: es el inicio de una nueva racha.', 'Un écart est noté aujourd’hui pour « ' + zero.name + ' ». Ce n’est pas un échec, mais le début d’une nouvelle série.', 'Heute ist ein Ausrutscher bei „' + zero.name + '“ notiert. Kein Scheitern, sondern der Anfang einer neuen Serie.'));
  if (!td.length) {
    if (streak > 0) return go(T7('Сьогодні практики ще не було. Серія — ' + streak + ' дн, досить однієї короткої сесії.', 'Сегодня практики ещё не было. Серия — ' + streak + ' дн., хватит одной короткой сессии.', 'No practice yet today. Your streak: ' + streak + ' d — one short session keeps it going.', 'Dziś jeszcze nie było praktyki. Seria: ' + streak + ' dni — wystarczy jedna krótka sesja.', 'Hoy aún no has practicado. Racha: ' + streak + ' d; basta con una sesión corta.', 'Pas encore de pratique aujourd’hui. Série : ' + streak + ' j — une courte séance suffit.', 'Heute noch keine Übung. Serie: ' + streak + ' T. — eine kurze Einheit genügt.'));
    return go(hr < 12 ? T7('Почни день з однієї короткої практики.', 'Начни день с одной короткой практики.', 'Start the day with one short practice.', 'Zacznij dzień od jednej krótkiej praktyki.', 'Empieza el día con una práctica corta.', 'Commence la journée par une courte pratique.', 'Beginne den Tag mit einer kurzen Übung.')
      : T7('Одна коротка практика — і день зараховано.', 'Одна короткая практика — и день засчитан.', 'One short practice and the day counts.', 'Jedna krótka praktyka i dzień zaliczony.', 'Una práctica corta y el día cuenta.', 'Une courte pratique et la journée compte.', 'Eine kurze Übung, und der Tag zählt.'));
  }
  if (hr >= 18 && (!rec || rec.r_evening == null || rec.r_evening === '')) return go(T7('Практика сьогодні є. Лишилося оцінити день — так динаміка буде точнішою.', 'Практика сегодня есть. Осталось оценить день — так динамика будет точнее.', 'Today’s practice is done. Rate your day to keep your trend accurate.', 'Dzisiejsza praktyka zrobiona. Oceń dzień, by trend był dokładniejszy.', 'La práctica de hoy está hecha. Valora el día para que tu evolución sea más precisa.', 'La pratique du jour est faite. Note ta journée pour une évolution plus juste.', 'Die heutige Übung ist erledigt. Bewerte noch deinen Tag, damit der Verlauf stimmt.'), 'Оцінити день', 'daynote?d=' + X());
  if (c.toNext > 0 && c.toNext <= 5) return go(T7('До нового рівня — ще ' + c.toNext + ' дн практики.', 'До нового уровня — ещё ' + c.toNext + ' дн. практики.', c.toNext + ' more practice days to the next level.', 'Do nowego poziomu: jeszcze ' + c.toNext + ' dni praktyki.', 'Te faltan ' + c.toNext + ' días de práctica para el siguiente nivel.', 'Encore ' + c.toNext + ' jours de pratique avant le niveau suivant.', 'Noch ' + c.toNext + ' Übungstage bis zum nächsten Level.'));
  var body = 0, mind = 0; (st.branches || []).forEach(function (b) { if (b.sector === 'body') body += b.xp || 0; else mind += b.xp || 0; });
  if (body < mind * .6) return go(T7('Останнім часом більше уваги розуму. Для балансу додай вправу для тіла.', 'В последнее время больше внимания уму. Для баланса добавь упражнение для тела.', 'Lately the mind gets more attention. For balance, add something for the body.', 'Ostatnio więcej uwagi dostaje umysł. Dla równowagi dodaj coś dla ciała.', 'Últimamente la mente recibe más atención. Para equilibrar, añade algo para el cuerpo.', 'Dernièrement, l’esprit reçoit plus d’attention. Pour l’équilibre, ajoute un exercice physique.', 'Zuletzt bekam der Geist mehr Aufmerksamkeit. Für die Balance: etwas für den Körper.'), 'Статичні вправи', 'exercises');
  if (mind < body * .6) return go(T7('Останнім часом більше уваги тілу. Для балансу додай спокійну практику.', 'В последнее время больше внимания телу. Для баланса добавь спокойную практику.', 'Lately the body gets more attention. For balance, add a calm practice.', 'Ostatnio więcej uwagi dostaje ciało. Dla równowagi dodaj spokojną praktykę.', 'Últimamente el cuerpo recibe más atención. Para equilibrar, añade una práctica tranquila.', 'Dernièrement, le corps reçoit plus d’attention. Pour l’équilibre, ajoute une pratique calme.', 'Zuletzt bekam der Körper mehr Aufmerksamkeit. Für die Balance: eine ruhige Übung.'), 'Релаксація', 'antistress');
  return go(T7('Практика сьогодні є. Серія — ' + streak + ' дн.', 'Практика сегодня есть. Серия — ' + streak + ' дн.', 'Today’s practice is done. Streak: ' + streak + ' d.', 'Dzisiejsza praktyka zrobiona. Seria: ' + streak + ' dni.', 'La práctica de hoy está hecha. Racha: ' + streak + ' d.', 'La pratique du jour est faite. Série : ' + streak + ' j.', 'Die heutige Übung ist erledigt. Serie: ' + streak + ' T.'));
}

/* ---------- дихання ---------- */
function __rsSafety(kind) {
  return o('div', { class: 'rs-safety' }, o('span', { class: 'rs-safety-ic', text: '⚠' }), o('span', { class: 'rs-safety-tx', text: kind === 'exercise'
    ? T7('Рухайся плавно, дихай рівно й не терпи болю. Маєш травму, хворобу або вагітність — спершу порадься з лікарем. Паморочиться — зупинись.', 'Двигайся плавно, дыши ровно и не терпи боль. Есть травма, болезнь или беременность — сначала посоветуйся с врачом. Кружится голова — остановись.', 'Move smoothly, breathe evenly and don’t push through pain. With an injury, a health condition or pregnancy, ask a doctor first. Stop if you feel dizzy.', 'Ruszaj się płynnie, oddychaj równo i nie ćwicz mimo bólu. Przy urazie, chorobie lub ciąży najpierw zapytaj lekarza. Kręci ci się w głowie — przerwij.', 'Muévete con suavidad, respira de forma uniforme y no aguantes el dolor. Con una lesión, enfermedad o embarazo, consulta antes a un médico. Si te mareas, para.', 'Bouge en douceur, respire régulièrement et ne force pas malgré la douleur. En cas de blessure, de maladie ou de grossesse, consulte d’abord un médecin. Vertige ? Arrête.', 'Beweg dich fließend, atme gleichmäßig und übe nicht gegen Schmerzen an. Bei Verletzung, Erkrankung oder Schwangerschaft zuerst ärztlich abklären. Bei Schwindel aufhören.')
    : T7('Лише сидячи або лежачи — не за кермом і не у воді. Маєш хворобу або вагітність — спершу порадься з лікарем. Паморочиться — зупинись і дихай як звично.', 'Только сидя или лёжа — не за рулём и не в воде. Есть болезнь или беременность — сначала посоветуйся с врачом. Кружится голова — остановись и дыши как обычно.', 'Only sitting or lying down — never while driving or in water. With a health condition or pregnancy, ask a doctor first. If you feel dizzy, stop and breathe normally.', 'Tylko na siedząco lub leżąco — nie za kierownicą i nie w wodzie. Przy chorobie lub ciąży najpierw zapytaj lekarza. Kręci ci się w głowie — przerwij i oddychaj normalnie.', 'Solo sentado o tumbado, nunca al volante ni en el agua. Con una enfermedad o embarazo, consulta antes a un médico. Si te mareas, para y respira con normalidad.', 'Uniquement assis ou allongé, jamais au volant ni dans l’eau. En cas de maladie ou de grossesse, consulte d’abord un médecin. Vertige ? Arrête et respire normalement.', 'Nur im Sitzen oder Liegen — nie am Steuer oder im Wasser. Bei Erkrankung oder Schwangerschaft zuerst ärztlich abklären. Bei Schwindel aufhören und normal atmen.') }));
}
var __rsBreathTips = [
  T7('Дихай легко, без зусилля', 'Дыши легко, без усилия', 'Breathe gently, without strain', 'Oddychaj lekko, bez wysiłku', 'Respira con suavidad, sin esfuerzo', 'Respire en douceur, sans forcer', 'Atme leicht, ohne Anstrengung'),
  T7('Плечі розслаблені', 'Плечи расслаблены', 'Keep your shoulders relaxed', 'Barki rozluźnione', 'Hombros relajados', 'Épaules relâchées', 'Schultern locker'),
  T7('Некомфортно — дихай як звично', 'Некомфортно — дыши как обычно', 'Uncomfortable? Breathe normally', 'Niekomfortowo? Oddychaj normalnie', '¿Incómodo? Respira con normalidad', 'Inconfortable ? Respire normalement', 'Unangenehm? Atme normal weiter')];
var rl = [
  { route: 'pattern?type=coherent', title: 'Когерентне дихання', tagline: T7('Рівний повільний ритм', 'Ровный медленный ритм', 'A slow, even rhythm', 'Równy, wolny rytm', 'Un ritmo lento y uniforme', 'Un rythme lent et régulier', 'Ein langsamer, gleichmäßiger Rhythmus') },
  { route: 'pattern?type=box', title: 'Квадратне дихання', tagline: T7('Чотири рівні фази по 4 с', 'Четыре равные фазы по 4 с', 'Four equal phases of 4 s', 'Cztery równe fazy po 4 s', 'Cuatro fases iguales de 4 s', 'Quatre phases égales de 4 s', 'Vier gleiche Phasen à 4 s') }];
var cl = {
  box: { title: 'Квадратне дихання', inhale: 4, holdIn: 4, exhale: 4, holdOut: 4, cycles: 8, info: T7('Вдих, пауза, видих, пауза — по 4 секунди кожна. Стеж за колом і рахунком.', 'Вдох, пауза, выдох, пауза — по 4 секунды каждая. Следи за кругом и счётом.', 'Inhale, pause, exhale, pause — 4 seconds each. Follow the circle and the count.', 'Wdech, pauza, wydech, pauza — po 4 sekundy. Śledź okrąg i odliczanie.', 'Inhala, pausa, exhala, pausa: 4 segundos cada una. Sigue el círculo y la cuenta.', 'Inspire, pause, expire, pause : 4 secondes chacune. Suis le cercle et le décompte.', 'Einatmen, Pause, ausatmen, Pause — je 4 Sekunden. Folge dem Kreis und dem Zählen.'), benefits: __rsBreathTips },
  coherent: { title: 'Когерентне дихання', inhale: 5.5, holdIn: 0, exhale: 5.5, holdOut: 0, cycles: 18, info: T7('Вдих і видих по 5,5 секунди, без пауз — близько 5–6 подихів за хвилину.', 'Вдох и выдох по 5,5 секунды, без пауз — около 5–6 дыханий в минуту.', 'Inhale and exhale for 5.5 seconds each, no pauses — about 5–6 breaths a minute.', 'Wdech i wydech po 5,5 sekundy, bez pauz — około 5–6 oddechów na minutę.', 'Inhala y exhala 5,5 segundos cada una, sin pausas: unas 5–6 respiraciones por minuto.', 'Inspire et expire 5,5 secondes chacune, sans pause : environ 5 à 6 respirations par minute.', 'Je 5,5 Sekunden ein- und ausatmen, ohne Pausen — etwa 5–6 Atemzüge pro Minute.'), benefits: __rsBreathTips }
};
function __rsMusicLinks() { return o('div', { hidden: true }); }
function __rsMusicRow() { return o('div', { hidden: true }); }
function __rsYogaPage(t) { return __rsExManual(t, 'yoga', __rsExDef('yoga'), __rsExGrp('yoga')); }

/* ---------- розвиток: чотири навички, віхи — за кількість занять, а не за рекорди затримки ---------- */
var Es = [{ id: 'exercise', name: 'Сила', sector: 'body', color: '#E8835A' }, { id: 'calm', name: 'Спокій', sector: 'mind', color: '#5FD0C4' }, { id: 'knowledge', name: 'Мудрість', sector: 'mind', color: '#6F97D8' }, { id: 'craft', name: 'Майстерність', sector: 'mind', color: '#D9A441' }];
var kl = { wimhof: { calm: 1 }, exercise: { exercise: 1 }, frequency: { calm: 1 }, meditation: { calm: 1 }, book: { knowledge: 1 }, lang: { knowledge: 1 }, craft: { craft: 1 }, write: { craft: 1 } };
var yi = [{ act: 'Вправи', segs: [['Сила', 100, '#E8835A']] }, { act: 'Дихання', segs: [['Спокій', 100, '#5FD0C4']] }, { act: 'Релаксація', segs: [['Спокій', 100, '#5FD0C4']] }, { act: 'Книги', segs: [['Мудрість', 100, '#6F97D8']] }, { act: 'Мови', segs: [['Мудрість', 100, '#6F97D8']] }, { act: 'Ремесло', segs: [['Майстерність', 100, '#D9A441']] }];
// пороги: очки характеристик і дні практики для рівнів 1…15 (не вищі за старі, тож ніхто не втрачає рівень)
var Dt = [0, 30, 90, 180, 320, 520, 800, 1200, 1800, 2700, 4000, 6000, 9000, 13500, 20000];
var gi = [0, 3, 8, 16, 30, 50, 80, 120, 170, 240, 330, 450, 600, 800, 1095];
var jl = {
  exercise: T7('статичні вправи, йога, кардіо, силові', 'статические упражнения, йога, кардио, силовые', 'static holds, yoga, cardio, strength', 'ćwiczenia statyczne, joga, cardio, siłowe', 'ejercicios estáticos, yoga, cardio, fuerza', 'exercices statiques, yoga, cardio, renforcement', 'statische Übungen, Yoga, Cardio, Kraft'),
  calm: T7('дихання й релаксація', 'дыхание и релаксация', 'breathing and relaxation', 'oddech i relaksacja', 'respiración y relajación', 'respiration et relaxation', 'Atmung und Entspannung'),
  knowledge: T7('книги й мови', 'книги и языки', 'books and languages', 'książki i języki', 'libros e idiomas', 'livres et langues', 'Bücher und Sprachen'),
  craft: T7('ремесло й власне письмо', 'ремесло и собственные тексты', 'craft and your own writing', 'rzemiosło i własne pisanie', 'oficio y escritura propia', 'savoir-faire et écriture personnelle', 'Handwerk und eigenes Schreiben')
};
// 1 хв = 1 очко; для вправ і дихання — денна межа, без множника за серію (пропуск дня нічого не забирає)
async function Ts() {
  var got = await Promise.all([K.list({}).catch(function () { return []; }), Se.list().catch(function () { return []; }), Y.get().catch(function () { return {}; })]);
  var z = function () { return { min: 0, best: 0, sessions: 0, booksRead: 0 }; }, xp = { exercise: 0, calm: 0, knowledge: 0, craft: 0 }, n = { breath: z(), cold: z(), exercise: z(), calm: z(), knowledge: z(), craft: z() }, days = {};
  got[0].forEach(function (d) {
    var m = (d.duration_seconds || 0) / 60, id = kl[d.type] && Object.keys(kl[d.type])[0];
    if (!id) return;
    if (__rgCap[id]) { var k = id + X(new Date(d.started_at)), was = days[k] || 0; days[k] = was + m; xp[id] += Math.max(0, Math.min(__rgCap[id], was + m) - Math.min(__rgCap[id], was)); } else xp[id] += m;
    n[id].min += m; n[id].sessions++; if (id === 'exercise') n[id].best = Math.max(n[id].best, d.duration_seconds || 0);
  });
  got[1].forEach(function (b) { if (b.status === 'read') n.knowledge.booksRead++; });
  var br = Es.map(function (e) { return Object.assign({}, e, { xpVal: Math.round(xp[e.id]) }, xl(xp[e.id], e.sector)); }), run = Tl(got[0]), avg = function (k) { return mi(br.filter(function (x) { return x.sector === k; }).map(function (x) { return x.level; })); };
  return { branches: br, will: Object.assign(Sl(run.activeDays), run), stat: n, persona: got[2].persona || null, cls: Al(avg('body'), avg('mind')), bodyAvg: avg('body'), mindAvg: avg('mind') };
}
function Ll(id, s) {
  var ses = function (n) { return [T7(n + ' занять', n + ' занятий', n + ' sessions', 'Sesje: ' + n, n + ' sesiones', n + ' séances', n + ' Einheiten'), s.sessions >= n]; };
  var hrs = function (h) { return [T7(h + ' год сумарно', h + ' ч суммарно', h + ' h in total', h + ' godz. łącznie', h + ' h en total', h + ' h au total', h + ' Std. insgesamt'), s.min >= h * 60]; };
  var bks = function (n) { return [T7('Прочитано книг: ' + n, 'Прочитано книг: ' + n, 'Books read: ' + n, 'Przeczytane książki: ' + n, 'Libros leídos: ' + n, 'Livres lus : ' + n, 'Gelesene Bücher: ' + n), s.booksRead >= n]; };
  var first = [T7('Перше заняття', 'Первое занятие', 'First session', 'Pierwsza sesja', 'Primera sesión', 'Première séance', 'Erste Einheit'), (s.sessions || s.min || 0) > 0];
  var list = id === 'knowledge' ? [first, bks(1), hrs(10), bks(3), hrs(50), bks(10)] : [first, ses(10), hrs(1), ses(30), hrs(5), ses(100), hrs(20)];
  var cur = list.findIndex(function (x) { return !x[1]; });
  return list.map(function (x, i) { return { label: x[0], crit: !x[1] && i !== cur ? '' : x[1] ? T7('виконано', 'выполнено', 'done', 'gotowe', 'hecho', 'terminé', 'geschafft') : T7('у процесі', 'в процессе', 'in progress', 'w toku', 'en curso', 'en cours', 'läuft'), done: x[1] }; });
}
function Nl(id, s) {
  var h = function (m) { m = Math.round(m || 0); var a = Math.floor(m / 60), b = m % 60; return a ? a + ' год' + (b ? ' ' + b + ' хв' : '') : b + ' хв'; };
  if (id === 'knowledge') return [['Прочитано книг', s.booksRead], ['Усього часу', h(s.min)]];
  var out = [['Усього часу', h(s.min)], ['Сесій', s.sessions]];
  if (id === 'exercise') out.unshift(['Рекорд утримання', s.best ? G(s.best) : '—']);
  return out;
}

/* ---------- про застосунок ---------- */
function __rsHead(t, title, back, label) {
  t.append(o('header', { class: 'page-head' }, o('button', { class: 'back-link', onclick: function () { C(back); }, text: '‹ ' + label }), o('p', { class: 'eyebrow', text: 'Resonance' }), o('h1', { class: 'page-title', text: title })));
}
function __rsSettingsLabel() { return T7('Налаштування', 'Настройки', 'Settings', 'Ustawienia', 'Ajustes', 'Réglages', 'Einstellungen'); }
function __rsAboutRender(t) {
  __rsHead(t, 'Що таке резонанс', 'home', T7('Головна', 'Главная', 'Home', 'Główna', 'Inicio', 'Accueil', 'Start'));
  var c = o('div', { class: 'card read-body' });
  [T7('Резонанс — це бути в такті зі світом: помічати, що відбувається, і відповідати спокійно й точно.', 'Резонанс — это быть в такт с миром: замечать, что происходит, и отвечать спокойно и точно.', 'Resonance means moving in time with the world: noticing what happens and responding calmly and precisely.', 'Rezonans to bycie w rytmie ze światem: zauważać, co się dzieje, i odpowiadać spokojnie i trafnie.', 'Resonar es ir al compás del mundo: notar lo que ocurre y responder con calma y precisión.', 'Résonner, c’est être au rythme du monde : remarquer ce qui se passe et répondre avec calme et justesse.', 'Resonanz heißt, im Takt mit der Welt zu sein: bemerken, was geschieht, und ruhig und genau antworten.'),
    T7('Тут ти ведеш свої практики, звички, цілі, книги й оцінки дня. Кожна хвилина стає досвідом навичок, кожен день практики — кроком до рівня.', 'Здесь ты ведёшь свои практики, привычки, цели, книги и оценки дня. Каждая минута становится опытом навыков, каждый день практики — шагом к уровню.', 'Here you keep track of your practices, habits, goals, books and day ratings. Every minute becomes skill XP; every day of practice is a step to the next level.', 'Tu prowadzisz swoje praktyki, nawyki, cele, książki i oceny dnia. Każda minuta to doświadczenie umiejętności, każdy dzień praktyki — krok do poziomu.', 'Aquí registras tus prácticas, hábitos, objetivos, libros y valoraciones del día. Cada minuto suma experiencia y cada día de práctica te acerca al siguiente nivel.', 'Ici, tu suis tes pratiques, habitudes, objectifs, livres et notes du jour. Chaque minute devient de l’expérience, chaque jour de pratique un pas vers le niveau suivant.', 'Hier hältst du Übungen, Gewohnheiten, Ziele, Bücher und Tagesbewertungen fest. Jede Minute wird zu Erfahrung, jeder Übungstag bringt dich dem nächsten Level näher.')
  ].forEach(function (p) { c.append(o('p', { class: 'read-text', text: p })); });
  t.append(c, o('button', { class: 'btn primary block', onclick: function () { C('rozvytok'); }, text: 'Перейти до Розвитку' }));
}
function __rsPrivacyTitle() { return T7('Приватність', 'Приватность', 'Privacy', 'Prywatność', 'Privacidad', 'Confidentialité', 'Datenschutz'); }
function __rsPrivacyRender(t) {
  __rsHead(t, __rsPrivacyTitle(), 'settings', __rsSettingsLabel());
  var c = o('div', { class: 'card read-body' });
  var list = [[T7('Ми не збираємо даних', 'Мы не собираем данных', 'We don’t collect data', 'Nie zbieramy danych', 'No recopilamos datos', 'Nous ne collectons pas de données', 'Wir erheben keine Daten'),
    T7('Застосунок працює без реєстрації, реклами й аналітики. Він не надсилає твоїх записів ні розробнику, ні комусь іншому.', 'Приложение работает без регистрации, рекламы и аналитики. Оно не отправляет твои записи ни разработчику, ни кому-либо ещё.', 'The app works without sign-up, ads or analytics. It doesn’t send your entries to the developer or anyone else.', 'Aplikacja działa bez rejestracji, reklam i analityki. Nie wysyła twoich wpisów ani deweloperowi, ani nikomu innemu.', 'La app funciona sin registro, anuncios ni analítica. No envía tus registros al desarrollador ni a nadie más.', 'L’app fonctionne sans inscription, publicité ni analyse d’audience. Elle n’envoie tes entrées ni au développeur ni à personne d’autre.', 'Die App funktioniert ohne Registrierung, Werbung und Analyse. Sie sendet deine Einträge weder an den Entwickler noch an andere.')],
  [T7('Де лежать записи', 'Где хранятся записи', 'Where your entries live', 'Gdzie są wpisy', 'Dónde están tus registros', 'Où se trouvent tes entrées', 'Wo deine Einträge liegen'),
    T7('Практики, звички, цілі, книги, вода, оцінки дня й профіль зберігаються лише в пам’яті застосунку на цьому пристрої. Якщо в тебе ввімкнено резервне копіювання iPhone, вони потрапляють і в твою копію — вона під твоїм контролем і діють умови Apple.', 'Практики, привычки, цели, книги, вода, оценки дня и профиль хранятся только в памяти приложения на этом устройстве. Если у тебя включено резервное копирование iPhone, они попадают и в твою копию — она под твоим контролем и по условиям Apple.', 'Practices, habits, goals, books, water, day ratings and your profile are stored only in the app’s storage on this device. If iPhone backup is on, they are also included in your own backup, which you control under Apple’s terms.', 'Praktyki, nawyki, cele, książki, woda, oceny dnia i profil są zapisane tylko w pamięci aplikacji na tym urządzeniu. Jeśli masz włączoną kopię zapasową iPhone’a, trafiają też do twojej kopii — pod twoją kontrolą i na warunkach Apple.', 'Prácticas, hábitos, objetivos, libros, agua, valoraciones y perfil se guardan solo en la memoria de la app en este dispositivo. Si tienes activada la copia de seguridad del iPhone, también se incluyen en tu copia, que controlas tú según las condiciones de Apple.', 'Pratiques, habitudes, objectifs, livres, eau, notes du jour et profil sont stockés uniquement dans l’app sur cet appareil. Si la sauvegarde iPhone est activée, ils figurent aussi dans ta propre sauvegarde, que tu contrôles selon les conditions d’Apple.', 'Übungen, Gewohnheiten, Ziele, Bücher, Wasser, Tagesbewertungen und Profil liegen nur im Speicher der App auf diesem Gerät. Ist das iPhone-Backup aktiv, sind sie auch in deinem eigenen Backup enthalten, das du nach den Bedingungen von Apple selbst verwaltest.')],
  [T7('Копія та видалення', 'Копия и удаление', 'Copy and deletion', 'Kopia i usunięcie', 'Copia y eliminación', 'Copie et suppression', 'Kopie und Löschung'),
    T7('У Налаштуваннях можна зберегти копію у файл, відновити її або стерти все. Видалення застосунку теж стирає записи. Відновити їх без твоєї копії ми не зможемо — у нас їх немає.', 'В Настройках можно сохранить копию в файл, восстановить её или стереть всё. Удаление приложения тоже стирает записи. Восстановить их без твоей копии мы не сможем — у нас их нет.', 'In Settings you can save a copy to a file, restore it or erase everything. Deleting the app erases your entries too. We can’t recover them without your copy, because we don’t have them.', 'W Ustawieniach możesz zapisać kopię do pliku, przywrócić ją lub usunąć wszystko. Usunięcie aplikacji też kasuje wpisy. Bez twojej kopii ich nie odzyskamy, bo ich nie mamy.', 'En Ajustes puedes guardar una copia en un archivo, restaurarla o borrarlo todo. Eliminar la app también borra tus registros. Sin tu copia no podemos recuperarlos, porque no los tenemos.', 'Dans les Réglages, tu peux enregistrer une copie dans un fichier, la restaurer ou tout effacer. Supprimer l’app efface aussi tes entrées. Sans ta copie, nous ne pouvons pas les récupérer : nous ne les avons pas.', 'In den Einstellungen kannst du eine Kopie als Datei sichern, wiederherstellen oder alles löschen. Auch das Löschen der App entfernt deine Einträge. Ohne deine Kopie können wir sie nicht wiederherstellen, denn wir haben sie nicht.')],
  [T7('Дозволи', 'Разрешения', 'Permissions', 'Uprawnienia', 'Permisos', 'Autorisations', 'Berechtigungen'),
    T7('Сповіщення — лише для нагадувань, які плануються на самому пристрої. Камера чи фото — лише якщо ти додаєш зображення профілю.', 'Уведомления — только для напоминаний, которые планируются на самом устройстве. Камера или фото — только если ты добавляешь изображение профиля.', 'Notifications are used only for reminders scheduled on the device itself. Camera or photos are used only if you add a profile picture.', 'Powiadomienia służą tylko do przypomnień planowanych na samym urządzeniu. Aparat lub zdjęcia — tylko gdy dodajesz zdjęcie profilowe.', 'Las notificaciones solo sirven para recordatorios programados en el propio dispositivo. La cámara o las fotos, solo si añades una imagen de perfil.', 'Les notifications ne servent qu’aux rappels programmés sur l’appareil. L’appareil photo ou les photos, seulement si tu ajoutes une image de profil.', 'Mitteilungen dienen nur für Erinnerungen, die auf dem Gerät selbst geplant werden. Kamera oder Fotos nur, wenn du ein Profilbild hinzufügst.')],
  [T7('Листи в підтримку', 'Письма в поддержку', 'Support emails', 'Wiadomości do wsparcia', 'Correos a soporte', 'E-mails au support', 'E-Mails an den Support'),
    T7('Якщо ти сам(а) напишеш нам, ми отримаємо твою адресу й текст листа і використаємо їх лише для відповіді. Не надсилай медичних даних.', 'Если ты сам(а) напишешь нам, мы получим твой адрес и текст письма и используем их только для ответа. Не присылай медицинских данных.', 'If you write to us, we receive your address and message and use them only to reply. Please don’t send medical information.', 'Jeśli sam(a) do nas napiszesz, otrzymamy twój adres i treść wiadomości i użyjemy ich tylko do odpowiedzi. Nie wysyłaj danych medycznych.', 'Si nos escribes, recibimos tu dirección y tu mensaje y los usamos solo para responderte. No envíes datos médicos.', 'Si tu nous écris, nous recevons ton adresse et ton message et ne les utilisons que pour te répondre. N’envoie pas de données médicales.', 'Wenn du uns schreibst, erhalten wir deine Adresse und Nachricht und nutzen sie nur für die Antwort. Bitte sende keine medizinischen Daten.')]
  ];
  if (window.RSWEB) list = window.RSWEB.privacy(list);
  list.forEach(function (x) { c.append(o('h3', { text: x[0] }), o('p', { text: x[1] })); });
  t.append(c);
}
function __rsSafetyTitle() { return T7('Правила безпеки', 'Правила безопасности', 'Safety rules', 'Zasady bezpieczeństwa', 'Normas de seguridad', 'Règles de sécurité', 'Sicherheitsregeln'); }
function __rsSafetyRender(t) { __rsHead(t, __rsSafetyTitle(), 'settings', __rsSettingsLabel()); t.append(o('div', { class: 'card' }, __rsSafetyList())); }
// сайт: перенесення записів зі старого акаунта (src/site/site.js)
if (window.RSWEB) window.RSWEB.init({ ask: ve, toast: $ });
V('safety', { theme: 'cosmic', navKey: '', render: __rsSafetyRender });
function __rsSupportRender(t) {
  __rsHead(t, T7('Підтримка', 'Поддержка', 'Support', 'Wsparcie', 'Soporte', 'Assistance', 'Support'), 'settings', __rsSettingsLabel());
  t.append(o('div', { class: 'card read-body' },
    o('p', { text: T7('Щось не працює або є питання — напиши нам:', 'Что-то не работает или есть вопрос — напиши нам:', 'Something not working, or have a question? Write to us:', 'Coś nie działa lub masz pytanie? Napisz do nas:', '¿Algo no funciona o tienes una duda? Escríbenos:', 'Un souci ou une question ? Écris-nous :', 'Etwas funktioniert nicht oder du hast eine Frage? Schreib uns:') }),
    o('p', {}, o('a', { class: 'sup-mail', href: 'mailto:__SUPPORT_EMAIL__?subject=Resonance' + (window.RSWEB ? '' : '%20iOS'), text: '__SUPPORT_EMAIL__' })),
    o('p', { class: 'muted small', text: T7('Ми не бачимо твоїх записів, тож опиши, що саме сталося. Не надсилай медичних даних.', 'Мы не видим твоих записей, поэтому опиши, что именно произошло. Не присылай медицинских данных.', 'We can’t see your entries, so describe what happened. Please don’t send medical information.', 'Nie widzimy twoich wpisów, więc opisz, co się stało. Nie wysyłaj danych medycznych.', 'No vemos tus registros, así que describe qué ha pasado. No envíes datos médicos.', 'Nous ne voyons pas tes entrées : décris ce qui s’est passé. N’envoie pas de données médicales.', 'Wir sehen deine Einträge nicht, beschreibe also, was passiert ist. Bitte keine medizinischen Daten senden.') })));
}

/* ---------- дані на пристрої ---------- */
function __rsPrivacyCard() {
  var btn = function (cls, text, fn) { var b = o('button', { class: 'btn ' + cls + ' block', type: 'button', text: text }); b.onclick = function () { fn(b); }; return b; };
  var file = o('input', { type: 'file', accept: '.json,application/json', style: 'display:none' });
  file.addEventListener('change', function () { var f = file.files && file.files[0]; file.value = ''; if (f) __rsImportFile(f); });
  return o('div', { class: 'card' }, o('div', { class: 'section-label2', style: 'margin-top:2px', text: T7('Дані на пристрої', 'Данные на устройстве', 'Data on this device', 'Dane na urządzeniu', 'Datos en el dispositivo', 'Données sur l’appareil', 'Daten auf dem Gerät') }),
    o('p', { class: 'muted small', style: 'margin:0 0 12px', text: T7('Записи є лише тут. Час від часу зберігай копію — без неї їх не відновити.', 'Записи есть только здесь. Время от времени сохраняй копию — без неё их не восстановить.', 'Your entries exist only here. Save a copy now and then — without it they can’t be restored.', 'Wpisy są tylko tutaj. Od czasu do czasu zapisz kopię — bez niej nie da się ich odzyskać.', 'Tus registros solo están aquí. Guarda una copia de vez en cuando: sin ella no se pueden recuperar.', 'Tes entrées n’existent qu’ici. Enregistre une copie de temps en temps : sans elle, impossible de les récupérer.', 'Deine Einträge gibt es nur hier. Sichere ab und zu eine Kopie — ohne sie lassen sie sich nicht wiederherstellen.') }),
    o('div', { class: 'priv-actions' },
      window.RSWEB ? window.RSWEB.card(o, btn) : null,
      btn('primary', T7('Зберегти копію', 'Сохранить копию', 'Save a copy', 'Zapisz kopię', 'Guardar una copia', 'Enregistrer une copie', 'Kopie sichern'), __rsExportData),
      btn('ghost', T7('Відновити з копії', 'Восстановить из копии', 'Restore from a copy', 'Przywróć z kopii', 'Restaurar desde una copia', 'Restaurer une copie', 'Aus Kopie wiederherstellen'), function () { file.click(); }), file,
      btn('ghost', __rsSafetyTitle(), function () { C('safety'); }),
      btn('ghost', __rsPrivacyTitle(), function () { C('privacy'); }),
      btn('ghost', T7('Підтримка', 'Поддержка', 'Support', 'Wsparcie', 'Soporte', 'Assistance', 'Support'), function () { C('support'); }),
      btn('danger', T7('Стерти всі дані', 'Стереть все данные', 'Erase all data', 'Usuń wszystkie dane', 'Borrar todos los datos', 'Effacer toutes les données', 'Alle Daten löschen'), __rsDeleteAccount)));
}
async function __rsExportData(btn) {
  if (btn) btn.disabled = true;
  try { await RSL.flush(); if (await RSL.exportData()) $(T7('Копію збережено', 'Копия сохранена', 'Copy saved', 'Kopia zapisana', 'Copia guardada', 'Copie enregistrée', 'Kopie gesichert')); }
  catch (_e) { $(T7('Не вдалося зберегти копію', 'Не удалось сохранить копию', 'Couldn’t save the copy', 'Nie udało się zapisać kopii', 'No se pudo guardar la copia', 'Échec de l’enregistrement de la copie', 'Kopie konnte nicht gesichert werden'), 'err'); }
  if (btn) btn.disabled = false;
}
async function __rsImportFile(f) {
  var bad = function () { $(T7('Це не копія Resonance', 'Это не копия Resonance', 'This isn’t a Resonance copy', 'To nie jest kopia Resonance', 'Este archivo no es una copia de Resonance', 'Ce fichier n’est pas une copie de Resonance', 'Das ist keine Resonance-Kopie'), 'err'); };
  if (f.size > 5e7) return bad();
  var parsed; try { parsed = RSL.readImport(await f.text()); } catch (_e) { return bad(); }
  var n = parsed.tables.sessions.length;
  if (!await ve(T7('Замінити всі дані на пристрої цією копією? Занять у копії: ' + n + '.', 'Заменить все данные на устройстве этой копией? Занятий в копии: ' + n + '.', 'Replace all data on this device with this copy? Sessions in the copy: ' + n + '.', 'Zastąpić wszystkie dane na urządzeniu tą kopią? Sesje w kopii: ' + n + '.', '¿Sustituir todos los datos del dispositivo por esta copia? Sesiones en la copia: ' + n + '.', 'Remplacer toutes les données de l’appareil par cette copie ? Séances dans la copie : ' + n + '.', 'Alle Daten auf dem Gerät durch diese Kopie ersetzen? Einheiten in der Kopie: ' + n + '.'), { okText: T7('Замінити', 'Заменить', 'Replace', 'Zastąp', 'Sustituir', 'Remplacer', 'Ersetzen') })) return;
  try { await RSL.importData(parsed); location.hash = '#/home'; location.reload(); }
  catch (_e) { $(T7('Не вдалося відновити', 'Не удалось восстановить', 'Couldn’t restore', 'Nie udało się przywrócić', 'No se pudo restaurar', 'Restauration impossible', 'Wiederherstellung fehlgeschlagen'), 'err'); }
}
async function __rsDeleteAccount() {
  if (!await ve(T7('Стерти всі записи на цьому пристрої? Без збереженої копії відновити їх неможливо.', 'Стереть все записи на этом устройстве? Без сохранённой копии восстановить их невозможно.', 'Erase every entry on this device? Without a saved copy they can’t be restored.', 'Usunąć wszystkie wpisy z tego urządzenia? Bez zapisanej kopii nie da się ich przywrócić.', '¿Borrar todos los registros de este dispositivo? Sin una copia guardada no se pueden recuperar.', 'Effacer toutes les entrées de cet appareil ? Sans copie enregistrée, elles sont irrécupérables.', 'Alle Einträge auf diesem Gerät löschen? Ohne gesicherte Kopie lassen sie sich nicht wiederherstellen.'), { okText: T7('Стерти', 'Стереть', 'Erase', 'Usuń', 'Borrar', 'Effacer', 'Löschen') })) return;
  await RSL.eraseAll(); location.hash = ''; location.reload();
}

/* ---------- нагадування ---------- */
var Co = {
  async getReminder() { return (await P.from('reminders').select('*').maybeSingle()).data; },
  async saveReminder(p) { var r = await P.from('reminders').upsert(Object.assign({ updated_at: new Date().toISOString() }, p), { onConflict: 'user_id' }); if (r.error) throw r.error; }
};
async function __rsEnablePush() {
  if (await RSL.reminders.granted()) return true;
  var ok = await RSL.reminders.ask();
  if (!ok) $(T7('Дозволь сповіщення: Параметри iPhone → Resonance', 'Разреши уведомления: Настройки iPhone → Resonance', 'Allow notifications in iPhone Settings → Resonance', 'Zezwól na powiadomienia: Ustawienia iPhone’a → Resonance', 'Permite las notificaciones en Ajustes del iPhone → Resonance', 'Autorise les notifications : Réglages iPhone → Resonance', 'Mitteilungen erlauben: iPhone-Einstellungen → Resonance'), 'err');
  return ok;
}
function __rsDisablePush() { return RSL.reminders.off(); }

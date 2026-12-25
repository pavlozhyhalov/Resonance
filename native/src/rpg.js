/* Гра поверх щоденника: герой, характеристики, квести дня, карта, нагороди.
   Усе виводиться з наявних записів; у налаштуваннях зберігаються лише вигляд героя (hero) і квести дня (quest).
   Правила власника: без покарань за пропуск, денна межа досвіду, без випадковості за гроші, є «Спокійний вигляд». */
var __rg = { on: false, hero: null };
var __rgCap = { calm: 30, exercise: 60 };   // хвилин на день із досвідом
var __rgStats = [
  { id: 'calm', icon: 'breath', color: '#5FD0C4', name: () => T7('Спокій', 'Спокойствие', 'Calm', 'Spokój', 'Calma', 'Calme', 'Ruhe') },
  { id: 'exercise', icon: 'fitness', color: '#E8835A', name: () => T7('Сила', 'Сила', 'Strength', 'Siła', 'Fuerza', 'Force', 'Kraft') },
  { id: 'knowledge', icon: 'book', color: '#6F97D8', name: () => T7('Мудрість', 'Мудрость', 'Wisdom', 'Mądrość', 'Sabiduría', 'Sagesse', 'Weisheit') },
  { id: 'craft', icon: 'craft', color: '#D9A441', name: () => T7('Майстерність', 'Мастерство', 'Mastery', 'Mistrzostwo', 'Maestría', 'Maîtrise', 'Können') }
];
function __rgStat(id) { return __rgStats.find(function (s) { return s.id === id; }); }
function __rgTier(level) { return Math.min(4, Math.floor(((level || 1) - 1) / 3)); }
function __rgDark() { return document.documentElement.getAttribute('data-mode') === 'dark'; }
function __rgInt(v, max) { v = Math.round(+v); return v >= 0 && v <= max ? v : 0; }
function __rgClean(h) {
  if (!h || typeof h !== 'object') return null;
  return { skin: __rgInt(h.skin, 4), hair: __rgInt(h.hair, 5), hairC: __rgInt(h.hairC, 5), cloak: __rgInt(h.cloak, 5), beard: !!h.beard, path: __rgInt(h.path, 2), calm: !!h.calm, mute: !!h.mute, amb: !!h.amb, easy: !!h.easy, gear: __rgGearClean(h.gear), pet: h.pet === 0 || h.pet === 1 || h.pet === 2 ? h.pet : null, petWear: __rgWearClean(h.petWear), petName: typeof h.petName === 'string' ? h.petName.slice(0, 20) : '' };
}
var __rgPlaceOf = { home: -1, rozvytok: -1, breathing: 1, pattern: 1, antistress: 1, jacobson: 1, grounding: 1, bodyscan: 1, autogenic: 1, water: 1, exercises: 2, exrun: 2, yoga: 2, cardio: 2, strength: 2, tasks: 2, calendar: 3, analytics: 3, daynote: 3, books: 4, languages: 4, craft: 4, gear: -1, pet: -1, shadow: -1, camp: 0, chronicle: 3, lands: -1, finds: -1, games: 0, game: 0, tower: -1, intro: 16, story: 16, fight: -1, depths: -1, run: -1, tech: -1, daily: -1, forge: -1, branch: 3, xpinfo: 3, skilltree: 3, classtree: 3 };
function __rgWorld() {   // кожен розділ живе у своїй місцевості: шапка сторінки, а на широкому екрані — увесь фон
  var r = location.hash.replace(/^#\/?/, '').split('?')[0] || 'home', p = __rgPlaceOf[r]; if (p == null) p = 0; if (r === 'land') p = 6 + __rgInt((location.hash.split('id=')[1] || ''), 4); if (r === 'place' || r === 'zone') p = __rgPlaceReg(__rgInt(__rgHash('id'), 19)); if (p < 0) p = __rgHomeReg(__rg.tier || 0);
  var st = document.documentElement.style; if (__rg.on) st.setProperty('--rg-pl', 'url("' + new URL(__rgBg(p), location.href).href + '")'); else st.removeProperty('--rg-pl');
}
window.addEventListener('hashchange', __rgWorld);
async function __rgSwitch() { await __rgSave({ calm: __rg.on }); await RSL.flush(); location.reload(); }
function __rgSwitchLabel() { return __rg.on ? T7('Звичайний вигляд', 'Обычный вид', 'Classic view', 'Zwykły wygląd', 'Vista clásica', 'Affichage classique', 'Klassische Ansicht') : T7('Ігровий вигляд', 'Игровой вид', 'Game view', 'Wygląd gry', 'Vista de juego', 'Affichage jeu', 'Spielansicht'); }
function __rgSwitchBtn(cls) {   // у меню й у шапці
  return o('button', { class: cls, type: 'button', title: __rgSwitchLabel(), 'aria-label': __rgSwitchLabel(), onclick: function () { this.disabled = true; __rgSwitch(); } }, (__rg.on ? M.book : M.compass)(), o('span', { text: __rgSwitchLabel() }));
}
function __rgApply() { __rg.on = !!__rg.hero && !__rg.hero.calm; document.documentElement.classList.toggle('rpg', __rg.on); __rgWorld(); }
async function __rgSave(p) { __rg.hero = Object.assign({}, __rg.hero, p); __rgApply(); await Y.save({ hero: __rg.hero }); }
async function __rgLoad() {
  var set = {}; try { set = await Y.get(); } catch (_e) {}
  __rg.hero = __rgClean(set.hero); try { await __rgSync(); } catch (_e) { __rg.saga = __rgSagaClean(null); __rg.quests = 0; __rg.bond = __rgBondOf(0); }
  if (!__rg.hero) await __rgCreate(set);
  __rgApply();
  var add = K.add;
  K.add = async function (x) {
    if (!__rg.on) return add.call(K, x);
    var a = null, r; try { a = await Ts(); } catch (_e) {}
    r = await add.call(K, x);
    try { if (a) __rgReward(a, await Ts(), x); } catch (e) { console.warn(e); }
    return r;
  };
}
var __rgPaths = [
  { name: () => T7('Мандрівник', 'Странник', 'Wanderer', 'Wędrowiec', 'Viajero', 'Voyageur', 'Wanderer'), sub: () => T7('Рух, дихання, свіже повітря', 'Движение, дыхание, свежий воздух', 'Movement, breath, fresh air', 'Ruch, oddech, świeże powietrze', 'Movimiento, respiración, aire libre', 'Mouvement, souffle, grand air', 'Bewegung, Atem, frische Luft'), stats: ['exercise', 'calm'],
    habits: () => [T7('Прогулянка', 'Прогулка', 'Go for a walk', 'Spacer', 'Dar un paseo', 'Se promener', 'Spaziergang'), T7('Розминка', 'Разминка', 'Warm-up', 'Rozgrzewka', 'Calentamiento', 'Échauffement', 'Aufwärmen'), T7('Вечір без телефона', 'Вечер без телефона', 'Phone-free evening', 'Wieczór bez telefonu', 'Noche sin móvil', 'Soirée sans téléphone', 'Abend ohne Handy')] },
  { name: () => T7('Майстер', 'Мастер', 'Maker', 'Rzemieślnik', 'Artesano', 'Artisan', 'Handwerker'), sub: () => T7('Ремесло й справи, що ростуть щодня', 'Ремесло и дела, что растут каждый день', 'Craft and work that grows every day', 'Rzemiosło i praca, która rośnie co dzień', 'Oficio y proyectos que crecen cada día', 'Un savoir-faire qui grandit chaque jour', 'Handwerk und Werke, die täglich wachsen'), stats: ['craft', 'exercise'],
    habits: () => [T7('15 хвилин творчості', '15 минут творчества', '15 minutes of making', '15 minut tworzenia', '15 minutos creativos', '15 minutes de création', '15 Minuten Kreatives'), T7('Порядок на столі', 'Порядок на столе', 'Tidy desk', 'Porządek na biurku', 'Mesa ordenada', 'Bureau rangé', 'Aufgeräumter Tisch'), T7('План на завтра', 'План на завтра', 'Plan tomorrow', 'Plan na jutro', 'Plan para mañana', 'Plan pour demain', 'Plan für morgen')] },
  { name: () => T7('Мудрець', 'Мудрец', 'Sage', 'Mędrzec', 'Sabio', 'Sage', 'Gelehrter'), sub: () => T7('Книги, мови, тиша', 'Книги, языки, тишина', 'Books, languages, quiet', 'Książki, języki, cisza', 'Libros, idiomas, silencio', 'Livres, langues, silence', 'Bücher, Sprachen, Stille'), stats: ['knowledge', 'calm'],
    habits: () => [T7('Прочитати 10 сторінок', 'Прочитать 10 страниц', 'Read 10 pages', 'Przeczytać 10 stron', 'Leer 10 páginas', 'Lire 10 pages', '10 Seiten lesen'), T7('Кілька нових слів', 'Несколько новых слов', 'A few new words', 'Kilka nowych słów', 'Unas palabras nuevas', 'Quelques mots nouveaux', 'Ein paar neue Wörter'), T7('Нотатка дня', 'Заметка дня', 'Note of the day', 'Notatka dnia', 'Nota del día', 'Note du jour', 'Notiz des Tages')] }
];
var __rgRegions = [
  () => T7('Згаслий ліс', 'Угасший лес', 'The Dimmed Forest', 'Przygasły Las', 'El bosque apagado', 'La forêt éteinte', 'Der erloschene Wald'),
  () => T7('Тихе озеро', 'Тихое озеро', 'The Still Lake', 'Ciche Jezioro', 'El lago quieto', 'Le lac tranquille', 'Der stille See'),
  () => T7('Гори вітрів', 'Горы ветров', 'The Windy Mountains', 'Góry Wiatrów', 'Las montañas del viento', 'Les monts du vent', 'Die Windberge'),
  () => T7('Зоряне плато', 'Звёздное плато', 'The Star Plateau', 'Gwiezdny Płaskowyż', 'La meseta estelar', 'Le plateau des étoiles', 'Das Sternenplateau'),
  () => T7('Храм вогню', 'Храм огня', 'The Temple of Fire', 'Świątynia Ognia', 'El templo del fuego', 'Le temple du feu', 'Der Feuertempel')
];
var __rgPlaces = [
  [() => T7('Узлісся', 'Опушка', 'The Edge of the Wood', 'Skraj lasu', 'La linde', 'La lisière', 'Der Waldrand'), () => T7('Колись тут горіло велике вогнище, і стежки були світлими. Воно згасло. Кожен день твоєї практики повертає лісу іскру.', 'Когда-то здесь горел большой костёр, и тропы были светлыми. Он погас. Каждый день твоей практики возвращает лесу искру.', 'A great fire once burned here and every path was bright. Then it went out. Each day you practise brings a spark back to the forest.', 'Kiedyś płonęło tu wielkie ognisko, a ścieżki były jasne. Zgasło. Każdy dzień twojej praktyki oddaje lasowi iskrę.', 'Aquí ardía una gran hoguera y los senderos brillaban. Se apagó. Cada día de práctica devuelve una chispa al bosque.', 'Un grand feu brûlait ici et les sentiers étaient clairs. Il s’est éteint. Chaque jour de pratique rend une étincelle à la forêt.', 'Hier brannte einst ein großes Feuer, und die Wege waren hell. Es erlosch. Jeder Übungstag bringt dem Wald einen Funken zurück.')],
  [() => T7('Струмок шепоту', 'Ручей шёпота', 'Whisper Brook', 'Szepczący strumień', 'El arroyo susurrante', 'Le ruisseau murmurant', 'Der flüsternde Bach'), () => T7('Вода знову біжить між камінням. Стара сова помічає тебе й киває: стежка починає згадувати кроки.', 'Вода снова бежит между камнями. Старая сова замечает тебя и кивает: тропа начинает вспоминать шаги.', 'Water runs between the stones again. An old owl notices you and nods: the path is starting to remember footsteps.', 'Woda znów płynie między kamieniami. Stara sowa zauważa cię i kiwa głową: ścieżka zaczyna pamiętać kroki.', 'El agua vuelve a correr entre las piedras. Un viejo búho te ve y asiente: el sendero empieza a recordar los pasos.', 'L’eau court de nouveau entre les pierres. Une vieille chouette te voit et hoche la tête : le sentier se souvient des pas.', 'Wasser fließt wieder zwischen den Steinen. Eine alte Eule sieht dich und nickt: Der Pfad erinnert sich an Schritte.')],
  [() => T7('Стара галявина', 'Старая поляна', 'The Old Glade', 'Stara polana', 'El viejo claro', 'La vieille clairière', 'Die alte Lichtung'), () => T7('Посеред галявини тліє перше вогнище. Світлячки злітаються до нього, і ліс уже не здається чужим.', 'Посреди поляны тлеет первый костёр. Светлячки слетаются к нему, и лес уже не кажется чужим.', 'The first campfire glows in the middle of the glade. Fireflies gather around it, and the forest no longer feels strange.', 'Na środku polany żarzy się pierwsze ognisko. Świetliki zlatują się do niego, a las nie wydaje się już obcy.', 'En medio del claro brilla la primera hoguera. Las luciérnagas acuden y el bosque ya no parece extraño.', 'Le premier feu rougeoie au milieu de la clairière. Les lucioles s’y rassemblent et la forêt n’a plus rien d’étranger.', 'Mitten auf der Lichtung glimmt das erste Feuer. Glühwürmchen kommen herbei, und der Wald wirkt nicht mehr fremd.')],
  [() => T7('Берег туманів', 'Берег туманов', 'Misty Shore', 'Brzeg mgieł', 'La orilla de la niebla', 'La rive des brumes', 'Das Nebelufer'), () => T7('За лісом відкривається озеро. Туман такий густий, що видно лише наступний крок. Його й досить.', 'За лесом открывается озеро. Туман такой густой, что виден лишь следующий шаг. Его и достаточно.', 'Beyond the forest lies a lake. The mist is so thick you can see only the next step. That is enough.', 'Za lasem otwiera się jezioro. Mgła jest tak gęsta, że widać tylko następny krok. To wystarczy.', 'Tras el bosque aparece un lago. La niebla es tan densa que solo ves el siguiente paso. Con eso basta.', 'Au-delà de la forêt s’ouvre un lac. La brume est si dense qu’on ne voit que le pas suivant. Cela suffit.', 'Hinter dem Wald liegt ein See. Der Nebel ist so dicht, dass du nur den nächsten Schritt siehst. Das genügt.')],
  [() => T7('Човен рибалки', 'Лодка рыбака', 'The Fisher’s Boat', 'Łódź rybaka', 'La barca del pescador', 'La barque du pêcheur', 'Das Fischerboot'), () => T7('Рибалка лагодить човен і мовчки дає тобі весло. «Озеро не поспішає, — каже він, — і ти не поспішай».', 'Рыбак чинит лодку и молча даёт тебе весло. «Озеро не спешит, — говорит он, — и ты не спеши».', 'A fisher is mending a boat and hands you an oar. “The lake is in no hurry,” they say, “and you needn’t be either.”', 'Rybak naprawia łódź i w milczeniu podaje ci wiosło. „Jezioro się nie spieszy — mówi — ty też nie musisz”.', 'Un pescador arregla su barca y te tiende un remo. «El lago no tiene prisa —dice—, tú tampoco».', 'Un pêcheur répare sa barque et te tend une rame. « Le lac n’est pas pressé, dit-il, ne le sois pas non plus. »', 'Ein Fischer flickt sein Boot und reicht dir ein Ruder. „Der See hat keine Eile“, sagt er, „du brauchst auch keine.“')],
  [() => T7('Острів чапель', 'Остров цапель', 'Heron Island', 'Wyspa czapli', 'La isla de las garzas', 'L’île aux hérons', 'Die Reiherinsel'), () => T7('На острові займається друге вогнище. Його світло лягає на воду рівною доріжкою просто до гір.', 'На острове загорается второй костёр. Его свет ложится на воду ровной дорожкой прямо к горам.', 'A second fire catches on the island. Its light falls across the water in a straight path towards the mountains.', 'Na wyspie zapala się drugie ognisko. Jego światło kładzie się na wodzie prostą ścieżką ku górom.', 'En la isla prende la segunda hoguera. Su luz traza sobre el agua un camino recto hacia las montañas.', 'Un deuxième feu prend sur l’île. Sa lumière trace sur l’eau un chemin droit vers les montagnes.', 'Auf der Insel entzündet sich das zweite Feuer. Sein Licht legt einen geraden Weg übers Wasser bis zu den Bergen.')],
  [() => T7('Підніжжя', 'Подножие', 'The Foothills', 'Podnóże', 'Al pie de la sierra', 'Les contreforts', 'Der Fuß der Berge'), () => T7('Стежка йде вгору. Каміння старе, але міцне, як звичка, до якої повертаєшся.', 'Тропа идёт вверх. Камни старые, но крепкие, как привычка, к которой возвращаешься.', 'The path turns upward. The stones are old but sturdy, like a habit you keep coming back to.', 'Ścieżka prowadzi w górę. Kamienie są stare, ale mocne, jak nawyk, do którego się wraca.', 'El sendero sube. Las piedras son viejas pero firmes, como un hábito al que siempre vuelves.', 'Le sentier monte. Les pierres sont vieilles mais solides, comme une habitude à laquelle on revient.', 'Der Pfad steigt an. Die Steine sind alt, aber fest, wie eine Gewohnheit, zu der man zurückkehrt.')],
  [() => T7('Кам’яний міст', 'Каменный мост', 'The Stone Bridge', 'Kamienny most', 'El puente de piedra', 'Le pont de pierre', 'Die Steinbrücke'), () => T7('Над прірвою міст без поруччя. Перші мандрівники збудували його по одному каменю на день.', 'Над пропастью мост без перил. Первые странники построили его по одному камню в день.', 'A bridge without rails spans the gorge. The first wanderers built it one stone a day.', 'Nad przepaścią most bez poręczy. Pierwsi wędrowcy zbudowali go, kładąc jeden kamień dziennie.', 'Un puente sin barandas cruza el abismo. Los primeros viajeros lo levantaron a razón de una piedra al día.', 'Un pont sans rambarde enjambe le gouffre. Les premiers voyageurs l’ont bâti à raison d’une pierre par jour.', 'Eine Brücke ohne Geländer führt über die Schlucht. Die ersten Wanderer bauten sie, einen Stein pro Tag.')],
  [() => T7('Перевал вітрів', 'Перевал ветров', 'Windy Pass', 'Przełęcz wiatrów', 'El paso del viento', 'Le col du vent', 'Der Windpass'), () => T7('Третє вогнище горить навіть на вітрі. Звідси видно весь пройдений шлях: ліс, озеро й твої сліди.', 'Третий костёр горит даже на ветру. Отсюда виден весь пройденный путь: лес, озеро и твои следы.', 'The third fire burns even in the wind. From here you can see the whole way back: the forest, the lake and your own tracks.', 'Trzecie ognisko płonie nawet na wietrze. Stąd widać całą drogę: las, jezioro i twoje ślady.', 'La tercera hoguera arde incluso con viento. Desde aquí se ve todo lo recorrido: el bosque, el lago y tus huellas.', 'Le troisième feu brûle même dans le vent. D’ici on voit tout le chemin : la forêt, le lac et tes traces.', 'Das dritte Feuer brennt selbst im Wind. Von hier siehst du den ganzen Weg: Wald, See und deine Spuren.')],
  [() => T7('Край хмар', 'Край облаков', 'The Edge of the Clouds', 'Skraj chmur', 'El borde de las nubes', 'Le bord des nuages', 'Der Rand der Wolken'), () => T7('Хмари лишилися внизу. Небо тут таке близьке, що зорі відбиваються в росі.', 'Облака остались внизу. Небо здесь так близко, что звёзды отражаются в росе.', 'The clouds are below you now. The sky is so close that stars are reflected in the dew.', 'Chmury zostały w dole. Niebo jest tu tak blisko, że gwiazdy odbijają się w rosie.', 'Las nubes han quedado abajo. El cielo está tan cerca que las estrellas se reflejan en el rocío.', 'Les nuages sont restés en bas. Le ciel est si proche que les étoiles se reflètent dans la rosée.', 'Die Wolken liegen unter dir. Der Himmel ist so nah, dass sich die Sterne im Tau spiegeln.')],
  [() => T7('Коло каменів', 'Круг камней', 'The Stone Circle', 'Kamienny krąg', 'El círculo de piedras', 'Le cercle de pierres', 'Der Steinkreis'), () => T7('На каменях світяться знаки всіх, хто дійшов сюди. Один камінь порожній: він чекає на твій.', 'На камнях светятся знаки всех, кто дошёл сюда. Один камень пуст: он ждёт твой.', 'The marks of everyone who made it here glow on the stones. One stone is blank, waiting for yours.', 'Na kamieniach świecą znaki wszystkich, którzy tu dotarli. Jeden kamień jest pusty: czeka na twój.', 'En las piedras brillan las marcas de quienes llegaron hasta aquí. Una está vacía: espera la tuya.', 'Sur les pierres brillent les signes de ceux qui sont venus ici. L’une est vierge : elle attend le tien.', 'Auf den Steinen leuchten die Zeichen aller, die es hierher geschafft haben. Einer ist leer: Er wartet auf deines.')],
  [() => T7('Північне сяйво', 'Северное сияние', 'The Northern Lights', 'Zorza', 'La aurora', 'L’aurore boréale', 'Das Nordlicht'), () => T7('Четверте вогнище підіймає в небо зелені хвилі. Десь попереду відповідає ще одне світло.', 'Четвёртый костёр поднимает в небо зелёные волны. Где-то впереди отвечает ещё один свет.', 'The fourth fire sends green waves into the sky. Somewhere ahead, another light answers.', 'Czwarte ognisko wznosi w niebo zielone fale. Gdzieś przed tobą odpowiada jeszcze jedno światło.', 'La cuarta hoguera alza olas verdes al cielo. Más adelante, otra luz responde.', 'Le quatrième feu lance des vagues vertes dans le ciel. Quelque part devant, une autre lumière répond.', 'Das vierte Feuer schickt grüne Wellen in den Himmel. Irgendwo vor dir antwortet ein weiteres Licht.')],
  [() => T7('Золоті сходи', 'Золотая лестница', 'The Golden Stairs', 'Złote schody', 'La escalera dorada', 'L’escalier d’or', 'Die goldene Treppe'), () => T7('Сходи ведуть до храму. На кожній сходинці вирізьблено один звичайний день. Їх тут сотні, і всі вони твої.', 'Лестница ведёт к храму. На каждой ступени вырезан один обычный день. Их здесь сотни, и все они твои.', 'The stairs lead to the temple. One ordinary day is carved into each step. There are hundreds, and they are all yours.', 'Schody prowadzą do świątyni. Na każdym stopniu wyryto jeden zwykły dzień. Są ich setki i wszystkie są twoje.', 'La escalera lleva al templo. En cada peldaño hay tallado un día corriente. Son cientos, y todos son tuyos.', 'L’escalier mène au temple. Sur chaque marche est gravé un jour ordinaire. Il y en a des centaines, tous à toi.', 'Die Treppe führt zum Tempel. In jede Stufe ist ein gewöhnlicher Tag gemeißelt. Es sind Hunderte, und alle gehören dir.')],
  [() => T7('Брама світла', 'Врата света', 'The Gate of Light', 'Brama światła', 'La puerta de luz', 'La porte de lumière', 'Das Tor des Lichts'), () => T7('Брама відчинена. Виявляється, вона ніколи й не була замкнена: до неї просто треба було дійти.', 'Врата открыты. Оказывается, они никогда и не были заперты: до них просто нужно было дойти.', 'The gate stands open. It was never locked, it turns out; you just had to reach it.', 'Brama stoi otworem. Okazuje się, że nigdy nie była zamknięta: trzeba było tylko do niej dojść.', 'La puerta está abierta. Resulta que nunca estuvo cerrada: solo había que llegar.', 'La porte est ouverte. Elle n’a jamais été fermée : il fallait seulement l’atteindre.', 'Das Tor steht offen. Es war nie verschlossen, man musste es nur erreichen.')],
  [() => T7('Серце вогню', 'Сердце огня', 'The Heart of the Fire', 'Serce ognia', 'El corazón del fuego', 'Le cœur du feu', 'Das Herz des Feuers'), () => T7('Велике вогнище палає знову, і стежки світлі аж до узлісся. Тепер ти бережеш вогонь і показуєш дорогу іншим.', 'Большой костёр пылает снова, и тропы светлы до самой опушки. Теперь ты хранишь огонь и показываешь дорогу другим.', 'The great fire burns again and the paths are bright all the way to the edge of the wood. Now you keep the flame and light the way for others.', 'Wielkie ognisko znów płonie, a ścieżki są jasne aż po skraj lasu. Teraz ty strzeżesz ognia i wskazujesz drogę innym.', 'La gran hoguera arde de nuevo y los senderos brillan hasta la linde. Ahora guardas el fuego y muestras el camino a otros.', 'Le grand feu brûle à nouveau et les sentiers sont clairs jusqu’à la lisière. À toi désormais de garder la flamme et de montrer la voie.', 'Das große Feuer brennt wieder, und die Wege sind hell bis zum Waldrand. Nun hütest du die Flamme und zeigst anderen den Weg.')]
];

/* ---------- створення героя ---------- */
function __rgSwatches(label, list, cur, pick, draw) {
  var row = o('div', { class: 'rg-sw-row', role: 'group', 'aria-label': label });
  list.forEach(function (v, i) {
    var b = o('button', { class: 'rg-sw' + (i === cur ? ' on' : ''), type: 'button', 'aria-label': label + ' ' + (i + 1), 'aria-pressed': String(i === cur), onclick: function () { row.querySelectorAll('.rg-sw').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); }); pick(i); } });
    if (draw) b.append(draw(i)); else b.style.background = v;
    row.append(b);
  });
  return o('div', { class: 'rg-sw-block' }, o('span', { class: 'rg-sw-l', text: label }), row);
}
function __rgEditor(h, changed) {   // вигляд: шкіра, зачіска, волосся, плащ
  var pv = __rgScene('rg-stage', { reg: 0, hero: h, spin: 1, z: 1.12, turn: .25 }), hairBox = o('div', {});
  var upd = function () { pv.update(h); changed && changed(); };
  var hair = function () {
    A(hairBox); hairBox.append(__rgSwatches(T7('Зачіска', 'Причёска', 'Hair', 'Fryzura', 'Peinado', 'Coiffure', 'Frisur'), [0, 1, 2, 3, 4, 5], h.hair, function (i) { h.hair = i; upd(); }, function (i) {
      return __rgFigure({ skin: h.skin, hair: i, hairC: h.hairC, cloak: h.cloak }, 0, 0, 'swatch', 48, 48, 'chip'); }));
  };
  upd(); hair();
  var bd = o('button', { class: 'rg-chip' + (h.beard ? ' on' : ''), type: 'button', 'aria-pressed': String(!!h.beard), text: T7('Борода', 'Борода', 'Beard', 'Broda', 'Barba', 'Barbe', 'Bart'), onclick: function () { h.beard = !h.beard; bd.classList.toggle('on', h.beard); bd.setAttribute('aria-pressed', String(h.beard)); upd(); } });
  return o('div', { class: 'rg-editor' }, pv, o('div', { class: 'card rg-edit-card' },
    __rgSwatches(T7('Шкіра', 'Кожа', 'Skin', 'Skóra', 'Piel', 'Peau', 'Haut'), __rgSkin, h.skin, function (i) { h.skin = i; upd(); hair(); }),
    hairBox,
    __rgSwatches(T7('Колір волосся', 'Цвет волос', 'Hair colour', 'Kolor włosów', 'Color de pelo', 'Couleur des cheveux', 'Haarfarbe'), __rgHairC, h.hairC, function (i) { h.hairC = i; upd(); hair(); }),
    __rgSwatches(T7('Плащ', 'Плащ', 'Cloak', 'Płaszcz', 'Capa', 'Cape', 'Umhang'), __rgCloak, h.cloak, function (i) { h.cloak = i; upd(); }), bd));
}
function __rgPathPick(h, changed) {
  var box = o('div', { class: 'rg-paths' });
  __rgPaths.forEach(function (p, i) {
    var b = o('button', { class: 'rg-path' + (i === h.path ? ' on' : ''), type: 'button', 'aria-pressed': String(i === h.path), onclick: function () { h.path = i; box.querySelectorAll('.rg-path').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); }); changed && changed(); } },
      __rgFigure(h, i, 0, 'mini', 84, 100, 'card'), o('span', { class: 'rg-path-t' }, o('b', { text: p.name() }), o('span', { text: p.sub() })));
    box.append(b);
  });
  return box;
}
async function __rgCreate(set) {
  var has = false; try { has = (await Hb.habits()).length > 0; } catch (_e) {}
  await new Promise(function (done) {
    var app = document.getElementById('app'), h = { skin: 0, hair: 0, hairC: 1, cloak: 0, beard: false, path: 0, calm: false, mute: false };
    document.documentElement.classList.add('rpg'); __rg.on = true; __rgWorld();
    var name = o('input', { class: 'input', type: 'text', maxlength: '24', autocomplete: 'off', placeholder: T7('Ім’я героя', 'Имя героя', 'Hero’s name', 'Imię bohatera', 'Nombre del héroe', 'Nom du héros', 'Name des Helden') });
    name.value = String((set.persona && set.persona.name) || '').slice(0, 24);
    async function finish(calm, habits) {
      h.calm = calm; __rg.hero = h; var n = name.value.trim(), p = { hero: h };
      if (n) p.persona = Object.assign({}, set.persona, { name: n });
      await Y.save(p); for (var i = 0; i < habits.length; i++) await Hb.add(habits[i], 'good');
      if (!calm) __rg.intro = 1; await RSL.flush(); done();
    }
    function page() { A(app); var w = o('div', { class: 'gate rg-create' }); app.append(w); for (var i = 0; i < arguments.length; i++) w.append(arguments[i]); window.scrollTo(0, 0); }
    function one() {
      page(o('div', { class: 'gate-top' }, o('span', { class: 'rg-step', text: '1 / 2' }), __rsLangPicker()),
        o('h1', { class: 'page-title', text: T7('Створи героя', 'Создай героя', 'Create your hero', 'Stwórz bohatera', 'Crea tu héroe', 'Crée ton héros', 'Erschaffe deinen Helden') }),
        __rgEditor(h), name,
        o('button', { class: 'btn primary big', onclick: two, text: T7('Далі', 'Далее', 'Next', 'Dalej', 'Siguiente', 'Suivant', 'Weiter') }),
        o('button', { class: 'btn ghost big rg-plain', onclick: function () { this.disabled = true; finish(true, []); }, text: T7('Без гри, звичайний щоденник', 'Без игры, обычный дневник', 'No game, just a journal', 'Bez gry, zwykły dziennik', 'Sin juego, solo el diario', 'Sans jeu, un simple journal', 'Ohne Spiel, nur das Tagebuch') }));
    }
    function two() {
      var picked = [], hb = o('div', { class: 'rg-chips' });
      function chips() { picked = []; A(hb); __rgPaths[h.path].habits().forEach(function (t) { var b = o('button', { class: 'rg-chip', type: 'button', 'aria-pressed': 'false', text: t, onclick: function () { var i = picked.indexOf(t); if (i < 0) picked.push(t); else picked.splice(i, 1); b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', String(i < 0)); } }); hb.append(b); }); }
      chips();
      page(o('div', { class: 'gate-top' }, o('button', { class: 'back-link', onclick: one, text: '‹ ' + T7('Назад', 'Назад', 'Back', 'Wstecz', 'Atrás', 'Retour', 'Zurück') }), o('span', { class: 'rg-step', text: '2 / 2' })),
        o('h1', { class: 'page-title', text: T7('Обери шлях', 'Выбери путь', 'Choose your path', 'Wybierz ścieżkę', 'Elige tu camino', 'Choisis ta voie', 'Wähle deinen Weg') }),
        __rgPathPick(h, chips),
        has ? '' : o('p', { class: 'section-label', text: T7('Перші звички, якщо хочеш', 'Первые привычки, если хочешь', 'First habits, if you like', 'Pierwsze nawyki, jeśli chcesz', 'Primeros hábitos, si quieres', 'Premières habitudes, si tu veux', 'Erste Gewohnheiten, wenn du magst') }), has ? '' : hb,
        o('button', { class: 'btn primary big', onclick: function () { this.disabled = true; finish(false, picked); }, text: T7('Вирушити', 'В путь', 'Set out', 'W drogę', 'En marcha', 'En route', 'Aufbrechen') }));
    }
    one();
  });
}

/* ---------- квести дня ---------- */
function __rgMin(ss, types) { return ss.reduce(function (a, s) { return a + (types.indexOf(s.type) >= 0 ? (s.duration_seconds || 0) / 60 : 0); }, 0); }
var __rgQuests = {
  calm: { stat: 'calm', to: 'breathing', t: () => T7('Подихай спокійно 3 хвилини', 'Подыши спокойно 3 минуты', 'Breathe calmly for 3 minutes', 'Oddychaj spokojnie przez 3 minuty', 'Respira con calma 3 minutos', 'Respire calmement 3 minutes', 'Atme 3 Minuten ruhig'), ok: function (c) { return __rgMin(c.td, ['wimhof', 'meditation']) >= 3; } },
  relax: { stat: 'calm', to: 'antistress', t: () => T7('Зроби одну вправу на релаксацію', 'Сделай одно упражнение на релаксацию', 'Do one relaxation exercise', 'Zrób jedno ćwiczenie relaksacyjne', 'Haz un ejercicio de relajación', 'Fais un exercice de relaxation', 'Mach eine Entspannungsübung'), ok: function (c) { return __rgMin(c.td, ['meditation']) >= 1; } },
  move: { stat: 'exercise', to: 'exercises', t: () => T7('Зроби одну вправу', 'Сделай одно упражнение', 'Do one exercise', 'Zrób jedno ćwiczenie', 'Haz un ejercicio', 'Fais un exercice', 'Mach eine Übung'), ok: function (c) { return __rgMin(c.td, ['exercise']) > 0; } },
  walk: { stat: 'exercise', to: 'cardio', t: () => T7('Порухайся 10 хвилин', 'Подвигайся 10 минут', 'Move for 10 minutes', 'Poruszaj się 10 minut', 'Muévete 10 minutos', 'Bouge 10 minutes', 'Beweg dich 10 Minuten'), ok: function (c) { return __rgMin(c.td, ['exercise']) >= 10; } },
  read: { stat: 'knowledge', to: 'books', t: () => T7('Почитай 10 хвилин', 'Почитай 10 минут', 'Read for 10 minutes', 'Poczytaj 10 minut', 'Lee 10 minutos', 'Lis 10 minutes', 'Lies 10 Minuten'), ok: function (c) { return __rgMin(c.td, ['book']) >= 10; } },
  lang: { stat: 'knowledge', to: 'languages', t: () => T7('Позаймайся мовою 10 хвилин', 'Позанимайся языком 10 минут', 'Study a language for 10 minutes', 'Poucz się języka 10 minut', 'Estudia un idioma 10 minutos', 'Étudie une langue 10 minutes', 'Lerne 10 Minuten eine Sprache'), ok: function (c) { return __rgMin(c.td, ['lang']) >= 10; } },
  craft: { stat: 'craft', to: 'craft', t: () => T7('Приділи ремеслу 15 хвилин', 'Удели ремеслу 15 минут', 'Spend 15 minutes on your craft', 'Poświęć rzemiosłu 15 minut', 'Dedica 15 minutos a tu oficio', 'Consacre 15 minutes à ton savoir-faire', 'Widme deinem Handwerk 15 Minuten'), ok: function (c) { return __rgMin(c.td, ['craft', 'write']) >= 15; } },
  rate: { icon: 'calendar', to: 'daynote', t: () => T7('Оціни свій день', 'Оцени свой день', 'Rate your day', 'Oceń swój dzień', 'Valora tu día', 'Note ta journée', 'Bewerte deinen Tag'), ok: function (c) { return !!c.rec && [c.rec.r_morning, c.rec.r_noon, c.rec.r_evening].some(function (v) { return v != null; }); } },
  water: { icon: 'water', to: 'water', t: () => T7('Познач випиту воду', 'Отметь выпитую воду', 'Log the water you drink', 'Zapisz wypitą wodę', 'Anota el agua que bebes', 'Note l’eau que tu bois', 'Notiere dein Wasser'), ok: function (c) { return c.water > 0; } },
  addhabit: { icon: 'habit', to: 'habits', t: () => T7('Додай першу звичку', 'Добавь первую привычку', 'Add your first habit', 'Dodaj pierwszy nawyk', 'Añade tu primer hábito', 'Ajoute ta première habitude', 'Füge deine erste Gewohnheit hinzu'), ok: function (c) { return c.habits.length > 0; } }
};
function __rgQuest(key, c) {
  if (/^h:/.test(key)) { var h = c.habits.find(function (x) { return String(x.id) === key.slice(2); }); return h && { icon: 'habit', to: 'habits', name: h.name, done: !!c.used[h.id] }; }
  var q = __rgQuests[key]; return q && { stat: q.stat, icon: q.icon, to: q.to === 'daynote' ? 'daynote?d=' + c.day : q.to, name: q.t(), done: q.ok(c) };
}
function __rgPickQuests(c, st) {   // те саме весь день: слабша характеристика, звичка, щось легке
  var n = Math.floor(new Date(c.day + 'T12:00:00').getTime() / 864e5), P = __rgPaths[__rg.hero.path], by = { calm: ['calm', 'relax'], exercise: ['move', 'walk'], knowledge: ['read', 'lang'], craft: ['craft', 'craft'] };
  var low = st.branches.slice().sort(function (a, b) { return a.xp - b.xp; })[0].id, a = n % 3 === 2 ? low : P.stats[n % 2], out = [by[a][Math.floor(n / 2) % 2]];
  var good = c.habits.filter(function (h) { return h.kind === 'good'; });
  out.push(good.length ? 'h:' + good[n % good.length].id : c.habits.length ? by[P.stats[(n + 1) % 2]][0] : 'addhabit');
  (n % 2 ? ['rate', 'water'] : ['water', 'rate']).concat(by[P.stats[(n + 1) % 2]][1], 'calm', 'move').forEach(function (k) { if (out.length < 3 && out.indexOf(k) < 0) out.push(k); });
  return out.slice(0, 3);
}
async function __rgToday(st, td, rec) {
  var day = X(), set = await Y.get(), q = set.quest && typeof set.quest === 'object' ? set.quest : {}, w = null;
  try { w = (await P.from('water_intake').select('ml').eq('day', day).maybeSingle()).data; } catch (_e) {}
  var c = { day: day, td: td, rec: rec, water: (w && w.ml) || 0, habits: await Hb.habits(), used: await Hb.today(day) };
  var ids = q.d === day && Array.isArray(q.ids) ? q.ids.filter(function (k) { return typeof k === 'string' && __rgQuest(k, c); }) : [];
  if (ids.length < 3) __rgPickQuests(c, st).forEach(function (k) { if (ids.length < 3 && ids.indexOf(k) < 0) ids.push(k); });
  var list = ids.map(function (k) { return __rgQuest(k, c); }), done = list.filter(function (x) { return x.done; }).length;
  var had = q.d === day ? __rgInt(q.n, 3) : 0, sparks = Math.max(0, Math.floor(+q.sparks) || 0) + Math.max(0, done - had);
  if (q.d !== day || done > had || ids.join() !== (q.ids || []).join()) await Y.save({ quest: { d: day, ids: ids, n: Math.max(done, had), sparks: sparks } });
  __rg.quests = sparks; __rg.bond = __rgBondOf(sparks); if (done > had) await __rgSagaSave({ l: __rg.saga.l + done - had });   // кожен квест — іскра для табору й світло для тіні
  return { list: list, done: done, fresh: done > had, sparks: sparks };
}

/* ---------- тривимірна сцена: фон (3d/<місце><d|n>.webp) + герой і вогнище (src/hero3d.js) ---------- */
var __rg3 = { p: null };
function __rg3d() {   // раз на запуск; якщо телефон не вміє — лишаються малюнки з rpg-art.js
  return __rg3.p || (__rg3.p = new Promise(function (ok, no) {
    if (!document.createElement('canvas').getContext('webgl2')) return no(new Error('webgl'));   // не завантажуємо те, що не покажемо
    var s = document.createElement('script'); s.src = '3d/hero.js?h=__3D_V__'; s.onerror = no; s.onload = ok; document.head.append(s);
  }).then(function () { return window.RS3D.init('3d/hero.bin?h=__3D_V__'); }).then(function () { return window.RS3D; }));
}
function __rgSeason() {   // 0 зима, 1 весна, 2 літо, 3 осінь — за датою; на південь від екватора навпаки
  var m = Math.floor((new Date().getMonth() + 1) % 12 / 3), z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_e) {}
  return /^(Australia|Antarctica)\/|Buenos_Aires|Argentina|Santiago|Montevideo|Asuncion|Sao_Paulo|Porto_Alegre|La_Paz|Lima|Johannesburg|Auckland|Harare|Maputo/.test(z) ? (m + 2) % 4 : m;
}
function __rgBg(reg) { return '3d/' + (+reg > 5 || __rgSeason() && typeof reg === 'string' && reg[0] === 'c' ? '' : ['w', 's', '', 'a'][__rgSeason()]) + reg + (__rgDark() ? 'n' : 'd') + '.webp?h=__3D_V__'; }
if (window.MutationObserver) new MutationObserver(function () {   // день і ніч міняються разом з темою
  document.querySelectorAll('img.rg-bg').forEach(function (i) { i.src = __rgBg(i.dataset.reg); }); document.querySelectorAll('.rg-3d').forEach(function (e) { if (e.__o) e.__o.dark = __rgDark(); }); __rgWorld();
}).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
function __rgCrop(z, px, py) { return function (w, h) { var H = Math.max(h, w * .75) * z, W = H / .75; return [W, H, (W - w) * px, (H - h) * py]; }; }
// opt: reg, tier, hero, x, turn, fire, walk, empty, spin, z — наближення, px/py — куди зсунуто кадр (0…1)
function __rgScene(cls, opt) {
  var box = o(opt.tag || 'div', { class: cls + ' rg-3d' }), img = o('img', { class: 'rg-bg', alt: '', src: __rgBg(opt.reg) }), h = opt.hero || __rg.hero || __rgClean({}), crop = __rgCrop(opt.z || 1, opt.px == null ? .5 : opt.px, opt.py == null ? .92 : opt.py), view, dead = false, pics = [img];
  var st = function (q) { return { look: { skin: q.skin, hair: q.hair, hairC: q.hairC, cloak: q.cloak, beard: q.beard ? 1 : 0 }, path: q.path || 0, tier: opt.tier || 0, gear: opt.hero ? null : __rgGear(), pet: opt.pet != null ? opt.pet : opt.hero || opt.noPet || opt.empty || __rgPet() < 0 ? null : __rgPet(), petS: (__rg.bond || {}).size || .75, petWear: __rgPetWear() }; };
  img.dataset.reg = opt.reg; box.append(img);
  (opt.layers || []).forEach(function (k) { var m = o('img', { class: 'rg-bg' + (opt.fresh === k ? ' rg-new' : ''), alt: '', src: __rgBg('c' + k) }); m.dataset.reg = 'c' + k; pics.push(m); box.append(m); });
  var fit = function () { var w = box.clientWidth, H = box.clientHeight; if (!w) return; var c = crop(w, H); pics.forEach(function (m) { m.style.cssText = 'width:' + c[0] + 'px;height:' + c[1] + 'px;left:' + -c[2] + 'px;top:' + -c[3] + 'px'; }); };
  if (window.ResizeObserver) new ResizeObserver(fit).observe(box); requestAnimationFrame(fit);
  var s0 = st(h), need = opt.shade || s0.pet != null || (s0.gear || []).some(function (v) { return v >= 0; });
  (opt.shade && opt.shade.b > 10 ? __rgLordBin() : opt.shade && opt.shade.b > 4 ? __rgFoeBin() : opt.shade && opt.shade.b != null ? __rgBig() : need ? __rgMore().catch(__rg3d) : __rg3d()).then(function (R) { var p = box.__o = { frame: 'scene', crop: crop, reg: opt.reg, dark: __rgDark(), x: opt.x || 0, rest: opt.turn == null ? .3 : opt.turn, fire: opt.fire, fx: opt.fx, fz: opt.fz, walk: opt.walk, empty: opt.empty, spin: opt.spin, petX: opt.petX, petZ: opt.petZ, petTurn: opt.petTurn, petK: opt.petK, shade: opt.shade, zen: opt.zen, season: opt.reg > 5 ? opt.reg - 2 : __rgSeason() }; view = R.mount(box, st(h), p); }).catch(function () {
    dead = true; var q = document.createElement('div'); q.className = 'rg-flat'; q.innerHTML = __rsSceneSvg(opt.reg > 4 ? 0 : opt.reg, __rgDark(), (opt.fire == null ? '' : __rgFire(262, 228, opt.fire)) + (opt.empty ? '' : '<g transform="translate(74 58) scale(.8)">' + __rsHeroArt(h, h.path || 0, opt.tier || 0) + '</g>')); if (opt.layers) img.after(q); else img.replaceWith(q);
    if (opt.shade || opt.pet != null) q.append(o('span', { class: 'rg-flat-ic' }, opt.shade ? M.ghost() : M.paw()));
  });
  box.update = function (q) { h = q; if (view) view.set(st(q)); }; box.hop = function () { if (view) view.hop(); }; box.live = function () { return !!view && !dead; };
  box.breath = function (b, sec) { if (view) view.breath(b, sec); }; box.cheer = function () { if (view) view.cheer(); }; box.act = function (k, done) { if (view) view.act(k, done); else done(); }; box.strike = function (n, kill, done, to) { if (view) view.strike(n, kill, done, to); else done(); }; return box;
}
function __rgFigure(look, path, tier, cls, w, h, frame, gear) {   // герой картинкою
  var b = o('span', { class: 'rg-hero ' + cls, 'aria-hidden': 'true' }), l = { skin: look.skin, hair: look.hair, hairC: look.hairC, cloak: look.cloak, beard: look.beard ? 1 : 0 };
  (gear && gear.some(function (v) { return v >= 0; }) ? __rgMore().catch(__rg3d) : __rg3d()).then(function (R) { return new Promise(requestAnimationFrame).then(function () { b.append(o('img', { alt: '', src: R.shot({ look: l, path: path, tier: tier, gear: gear || null }, w, h, frame || 'full', { dark: false }) })); }); }).catch(function () { b.append(__rsHeroSvg(look, path, tier, '')); }); return b;
}

/* ---------- головна ---------- */
function __rgBar(k, color) { return o('span', { class: 'rg-bar' }, o('i', { style: 'width:' + Math.round(Math.max(0, Math.min(1, k)) * 100) + '%' + (color ? ';background:' + color : '') })); }
function __rgIcon(name) { return o('span', { class: 'rg-ic' }, (M[name] || M.dev)()); }
function __rgDays(n) { return T7('Ще днів практики: ' + n, 'Ещё дней практики: ' + n, 'Practice days to go: ' + n, 'Pozostało dni praktyki: ' + n, 'Días de práctica que faltan: ' + n, 'Jours de pratique restants : ' + n, 'Noch Übungstage: ' + n); }
function __rgLevel(n) { return T7('Рівень', 'Уровень', 'Level', 'Poziom', 'Nivel', 'Niveau', 'Level') + ' ' + n; }
async function __rgHome(stat, st, td, rec) {
  var w = st.will, tier = __rg.tier = __rgTier(w.level), reg = __rgHomeReg(tier), land = __rgLand(); __rgWorld(); var q = await __rgToday(st, td, rec), name = (st.persona && st.persona.name) || __rgPaths[__rg.hero.path].name();
  stat.className = 'card rg-home';
  var scene = __rgScene('rg-scene', { tag: 'button', reg: reg, tier: tier, shade: land < 0 ? null : __rgFriend(land), x: -.30, turn: .30, fire: q.done, petX: .30, petZ: .55, petTurn: -.25 });
  scene.setAttribute('aria-label', T7('Герой', 'Герой', 'Hero', 'Bohater', 'Héroe', 'Héros', 'Held')); scene.onclick = function () { C('rozvytok'); };
  stat.append(o('div', { class: 'rg-view' }, scene, __rgPetTouch(scene, q.done)), o('button', { class: 'rg-place', onclick: function () { C(land < 0 ? 'map' : 'land?id=' + land); } }, o('span', { text: land < 0 ? __rgPlaces[w.level - 1][0]() : __rgLands[land][0]() }), o('span', { text: '›' })),
    o('div', { class: 'rg-id' }, o('div', { class: 'rg-id-top' }, o('b', { class: 'rg-name', text: name }), o('span', { class: 'rg-lvl', text: __rgLevel(w.level) })), __rgBar(w.fill),
      o('p', { class: 'rg-next', text: w.toNext > 0 ? __rgPlaces[w.level][0]() + ' · ' + __rgDays(w.toNext) : T7('Шлях пройдено. Вогонь горить.', 'Путь пройден. Огонь горит.', 'You’ve walked the whole path. The fire burns.', 'Droga przebyta. Ogień płonie.', 'Camino recorrido. El fuego arde.', 'Chemin accompli. Le feu brûle.', 'Der Weg ist geschafft. Das Feuer brennt.') })));
  var qc = o('div', { class: 'card rg-quests' }, o('div', { class: 'rg-h' }, o('h2', { text: T7('Квести дня', 'Квесты дня', 'Today’s quests', 'Questy dnia', 'Misiones de hoy', 'Quêtes du jour', 'Quests des Tages') }), o('span', { class: 'rg-count', text: q.done + ' / 3' })));
  q.list.forEach(function (x) {
    qc.append(o('button', { class: 'rg-q' + (x.done ? ' done' : ''), onclick: function () { C(x.to); } }, __rgIcon(x.stat ? __rgStat(x.stat).icon : x.icon),
      o('span', { class: 'rg-q-t' }, o('b', { text: x.name }), x.stat ? o('small', { text: '+ ' + __rgStat(x.stat).name() }) : ''), o('span', { class: 'rg-q-c', text: x.done ? '✓' : '›' })));
  });
  qc.append(o('p', { class: 'rg-next', text: q.done === 3 ? T7('Вогнище палає. На сьогодні досить.', 'Костёр пылает. На сегодня достаточно.', 'The campfire is blazing. That’s enough for today.', 'Ognisko płonie. Na dziś wystarczy.', 'La hoguera arde. Por hoy es suficiente.', 'Le feu crépite. C’est assez pour aujourd’hui.', 'Das Lagerfeuer lodert. Für heute reicht es.') : T7('Кожен квест розпалює вогнище', 'Каждый квест разжигает костёр', 'Each quest feeds the campfire', 'Każdy quest rozpala ognisko', 'Cada misión aviva la hoguera', 'Chaque quête nourrit le feu', 'Jede Quest nährt das Lagerfeuer') }));
  stat.after(qc, __rgTowerCard(), __rgSagaCard(w), __rgStatRow(st));
  __rgSeek(q.done);
  if (q.fresh) { scene.classList.add('fresh'); __rgSound(q.done === 3); }
  if (__rg.intro) { __rg.intro = 0; if (!Object.keys(localStorage).some(function (k) { return /^sb-.*auth-token$/.test(k); })) C('intro'); }   // зі старим акаунтом спершу питаємо про перенесення
}
function __rgStatRow(st) {
  return o('div', { class: 'rg-stats' }, ...__rgStats.map(function (s) {
    var b = st.branches.find(function (x) { return x.id === s.id; });
    return o('button', { class: 'rg-stat', style: '--c:' + s.color, onclick: function () { C('branch?id=' + s.id); } }, __rgIcon(s.icon), o('b', { text: String(b.level) }), o('span', { text: s.name() }), __rgBar(b.into, s.color));
  }));
}

/* ---------- сторінка героя ---------- */
async function __rgHeroPage(t) {
  var st = await Ts(), w = st.will, reg = __rgTier(w.level), P1 = __rgPaths[__rg.hero.path];
  var stage = __rgScene('rg-stage tall', { reg: __rgHomeReg(reg), tier: reg, spin: 1, z: __rgGear()[0] < 0 ? 1.12 : 1, turn: .25 });
  t.append(stage, o('div', { class: 'rg-title' }, o('h1', { class: 'page-title', text: (st.persona && st.persona.name) || P1.name() }), o('p', { class: 'rg-sub' }, o('span', { text: P1.name() }), o('span', { text: ' · ' + __rgLevel(w.level) }))));
  stage.append(o('button', { class: 'rg-share', type: 'button', 'aria-label': __rgCardWord(), onpointerdown: function (e) { e.stopPropagation(); }, onclick: function () { __rgCardOpen(this); } }, M.share()));
  var card = o('div', { class: 'card rg-sheet' });
  __rgStats.forEach(function (s) {
    var b = st.branches.find(function (x) { return x.id === s.id; });
    card.append(o('button', { class: 'rg-line', onclick: function () { C('branch?id=' + s.id); } }, __rgIcon(s.icon), o('span', { class: 'rg-line-t' }, o('b', { text: s.name() }), __rgBar(b.into, s.color)), o('span', { class: 'rg-lvl', text: String(b.level) })));
  });
  t.append(card);
  var tile = function (icon, text, to, sub) { return o('button', { class: 'rg-tile', onclick: function () { C(to); } }, __rgIcon(icon), o('b', { text: text }), o('small', { text: sub })); }, c = (await __rgSync(), __rg.saga);
  t.append(__rgTowerCard(), o('div', { class: 'rg-tiles' }, tile('backpack', __rgGearWord(), 'gear', __rgWon() + ' / 10'), tile('hammer', __rgForgeWord(), 'forge', '+' + __rg.saga.fg.reduce(function (a, b) { return a + b; }, 0) + ' / 20'), tile('paw', __rgPetWord(), 'pet', __rgPetName() || '—'), tile('tent', __rgCampWord(), 'camp', T7('Іскор: ', 'Искр: ', 'Sparks: ', 'Iskry: ', 'Chispas: ', 'Étincelles : ', 'Funken: ') + __rgSparks()), tile('island', __rgLandsWord(), 'lands', c.b + ' / 5'), tile('diamond', __rgFindsWord(), 'finds', __rgFound() + ' / 15'), tile('puzzle', T7('Ігри', 'Игры', 'Games', 'Gry', 'Juegos', 'Jeux', 'Spiele'), 'games', __rgBits(c.ps) + ' / 15'), tile('ghost', __rgChronicleWord(), 'chronicle', T7('Тіней: ', 'Теней: ', 'Shadows: ', 'Cienie: ', 'Sombras: ', 'Ombres : ', 'Schatten: ') + c.i)));
  var link = function (icon, text, to) { return o('button', { class: 'rg-line', onclick: function () { C(to); } }, __rgIcon(icon), o('span', { class: 'rg-line-t' }, o('b', { text: text })), o('span', { class: 'rg-q-c', text: '›' })); };
  t.append(o('div', { class: 'card rg-sheet' }, link('compass', T7('Карта шляху', 'Карта пути', 'Map of the journey', 'Mapa drogi', 'Mapa del camino', 'Carte du voyage', 'Karte der Reise'), 'map'),
    link('user', T7('Змінити героя', 'Изменить героя', 'Change your hero', 'Zmień bohatera', 'Cambiar el héroe', 'Modifier le héros', 'Held ändern'), 'hero'), link('dev', T7('Як рахується досвід', 'Как считается опыт', 'How experience works', 'Jak liczone jest doświadczenie', 'Cómo se cuenta la experiencia', 'Comment l’expérience est comptée', 'So zählt Erfahrung'), 'xpinfo')));
}
function __rgHeroEdit(t) {
  var h = Object.assign({ skin: 0, hair: 0, hairC: 1, cloak: 0, beard: false, path: 0 }, __rg.hero), ed = __rgEditor(h), paths = __rgPathPick(h, function () { var n = __rgEditor(h); ed.replaceWith(n); ed = n; });
  t.append(o('header', { class: 'page-head' }, o('button', { class: 'back-link', onclick: function () { C('rozvytok'); }, text: '‹ ' + T7('Герой', 'Герой', 'Hero', 'Bohater', 'Héroe', 'Héros', 'Held') }), o('h1', { class: 'page-title', text: T7('Змінити героя', 'Изменить героя', 'Change your hero', 'Zmień bohatera', 'Cambiar el héroe', 'Modifier le héros', 'Held ändern') })), ed, paths,
    o('button', { class: 'btn primary big', onclick: async function () { this.disabled = true; h.calm = false; await __rgSave(h); await Rs(); C('rozvytok'); }, text: 'Зберегти' }));
}
V('hero', { theme: 'cosmic', navKey: 'rozvytok', render: __rgHeroEdit });

/* ---------- карта ---------- */
async function __rgMap(t) {
  await __rgSync(); var st = await Ts(), w = st.will, cur, X3 = [[24, 78], [66, 50], [34, 22]], wrap = o('div', { class: 'rg-map' });
  t.append(o('header', { class: 'page-head' }, o('h1', { class: 'page-title', text: T7('Карта шляху', 'Карта пути', 'Map of the journey', 'Mapa drogi', 'Mapa del camino', 'Carte du voyage', 'Karte der Reise') }), o('p', { class: 'page-sub', text: T7('Пройдено днів: ' + w.activeDays, 'Пройдено дней: ' + w.activeDays, 'Days walked: ' + w.activeDays, 'Przebyte dni: ' + w.activeDays, 'Días recorridos: ' + w.activeDays, 'Jours parcourus : ' + w.activeDays, 'Zurückgelegte Tage: ' + w.activeDays) })), o('div', { class: 'card rg-sheet' }, __rgRowBtn(__rg.saga.st ? 'book' : 'fire', __rgStoryWord(), __rgLettersWord() + ': ' + __rgLetterN() + ' / 20', function () { C(__rg.saga.st ? 'story' : 'intro'); })), wrap);
  for (var r = 4; r >= 0; r--) (function (r) {
    var open = w.level > r * 3, sec = o('section', { class: 'rg-region' + (open ? '' : ' locked') }), bg = o('div', { class: 'rg-region-bg' });
    bg.innerHTML = '<svg class="rg-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M' + (r ? 34 : 24) + ' 104 Q' + (r ? 24 : 24) + ' 92 24 78 Q30 58 66 50 Q74 34 34 22 Q30 10 34 -4" vector-effect="non-scaling-stroke"/></svg>';
    var im = o('img', { class: 'rg-bg', alt: '', loading: 'lazy', src: __rgBg(r) }); im.dataset.reg = r; bg.prepend(im);
    sec.append(bg, o('h2', { class: 'rg-region-t', text: __rgRegions[r]() }));
    X3.forEach(function (p, k) {
      var L = r * 3 + k + 1, state = L < w.level ? 'past' : L === w.level ? 'now' : 'lock';
      var n = o('button', { class: 'rg-node ' + state + (p[0] > 50 ? ' left' : ''), style: 'left:' + p[0] + '%;top:' + p[1] + '%', onclick: function () { if (state === 'lock') $(__rgDays(gi[L - 1] - w.activeDays)); else C('place?id=' + (L - 1)); } },
        state === 'now' ? __rgFigure(__rg.hero || __rgClean({}), (__rg.hero || {}).path || 0, __rgTier(w.level), 'pin', 74, 96, 'full', __rgGear()) : o('span', { class: 'rg-dot', text: __rgLetterHas(L - 1) ? '✓' : String(L) }), o('span', { class: 'rg-node-t' }, __rgPlaces[L - 1][0](), state === 'lock' ? '' : o('small', { text: __rgExCount(L - 1) + ' / 3' })));
      if (state === 'now') cur = n; sec.append(n);
    });
    var hp = 15 + r, ho = __rgPlaceOpen(hp, w.level), miss = [0, 1, 2].filter(function (k) { return __rgLetterHas(r * 3 + k); }).length;   // приховане місце: відкривають три листи місцевості
    sec.append(o('button', { class: 'rg-node under ' + (ho ? 'secret' : 'lock secret'), style: 'left:83%;top:80%', onclick: function () { if (ho) C('place?id=' + hp); else $(__rgLettersWord() + ': ' + miss + ' / 3 · ' + __rgRegions[r]()); } }, o('span', { class: 'rg-dot' }, ho && !__rgLetterHas(hp) ? M.compass() : __rgLetterHas(hp) ? '✓' : '?'), o('span', { class: 'rg-node-t' }, ho ? __rgPlaceName(hp) : T7('Приховане', 'Скрытое', 'Hidden', 'Ukryte', 'Oculto', 'Caché', 'Verborgen'), o('small', { text: ho ? __rgExCount(hp) + ' / 3' : miss + ' / 3' }))));
    wrap.append(sec);
  })(r);
  requestAnimationFrame(function () { if (cur && cur.isConnected) window.scrollTo(0, cur.getBoundingClientRect().top + window.scrollY - window.innerHeight * .5); });
}
V('map', { theme: 'cosmic', navKey: 'rozvytok', render: __rgMap });

/* ---------- нагорода після практики ---------- */
function __rgSound(big) {
  if (__rg.hero && __rg.hero.mute) return;
  try {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    var c = __rg.ac || (__rg.ac = new AC()); if (c.state === 'suspended') c.resume();
    (big ? [523, 659, 784, 1047] : [659, 880]).forEach(function (f, i) {
      var a = c.createOscillator(), g = c.createGain(), t = c.currentTime + .05 + i * .13;
      a.type = 'triangle'; a.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .02); g.gain.exponentialRampToValueAtTime(.0008, t + .7);
      a.connect(g); g.connect(c.destination); a.start(t); a.stop(t + .75);
    });
  } catch (_e) {}
}
function __rgReward(a, b, x) {
  var gain = [], up = [];
  __rgStats.forEach(function (s) {
    var p = a.branches.find(function (z) { return z.id === s.id; }), n = b.branches.find(function (z) { return z.id === s.id; });
    if (n.xp > p.xp) gain.push([s, n.xp - p.xp, n]); if (n.level > p.level) up.push([s, n.level]);
  });
  var step = b.will.activeDays > a.will.activeDays, lvl = b.will.level > a.will.level;
  if (!step && !gain.length) {
    if ((x.type === 'exercise' || x.type === 'wimhof' || x.type === 'meditation') && x.duration_seconds >= 60) __rgBanner(null, T7('Досвід на сьогодні зібрано. Відпочинок теж частина шляху.', 'Опыт на сегодня собран. Отдых тоже часть пути.', 'You’ve gathered today’s experience. Rest is part of the journey too.', 'Doświadczenie na dziś zebrane. Odpoczynek to też część drogi.', 'Ya reuniste la experiencia de hoy. Descansar también es parte del camino.', 'L’expérience du jour est acquise. Le repos fait aussi partie du chemin.', 'Die Erfahrung für heute ist gesammelt. Auch Ruhe gehört zum Weg.'));
    return;
  }
  if (!step && !up.length) { __rgBanner(gain[0][0], '+' + gain[0][1] + ' ' + gain[0][0].name()); return; }
  __rgSound(lvl || up.length > 0);
  var reg = __rgTier(b.will.level), pic = __rgScene('rg-story-pic', { reg: reg, tier: reg, x: -.30, turn: .30, fire: 2, walk: step });
  var box = o('div', { class: 'rg-story rg-reward' }, pic, o('h2', { text: lvl ? __rgPlaces[b.will.level - 1][0]() : step ? T7('Ще один крок', 'Ещё один шаг', 'One more step', 'Jeszcze jeden krok', 'Un paso más', 'Un pas de plus', 'Ein Schritt weiter') : T7('Новий рівень!', 'Новый уровень!', 'New level!', 'Nowy poziom!', '¡Nuevo nivel!', 'Nouveau niveau !', 'Neues Level!') }));
  if (lvl) box.append(o('p', { text: __rgPlaces[b.will.level - 1][1]() }));
  gain.forEach(function (g) { box.append(o('div', { class: 'rg-gain' }, __rgIcon(g[0].icon), o('span', { class: 'rg-line-t' }, o('b', { text: g[0].name() }), __rgBar(g[2].into, g[0].color)), o('span', { class: 'rg-plus', text: '+' + g[1] }))); });
  up.forEach(function (u) { box.append(o('p', { class: 'rg-up', text: u[0].name() + ' · ' + __rgLevel(u[1]) })); });
  box.append(o('p', { class: 'rg-next', text: b.will.toNext > 0 ? __rgPlaces[b.will.level][0]() + ' · ' + __rgDays(b.will.toNext) : '' }), o('button', { class: 'btn primary block', onclick: function () { m.close(); }, text: T7('Далі', 'Далее', 'Continue', 'Dalej', 'Seguir', 'Continuer', 'Weiter') }));
  if (lvl) box.append(o('button', { class: 'btn ghost block', onclick: function () { m.close(); C('place?id=' + (b.will.level - 1)); }, text: T7('Дослідити', 'Исследовать', 'Explore', 'Zbadaj', 'Explorar', 'Explorer', 'Erkunden') }));
  var m = $e(box);
}
function __rgBanner(s, text) {
  var old = document.querySelector('.rg-banner'); if (old) old.remove();
  var b = o('div', { class: 'rg-banner', role: 'status' }, s ? __rgIcon(s.icon) : '', o('span', { text: text })); document.body.append(b);
  requestAnimationFrame(function () { b.classList.add('show'); }); if (s) __rgSound(false);
  setTimeout(function () { b.classList.remove('show'); setTimeout(function () { b.remove(); }, 300); }, s ? 2600 : 4500);
}

/* ---------- налаштування ---------- */
function __rgCard() {
  var row = function (label, on, change) {
    var b = o('button', { class: 'switch' + (on ? ' on' : ''), type: 'button', role: 'switch', 'aria-checked': String(on), 'aria-label': label, onclick: function () { on = !on; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); change(on); } }, o('span', { class: 'switch-knob' }));
    return o('div', { class: 'toggle-row' }, o('span', { text: label }), b);
  };
  return o('div', { class: 'card rg-game' }, o('div', { class: 'section-label', style: 'margin:0 0 8px', text: T7('Гра', 'Игра', 'Game', 'Gra', 'Juego', 'Jeu', 'Spiel') }),
    row(T7('Ігровий вигляд', 'Игровой вид', 'Game view', 'Wygląd gry', 'Vista de juego', 'Affichage jeu', 'Spielansicht'), __rg.on, __rgSwitch),
    row(T7('Звуки нагород', 'Звуки наград', 'Reward sounds', 'Dźwięki nagród', 'Sonidos de recompensa', 'Sons de récompense', 'Belohnungstöne'), !(__rg.hero && __rg.hero.mute), function (v) { __rgSave({ mute: !v }); }),
    __rgAmbRow(row));
}

M.compass = function () { return nf('<path fill-rule="evenodd" d="M128,24A104,104,0,1,0,232,128,104.110,104.110,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.100,88.100,0,0,1,128,216Z"/><path d="M172.400,72.800l-64,32a8,8,0,0,0-3.600,3.600l-32,64a8,8,0,0,0,10.800,10.800l64-32a8,8,0,0,0,3.600-3.600l32-64A8,8,0,0,0,172.400,72.800Z"/>'); };

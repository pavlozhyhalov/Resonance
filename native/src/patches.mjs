// Точкові заміни в app.bundle.js для застосунку iOS. [що, на що, скільки разів] — кількість перевіряється збіркою.
// L7(…) — рядок сімома мовами: uk, ru, en, pl, es, fr, de.
const L7 = (uk, ru, en, pl, es, fr, de) => JSON.stringify({ uk, ru, en, pl, es, fr, de }).replace(/"(\w\w)":/g, '$1:');
const T = (...a) => `__rsT(${L7(...a)})`;

const FAIL_LOAD = T('Не вдалося завантажити.', 'Не удалось загрузить.', 'Couldn’t load.', 'Nie udało się wczytać.', 'No se pudo cargar.', 'Chargement impossible.', 'Laden nicht möglich.');

export const patches = [
  // дихання й релаксація: герой і супутник дихають разом із тобою (src/calm.js)
  [`S=o("div",{class:"wh-stage"},w,v,y,k),T=o(`, `S=o("div",{class:"wh-stage"},w,v,__rgBreathBox(y,r),k),T=o(`],
  [`o("div",{class:"wh-config"},f,m,y)`, `o("div",{class:"wh-config"},f,m,y,__rg.on?__rgAmbRow():"")`],
  [`t.append(o("div",{class:"cold-running"},o("div",{class:"cold-mode-tag",text:(opts.icon?opts.icon+" ":"")+opts.title}),`, `t.append(o("div",{class:"cold-running"},o("div",{class:"cold-mode-tag",text:__rg.on?opts.title:(opts.icon?opts.icon+" ":"")+opts.title}),`],
  // жодної мережі, service worker, відновлення пароля й push-підписки
  [`if("serviceWorker"in navigator){window.addEventListener("load"`, `if(!1){window.addEventListener("load"`],
  [`try{if(("serviceWorker"in navigator)&&window.Notification&&Notification.permission==="granted")__rsEnablePush()}catch(_e){}`, ''],
  [`try{if(/type=recovery/.test(location.hash||""))window.__rsRecovering=1}catch(_e){}`, ''],
  [`try{P.auth.onAuthStateChange(function(ev){if(ev==="PASSWORD_RECOVERY"){window.__rsRecovering=1;__rsShowReset()}})}catch(_e){}`, ''],
  [`ze.onChange(t=>{!t&&!__rsDemoActive()&&document.getElementById("view")&&ec()});`, ''],
  [`async list({from:t=null,to:e=null,limit:s=500}={})`, `async list({from:t=null,to:e=null,limit:s=1e6}={})`],

  [`o("div",{class:"cold-ring-wrap"},S,o("div",{class:"cold-ring-center"},time,phase)),instr`, `o("div",{class:"cold-ring-wrap"+(__rg.on?" rg-rest":"")},__rgRestBox()||"",S,o("div",{class:"cold-ring-center"},time,phase)),instr`],

  // головна: без спільнот, «цікавих фактів» і AI-наставника; порада рахується на пристрої
  [`rate,__rsHabitsHome(),__rsCommHome(),__rsFactCard());`, `rate,__rsHabitsHome());`],
  [`text:(window.__rsAsst&&window.__rsAsst.name)||"Наставник"`, `text:"Порада"`, 2],
  [`M.chat()),o("span",{class:"asst-name"`, `M.bulb()),o("span",{class:"asst-name"`],
  [`__arow.append(__pbtn,o("button",{class:"btn ghost",onclick:function(){var _f=document.querySelector(".assistant-fab");if(_f)_f.click()},text:"Запитати ›"}));`, `__arow.append(__pbtn);`],
  { cut: [`(function(){\n      function __reveal()`, `\n    rate.style.display="";`] },

  // гра (src/rpg.js): головна й «Розвиток» мають два вигляди
  [`    stat.append(o("button",{class:"hero-idbtn"`, `    if(__rg.on&&st){asst.style.display="none";await __rgHome(stat,st,todaySess||[],(rates||[]).find(function(R){return R.day===X()})||null)}else{\n    stat.append(o("button",{class:"hero-idbtn"`],
  [`    var __practicedEver=(st&&st.stat)?`, `    }var __practicedEver=(st&&st.stat)?`],
  [`try{if(!window.__rsDemo&&!localStorage.getItem("rs_onb_hidden"))`, `try{if(!__rg.on&&!localStorage.getItem("rs_onb_hidden"))`],
  [`try{if(!window.__rsDemo&&st&&st.will){var __cl`, `try{if(!__rg.on&&st&&st.will){var __cl`],
  [`function __rsCheckLevelUp(ctx){try{`, `function __rsCheckLevelUp(ctx){if(__rg.on)return;try{`],
  [`async function bi(t){`, `async function bi(t){if(__rg.on)return __rgHeroPage(t);`],
  [`,o("div",{class:"will-mult"},o("b",{text:"×"+d.mult.toFixed(2)}),o("span",{text:"до XP за серію"}))`, ``],
  [` активних днів \${d.activeDays}. Підсилює весь XP.`, ` активних днів \${d.activeDays}.`],
  [`,g+='<path d="M151 139 l-7 9 h4.5 l-1 7 7-9 h-4.5 z" style="fill:var(--accent)" opacity="0.9"/>',g+=\`<text x="150" y="167" style="fill:var(--accent)" font-size="11" font-weight="800" text-anchor="middle" font-family="monospace">×\${t.will.mult.toFixed(2)}</text>\``, `,g+=\`<text x="150" y="159" style="fill:var(--accent)" font-size="24" font-weight="800" text-anchor="middle">\${t.will.level}</text>\``],
  [`Кожна практика розподіляє очки між навичками за фіксованим вектором — одна дія може качати кілька навичок водночас.`, `За вправи очки йдуть за перші 60 хвилин на день, за дихання й релаксацію — за перші 30. Далі відпочивай.`],
  [`Нижче видно, скільки відсотків кожної практики йде в яку навичку.`, `Нижче видно, яка практика що розвиває.`],

  // дихання: рахунок без тверджень про здоров'я
  [`await K.add({type:"meditation",duration_seconds:f,details:{practice:s,title:r.title,partial:m}})`, `await K.add({type:"wimhof",duration_seconds:f,details:{practice:s,partial:m}})`],
  { slot: ['if(t.type==="wimhof")return __rsT(', 'Вім Хоф'], to: `if(t.type==="wimhof")return bp[e.practice]?__rsT(bp[e.practice]):"Дихання"` },
  ['function u(){let f=[`Вдих ${Ss(r.inhale)}`];return r.holdIn&&f.push(`Затримка ${Ss(r.holdIn)}`),f.push(`Видих ${Ss(r.exhale)}`),r.holdOut&&f.push(`Затримка ${Ss(r.holdOut)}`),f.join(" · ")}',
    'function u(){let n=__rsTx;return[[n("Вдих"),r.inhale],[n("Пауза"),r.holdIn],[n("Видих"),r.exhale],[n("Пауза"),r.holdOut]].filter(x=>x[1]).map(x=>x[0]+" "+Ss(x[1])).join(" · ")}'],
  [`["Затримай",r.holdIn,`, `["Пауза",r.holdIn,`],
  [`["Порожньо",r.holdOut,`, `["Пауза",r.holdOut,`],
  [`Обери техніку — кожна веде на свою сторінку з описом і таймером.`, `Обери техніку — на її сторінці опис і таймер.`],

  // релаксація
  [`"← Антистрес"`, `"← Релаксація"`, 4],
  [`o("p",{class:"eyebrow",text:"Антистрес"}),o("h1",{class:"page-title",text:"Антистрес і релаксація"})`, `o("p",{class:"eyebrow",text:"Спокій"}),o("h1",{class:"page-title",text:"Релаксація"})`],
  [`label:"Антистрес"`, `label:"Релаксація"`, 2],
  [`eyebrow:"Антистрес"`, `eyebrow:"Релаксація"`, 3],
  [`opts.eyebrow||"Антистрес"`, `opts.eyebrow||"Релаксація"`],
  [`o("p",{class:"eyebrow",text:"Антистрес"}),o("h1",{class:"page-title",text:"Заземлення`, `o("p",{class:"eyebrow",text:"Релаксація"}),o("h1",{class:"page-title",text:"Заземлення`],
  [`"Техніки, що знімають тривогу й напругу. Обери — кожна веде на свою сторінку з таймером."`, `"Обери вправу — на її сторінці опис і таймер."`],
  [`benefits:["Знімає м'язову напругу й тривогу","Допомагає легше заснути","Вчить помічати затиски в тілі"]`, `benefits:["11 груп м'язів","Напруга ~7 с, розслаблення ~12 с","Напружуйся легко, без болю"]`],
  [`sub:"Прогресивна м'язова релаксація для зняття напруги."`, `sub:"Прогресивна м'язова релаксація"`],
  [`benefits:["Заспокоює розум і тіло","Покращує усвідомлення тіла","Гарно перед сном"]`, `benefits:["11 ділянок тіла","Близько 5 хвилин","Можна сидячи або лежачи"]`],
  [`це вмикає розслаблення нервової системи.`, `не поспішай і дихай спокійно.`],
  [`benefits:["Глибоке розслаблення","Знижує стрес і тривогу","Допомагає заснути"]`, `benefits:["9 коротких формул","Близько 5 хвилин","Можна сидячи або лежачи"]`],
  [`"Гасить гостру тривогу"`, `"5 коротких кроків"`],
  [`"Швидко повернутися в теперішній момент через органи чуття."`, `"Увага до того, що бачиш, чуєш і відчуваєш."`],
  [`"Швидко повернутись у момент"`, `"5 кроків уваги навколо себе"`],

  // вправи: техніка замість обіцянок
  [`benefits:["Сила хвата","Декомпресія хребта","Здоровʼя плечей"]`, `benefits:["Сила хвата","Плечі активні","Спускайся плавно"]`],
  [`Розслаб хребет. Тримай`, `Тримай`],
  [`"Хват, розвантаження хребта"`, `"Сила хвата"`],
  [`benefits:["Гнучкість спини","Розкриття грудей","Постава"]`, `benefits:["Гнучкість спини","Розкриття грудей","Повільний вхід і вихід"]`],
  [`Тримай, скільки можеш із гарною технікою.`, `Зупинись, щойно техніка ламається.`],
  { obj: 'Витривалість, серце', to: L7('Рівний темп', 'Ровный темп', 'Steady pace', 'Równe tempo', 'Ritmo constante', 'Allure régulière', 'Gleichmäßiges Tempo') },
  { obj: 'Витривалість серця', to: L7('Витривалість', 'Выносливость', 'Endurance', 'Wytrzymałość', 'Resistencia', 'Endurance', 'Ausdauer') },
  { obj: 'Спалювання калорій', to: L7('Розминка на початку', 'Разминка в начале', 'Warm up first', 'Najpierw rozgrzewka', 'Calienta antes', 'Échauffement d’abord', 'Zuerst aufwärmen') },
  { obj: 'Настрій і енергія', to: L7('Темп, у якому можеш говорити', 'Темп, в котором можешь говорить', 'A pace you can talk at', 'Tempo, w którym możesz mówić', 'Un ritmo al que puedas hablar', 'Une allure où tu peux parler', 'Ein Tempo, bei dem du reden kannst') },
  { obj: 'Береже суглоби', to: L7('Рівномірне навантаження', 'Равномерная нагрузка', 'Even effort', 'Równomierny wysiłek', 'Esfuerzo uniforme', 'Effort régulier', 'Gleichmäßige Belastung') },
  { obj: 'Швидкий метаболізм', to: L7('Короткі інтервали', 'Короткие интервалы', 'Short intervals', 'Krótkie interwały', 'Intervalos cortos', 'Intervalles courts', 'Kurze Intervalle') },
  { obj: 'Ефективно за короткий час', to: L7('Відпочинок між інтервалами', 'Отдых между интервалами', 'Rest between intervals', 'Odpoczynek między interwałami', 'Descanso entre intervalos', 'Repos entre les intervalles', 'Pausen zwischen den Intervallen') },
  { obj: 'Ясність голови', to: L7('Свіже повітря', 'Свежий воздух', 'Fresh air', 'Świeże powietrze', 'Aire fresco', 'Air frais', 'Frische Luft') },
  { obj: 'Щільність кісток', to: L7('Контрольований рух', 'Контролируемое движение', 'Controlled movement', 'Kontrolowany ruch', 'Movimiento controlado', 'Mouvement contrôlé', 'Kontrollierte Bewegung') },
  { obj: 'Відео-заняття за рівнями', to: L7('Познач час заняття', 'Отметь время занятия', 'Log your session time', 'Zapisz czas zajęć', 'Registra el tiempo de la sesión', 'Note la durée de ta séance', 'Erfasse deine Übungszeit') },
  { obj: 'Заняття з інструктором. Познач час, який приділив практиці.', to: L7('Познач час, який приділено практиці.', 'Отметь время, уделённое практике.', 'Log the time you spent practising.', 'Zapisz czas poświęcony praktyce.', 'Registra el tiempo que dedicaste a la práctica.', 'Enregistre le temps consacré à la pratique.', 'Erfasse die Zeit, die du geübt hast.') },
  { obj: '← Йога', to: L7('← Вправи', '← Упражнения', '← Exercises', '← Ćwiczenia', '← Ejercicios', '← Exercices', '← Übungen') },
  { obj: 'До йоги', to: L7('До вправ', 'К упражнениям', 'To exercises', 'Do ćwiczeń', 'A los ejercicios', 'Aux exercices', 'Zu den Übungen') },
  [`if(g==="yoga")return{list:"yoga",`, `if(g==="yoga")return{list:"exercises",`],

  // цілі й аналіз: лише наявні практики
  [`var PL={wimhof:"Дихання",cold:"Холод",exercise:"Вправи",frequency:"Частоти"};`, `var PL={wimhof:"Дихання",exercise:"Вправи",frequency:"Релаксація"};`],
  [`[["wimhof","Дихання"],["cold","Холод"],["exercise","Вправи"],["frequency","Частоти"]].forEach`, `[["wimhof","Дихання"],["exercise","Вправи"],["frequency","Релаксація"]].forEach`],
  [`var lbl={wimhof:"Дихання",cold:"Холод",exercise:"Вправи",frequency:"Частоти"};var pnm`, `var lbl={wimhof:"Дихання",cold:"Інше",exercise:"Вправи",frequency:"Релаксація"};var pnm`],
  [`["count","Сесії"],["retention","Затримки"]]`, `["count","Сесії"]]`],
  [`["wimhof","Дихання"],["cold","Холод"],["exercise","Вправи"],["frequency","Частоти"]],e.type`, `["wimhof","Дихання"],["exercise","Вправи"],["meditation","Релаксація"]],e.type`],
  [`,o("button",{class:"analyze-btn an-export",onclick:function(){__rsExportPDF(e,s,rr)},text:"⤓ PDF"})`, ''],
  [`Ri={frequency:"Частоти",wimhof:"Дихання",cold:"Холод",exercise:"Вправи",meditation:"Практики"}`, `Ri={wimhof:"Дихання",exercise:"Вправи",meditation:"Релаксація"}`],
  [`var wr={frequency:{label:"Частоти",`, `var wr={frequency:{label:"Релаксація",`],
  [`cold:{label:"Холод",cls`, `other:{label:"Інше",cls`],
  [`return s.replace(".",",")}function __rsWaterPortion`, `return __rsGetLang()==="en"?s:s.replace(".",",")}function __rsWaterPortion`],
  [`meditation:{label:"Медитація",`, `meditation:{label:"Релаксація",`],

  [`text:fi(mins)+" · "+cfg.unitLabel`, `text:__rsTx(fi(mins))+" · "+cfg.unitLabel`],

  [`o("span",{text:": "+__rsWaterL(watermap[p])+" л"})`, `o("span",{text:": "}),o("span",{text:__rsWaterL(watermap[p])+" л"})`],

  // місток, вис і 4-7-8 (затримка 7 с) — не в застосунку
  [`,{route:"exrun?type=backbend",title:"Прогин (місток)",tagline:"Гнучкість спини й грудей"},{route:"exrun?type=hang",title:"Вис на перекладині",tagline:"Сила хвата"}]`, `]`],
  { cut: [`,backbend:{title:"Прогин (місток)"`, `};var __RS_CARDIO=`] },
  [`let s=e&&e.type||"plank",r=__rsExDef(s),GX`, `let s=e&&e.type||"plank";if(s==="hang"||s==="backbend"){C("exercises");return()=>{}}let r=__rsExDef(s),GX`],
  [`r478:"4-7-8 breathing sleep music",`, ``],

  // список звичок спочатку порожній — без «Нікотин» і «Алкоголь» за замовчуванням
  [`await P.from("habits").insert([{name:"Нікотин",sort_order:1},{name:"Алкоголь",sort_order:2}])`, ''],

  // без акаунта
  [`"Не збережено (немає зʼєднання чи входу)"`, `"Не збережено"`, 3],
  { obj: 'Не вдалося завантажити. Можливо, треба увійти.', to: FAIL_LOAD.slice(6, -1) },
  [`"Не вдалося завантажити. Можливо, треба увійти."`, FAIL_LOAD, 2],
  [`"Не вдалося завантажити профіль. Можливо, треба увійти."`, FAIL_LOAD],
  [`Загальна інформація про тебе. Зберігається у твоєму акаунті.`, `Усі поля необовʼязкові. Дані лишаються на цьому пристрої.`],
  [`"Якщо о цей час сьогодні ще не буде практики — нагадаємо push-сповіщенням (або листом), щоб не втратити серію."`, `"Якщо о цей час практики ще не було — телефон нагадає сповіщенням."`],
  [`t.append(__rsAsstSettingsCard());t.append(__rsShareCard());t.append(__rsReminderCard());t.append(__rsPasswordCard());t.append(__rsPrivacyCard());`, `t.append(__rgCard());if(!window.RSWEB)t.append(__rsReminderCard());t.append(__rsPrivacyCard());`],
  [`desc:"Холод, дихання, фізичні утримання. Сила, витривалість і контроль над тілом."`, `desc:"Дихання й вправи. Сила, витривалість і контроль над тілом."`],
];

export const dropRoutes = ['frequencies', 'freq', 'wimhof', 'cold', 'coldrun', 'read', 'facts', 'community', 'comm', 'commnews', 'commmembers', 'member', 'challenges'];

const S = (ru, en, pl, es, fr, de) => ({ ru, en, pl, es, fr, de });
// нові українські рядки, що перекладаються словником під час показу
export const strings = {
  'Сила': S('Сила', 'Strength', 'Siła', 'Fuerza', 'Force', 'Kraft'),
  'Мудрість': S('Мудрость', 'Wisdom', 'Mądrość', 'Sabiduría', 'Sagesse', 'Weisheit'),
  'Майстерність': S('Мастерство', 'Mastery', 'Mistrzostwo', 'Maestría', 'Maîtrise', 'Können'),
  'Герой': S('Герой', 'Hero', 'Bohater', 'Héroe', 'Héros', 'Held'),
  'Карта шляху': S('Карта пути', 'Map of the journey', 'Mapa drogi', 'Mapa del camino', 'Carte du voyage', 'Karte der Reise'),
  'Окремо від рівня ти заробляєш очки навичок: 1 хвилина практики = 1 очко. За вправи очки йдуть за перші 60 хвилин на день, за дихання й релаксацію — за перші 30. Далі відпочивай.': S('Отдельно от уровня ты зарабатываешь очки навыков: 1 минута практики = 1 очко. За упражнения очки идут за первые 60 минут в день, за дыхание и релаксацию — за первые 30. Дальше отдыхай.', 'Apart from your level you earn skill points: 1 minute of practice = 1 point. Exercise counts for the first 60 minutes a day, breathing and relaxation for the first 30. After that, rest.', 'Oprócz poziomu zdobywasz punkty umiejętności: 1 minuta praktyki = 1 punkt. Ćwiczenia liczą się przez pierwsze 60 minut dziennie, oddech i relaksacja przez pierwsze 30. Potem odpoczywaj.', 'Aparte del nivel ganas puntos de habilidad: 1 minuto de práctica = 1 punto. El ejercicio cuenta los primeros 60 minutos al día; la respiración y la relajación, los primeros 30. Después, descansa.', 'En plus du niveau, tu gagnes des points de compétence : 1 minute de pratique = 1 point. L’exercice compte les 60 premières minutes par jour, la respiration et la relaxation les 30 premières. Ensuite, repose-toi.', 'Neben dem Level sammelst du Fähigkeitspunkte: 1 Minute Übung = 1 Punkt. Sport zählt die ersten 60 Minuten am Tag, Atmung und Entspannung die ersten 30. Danach ruh dich aus.'),
  'Нижче видно, яка практика що розвиває.': S('Ниже видно, какая практика что развивает.', 'Below you can see what each practice develops.', 'Poniżej widać, co rozwija każda praktyka.', 'Abajo ves qué desarrolla cada práctica.', 'Ci-dessous, ce que développe chaque pratique.', 'Unten siehst du, was welche Übung fördert.'),
  'Порада': S('Совет', 'Tip', 'Wskazówka', 'Consejo', 'Conseil', 'Tipp'),
  '← Релаксація': S('← Релаксация', '← Relaxation', '← Relaksacja', '← Relajación', '← Relaxation', '← Entspannung'),
  'Інше': S('Другое', 'Other', 'Inne', 'Otro', 'Autre', 'Sonstiges'),
  'Персонаж': S('Персонаж', 'Character', 'Postać', 'Personaje', 'Personnage', 'Charakter'),
  'Обери техніку — на її сторінці опис і таймер.': S('Выбери технику — на её странице описание и таймер.', 'Pick a technique — its page has a description and a timer.', 'Wybierz technikę — na jej stronie jest opis i minutnik.', 'Elige una técnica: su página tiene descripción y temporizador.', 'Choisis une technique : sa page contient une description et un minuteur.', 'Wähle eine Technik — auf ihrer Seite findest du Beschreibung und Timer.'),
  'Обери вправу — на її сторінці опис і таймер.': S('Выбери упражнение — на его странице описание и таймер.', 'Pick an exercise — its page has a description and a timer.', 'Wybierz ćwiczenie — na jego stronie jest opis i minutnik.', 'Elige un ejercicio: su página tiene descripción y temporizador.', 'Choisis un exercice : sa page contient une description et un minuteur.', 'Wähle eine Übung — auf ihrer Seite findest du Beschreibung und Timer.'),
  'Рівень ніколи не падає і не обнуляється. Пропустив день — просто не додався ще один день, але все зароблене лишається. Можна спокійно продовжувати з будь-якого місця, без страху втратити прогрес.': S('Уровень никогда не падает и не обнуляется. Пропустил день — просто не добавился ещё один, но всё заработанное остаётся. Можно спокойно продолжать с любого места.', 'Your level never drops or resets. If you miss a day, nothing is added, but everything you’ve earned stays. Pick up again whenever you like.', 'Poziom nigdy nie spada ani się nie zeruje. Opuszczony dzień po prostu się nie dolicza, a cały dorobek zostaje. Możesz wrócić w dowolnej chwili.', 'El nivel nunca baja ni se reinicia. Si te saltas un día, simplemente no suma, pero conservas todo lo ganado. Puedes retomarlo cuando quieras.', 'Le niveau ne baisse jamais et ne repart pas à zéro. Un jour manqué ne s’ajoute pas, mais tout ce que tu as gagné reste. Reprends quand tu veux.', 'Dein Level sinkt nie und wird nicht zurückgesetzt. Ein ausgelassener Tag zählt einfach nicht dazu, alles Erreichte bleibt. Du kannst jederzeit weitermachen.'),
  'Рівні за днями практики': S('Уровни по дням практики', 'Levels by practice days', 'Poziomy według dni praktyki', 'Niveles por días de práctica', 'Niveaux par jours de pratique', 'Level nach Übungstagen'),
  'до XP за серію': S('к XP за серию', 'XP for your streak', 'do XP za serię', 'a la XP por la racha', 'd’XP pour la série', 'XP für die Serie'),
  'Звички:': S('Привычки:', 'Habits:', 'Nawyki:', 'Hábitos:', 'Habitudes :', 'Gewohnheiten:'),
  'Вдих': S('Вдох', 'Inhale', 'Wdech', 'Inhala', 'Inspire', 'Einatmen'),
  'Видих': S('Выдох', 'Exhale', 'Wydech', 'Exhala', 'Expire', 'Ausatmen'),
  'Пауза': S('Пауза', 'Pause', 'Pauza', 'Pausa', 'Pause', 'Pause'),
  'Твій рівень залежить від загальної кількості днів практики — скільки днів усього ти практикував (хоча б одна практика за день). Кожен день додається назавжди.': S('Твой уровень зависит от общего числа дней практики — дней, когда была хотя бы одна практика. Каждый день добавляется навсегда.', 'Your level depends on your total practice days — days with at least one practice. Every day you add counts forever.', 'Twój poziom zależy od łącznej liczby dni praktyki — dni z co najmniej jedną praktyką. Każdy dzień zostaje na zawsze.', 'Tu nivel depende del total de días de práctica, es decir, días con al menos una práctica. Cada día suma para siempre.', 'Ton niveau dépend du nombre total de jours de pratique, avec au moins une pratique dans la journée. Chaque jour compte pour toujours.', 'Dein Level hängt von der Gesamtzahl deiner Übungstage ab — Tage mit mindestens einer Übung. Jeder Tag zählt für immer.'),
  "11 груп м'язів": S('11 групп мышц', '11 muscle groups', '11 grup mięśni', '11 grupos musculares', '11 groupes musculaires', '11 Muskelgruppen'),
  'Напруга ~7 с, розслаблення ~12 с': S('Напряжение ~7 с, расслабление ~12 с', 'Tense for ~7 s, release for ~12 s', 'Napięcie ~7 s, rozluźnienie ~12 s', 'Tensión ~7 s, relajación ~12 s', 'Contraction ~7 s, relâchement ~12 s', 'Anspannen ~7 s, loslassen ~12 s'),
  'Напружуйся легко, без болю': S('Напрягайся легко, без боли', 'Tense gently, never to the point of pain', 'Napinaj lekko, bez bólu', 'Tensa con suavidad, sin dolor', 'Contracte doucement, sans douleur', 'Sanft anspannen, nie bis zum Schmerz'),
  '11 ділянок тіла': S('11 участков тела', '11 areas of the body', '11 obszarów ciała', '11 zonas del cuerpo', '11 zones du corps', '11 Körperbereiche'),
  'Близько 5 хвилин': S('Около 5 минут', 'About 5 minutes', 'Około 5 minut', 'Unos 5 minutos', 'Environ 5 minutes', 'Etwa 5 Minuten'),
  'Можна сидячи або лежачи': S('Можно сидя или лёжа', 'Sitting or lying down', 'Na siedząco lub leżąco', 'Sentado o tumbado', 'Assis ou allongé', 'Im Sitzen oder Liegen'),
  'Повторюй подумки короткі формули про важкість і тепло в тілі — не поспішай і дихай спокійно.': S('Повторяй про себя короткие формулы о тяжести и тепле в теле — не спеши и дыши спокойно.', 'Silently repeat short phrases about heaviness and warmth in your body — take your time and breathe calmly.', 'Powtarzaj w myślach krótkie formuły o ciężkości i cieple w ciele — nie spiesz się i oddychaj spokojnie.', 'Repite mentalmente frases cortas sobre pesadez y calor en el cuerpo: sin prisa y respirando con calma.', 'Répète mentalement de courtes phrases sur la lourdeur et la chaleur dans le corps, sans te presser et en respirant calmement.', 'Wiederhole in Gedanken kurze Sätze über Schwere und Wärme im Körper — lass dir Zeit und atme ruhig.'),
  '9 коротких формул': S('9 коротких формул', '9 short phrases', '9 krótkich formuł', '9 frases cortas', '9 phrases courtes', '9 kurze Sätze'),
  '5 коротких кроків': S('5 коротких шагов', '5 short steps', '5 krótkich kroków', '5 pasos cortos', '5 étapes courtes', '5 kurze Schritte'),
  'Увага до того, що бачиш, чуєш і відчуваєш.': S('Внимание к тому, что видишь, слышишь и чувствуешь.', 'Notice what you see, hear and feel.', 'Uwaga na to, co widzisz, słyszysz i czujesz.', 'Atención a lo que ves, oyes y sientes.', 'Porte attention à ce que tu vois, entends et ressens.', 'Achte auf das, was du siehst, hörst und spürst.'),
  '5 кроків уваги навколо себе': S('5 шагов внимания вокруг себя', '5 steps of noticing around you', '5 kroków uważności wokół siebie', '5 pasos de atención a tu entorno', '5 étapes d’attention autour de toi', '5 Schritte Aufmerksamkeit für deine Umgebung'),
  'Плечі активні': S('Плечи активны', 'Keep your shoulders active', 'Barki aktywne', 'Hombros activos', 'Épaules actives', 'Schultern aktiv halten'),
  'Спускайся плавно': S('Спускайся плавно', 'Come down gently', 'Schodź płynnie', 'Baja con suavidad', 'Redescends en douceur', 'Sanft absteigen'),
  'Повільний вхід і вихід': S('Медленный вход и выход', 'Enter and exit slowly', 'Powolne wejście i wyjście', 'Entra y sal despacio', 'Entrée et sortie lentes', 'Langsam hinein und heraus'),
  'Повисни на прямих руках, плечі активні. Тримай, скільки комфортно для хвата.': S('Повисни на прямых руках, плечи активны. Держи, сколько комфортно для хвата.', 'Hang from straight arms with active shoulders. Hold as long as your grip is comfortable.', 'Zawiśnij na prostych rękach, barki aktywne. Trzymaj, dopóki chwyt jest komfortowy.', 'Cuélgate con los brazos rectos y los hombros activos. Aguanta mientras el agarre sea cómodo.', 'Suspends-toi bras tendus, épaules actives. Tiens tant que ta prise reste confortable.', 'Häng dich mit gestreckten Armen und aktiven Schultern. Halte, solange der Griff angenehm ist.'),
  'Передпліччя й носки на підлозі, тіло — пряма лінія від голови до пʼят. Не провисай у попереку, дихай рівно. Зупинись, щойно техніка ламається.': S('Предплечья и носки на полу, тело — прямая линия от головы до пяток. Не провисай в пояснице, дыши ровно. Остановись, как только техника ломается.', 'Forearms and toes on the floor, body in a straight line from head to heels. Don’t let your lower back sag, breathe evenly. Stop as soon as your form breaks.', 'Przedramiona i palce stóp na podłodze, ciało w prostej linii od głowy do pięt. Nie zapadaj się w lędźwiach, oddychaj równo. Przerwij, gdy technika się psuje.', 'Antebrazos y puntas de los pies en el suelo, cuerpo en línea recta de la cabeza a los talones. No hundas la zona lumbar y respira de forma uniforme. Para en cuanto pierdas la técnica.', 'Avant-bras et pointes de pieds au sol, corps aligné de la tête aux talons. Ne creuse pas le bas du dos, respire régulièrement. Arrête dès que la technique se dégrade.', 'Unterarme und Zehen am Boden, der Körper bildet eine gerade Linie vom Kopf bis zu den Fersen. Nicht im unteren Rücken durchhängen, gleichmäßig atmen. Hör auf, sobald die Technik nachlässt.'),
  'Усі поля необовʼязкові. Дані лишаються на цьому пристрої.': S('Все поля необязательны. Данные остаются на этом устройстве.', 'Every field is optional. The data stays on this device.', 'Wszystkie pola są opcjonalne. Dane zostają na tym urządzeniu.', 'Todos los campos son opcionales. Los datos se quedan en este dispositivo.', 'Tous les champs sont facultatifs. Les données restent sur cet appareil.', 'Alle Felder sind freiwillig. Die Daten bleiben auf diesem Gerät.'),
  'Якщо о цей час практики ще не було — телефон нагадає сповіщенням.': S('Если к этому времени практики ещё не было — телефон напомнит уведомлением.', 'If you haven’t practised by this time, your phone will send you a notification.', 'Jeśli do tej pory nie było praktyki, telefon przypomni powiadomieniem.', 'Si a esa hora aún no has practicado, el teléfono te avisará con una notificación.', 'Si tu n’as pas encore pratiqué à cette heure-là, ton téléphone t’enverra une notification.', 'Wenn du bis dahin noch nicht geübt hast, erinnert dich dein Telefon mit einer Mitteilung.'),
  'Дихання й вправи. Сила, витривалість і контроль над тілом.': S('Дыхание и упражнения. Сила, выносливость и контроль над телом.', 'Breathing and exercises. Strength, endurance and body control.', 'Oddech i ćwiczenia. Siła, wytrzymałość i kontrola nad ciałem.', 'Respiración y ejercicios. Fuerza, resistencia y control del cuerpo.', 'Respiration et exercices. Force, endurance et contrôle du corps.', 'Atmung und Übungen. Kraft, Ausdauer und Körperkontrolle.'),
};

const PT = (p, ru, en, pl, es, fr, de) => ({ p, ru, en, pl, es, fr, de });
export const patterns = [
  PT('^Серія (\\d+) дн · рекорд (\\d+) дн · активних днів (\\d+)\\.$', 'Серия $1 дн · рекорд $2 дн · активных дней $3.', 'Streak $1 d · best $2 d · active days $3.', 'Seria $1 dni · rekord $2 dni · aktywne dni: $3.', 'Racha $1 d · récord $2 d · días activos: $3.', 'Série $1 j · record $2 j · jours actifs : $3.', 'Serie $1 T · Rekord $2 T · aktive Tage: $3.'),
  PT('^Вода: ([\\d.,]+) л$', 'Вода: $1 л', 'Water: $1 L', 'Woda: $1 l', 'Agua: $1 l', 'Eau : $1 l', 'Wasser: $1 l'),
  PT('^(\\d+) днів практики$', '$1 дней практики', '$1 practice days', '$1 dni praktyki', '$1 días de práctica', '$1 jours de pratique', '$1 Übungstage'),
  PT('^Зараз: рівень (\\d+)\\. Усього днів практики — (\\d+)\\. До (\\d+) рівня — ще (\\d+) днів практики\\.$', 'Сейчас: уровень $1. Всего дней практики — $2. До уровня $3 — ещё $4.', 'Now: level $1. Practice days so far: $2. To level $3: $4 more.', 'Teraz: poziom $1. Dni praktyki łącznie: $2. Do poziomu $3: jeszcze $4.', 'Ahora: nivel $1. Días de práctica: $2. Hasta el nivel $3: $4 más.', 'Actuellement : niveau $1. Jours de pratique : $2. Avant le niveau $3 : encore $4.', 'Aktuell: Level $1. Übungstage insgesamt: $2. Bis Level $3: noch $4.'),
  PT('^Зараз: рівень (\\d+)\\. Усього днів практики — (\\d+)\\. Це максимальний рівень\\.$', 'Сейчас: уровень $1. Всего дней практики — $2. Это максимальный уровень.', 'Now: level $1. Practice days so far: $2. This is the top level.', 'Teraz: poziom $1. Dni praktyki łącznie: $2. To najwyższy poziom.', 'Ahora: nivel $1. Días de práctica: $2. Es el nivel máximo.', 'Actuellement : niveau $1. Jours de pratique : $2. C’est le niveau maximal.', 'Aktuell: Level $1. Übungstage insgesamt: $2. Das ist das höchste Level.'),
];

// чого не має бути ніде в застосунку (код, переклади, стилі)
export const forbidden = [/r478|type:"backbend|type=backbend|type=hang|[,{]hang:|Прогин \(|Вис на пер/, 
  /supabase/i, /umami/i, /gmail/i, /youtube|spotify|soundcloud|deezer|music\.apple/i, /pubmed|wikipedia/i, /gemini|openai|\bAI\b/, /наставник/i, /mentor/i,
  /Вім[аі]? Хоф/i, /Wim Hof/i, /solfeggio/i, /binaural|бінаур/i, /імунітет|immun/i, /дофамін|dopamin/i, /тривог|anxi|angst|lęk\b|ansiedad|anxiét/i,
  /(?<!про)холод|\bcold (?!\.)|ice bath|крижан/i, /пульс|HRV|тиск[ую]? і |кровообіг/i, /парасимпат|нервов/i, /засин|заснут/i, /спільнот|communit(?!y:\(\)|y-)/i, /пароль|password/i, /акаунт|account\b/i,
];

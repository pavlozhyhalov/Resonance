# Resonance для iPhone — версія 1.0.0

Стан: 2026-12-24. Замінює для iOS старі `APP-STORE-LISTING.md`, `APP-REVIEW-NOTES.md`, `HANDOFF-iOS.md` (вони про вебверсію з AI, холодом, підпискою).

## Рішення: мінімум відповідальності
Застосунок працює лише на пристрої. На youresonance.com — та сама версія (власник, 2026-12-24: «Те що готуєш для епстору те має бути і на сайті»).

| Прибрано | Який ризик зникає |
|---|---|
| Акаунти, сервер, синхронізація | обробка даних про здоров'я, GDPR-запити, витік, видалення акаунта |
| AI-наставник | поради про здоров'я від AI, AI Act, передача Google |
| Спільноти, виклики | модерація чужого вмісту (Apple 1.2), DSA |
| Вім Хоф, 4-7-8, холод, рекорди затримки, місток, вис | непритомність, травми (Apple 1.4) |
| «Частоти», факти, статті | недоведені твердження про користь (Apple 1.4.1) |
| Підписка, покупки | повернення коштів, споживче право |
| YouTube, зовнішні посилання, аналітика | чужі права, відстеження |

Лишилось: повільне дихання, релаксація, вправи, звички, цілі, книги, мови, ремесло, вода, календар, рівні.
Захист: вікно 18+ і правил безпеки до першого входу, попередження на сторінці кожної практики, стандартна ліцензія Apple (EULA) — без гарантій.
Це зменшує ризик, але не скасовує відповідальність за законом; юридичної перевірки не було.

## Як зібрано
`native/build.mjs` бере стару вебверсію `web-src/app.bundle.js`, застосовує `src/patches.mjs` і `src/overrides.js`, додає `src/local.js` (база у файлі). Збірка падає, якщо лишилось заборонене слово, зовнішня адреса або патч не знайшов свого місця.

    cd native && npm ci && node build.mjs && node test/run.mjs   # перевірка
    npx cap sync ios                                             # копія в проєкт
    node store/listing.mjs --md; node store/shots.mjs            # тексти й знімки
    node store/site.mjs                                          # /ios/privacy.html, /ios/support.html

## Сайт
Та сама збірка, викладена в корінь репозиторію (Cloudflare публікує `main`). Відмінності — `native/src/site/`:
- нагадувань немає (сайт не може планувати їх без сервера), є порада додати на головний екран;
- разова пропозиція перенести записи зі старого акаунта: єдиний запит у мережу, лише після натискання; за збою в акаунті й на пристрої нічого не змінюється;
- між пристроями записи не синхронізуються; старий сервер лишається, доки всі не перенесуть записи.

Перевірка — `node test/site.mjs`.

`Actions → iOS` збирає й запускає на симуляторі. TestFlight — workflow «Resonance iOS» у приватному репозиторії: ключів Apple тут немає й не має бути.

## App Store Connect
- Bundle ID `com.youresonance.app`, SKU `resonance-ios`, основна мова — English (U.S.).
- Категорія: Lifestyle, друга — Productivity (щоденник, не медичний застосунок).
- Ціна: безкоштовно, без покупок.
- Тексти: `native/store/listing.mjs`.
- Privacy: `https://youresonance.com/ios/privacy.html`; Support: `https://youresonance.com/ios/support.html` (працюють після злиття в `main`).
- **App Privacy:** Data Not Collected. Листи на support@ людина надсилає сама зі своєї пошти.
- **Age Rating:** усе None/No; Health or Wellness Topics — Yes; Medical or Treatment Information — None; далі підвищити вручну до **18+**.
- **Regulated medical device:** No.
- **Export compliance:** уже в Info.plist (власного шифрування немає).
- **Content rights:** чужого вмісту немає.
- **License Agreement:** стандартна Apple EULA.
- **Release:** вручну після схвалення.

## Нотатки для App Review
> Resonance is a personal journal and timer. It works entirely on the device: no account, no server, no ads, no analytics and no purchases, so no demo login is needed.
> On first launch, tick the box and tap Start. Main features: Breathing and Relaxation timers, exercise log, Habits, Goals, Calendar, Growth.
> The app has no breath-hold competitions, cold exposure or medical claims. It is not a medical device; safety rules are shown before first use, on every practice page and in Settings → Safety rules.
> Reminders are local notifications. Settings also has backup to a file, restore and Erase all data.

## Лишилось
- [ ] Назва: на App Store уже є кілька «Resonance», зокрема у Health & Fitness — рішення власника.
- [ ] Bundle ID, запис застосунку, App Privacy, Age Rating — обліковий запис розробника.
- [ ] Злити гілку в `main`: сайт заміниться новою версією, з'являться сторінки приватності й підтримки.
- [ ] Після перенесення записів: вимкнути старі листи й нагадування, AI-функції, запис часу зі Speakavo; потім видалити старі акаунти.
- [ ] TestFlight → перевірка на живому iPhone → подання.

## Рішення власника 2026-12-25: RPG
Сайт і застосунок стають схожими на рольову гру; робиться до подання в App Store. Стиль — спокійний фентезі (темний ліс, золото, м'яке світло).
- **Частина 1:** герой, що змінюється з рівнем; характеристики Спокій, Сила, Мудрість, Майстерність; 3 щоденні квести зі звичок і цілей; карта-стежка (ліс, гори, храм).
- **Частина 2 (якщо сподобається):** боси тижня, спорядження за рівні.
- **Правила:** без покарань за пропуск; денна межа досвіду за вправи й дихання; без випадкових скринь і покупок; графіка лише своя.
- Скриншоти й тексти магазину — після частини 1. Назву ще не вибрано (варіанти: Balansavo, YouResonance).
- Спершу скриншоти власнику; публікація — лише з його дозволу.

### Стан гри (2026-12-25): частина 1 готова
- **Код:** `native/src/rpg.js` (створення героя, квести, карта, нагороди, перемикач), `rpg-art.js` (малюнки на випадок, коли телефон не вміє 3D), `hero3d.js` (three.js, MIT: герой, вогнище, світло, хода). Герой зберігається в `settings.hero`, квести дня — у `settings.quest`.
- **Модель героя:** `native/art/hero/model.py` → `native/src/hero.bin` (`pip install numpy scikit-image bpy`; ≈35 с). Форми описані формулами в коді, чужих моделей немає.
- **Фони:** `native/art/places/render.py` → `native/src/places/<0–4><d|n>.webp` (Blender Cycles, ≈3 хв на кадр; `python3 render.py all both 960 48`). Камера та сама, що в `hero3d.js` (кадр `scene`): міняти лише разом.
- **Правила:** рівень не падає; очки — перші 60 хв вправ і 30 хв дихання з релаксацією на день; серія не множить очки; випадкових нагород і покупок немає. Пороги рівнів у `overrides.js` не вищі за старі.
- **Спокійний вигляд** (Налаштування → Гра) вимикає все ігрове; 3D тоді не завантажується.
- **Тести:** `node test/run.mjs --only=crawl --langs=uk,en`, `--only=data`, `--only=game` — можна паралельно; `node test/site.mjs`.
- **Далі (частина 2):** боси з відкладених справ, спорядження. Ілюстрації вправ ще в старому стилі.

### Ігрове оформлення всього сайту (2026-12-25)
- Власник: «І сайт оформлюй під гру. Але щоб було перемикання на те, що є зараз».
- У грі кожен розділ має шапку зі своєю місцевістю (`__rgPlaceOf` у `rpg.js`), на широкому екрані вона ж — фон навколо сторінки. Стилі — `.rpg …` у `native.css`.
- Перемикач «Звичайний вигляд / Ігровий вигляд»: у шапці, унизу меню, у Налаштуваннях → Гра. Вибір зберігається, герой не губиться.
- **Як повернути стару версію сайту:** остання стара — коміт `995af1e` у `main`; у Cloudflare Pages → resonance → Deployments → Rollback або `git revert`.

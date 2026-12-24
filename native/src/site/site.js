/* Лише сайт (не застосунок iOS). Сайт теж зберігає записи тільки на пристрої.
   Єдиний мережевий запит — разове перенесення записів зі старого акаунта, коли людина сама натиснула «Перенести». */
(function () {
  'use strict';
  var API = 'https://xnfkuflpsbroxzpltvqq.supabase.co', KEY = 'sb_publishable_9JBDZcBtCQAsiTtQqlXxgg_1l8G1Ywa', TOKEN = 'sb-xnfkuflpsbroxzpltvqq-auth-token';
  var TABLES = ['settings', 'sessions', 'habits', 'habit_days', 'tasks', 'task_completions', 'rewards', 'goals', 'books', 'learn_items', 'day_ratings', 'water_intake'];
  var ORDER = { settings: 'user_id', habit_days: 'day,habit_id', task_completions: 'done_on,task_id', day_ratings: 'day', water_intake: 'day' };
  var L = ['uk', 'ru', 'en', 'pl', 'es', 'fr', 'de'], ui = null;
  function T() { var i = L.indexOf(localStorage.getItem('rsrc_lang')); return arguments[i < 0 ? 2 : i]; }
  function old() { try { var t = JSON.parse(localStorage.getItem(TOKEN)); return t && t.refresh_token && t.user && t.user.id ? t : null; } catch (e) { return null; } }

  async function get(path, token, headers) {
    var r = await fetch(API + path, { headers: Object.assign({ apikey: KEY, Authorization: 'Bearer ' + token }, headers) });
    if (!r.ok) throw new Error(path.split('?')[0] + ' ' + r.status);
    return r.json();
  }
  async function pull() {
    var t = old();
    if (!t.expires_at || t.expires_at * 1000 < Date.now() + 60000) {
      var r = await fetch(API + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: t.refresh_token }) });
      if (!r.ok) throw new Error('auth ' + r.status);
      t = Object.assign({}, t, await r.json()); localStorage.setItem(TOKEN, JSON.stringify(t));   // старий refresh_token уже недійсний
    }
    var data = {};
    for (var n of TABLES) {
      data[n] = [];
      for (var from = 0; ; from += 1000) {
        var part = await get('/rest/v1/' + n + '?select=*&user_id=eq.' + t.user.id + '&order=' + (ORDER[n] || 'id') + '&limit=1000&offset=' + from, t.access_token);
        data[n] = data[n].concat(part); if (part.length < 1000) break;
      }
    }
    return { app: 'Resonance', data: data };
  }
  async function move(btn) {
    var c = window.RSL.client, mine = (await c.from('sessions').select('id')).data.length + (await c.from('habits').select('id')).data.length;
    var q = mine ? T('Записи зі старого акаунта замінять те, що вже є на цьому пристрої. Перенести?', 'Записи из старого аккаунта заменят то, что уже есть на этом устройстве. Перенести?', 'Entries from your old account will replace what is already on this device. Move them?', 'Wpisy ze starego konta zastąpią to, co jest już na tym urządzeniu. Przenieść?', 'Los datos de tu cuenta anterior reemplazarán los de este dispositivo. ¿Transferirlos?', 'Les données de ton ancien compte remplaceront celles de cet appareil. Les transférer ?', 'Einträge aus deinem alten Konto ersetzen die Daten auf diesem Gerät. Übertragen?')
      : T('Resonance тепер працює без акаунта: записи зберігаються лише на цьому пристрої. Перенести сюди записи зі старого акаунта?', 'Resonance теперь работает без аккаунта: записи хранятся только на этом устройстве. Перенести сюда записи из старого аккаунта?', 'Resonance now works without an account: entries are stored only on this device. Move your old account’s entries here?', 'Resonance działa teraz bez konta: wpisy są zapisywane tylko na tym urządzeniu. Przenieść tu wpisy ze starego konta?', 'Resonance funciona ahora sin cuenta: los datos se guardan solo en este dispositivo. ¿Traer aquí los de tu cuenta anterior?', 'Resonance fonctionne désormais sans compte : les données restent sur cet appareil. Transférer ici celles de ton ancien compte ?', 'Resonance funktioniert jetzt ohne Konto: Einträge liegen nur auf diesem Gerät. Einträge aus deinem alten Konto hierher übertragen?');
    localStorage.setItem('rsl_asked', '1');
    if (!await ui.ask(q, { okText: T('Перенести', 'Перенести', 'Move', 'Przenieś', 'Transferir', 'Transférer', 'Übertragen'), danger: !!mine })) return;
    if (btn) btn.disabled = true;
    try {
      var d = window.RSL.readImport(JSON.stringify(await pull()));
      await window.RSL.importData(d);
      localStorage.removeItem(TOKEN);
      location.hash = '#/home'; location.reload();
    } catch (e) {
      console.warn(e); if (btn) btn.disabled = false;
      ui.toast(T('Не вдалося перенести. Записи в акаунті цілі — спробуй пізніше або напиши нам.', 'Не удалось перенести. Записи в аккаунте целы — попробуй позже или напиши нам.', 'Couldn’t move your entries. They’re safe in your account — try later or write to us.', 'Nie udało się przenieść. Wpisy na koncie są bezpieczne — spróbuj później lub napisz do nas.', 'No se pudieron transferir. Tus datos siguen en la cuenta: inténtalo más tarde o escríbenos.', 'Transfert impossible. Tes données sont intactes : réessaie plus tard ou écris-nous.', 'Übertragung fehlgeschlagen. Deine Einträge im Konto sind sicher – versuch es später oder schreib uns.'), 'err');
    }
  }

  window.RSWEB = {
    v: '__V__',
    init: function (x) {
      ui = x;
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
      if (!old() || localStorage.getItem('rsl_asked')) return;
      var t = setInterval(function () { if (document.querySelector('.topbar') && !document.querySelector('.modal-overlay')) { clearInterval(t); move(); } }, 300);
    },
    card: function (o, btn) {
      return o('div', { class: 'priv-actions' },
        o('p', { class: 'muted small', style: 'margin:0', text: T('Браузер може стерти дані сайту. Додай Resonance на головний екран — так надійніше.', 'Браузер может стереть данные сайта. Добавь Resonance на главный экран — так надёжнее.', 'Browsers can clear site data. Add Resonance to your Home Screen to keep it safer.', 'Przeglądarka może usunąć dane strony. Dodaj Resonance do ekranu głównego — tak bezpieczniej.', 'El navegador puede borrar los datos del sitio. Añade Resonance a la pantalla de inicio: es más seguro.', 'Le navigateur peut effacer les données du site. Ajoute Resonance à l’écran d’accueil : c’est plus sûr.', 'Browser können Websitedaten löschen. Füge Resonance zum Home-Bildschirm hinzu – das ist sicherer.') }),
        old() ? btn('ghost', T('Перенести зі старого акаунта', 'Перенести из старого аккаунта', 'Move from old account', 'Przenieś ze starego konta', 'Transferir de la cuenta anterior', 'Transférer l’ancien compte', 'Aus altem Konto übertragen'), move) : null);
    },
    privacy: function (l) {
      l = l.slice();
      l[0] = [l[0][0], T('Сайт працює без реєстрації, реклами й аналітики. Твої записи нам не надсилаються. Хостинг технічно обробляє IP-адресу, щоб відкрити сторінку.', 'Сайт работает без регистрации, рекламы и аналитики. Твои записи нам не отправляются. Хостинг технически обрабатывает IP-адрес, чтобы открыть страницу.', 'The site works without sign-up, ads or analytics. Your entries aren’t sent to us. Our hosting provider processes your IP address to deliver the page.', 'Strona działa bez rejestracji, reklam i analityki. Twoje wpisy nie są do nas wysyłane. Hosting przetwarza adres IP, aby wyświetlić stronę.', 'El sitio funciona sin registro, anuncios ni analítica. Tus datos no se nos envían. El alojamiento procesa tu dirección IP para mostrar la página.', 'Le site fonctionne sans inscription, publicité ni analyse d’audience. Tes données ne nous sont pas envoyées. L’hébergeur traite ton adresse IP pour afficher la page.', 'Die Website funktioniert ohne Anmeldung, Werbung oder Analyse. Deine Einträge werden uns nicht gesendet. Der Hoster verarbeitet deine IP-Adresse, um die Seite auszuliefern.')];
      l[1] = [l[1][0], T('Практики, звички, цілі, книги, вода, оцінки дня й профіль зберігаються лише в цьому браузері. Між пристроями вони не синхронізуються.', 'Практики, привычки, цели, книги, вода, оценки дня и профиль хранятся только в этом браузере. Между устройствами они не синхронизируются.', 'Practices, habits, goals, books, water, day ratings and your profile are stored only in this browser. They don’t sync between devices.', 'Praktyki, nawyki, cele, książki, woda, oceny dnia i profil są zapisywane tylko w tej przeglądarce. Nie synchronizują się między urządzeniami.', 'Las prácticas, hábitos, metas, libros, agua, valoraciones y tu perfil se guardan solo en este navegador. No se sincronizan entre dispositivos.', 'Pratiques, habitudes, objectifs, livres, eau, notes du jour et profil sont enregistrés uniquement dans ce navigateur. Ils ne se synchronisent pas entre appareils.', 'Übungen, Gewohnheiten, Ziele, Bücher, Wasser, Tagesbewertungen und Profil werden nur in diesem Browser gespeichert. Sie werden nicht zwischen Geräten synchronisiert.')];
      l[2] = [l[2][0], T('У Налаштуваннях можна зберегти копію у файл, відновити її або стерти все. Очищення даних браузера теж стирає записи.', 'В Настройках можно сохранить копию в файл, восстановить её или стереть всё. Очистка данных браузера тоже стирает записи.', 'In Settings you can save a copy to a file, restore it or erase everything. Clearing browser data erases your entries too.', 'W Ustawieniach możesz zapisać kopię do pliku, przywrócić ją lub usunąć wszystko. Wyczyszczenie danych przeglądarki też usuwa wpisy.', 'En Ajustes puedes guardar una copia en un archivo, restaurarla o borrarlo todo. Borrar los datos del navegador también elimina tus registros.', 'Dans les Réglages, tu peux enregistrer une copie, la restaurer ou tout effacer. Effacer les données du navigateur supprime aussi tes entrées.', 'In den Einstellungen kannst du eine Kopie sichern, wiederherstellen oder alles löschen. Das Löschen der Browserdaten entfernt auch deine Einträge.')];
      l[3] = [T('Старий акаунт', 'Старый аккаунт', 'Old account', 'Stare konto', 'Cuenta anterior', 'Ancien compte', 'Altes Konto'), T('Якщо ти мав(-ла) акаунт, його записи ще на сервері в ЄС. Їх можна перенести сюди. Щоб видалити акаунт, напиши на __SUPPORT_EMAIL__.', 'Если у тебя был аккаунт, его записи ещё на сервере в ЕС. Их можно перенести сюда. Чтобы удалить аккаунт, напиши на __SUPPORT_EMAIL__.', 'If you had an account, its entries are still on a server in the EU. You can move them here. To delete the account, write to __SUPPORT_EMAIL__.', 'Jeśli masz stare konto, jego wpisy są nadal na serwerze w UE. Możesz je tu przenieść. Aby usunąć konto, napisz na __SUPPORT_EMAIL__.', 'Si tenías una cuenta, sus datos siguen en un servidor de la UE. Puedes transferirlos aquí. Para eliminarla, escribe a __SUPPORT_EMAIL__.', 'Si tu avais un compte, ses données sont encore sur un serveur dans l’UE. Tu peux les transférer ici. Pour supprimer le compte, écris à __SUPPORT_EMAIL__.', 'Falls du ein Konto hattest, liegen dessen Einträge noch auf einem Server in der EU. Du kannst sie hierher übertragen. Zum Löschen schreib an __SUPPORT_EMAIL__.')];
      return l;
    }
  };
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').then(function (r) { return r.pushManager && r.pushManager.getSubscription(); }).then(function (s) { return s && s.unsubscribe(); }).catch(function () {});   // старі push-підписки більше не потрібні
  });
})();

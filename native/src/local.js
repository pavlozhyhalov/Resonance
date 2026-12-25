/* Resonance для iOS: усі дані — лише на пристрої.
   Дає window.RSL: клієнт бази з тим самим інтерфейсом, що й supabase-js (лише те, чим користується app.bundle.js),
   збереження у файл, експорт/імпорт/стирання, локальні нагадування. Жодних звернень у мережу (додатково заборонені CSP). */
(function () {
  'use strict';
  var UID = 'local';
  var UUID_TABLES = ['books', 'goals', 'learn_items', 'streak_freezes', 'assistant_threads'];
  var UNIQUE = {
    settings: ['user_id'], profiles: ['user_id'], reminders: ['user_id'],
    day_ratings: ['user_id', 'day'], water_intake: ['user_id', 'day'],
    habit_days: ['user_id', 'habit_id', 'day'], task_completions: ['user_id', 'task_id', 'done_on'],
    streak_freezes: ['user_id', 'day']
  };
  // таблиці, які живуть у застосунку (решта — порожні й не зберігаються)
  var TABLES = ['settings', 'sessions', 'habits', 'habit_days', 'tasks', 'task_completions', 'rewards', 'goals',
    'books', 'learn_items', 'day_ratings', 'water_intake', 'reminders'];
  function now() { return new Date().toISOString(); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function clone(x) { return x === undefined ? undefined : JSON.parse(JSON.stringify(x)); }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return Math.floor(Math.random() * 16).toString(16); });
  }
  function defaults(t) {
    switch (t) {
      case 'sessions': return { started_at: now(), details: {}, duration_seconds: null };
      case 'habits': return { active: true, sort_order: 0, slip_limit: 0, kind: 'bad' };
      case 'habit_days': return { day: ymd(new Date()), used: false, slip: false, slip_count: 0 };
      case 'tasks': return { points: 10, cadence: 'daily', active: true, sort_order: 0 };
      case 'task_completions': return { points: 0 };
      case 'rewards': return { cost: 100, redeemed_at: null };
      case 'goals': return { params: {}, pinned: false, archived: false, sort_order: 0, achieved_at: null };
      case 'books': return { status: 'reading', minutes: 0, started_at: now(), finished_at: null, kind: 'reading', chapters: [], author: null, topic: null };
      case 'learn_items': return { sort_order: 0 };
      case 'reminders': return { enabled: true, hour: 20, minute: 0 };
      case 'water_intake': return { ml: 0 };
      default: return {};
    }
  }

  /* ---------- стан ---------- */
  var state = { seq: 0, ids: {}, tables: {} };
  function table(t) { return state.tables[t] || (state.tables[t] = []); }
  function nextId(t) {
    if (UUID_TABLES.indexOf(t) >= 0) return uuid();
    var n = state.ids[t] || 0;
    if (!n) table(t).forEach(function (r) { if (+r.id > n) n = +r.id; });
    return (state.ids[t] = n + 1);
  }

  /* ---------- клієнт бази ---------- */
  var TS = /^\d{4}-\d\d-\d\dT/;
  function cmp(a, b) {
    if (a == null && b == null) return 0;
    if (a == null) return 1;                    // як у Postgres: null — наприкінці
    if (b == null) return -1;
    if (typeof a === 'string' && typeof b === 'string' && TS.test(a) && TS.test(b)) { a = Date.parse(a); b = Date.parse(b); }
    return a < b ? -1 : a > b ? 1 : 0;
  }
  function same(a, b) { return a === b || (a != null && b != null && (String(a) === String(b) || (TS.test(a) && TS.test(b) && cmp(a, b) === 0))); }
  function Query(t) { this.t = t; this.op = 'select'; this.f = []; this.o = []; this.n = null; this.one = 0; }
  Query.prototype = {
    select: function (cols, opt) { if (opt) { this.count = opt.count; this.head = opt.head; } return this; },
    insert: function (rows) { this.op = 'insert'; this.rows = rows; return this; },
    upsert: function (rows, opt) { this.op = 'upsert'; this.rows = rows; this.conflict = opt && opt.onConflict; return this; },
    update: function (patch) { this.op = 'update'; this.patch = patch; return this; },
    delete: function () { this.op = 'delete'; return this; },
    order: function (c, opt) { this.o.push([c, !opt || opt.ascending !== false]); return this; },
    limit: function (n) { this.n = n; return this; },
    single: function () { this.one = 1; return this; },
    maybeSingle: function () { this.one = 2; return this; },
    then: function (ok, bad) {
      var q = this;
      return RSL.ready.then(function () { return q.run(); }).catch(function (e) { return { data: null, error: e }; }).then(ok, bad);
    },
    catch: function (bad) { return this.then(undefined, bad); },
    match_: function (r) { return this.f.every(function (f) { return f(r); }); },
    put: function (row, upsert) {
      var t = this.t, list = table(t), keys = (this.conflict ? String(this.conflict).split(',') : UNIQUE[t] || ['id']).map(function (s) { return s.trim(); });
      row = Object.assign({ user_id: UID }, clone(row));
      if (upsert) {
        var old = list.find(function (r) { return keys.every(function (k) { return r[k] != null && same(r[k], row[k]); }); });
        if (old) return Object.assign(old, row);
      }
      var full = Object.assign(defaults(t), row);
      if (!UNIQUE[t] || t === 'task_completions') if (full.id == null) full.id = nextId(t);
      if (!full.created_at) full.created_at = now();
      list.push(full);
      return full;
    },
    run: function () {
      var q = this, out;
      if (q.op === 'select') {
        out = table(q.t).filter(function (r) { return q.match_(r); });
        if (q.o.length) out = out.map(function (r, i) { return [r, i]; }).sort(function (a, b) {
          for (var i = 0; i < q.o.length; i++) {
            var c = cmp(a[0][q.o[i][0]], b[0][q.o[i][0]]);
            if (c) return q.o[i][1] ? c : -c;
          }
          return a[1] - b[1];
        }).map(function (x) { return x[0]; });
        if (q.n != null) out = out.slice(0, q.n);
      } else {
        if (q.op === 'insert' || q.op === 'upsert') out = [].concat(q.rows).map(function (r) { return q.put(r, q.op === 'upsert'); });
        else if (q.op === 'update') { out = table(q.t).filter(function (r) { return q.match_(r); }); out.forEach(function (r) { Object.assign(r, clone(q.patch)); }); }
        else { out = []; state.tables[q.t] = table(q.t).filter(function (r) { if (q.match_(r)) { out.push(r); return false; } return true; }); }
        touched(q.t);
      }
      var res = { data: q.head ? null : clone(out), error: null, count: q.count ? out.length : null, status: 200 };
      if (q.one && !q.head) {
        if (out.length === 1 || (out.length > 1 && q.one === 2 && q.n === 1)) res.data = clone(out[0]);
        else if (q.one === 2 && !out.length) res.data = null;
        else { res.data = null; res.error = { code: 'PGRST116', message: 'expected one row, got ' + out.length }; }
      }
      return res;
    }
  };
  [['eq', function (a, b) { return same(a, b); }], ['neq', function (a, b) { return a != null && !same(a, b); }],
    ['gt', function (a, b) { return a != null && cmp(a, b) > 0; }], ['gte', function (a, b) { return a != null && cmp(a, b) >= 0; }],
    ['lt', function (a, b) { return a != null && cmp(a, b) < 0; }], ['lte', function (a, b) { return a != null && cmp(a, b) <= 0; }],
    ['in', function (a, b) { return b.some(function (x) { return same(a, x); }); }],
    ['is', function (a, b) { return b === null ? a == null : a === b; }]
  ].forEach(function (d) {
    Query.prototype[d[0]] = function (c, v) { this.f.push(function (r) { return d[1](r[c], v); }); return this; };
  });

  var session = { user: { id: UID }, access_token: '' };
  function rpc(name, a) {
    return RSL.ready.then(function () {
      if (name === 'water_add') {
        var row = table('water_intake').find(function (r) { return r.day === a.p_day; });
        if (!row) row = new Query('water_intake').put({ day: a.p_day, ml: 0 }, true);
        row.ml = Math.max(0, (row.ml || 0) + (a.p_delta || 0)); row.updated_at = now();
        touched('water_intake');
        return { data: row.ml, error: null };
      }
      return { data: null, error: null };
    });
  }
  var client = {
    from: function (t) { return new Query(t); },
    rpc: rpc,
    auth: {
      getSession: function () { return Promise.resolve({ data: { session: session }, error: null }); },
      getUser: function () { return Promise.resolve({ data: { user: session.user }, error: null }); },
      onAuthStateChange: function () { return { data: { subscription: { unsubscribe: function () {} } } }; }
    },
    channel: function () { var c = { on: function () { return c; }, subscribe: function () { return c; } }; return c; },
    removeChannel: function () {}
  };

  /* ---------- сховище: два файли по черзі, щоб обрив запису не нищив попередню копію ---------- */
  function plugin(n) { var c = window.Capacitor; return c && c.isNativePlatform && c.isNativePlatform() && c.Plugins ? c.Plugins[n] : null; }
  var DIR = 'LIBRARY', SLOTS = ['resonance/data-a.json', 'resonance/data-b.json'];
  var fileStore = {
    list: function (fs) {
      return fs.readdir({ path: 'resonance', directory: DIR }).then(function (r) {
        return r.files.map(function (f) { return 'resonance/' + (f.name || f); });
      }, function (e) {   // теки ще немає — перший запуск; будь-який інший збій не можна сприймати як «порожньо»
        if (e && (e.code === 'OS-PLUG-FILE-0008' || /does not exist/i.test(e.message || ''))) return [];
        throw e;
      });
    },
    read: function () {
      var fs = plugin('Filesystem');
      return fileStore.list(fs).then(function (names) {
        return Promise.all(SLOTS.filter(function (s) { return names.indexOf(s) >= 0; }).map(function (s) {
          return fs.readFile({ path: s, directory: DIR, encoding: 'utf8' }).then(function (r) { return r.data; });   // збій читання наявного файлу — нагору, а не «порожньо»
        }));
      });
    },
    write: function (slot, text) { return plugin('Filesystem').writeFile({ path: SLOTS[slot], directory: DIR, encoding: 'utf8', data: text, recursive: true }); },
    keep: function (text) { return plugin('Filesystem').writeFile({ path: 'resonance/unreadable-' + Date.now() + '.json', directory: DIR, encoding: 'utf8', data: text, recursive: true }); },
    wipe: function () { return plugin('Filesystem').rmdir({ path: 'resonance', directory: DIR, recursive: true }).catch(function () {}); }
  };
  var webStore = {   // лише для перевірки в браузері
    read: function () { return Promise.resolve([0, 1].map(function (i) { return localStorage.getItem('rsl_slot' + i); }).filter(Boolean)); },
    write: function (slot, text) { try { localStorage.setItem('rsl_slot' + slot, text); return Promise.resolve(); } catch (e) { return Promise.reject(e); } },
    keep: function () { return Promise.resolve(); },
    wipe: function () { localStorage.removeItem('rsl_slot0'); localStorage.removeItem('rsl_slot1'); return Promise.resolve(); }
  };
  function store() { return plugin('Filesystem') ? fileStore : webStore; }

  // дрібні налаштування інтерфейсу живуть у localStorage, а WKWebView може його очистити — тримаємо копію у файлі
  function lsKeep(k) { return k && !/^(rsrc_i18n|rsl_|sb-)/.test(k); }
  function lsDump() { var o = {}; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (lsKeep(k)) o[k] = localStorage.getItem(k); } return o; }
  function lsRestore(o) { for (var k in o || {}) if (lsKeep(k) && typeof o[k] === 'string') try { localStorage.setItem(k, o[k]); } catch (e) {} }

  function sane(tables) {
    var out = {};
    TABLES.forEach(function (t) {
      out[t] = (Array.isArray(tables && tables[t]) ? tables[t] : []).filter(function (r) { return r && typeof r === 'object' && !Array.isArray(r); });
    });
    return out;
  }
  function parse(text) { try { var d = JSON.parse(text); return d && d.app === 'Resonance' && d.tables && d.seq > 0 ? d : null; } catch (e) { return null; } }
  function load() {
    return store().read().then(function (texts) {
      var good = texts.map(parse).filter(Boolean).sort(function (a, b) { return b.seq - a.seq; })[0];
      if (good) {
        state = { seq: good.seq, ids: good.ids || {}, tables: sane(good.tables) };
        keptLs = good.local || {}; lastLs = JSON.stringify(keptLs);
        if (!localStorage.getItem('rsl_ok')) lsRestore(good.local);
      } else if (texts.length) {
        return Promise.all(texts.map(function (t) { return store().keep(t); })).then(function () {}, function () {});
      }
    }).then(function () { loaded = true; try { localStorage.setItem('rsl_ok', '1'); } catch (e) {} });
  }

  var timer = 0, writing = null, dirty = false, wiped = false, loaded = false, lastLs = '', keptLs = {};
  // система прибрала localStorage просто під час роботи — не записувати порожнечу поверх збереженого
  function lsNow() { return localStorage.getItem('rsl_ok') ? lsDump() : keptLs; }
  function flush() {
    clearTimeout(timer); timer = 0;
    if (wiped || !loaded) return Promise.resolve();   // доки записи не прочитано, писати не можна: порожній стан затер би їх
    if (writing) { dirty = true; return writing; }
    dirty = false;
    var ls = keptLs = lsNow(), seq = state.seq + 1;
    lastLs = JSON.stringify(ls);
    var text = JSON.stringify({ app: 'Resonance', v: 1, seq: seq, saved_at: now(), ids: state.ids, tables: sane(state.tables), local: ls });
    state.seq = seq;
    writing = store().write(seq % 2, text).then(function () { RSL.saveError = null; }, function (e) {
      RSL.saveError = e; dirty = true;
      window.dispatchEvent(new CustomEvent('rsl-save-error'));
    }).then(function () { writing = null; if (dirty && !RSL.saveError) return flush(); });
    return writing;
  }
  function touched(t) {
    dirty = true; if (!timer) timer = setTimeout(flush, 120);
    if (t === 'sessions' || t === 'reminders') reminders.later();
  }
  function onHide() { if (dirty || timer || JSON.stringify(lsNow()) !== lastLs) flush(); }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') onHide(); else reminders.later(); });
  window.addEventListener('pagehide', onHide);
  // налаштування живуть у localStorage: не чекати згортання (iOS може зупинити раніше, ніж запис завершиться)
  setInterval(function () { if (loaded && !wiped && !writing && document.visibilityState === 'visible') onHide(); }, 2000);

  /* ---------- нагадування: лише локальні сповіщення iOS ---------- */
  var DAYS = 14, FIRST = 7100;
  var reminders = {
    t: 0,
    later: function () { clearTimeout(reminders.t); reminders.t = setTimeout(function () { reminders.plan().catch(function () {}); }, 400); },
    // дати нагадувань: щодня о вибраній годині, сьогоднішнє — лише якщо практики ще не було
    dates: function (at) {
      var r = table('reminders')[0], out = [];
      if (!r || r.enabled === false) return out;
      var today = ymd(at), done = table('sessions').some(function (s) { return ymd(new Date(s.started_at)) === today; });
      for (var i = 0; i < DAYS; i++) {
        var d = new Date(at.getFullYear(), at.getMonth(), at.getDate() + i, r.hour == null ? 20 : r.hour, r.minute || 0, 0, 0);
        if (d <= at || (i === 0 && done)) continue;
        out.push(d);
      }
      return out;
    },
    ask: function () {
      var ln = plugin('LocalNotifications');
      if (!ln) return Promise.resolve(false);
      return ln.checkPermissions().then(function (p) { return p.display === 'granted' ? p : ln.requestPermissions(); })
        .then(function (p) { return p.display === 'granted'; }, function () { return false; });
    },
    granted: function () { var ln = plugin('LocalNotifications'); return ln ? ln.checkPermissions().then(function (p) { return p.display === 'granted'; }, function () { return false; }) : Promise.resolve(false); },
    plan: function () {
      var ln = plugin('LocalNotifications');
      if (!ln) return Promise.resolve();
      return RSL.ready.then(function () { return reminders.granted(); }).then(function (ok) {
        if (!ok) return;
        var all = []; for (var i = 0; i < DAYS; i++) all.push({ id: FIRST + i });
        return ln.cancel({ notifications: all }).then(function () {
          var list = reminders.dates(new Date());
          if (list.length) return ln.schedule({ notifications: list.map(function (d, i) {
            return { id: FIRST + i, title: 'Resonance', body: RSL.text.reminder(), schedule: { at: d } };
          }) });
        });
      });
    },
    off: function () { var ln = plugin('LocalNotifications'); var all = []; for (var i = 0; i < DAYS; i++) all.push({ id: FIRST + i }); return ln ? ln.cancel({ notifications: all }).catch(function () {}) : Promise.resolve(); }
  };

  /* ---------- експорт, імпорт, стирання ---------- */
  function exportText() {
    var data = sane(state.tables);
    return JSON.stringify({ app: 'Resonance', format: 1, exported_at: now(), data: data, local: lsDump() }, null, 2);
  }
  function exportData() {
    var name = 'resonance-' + ymd(new Date()) + '.json', text = exportText(), fs = plugin('Filesystem'), sh = plugin('Share');
    if (fs && sh) return fs.writeFile({ path: name, directory: 'CACHE', encoding: 'utf8', data: text }).then(function (r) {
      return sh.share({ title: name, files: [r.uri] }).then(function () { return true; }, function (e) {
        if (/cancel/i.test(String(e && e.message || e))) return false;
        throw e;
      }).finally(function () { return fs.deleteFile({ path: name, directory: 'CACHE' }).catch(function () {}); });
    });
    var url = URL.createObjectURL(new Blob([text], { type: 'application/json' })), a = document.createElement('a');
    a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    return Promise.resolve(true);
  }
  // приймає і власний файл, і експорт із вебверсії (там немає learn_items — відновлюємо з занять)
  function readImport(text) {
    var d = JSON.parse(text);
    if (!d || d.app !== 'Resonance' || !d.data || typeof d.data !== 'object') throw new Error('format');
    var tables = sane(d.data), ids = {};
    TABLES.forEach(function (t) {
      var seen = {};
      tables[t] = tables[t].filter(function (r) {
        r.user_id = UID;
        if (UNIQUE[t]) { var k = UNIQUE[t].map(function (c) { return r[c]; }).join('|'); if (seen[k]) return false; seen[k] = 1; }
        else if (r.id == null || seen[r.id]) return false; else seen[r.id] = 1;
        if (+r.id > (ids[t] || 0)) ids[t] = +r.id;
        return true;
      });
    });
    tables.sessions = tables.sessions.filter(function (s) { return typeof s.type === 'string' && !isNaN(Date.parse(s.started_at)); });
    tables.sessions.forEach(function (s) {
      if (s.type === 'cold') s.type = 'other'; else if (s.type === 'frequency') s.type = 'meditation';   // практики, яких тут немає: час і дні лишаються
      if (!s.details || typeof s.details !== 'object') s.details = {};
      if ((s.type === 'lang' || s.type === 'craft') && s.details.item_id && !tables.learn_items.some(function (x) { return x.id === s.details.item_id; }))
        tables.learn_items.push({ id: s.details.item_id, user_id: UID, kind: s.type, name: String(s.details.name || '—'), sort_order: 0, created_at: s.started_at });
    });
    var set = tables.settings[0];
    if (set) {
      if (!set.data || typeof set.data !== 'object') set.data = {};
      var p = set.data.persona;
      if (p && p.avatar && !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(p.avatar)) p.avatar = null;
      delete set.data.assistant; delete set.data.nav;
    }
    return { tables: tables, ids: ids, local: d.local && typeof d.local === 'object' ? d.local : {} };
  }
  function importData(parsed) {
    var was = (table('settings')[0] || { data: {} }).data, ack = was.safety_ack;
    state.tables = parsed.tables; state.ids = parsed.ids;
    if (!state.tables.settings.length) state.tables.settings.push({ user_id: UID, data: {}, created_at: now() });
    state.tables.settings[0].data.safety_ack = ack || state.tables.settings[0].data.safety_ack;
    ['hero', 'saga', 'quest'].forEach(function (k) { if (!state.tables.settings[0].data[k] && was[k]) state.tables.settings[0].data[k] = was[k]; });   // стара копія без гри — лишається нинішня
    var lang = localStorage.getItem('rsrc_lang');
    lsRestore(parsed.local);
    if (lang) localStorage.setItem('rsrc_lang', lang);
    ['rs_cel_init', 'rs_seen_level', '__rsLvlSeen', 'rs_fp'].forEach(function (k) { localStorage.removeItem(k); });   // щоб не святкувати перенесене
    return flush().then(function () { if (RSL.saveError) throw RSL.saveError; return reminders.plan().catch(function () {}); });
  }
  function eraseAll() {
    return reminders.off().then(function () { wiped = true; clearTimeout(timer); return writing; }).then(function () { return store().wipe(); }).then(function () { localStorage.clear(); try { sessionStorage.clear(); } catch (e) {} });
  }

  /* ---------- мова й тема першого запуску — з пристрою ---------- */
  var LANGS = ['uk', 'ru', 'en', 'pl', 'es', 'fr', 'de'];
  function firstRun() {
    if (!localStorage.getItem('rsrc_lang')) {
      var want = (navigator.languages || [navigator.language || 'en']).map(function (l) { return String(l).slice(0, 2).toLowerCase(); });
      localStorage.setItem('rsrc_lang', want.find(function (l) { return LANGS.indexOf(l) >= 0; }) || 'en');
    }
    var mode = localStorage.getItem('resonance-theme');
    if (!mode) localStorage.setItem('resonance-theme', mode = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-mode', mode === 'dark' ? 'dark' : 'light');
    document.documentElement.lang = localStorage.getItem('rsrc_lang');
    bars();
  }
  // колір годинника й заряду — за темою застосунку, а не системи
  function bars() { var b = plugin('SystemBars') || plugin('StatusBar'); if (b && b.setStyle) try { var p = b.setStyle({ style: document.documentElement.getAttribute('data-mode') === 'dark' ? 'DARK' : 'LIGHT' }); p && p.catch && p.catch(function () {}); } catch (e) {} }
  new MutationObserver(bars).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });

  // екран не гасне під час таймера (модуль ResonanceScreen у AppViewController.swift)
  var screen_ = plugin('ResonanceScreen');
  if (screen_) try {
    var awake = function (on) { return screen_.keepAwake({ on: on }); };
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: function () { return awake(true).then(function () { return { release: function () { return awake(false); } }; }); } } });
  } catch (e) {}

  var RSL = window.RSL = {
    client: client, saveError: null, text: { reminder: function () { return 'Resonance'; } },
    flush: flush, exportText: exportText, exportData: exportData, readImport: readImport, importData: importData, eraseAll: eraseAll,
    reminders: reminders, _state: function () { return state; }
  };
  RSL.ready = load();
  function boot() {
    RSL.ready.then(function () {
      firstRun();
      var s = document.createElement('script'); s.src = window.RSWEB ? 'app.js?v=' + window.RSWEB.v : 'app.js'; document.body.append(s);
      reminders.later();
    }, function (e) {   // файл є, але не прочитався: не починати «з нуля», щоб не затерти дані
      console.error(e);
      var b = document.createElement('button'); b.className = 'btn primary big'; b.textContent = '↻'; b.setAttribute('aria-label', 'Retry'); b.style.margin = '40vh auto 0'; b.style.display = 'block';
      b.onclick = function () { location.reload(); };
      document.getElementById('app').replaceChildren(b);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

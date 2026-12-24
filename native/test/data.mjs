// Дані для перевірок і знімків App Store
// Capacitor у пам'яті: файли й сповіщення, як на iPhone
export const native = () => {
  const load = () => JSON.parse(sessionStorage.getItem('__fs') || '{}'), save = f => sessionStorage.setItem('__fs', JSON.stringify(f));
  window.__ln = { perm: window.__perm || 'prompt', list: [] }; window.__shared = [];
  window.Capacitor = { isNativePlatform: () => true, Plugins: {
    Filesystem: {
      async readdir({ path }) { if (window.__failDir) throw new Error('locked'); const n = Object.keys(load()).filter(k => k.startsWith(path + '/')); if (!n.length) throw new Error('does not exist'); return { files: n.map(k => ({ name: k.slice(path.length + 1) })) }; },
      async readFile({ path }) { if (window.__failRead) throw new Error('locked'); const f = load(); if (!(path in f)) throw new Error('does not exist'); return { data: f[path] }; },
      async writeFile({ path, data }) { if (window.__failWrite) throw new Error('no space'); const f = load(); f[path] = data; save(f); return { uri: 'file:///' + path }; },
      async deleteFile({ path }) { const f = load(); delete f[path]; save(f); }, async rmdir({ path }) { const f = load(); Object.keys(f).filter(k => k.startsWith(path)).forEach(k => delete f[k]); save(f); }
    },
    Share: { async share(o) { window.__shared.push({ ...o, body: load()[o.files[0].replace('file:///', '')] }); } },
    LocalNotifications: { async checkPermissions() { return { display: __ln.perm }; }, async requestPermissions() { __ln.perm = window.__grant === false ? 'denied' : 'granted'; return { display: __ln.perm }; },
      async cancel() { __ln.list = []; }, async schedule({ notifications }) { __ln.list = notifications; } }
  } };
};
const day = n => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
export const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function seed(names = {}) {   // правдоподібний місяць користування
  const N = { habit: 'Coffee', good: 'Walk', book: 'Atomic Habits', author: 'James Clear', lang: 'Español', craft: 'CAD', name: 'Alex', ...names };
  let id = 1; const s = [], hd = [], dr = [], w = [];
  for (let i = 27; i >= 0; i--) {
    if (i === 19) continue;
    const at = h => { const d = day(i); d.setHours(h, 10, 0, 0); return d.toISOString(); };
    s.push({ id: id++, type: 'wimhof', duration_seconds: 300 + (i % 4) * 60, started_at: at(7), details: { practice: ['coherent', 'box', 'r478'][i % 3], partial: false } });
    if (i % 2) s.push({ id: id++, type: 'exercise', duration_seconds: 60 + i * 5, started_at: at(8), details: { practice: 'plank', title: 'Планка', group: 'static' } });
    if (i % 3 === 0) s.push({ id: id++, type: 'exercise', duration_seconds: 1800, started_at: at(17), details: { practice: 'run', title: 'Біг', group: 'cardio' } });
    if (i % 3 === 1) s.push({ id: id++, type: 'meditation', duration_seconds: 480, started_at: at(21), details: { practice: 'bodyscan', title: 'Сканування тіла' } });
    if (i % 2 === 0) s.push({ id: id++, type: 'book', duration_seconds: 1500, started_at: at(20), details: { title: N.book } });
    if (i % 4 === 0) s.push({ id: id++, type: 'lang', duration_seconds: 1200, started_at: at(12), details: { item_id: 'l1', name: N.lang } });
    hd.push({ habit_id: 1, day: ymd(day(i)), used: i === 21, slip: false, slip_count: 0 }, { habit_id: 2, day: ymd(day(i)), used: i !== 9, slip: false, slip_count: 0 });
    dr.push({ day: ymd(day(i)), r_morning: 60 + (i * 7) % 30, r_noon: 62 + (i * 5) % 30, r_evening: i ? 65 + (i * 3) % 30 : null });
    w.push({ day: ymd(day(i)), ml: 1200 + (i * 170) % 1100 });
  }
  return { app: 'Resonance', data: {
    settings: [{ data: { persona: { name: N.name, sex: '' } } }], sessions: s,
    habits: [{ id: 1, name: N.habit, kind: 'bad', active: true, sort_order: 1, slip_limit: 0 }, { id: 2, name: N.good, kind: 'good', active: true, sort_order: 2, slip_limit: 0 }], habit_days: hd,
    goals: [{ id: 'g1', title: N.goal || '30 days', type: 'practice_streak', target: 30, params: {}, archived: false, created_at: day(20).toISOString() }, { id: 'g2', title: N.goal2 || '600 min', type: 'practice_minutes', target: 600, params: { ptypes: [] }, archived: false, created_at: day(20).toISOString() }],
    books: [{ id: 'b1', title: N.book, author: N.author, status: 'reading', minutes: 350, kind: 'reading', chapters: [], created_at: day(25).toISOString() }, { id: 'b2', title: 'Deep Work', author: 'Cal Newport', status: 'read', minutes: 420, kind: 'reading', chapters: [], created_at: day(40).toISOString(), finished_at: day(26).toISOString() }],
    learn_items: [{ id: 'l1', kind: 'lang', name: N.lang }, { id: 'c1', kind: 'craft', name: N.craft }], day_ratings: dr, water_intake: w, reminders: [{ enabled: true, hour: 20, minute: 0 }] },
    local: { rs_onb_hidden: '1' } };
}

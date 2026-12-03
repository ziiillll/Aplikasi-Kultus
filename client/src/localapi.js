// Penyimpanan lokal: semua data KulTus tinggal di perangkat (localStorage), tanpa server dan tanpa akun.
// Fungsi localApi() meniru rute server lama, jadi halaman-halaman tidak perlu tahu datanya di mana.
import { putFile, delFiles, clearFiles } from './filestore.js';

const KEY = 'kultus:data:v1';
const fresh = () => ({ seq: 0, user: { id: 1, name: 'Mahasiswa', email: '', timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Jakarta', email_enabled: false, push_enabled: false, instagram: '', linkedin: '', github: '', birth_year: null, university: '', semester: null },
  courses: [], schedules: [], moves: [], modes: [], tasks: [], meetings: [], quotes: [], files: [] });
const load = () => { try { const s = localStorage.getItem(KEY); return s ? { ...fresh(), ...JSON.parse(s) } : fresh(); } catch { return fresh(); } };
let db = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { throw new Error('Penyimpanan perangkat penuh. Unduh cadangan lalu kurangi data.'); } };
try { navigator.storage?.persist?.(); } catch { /* abaikan */ }

const MAX_MB = 20, MAX_TASK_FILES = 10;
const fail = (m, status = 400) => { const e = new Error(m); e.status = status; throw e; };
const nid = () => ++db.seq;
const num = (v) => Number(v);
const isTime = (s) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s || '');
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(Date.parse(s + 'T00:00:00Z'));
const dowOf = (d) => ((new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7) + 1;   // 1 = Senin … 7 = Minggu
const today = () => { try { return new Date().toLocaleDateString('sv-SE', { timeZone: db.user.timezone }); } catch { return new Date().toLocaleDateString('sv-SE'); } };
const normLink = (v) => {
  const t = String(v || '').trim(); if (!t) return null;
  let u; try { u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(t) ? t : 'https://' + t); } catch { fail('Tautan mata kuliah tidak valid'); }
  if (!/^https?:$/.test(u.protocol)) fail('Tautan harus diawali http:// atau https://');
  return u.href.slice(0, 300);
};
const course = (id) => db.courses.find((c) => c.id === num(id)) || fail('Tidak ditemukan', 404);
const sched = (id) => db.schedules.find((s) => s.id === num(id)) || fail('Tidak ditemukan', 404);
const task = (id) => db.tasks.find((t) => t.id === num(id)) || fail('Tidak ditemukan', 404);
const meet = (id) => db.meetings.find((m) => m.id === num(id)) || fail('Tidak ditemukan', 404);
const filesOf = (owner, ref) => db.files.filter((f) => f.owner === owner && f.ref === ref);
const dropFiles = async (pred) => { const gone = db.files.filter(pred).map((f) => f.id); db.files = db.files.filter((f) => !pred(f)); await delFiles(gone); };
const cview = (c) => ({ ...c, materials: filesOf('m', c.id).length });
const sview = (s) => { const c = course(s.course_id); return { ...s, course: c.name, color: c.color, link: c.link }; };
const tview = (t) => { const c = course(t.course_id); return { ...t, course: c.name, color: c.color, file_count: filesOf('t', t.id).length }; };

const vCourse = (b) => { if (!String(b.name || '').trim()) fail('Nama mata kuliah wajib diisi'); if (b.credits && !(b.credits >= 1 && b.credits <= 8)) fail('SKS harus 1–8'); if (b.color && !/^#[0-9a-fA-F]{6}$/.test(b.color)) fail('Warna tidak valid'); normLink(b.link); };
const cvals = (b) => ({ code: b.code || null, name: b.name.trim(), lecturer: b.lecturer || null, credits: b.credits ? num(b.credits) : null, color: b.color || '#2F6BDB', link: normLink(b.link) });
const vSched = (b) => { if (!(b.day_of_week >= 1 && b.day_of_week <= 7)) fail('Pilih hari'); if (!isTime(b.start_time) || !isTime(b.end_time)) fail('Jam tidak valid'); if (b.end_time <= b.start_time) fail('Jam selesai harus setelah jam mulai'); const rm = b.reminder_minutes ?? 30; if (!(rm >= 0 && rm <= 1440)) fail('Menit pengingat tidak valid'); };
const svals = (b) => ({ course_id: num(b.course_id), day_of_week: num(b.day_of_week), start_time: b.start_time, end_time: b.end_time, room: b.room || null, reminder_minutes: num(b.reminder_minutes ?? 30) });
const vTask = (b) => { if (!String(b.title || '').trim()) fail('Judul tugas wajib diisi'); if (isNaN(new Date(b.due_at))) fail('Tenggat tidak valid'); if (!['low', 'medium', 'high'].includes(b.priority)) fail('Prioritas tidak valid'); if (!['todo', 'in_progress', 'done'].includes(b.status)) fail('Status tidak valid'); };
const tvals = (b, old = {}) => { const done = b.status === 'done'; return { course_id: num(b.course_id), title: b.title.trim(), description: b.description || null, due_at: new Date(b.due_at).toISOString(), priority: b.priority, status: b.status, completed_at: done ? (old.completed_at || new Date().toISOString()) : null }; };

const DEFAULT_QUOTES = [
  { text: 'Ing ngarsa sung tuladha, ing madya mangun karsa, tut wuri handayani.', author: 'Ki Hajar Dewantara' },
  { text: 'Non scholae, sed vitae discimus. Kita belajar bukan untuk sekolah, melainkan untuk kehidupan.', author: 'Seneca' },
  { text: 'Scientia potentia est. Pengetahuan adalah kekuatan.', author: 'Francis Bacon' },
];
const classesOn = (date) => {
  const regular = db.schedules.filter((s) => s.day_of_week === dowOf(date) && !db.moves.some((m) => m.schedule_id === s.id && m.from_date === date))
    .map((s) => ({ ...sview(s), mode: modeOf(s.id, date), move_id: null, moved_from: null }));
  const moved = db.moves.filter((m) => m.to_date === date).map((m) => { const s = sched(m.schedule_id); return { ...sview(s), start_time: m.start_time, end_time: m.end_time, room: m.room, mode: modeOf(s.id, date), move_id: m.id, moved_from: m.from_date, note: m.note }; });
  return [...regular, ...moved].sort((a, b) => a.start_time.localeCompare(b.start_time));
};
const modeOf = (sid, day) => db.modes.find((m) => m.schedule_id === sid && m.day === day)?.mode || 'offline';
const upcomingMoves = (t) => db.moves.filter((m) => m.to_date >= t || m.from_date >= t).map((m) => { const s = sched(m.schedule_id), c = course(s.course_id); return { id: m.id, schedule_id: s.id, from_date: m.from_date, to_date: m.to_date, start_time: m.start_time, end_time: m.end_time, room: m.room, note: m.note, old_start: s.start_time, old_end: s.end_time, old_room: s.room, course: c.name, color: c.color }; })
  .sort((a, b) => a.to_date.localeCompare(b.to_date) || a.start_time.localeCompare(b.start_time));

const routes = [];
const R = (m, p, f) => routes.push([m, new RegExp('^' + p.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), f]);
const off = () => fail('Fitur ini belum tersedia di versi lokal', 404);

R('GET', '/auth/mode', () => ({ shared: false, needCode: false }));
R('GET', '/auth/me', () => db.user);
R('POST', '/auth/logout', () => ({ ok: true }));
R('PATCH', '/auth/settings', (p, q, b) => {
  if (!String(b.name || '').trim()) fail('Nama tidak boleh kosong');
  const sem = b.semester === '' || b.semester == null ? null : num(b.semester); if (sem !== null && !(Number.isInteger(sem) && sem >= 1 && sem <= 14)) fail('Semester harus berupa angka 1–14');
  db.user = { ...db.user, name: String(b.name).trim().slice(0, 100), timezone: b.timezone || db.user.timezone, university: String(b.university || '').trim().slice(0, 120), semester: sem };
  return db.user;
});
R('GET', '/tree', () => {
  const nowIso = new Date().toISOString(), open = db.tasks.filter((t) => t.status !== 'done'), byDay = {};
  db.schedules.forEach((s) => { byDay[s.day_of_week] = (byDay[s.day_of_week] || 0) + 1; });
  return { courses: [...db.courses].sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({ ...c, materials: filesOf('m', c.id).map((f) => ({ id: f.id, name: f.name })) })), scheduleByDay: byDay, maxUploadMb: MAX_MB,
    tasks: { todo: open.length, late: open.filter((t) => t.due_at < nowIso).length, done: db.tasks.length - open.length }, unread: 0 };
});
R('GET', '/courses', () => [...db.courses].sort((a, b) => a.name.localeCompare(b.name)).map(cview));
R('POST', '/courses', (p, q, b) => { vCourse(b); const c = { id: nid(), ...cvals(b) }; db.courses.push(c); return cview(c); });
R('PATCH', '/courses/:id', (p, q, b) => { const c = course(p.id), n = { ...c, ...b }; vCourse(n); Object.assign(c, cvals(n)); return cview(c); });
R('DELETE', '/courses/:id', async (p) => {
  const c = course(p.id);
  await dropFiles((f) => (f.owner === 'm' && f.ref === c.id) || (f.owner === 't' && db.tasks.some((t) => t.id === f.ref && t.course_id === c.id)));
  const sids = db.schedules.filter((s) => s.course_id === c.id).map((s) => s.id);
  db.courses = db.courses.filter((x) => x !== c); db.schedules = db.schedules.filter((s) => s.course_id !== c.id); db.tasks = db.tasks.filter((t) => t.course_id !== c.id);
  db.meetings = db.meetings.filter((m) => m.course_id !== c.id); db.moves = db.moves.filter((m) => !sids.includes(m.schedule_id)); db.modes = db.modes.filter((m) => !sids.includes(m.schedule_id));
});
R('GET', '/schedules', () => db.schedules.map(sview).sort((a, b) => a.day_of_week - b.day_of_week || a.start_time.localeCompare(b.start_time)));
R('POST', '/schedules', (p, q, b) => { course(b.course_id); vSched(b); const s = { id: nid(), ...svals(b) }; db.schedules.push(s); return sview(s); });
R('PATCH', '/schedules/:id', (p, q, b) => { const s = sched(p.id), n = { ...s, ...b }; course(n.course_id); vSched(n); Object.assign(s, svals(n)); return sview(s); });
R('DELETE', '/schedules/:id', (p) => { const s = sched(p.id); db.schedules = db.schedules.filter((x) => x !== s); db.moves = db.moves.filter((m) => m.schedule_id !== s.id); db.modes = db.modes.filter((m) => m.schedule_id !== s.id); });
R('PUT', '/schedules/:id/move', (p, q, b) => {
  const s = sched(p.id), t = today();
  if (!isDate(b.from_date) || !isDate(b.to_date)) fail('Tanggal tidak valid');
  if (dowOf(b.from_date) !== s.day_of_week) fail('Tanggal asal bukan hari kelas ini');
  if (b.to_date < t) fail('Tanggal pengganti tidak boleh sudah lewat');
  if (!isTime(b.start_time) || !isTime(b.end_time)) fail('Jam tidak valid');
  if (b.end_time <= b.start_time) fail('Jam selesai harus setelah jam mulai');
  const note = String(b.note || '').trim().slice(0, 120) || null, room = String(b.room || '').trim().slice(0, 60) || null;
  db.moves = db.moves.filter((m) => !(m.schedule_id === s.id && m.from_date === b.from_date));
  if (b.to_date === b.from_date && b.start_time === s.start_time && b.end_time === s.end_time && room === (s.room || null)) return { ok: true, reverted: true };
  db.moves.push({ id: nid(), schedule_id: s.id, from_date: b.from_date, to_date: b.to_date, start_time: b.start_time, end_time: b.end_time, room, note });
});
R('DELETE', '/class-moves/:id', (p) => { if (!db.moves.some((m) => m.id === num(p.id))) fail('Tidak ditemukan', 404); db.moves = db.moves.filter((m) => m.id !== num(p.id)); });
R('PUT', '/schedules/:id/mode', (p, q, b) => {
  const s = sched(p.id), date = b.date || today();
  if (!['online', 'offline'].includes(b.mode)) fail('Mode harus online atau offline');
  if (!isDate(date) || date < today()) fail('Tanggal tidak valid');
  db.modes = db.modes.filter((m) => !(m.schedule_id === s.id && m.day === date)); db.modes.push({ schedule_id: s.id, day: date, mode: b.mode });
});
R('GET', '/assignments', () => [...db.tasks].map(tview).sort((a, b) => (a.status === 'done') - (b.status === 'done') || a.due_at.localeCompare(b.due_at)));
R('POST', '/assignments', (p, q, b0) => { const b = { priority: 'medium', status: 'todo', ...b0 }; course(b.course_id); vTask(b); const t = { id: nid(), meeting_id: null, ...tvals(b) }; db.tasks.push(t); return tview(t); });
R('PATCH', '/assignments/:id', (p, q, b0) => { const t = task(p.id), b = { ...t, ...b0 }; course(b.course_id); vTask(b); Object.assign(t, tvals(b, t)); return tview(t); });
R('DELETE', '/assignments/:id', async (p) => { const t = task(p.id); await dropFiles((f) => f.owner === 't' && f.ref === t.id); db.tasks = db.tasks.filter((x) => x !== t); });
const fview = (f) => ({ id: f.id, name: f.name, size: f.size, created_at: f.created_at, meeting_id: f.meeting_id ?? null });
R('GET', '/assignments/:id/files', (p) => filesOf('t', task(p.id).id).map(fview));
R('GET', '/courses/:id/materials', (p) => filesOf('m', course(p.id).id).reverse().map(fview));
R('DELETE', '/materials/:id', (p) => dropFiles((f) => f.owner === 'm' && f.id === num(p.id)));
R('DELETE', '/assignment-files/:id', (p) => dropFiles((f) => f.owner === 't' && f.id === num(p.id)));
export async function localUpload(path, file) {   // dipanggil oleh uploadRaw()
  const m = /^\/courses\/(\d+)\/materials$/.exec(path), t = /^\/assignments\/(\d+)\/files$/.exec(path);
  if (!m && !t) fail('Fitur ini belum tersedia di versi lokal', 404);
  const owner = m ? 'm' : 't', ref = m ? course(m[1]).id : task(t[1]).id;
  if (owner === 't' && filesOf('t', ref).length >= MAX_TASK_FILES) fail(`Maksimal ${MAX_TASK_FILES} berkas per tugas`);
  const f = { id: nid(), owner, ref, name: String(file.name || 'berkas').slice(0, 200), size: file.size, type: file.type || '', created_at: new Date().toISOString(), meeting_id: null };
  try { await putFile(f.id, file); } catch { fail('Penyimpanan perangkat penuh. Hapus beberapa berkas lalu coba lagi.'); }
  db.files.push(f); save(); return { id: f.id };
}
R('GET', '/dashboard', (p, q) => {
  const t = today(), date = isDate(q.date) ? q.date : t, now = new Date().toISOString(), week = new Date(Date.now() + 7 * 864e5).toISOString();
  const open = db.tasks.filter((x) => x.status !== 'done').map(tview).sort((a, b) => a.due_at.localeCompare(b.due_at));
  const pool = db.quotes.length ? db.quotes : DEFAULT_QUOTES, qt = pool[(Math.floor(Date.now() / 864e5) + 1 + (num(q.n) || 0)) % pool.length];
  return { today: t, date, classes: classesOn(date), moves: upcomingMoves(t), inspire: { quote: { id: qt.id || null, text: qt.text, author: qt.author || '' } },
    urgent: open.filter((x) => x.due_at >= now && x.due_at <= week), overdue: open.filter((x) => x.due_at < now) };
});
R('GET', '/inspirations', () => [...db.quotes].reverse().map((x) => ({ ...x, kind: 'quote' })));
R('POST', '/inspirations/quote', (p, q, b) => {
  const text = String(b.text || '').trim(), author = String(b.author || '').trim();
  if (!text) fail('Kutipan tidak boleh kosong'); if (text.length > 400 || author.length > 80) fail('Kutipan maksimal 400 karakter, nama maksimal 80 karakter');
  const x = { id: nid(), text, author: author || null }; db.quotes.push(x); return { id: x.id };
});
R('DELETE', '/inspirations/:id', (p) => { db.quotes = db.quotes.filter((x) => x.id !== num(p.id)); });
// Pertemuan, UTS/UAS
R('GET', '/courses/:id/meetings', (p) => db.meetings.filter((m) => m.course_id === num(p.id)).sort((a, b) => a.number - b.number));
R('POST', '/courses/:id/meetings/generate', (p, q, b) => {
  const c = course(p.id), count = Math.min(30, Math.max(1, parseInt(b.count, 10) || 16)), sd = b.start_date || '';
  if (sd && !isDate(sd)) fail('Tanggal tidak valid');
  for (let n = 1; n <= count; n++) {
    if (db.meetings.some((m) => m.course_id === c.id && m.number === n)) continue;
    let held = null; if (sd) { const d = new Date(sd + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 7 * (n - 1)); held = d.toISOString().slice(0, 10); }
    db.meetings.push({ id: nid(), course_id: c.id, number: n, topic: null, held_on: held, kind: 'reguler', scope: null });
  }
  if (String(b.exams) === '1' && count >= 4) { const k = (n, kind) => { const m = db.meetings.find((x) => x.course_id === c.id && x.number === n); if (m) m.kind = kind; }; k(Math.round(count / 2), 'uts'); k(count, 'uas'); }
  return db.meetings.filter((m) => m.course_id === c.id);
});
R('POST', '/courses/:id/meetings', (p) => { const c = course(p.id); db.meetings.push({ id: nid(), course_id: c.id, number: Math.max(0, ...db.meetings.filter((m) => m.course_id === c.id).map((m) => m.number)) + 1, topic: null, held_on: null, kind: 'reguler', scope: null }); return db.meetings.filter((m) => m.course_id === c.id); });
R('PATCH', '/meetings/:id', (p, q, b0) => {
  const m = meet(p.id), b = { ...m, ...b0 };
  if (b.held_on && !isDate(b.held_on)) fail('Tanggal tidak valid'); if (!['reguler', 'uts', 'uas'].includes(b.kind)) fail('Jenis pertemuan tidak valid');
  if (String(b.topic || '').length > 200) fail('Topik terlalu panjang (maksimal 200 karakter)'); if (String(b.scope || '').length > 500) fail('Cakupan terlalu panjang (maksimal 500 karakter)');
  Object.assign(m, { topic: (b.topic || '').trim() || null, held_on: b.held_on || null, kind: b.kind, scope: (b.scope || '').trim() || null }); return m;
});
R('DELETE', '/meetings/:id', (p) => { const m = meet(p.id); db.meetings = db.meetings.filter((x) => x !== m); db.tasks.forEach((t) => { if (t.meeting_id === m.id) t.meeting_id = null; }); });
R('PUT', '/assignments/:id/meeting', (p, q, b) => { const t = task(p.id), mid = b.meeting_id == null || b.meeting_id === '' ? null : num(b.meeting_id); if (mid !== null && meet(mid).course_id !== t.course_id) fail('Pertemuan tidak cocok dengan mata kuliah ini'); t.meeting_id = mid; });
R('PUT', '/materials/:id/meeting', (p, q, b) => { const f = db.files.find((x) => x.owner === 'm' && x.id === num(p.id)) || fail('Tidak ditemukan', 404), mid = b.meeting_id == null || b.meeting_id === '' ? null : num(b.meeting_id); if (mid !== null && meet(mid).course_id !== f.ref) fail('Pertemuan tidak cocok dengan mata kuliah ini'); f.meeting_id = mid; });
R('GET', '/exams', (p, q) => {
  if (!isDate(q.from)) fail('Tanggal tidak valid');
  return db.meetings.filter((m) => m.kind !== 'reguler' && m.held_on && m.held_on >= q.from).map((m) => { const c = course(m.course_id); return { id: m.id, kind: m.kind, number: m.number, held_on: m.held_on, course_id: c.id, course: c.name, color: c.color }; })
    .sort((a, b) => a.held_on.localeCompare(b.held_on) || a.course.localeCompare(b.course)).slice(0, 6);
});
// Bagikan / impor jadwal: mata kuliah + jadwal mingguan + pertemuan (tugas pribadi tidak ikut)
const PALETTE = ['#2F6BDB', '#1F8FE0', '#168A5C', '#D98A1E', '#E5484D', '#1E8FA5'];
const clip = (v, n) => String(v ?? '').trim().slice(0, n) || null;
const bad = () => fail('Jadwal yang dibagikan tidak valid atau rusak');
const parseShare = (p) => {
  if (!p || p.v !== 1 || !Array.isArray(p.c) || !p.c.length || p.c.length > 30) bad();
  return p.c.map((r) => {
    if (!Array.isArray(r) || !String(r[0] ?? '').trim()) bad();
    const [name, code, lecturer, credits, color, link, ss = [], ms = []] = r;
    if (!Array.isArray(ss) || !Array.isArray(ms) || ss.length > 20 || ms.length > 60) bad();
    let lk = null; try { lk = normLink(link); } catch { lk = null; }
    return { name: clip(name, 120), code: clip(code, 20), lecturer: clip(lecturer, 120), credits: credits >= 1 && credits <= 8 ? Number(credits) : null, color: /^#[0-9a-fA-F]{6}$/.test(color) ? color : null, link: lk,
      schedules: ss.filter((s) => Array.isArray(s) && s[0] >= 1 && s[0] <= 7 && isTime(s[1]) && isTime(s[2]) && s[2] > s[1]).map((s) => ({ day_of_week: Number(s[0]), start_time: s[1], end_time: s[2], room: clip(s[3], 60), reminder_minutes: s[4] >= 0 && s[4] <= 1440 ? Number(s[4]) : 30 })),
      meetings: ms.filter((m) => Array.isArray(m) && Number.isInteger(m[0]) && m[0] >= 1 && m[0] <= 60 && ['reguler', 'uts', 'uas'].includes(m[3])).map((m) => ({ number: m[0], topic: clip(m[1], 200), held_on: isDate(m[2]) ? m[2] : null, kind: m[3], scope: clip(m[4], 500) })) };
  });
};
const findCourse = (r) => db.courses.find((c) => r.code && c.code && c.code.toLowerCase() === r.code.toLowerCase()) || db.courses.find((c) => c.name.toLowerCase() === r.name.toLowerCase());
R('GET', '/share/export', (p, q) => {
  const ids = String(q.ids || '').split(',').filter(Boolean).map(Number);
  return { v: 1, u: db.user.name, c: db.courses.filter((c) => !ids.length || ids.includes(c.id)).map((c) => [c.name, c.code, c.lecturer, c.credits, c.color, c.link,
    db.schedules.filter((s) => s.course_id === c.id).map((s) => [s.day_of_week, s.start_time, s.end_time, s.room, s.reminder_minutes]),
    db.meetings.filter((m) => m.course_id === c.id).sort((a, b) => a.number - b.number).map((m) => [m.number, m.topic, m.held_on, m.kind, m.scope])]) };
});
R('POST', '/share/preview', (p, q, b) => ({ from: b?.u ? String(b.u).slice(0, 60) : null, courses: parseShare(b).map((r) => ({ name: r.name, schedules: r.schedules.length, meetings: r.meetings.length, status: findCourse(r) ? 'diperbarui' : 'baru' })) }));
R('POST', '/share/import', (p, q, b) => {
  const key = (s) => `${s.day_of_week}|${s.start_time}|${s.end_time}`; let added = 0, updated = 0;
  for (const r of parseShare(b.data)) {
    let c = findCourse(r);
    if (c) { Object.assign(c, { code: r.code ?? c.code, lecturer: r.lecturer ?? c.lecturer, credits: r.credits ?? c.credits, link: r.link ?? c.link }); updated++; }
    else { c = { id: nid(), code: r.code, name: r.name, lecturer: r.lecturer, credits: r.credits, color: r.color || PALETTE[db.courses.length % PALETTE.length], link: r.link }; db.courses.push(c); added++; }
    if (b.replace !== false) {   // jadwal mingguan yang tidak ada di versi baru dibuang (jadwal yang sama dipertahankan, termasuk jadwal pindahannya)
      const keep = new Set(r.schedules.map(key)), gone = db.schedules.filter((s) => s.course_id === c.id && !keep.has(key(s))).map((s) => s.id);
      db.schedules = db.schedules.filter((s) => !gone.includes(s.id)); db.moves = db.moves.filter((m) => !gone.includes(m.schedule_id)); db.modes = db.modes.filter((m) => !gone.includes(m.schedule_id));
    }
    for (const s of r.schedules) { const ex = db.schedules.find((x) => x.course_id === c.id && key(x) === key(s)); if (ex) ex.room = s.room ?? ex.room; else db.schedules.push({ id: nid(), course_id: c.id, ...s }); }
    for (const m of r.meetings) { const ex = db.meetings.find((x) => x.course_id === c.id && x.number === m.number); if (ex) Object.assign(ex, m); else db.meetings.push({ id: nid(), course_id: c.id, ...m }); }
  }
  return { added, updated };
});
// Notifikasi dari server tidak ada di versi lokal
R('GET', '/notifications', () => ({ items: [], unread: 0 }));
R('POST', '/notifications/read-all', () => ({ ok: true }));
// Cadangan
R('GET', '/backup', () => ({ app: 'kultus', version: 1, exported_at: new Date().toISOString(), data: { ...db, files: [] } }));   // isi berkas tidak ikut cadangan
R('POST', '/backup/import', async (p, q, b) => {
  const d = b?.data; if (b?.app !== 'kultus' || !d || !['courses', 'schedules', 'tasks'].every((k) => Array.isArray(d[k]))) fail('Berkas cadangan tidak valid');
  await clearFiles(); db = { ...fresh(), ...d, files: [], user: { ...fresh().user, ...(d.user || {}) } };
});

export async function localApi(path, method = 'GET', body) {
  const [pn, qs] = path.split('?'), q = Object.fromEntries(new URLSearchParams(qs || ''));
  for (const [m, re, f] of routes) {
    const mt = m === method && re.exec(pn); if (!mt) continue;
    const out = await f(mt.groups || {}, q, body || {});
    if (method !== 'GET') save();
    return JSON.parse(JSON.stringify(out ?? { ok: true }));
  }
  return off();
}

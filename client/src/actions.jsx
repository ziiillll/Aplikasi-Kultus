import { sparks, flash } from './fx';
import { useApp } from './ctx';
import { useForm } from './ui';
import { api, uploadRaw } from './api';
import { courseFields, schedFields, taskFields, quoteFields, moveFields } from './forms';
import { toLocalInput } from './util';
import { TaskFiles } from './taskfiles';

const iso = (b) => ({ ...b, due_at: new Date(b.due_at).toISOString() });

// Semua aksi membuat / mengubah / menghapus data, dipakai bersama oleh banyak halaman
export function useActions() {
  const { tree, refresh, toast, openModal } = useApp();
  const openForm = useForm();
  const courses = tree?.courses || [];
  const needCourse = () => { if (!courses.length) { toast('Buat mata kuliah dulu ya', true); location.hash = '#/matkul'; return true; } return false; };
  const safe = (fn) => async (...a) => { try { await fn(...a); } catch (e) { toast(e.message, true); } };
  const del = (msg, path, after) => safe(async () => { if (confirm(msg)) { await api(path, 'DELETE'); after?.(); await refresh(); } });

  return {
    addCourse: () => openForm({ title: 'Mata kuliah baru', fields: courseFields(), onSubmit: (b) => api('/courses', 'POST', b) }),
    addMeetings: (c) => openForm({ title: 'Buat pertemuan', fields: [{ name: 'count', label: 'Jumlah pertemuan', type: 'number', default: 16, attrs: { min: 1, max: 30 } }, { name: 'start_date', label: 'Tanggal pertemuan pertama (boleh dikosongkan)', type: 'date' }, { name: 'exams', label: 'Ujian', type: 'select', default: '1', options: [['1', 'Sertakan UTS (di tengah) dan UAS (pertemuan terakhir)'], ['0', 'Tanpa UTS dan UAS']] }], values: {}, onSubmit: (b) => api(`/courses/${c.id}/meetings/generate`, 'POST', b) }),
    editMeeting: (m) => openForm({ title: 'Pertemuan ' + m.number, fields: [{ name: 'topic', label: 'Topik' }, { name: 'held_on', label: 'Tanggal', type: 'date' }, { name: 'kind', label: 'Jenis', type: 'select', default: 'reguler', options: [['reguler', 'Pertemuan biasa'], ['uts', 'UTS'], ['uas', 'UAS']] }, { name: 'scope', label: 'Cakupan materi / catatan (untuk ujian)', type: 'textarea' }], values: m, onSubmit: (b) => api('/meetings/' + m.id, 'PATCH', b) }),
    delMeeting: (m) => del('Hapus pertemuan ini? Materi dan tugasnya tidak ikut terhapus.', '/meetings/' + m.id)(),
    editCourse: (c) => openForm({ title: 'Ubah mata kuliah', fields: courseFields(), values: c, onSubmit: (b) => api('/courses/' + c.id, 'PATCH', b) }),
    delCourse: (c) => del('Hapus mata kuliah beserta jadwal, tugas, dan materinya?', '/courses/' + c.id, () => { location.hash = '#/matkul'; })(),
    addSched: (courseId, day) => { if (!needCourse()) openForm({ title: 'Jadwal kuliah baru', fields: schedFields(courses), values: { course_id: courseId, day_of_week: day }, onSubmit: (b) => api('/schedules', 'POST', b) }); },
    editSched: (s) => openForm({ title: 'Ubah jadwal', fields: schedFields(courses), values: s, onSubmit: (b) => api('/schedules/' + s.id, 'PATCH', b) }),
    delSched: (s) => del('Hapus jadwal ini?', '/schedules/' + s.id)(),
    addTask: (courseId) => { if (!needCourse()) openForm({ title: 'Tugas baru', fields: taskFields(courses), values: { course_id: courseId }, onSubmit: (b) => api('/assignments', 'POST', iso(b)) }); },
    editTask: (t) => openForm({ title: 'Ubah tugas', fields: taskFields(courses), values: { ...t, due_at: toLocalInput(t.due_at) }, onSubmit: (b) => api('/assignments/' + t.id, 'PATCH', iso(b)) }),
    taskFiles: (t) => openModal(<TaskFiles task={t} />),
    delTask: (t) => del('Hapus tugas ini?', '/assignments/' + t.id)(),
    toggleTask: safe(async (t, el) => {
      const done = t.status !== 'done', r = el.getBoundingClientRect();
      await api('/assignments/' + t.id, 'PATCH', { status: done ? 'done' : 'todo' });
      if (done) {
        flash.id = t.id; setTimeout(() => { flash.id = null; }, 1200);
        sparks(r.left + r.width / 2, r.top + r.height / 2, el.closest('li')?.style.getPropertyValue('--c') || '#2F6BDB');
        toast('Tugas selesai', false, { ms: 6000, actions: [
          ...(t.file_count === 0 ? [{ label: 'Tambah berkas', pri: true, fn: () => openModal(<TaskFiles task={t} />) }] : []),
          { label: 'Urungkan', fn: () => api('/assignments/' + t.id, 'PATCH', { status: 'todo' }).then(refresh).catch((e) => toast(e.message, true)) }] });
      }
      await refresh();
    }),
    delMaterial: (m) => del('Hapus materi ini?', '/materials/' + m.id)(),
    addQuote: () => openForm({ title: 'Kutipan baru', fields: quoteFields(), onSubmit: (b) => api('/inspirations/quote', 'POST', b) }),
    delQuote: (id) => del('Hapus kutipan ini?', '/inspirations/' + id)(),
    // Pindahkan satu kelas (pada tanggal `fromDate`) ke tanggal/jam/ruang lain
    moveClass: (c, fromDate, today, shownDate) => openForm({
      title: `Pindahkan ${c.course}`, fields: moveFields(today),
      values: { to_date: c.moved_from ? shownDate : '', start_time: c.start_time, end_time: c.end_time, room: c.room || '', note: c.note || '' },
      onSubmit: (b) => api(`/schedules/${c.id}/move`, 'PUT', { ...b, from_date: fromDate }),
    }),
    undoMove: safe(async (moveId) => { await api('/class-moves/' + moveId, 'DELETE'); toast('Kelas dikembalikan ke jadwal semula'); await refresh(); }),
  };
}

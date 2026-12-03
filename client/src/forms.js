import { DAYS } from './util';
export const courseFields = () => [
  { name: 'name', label: 'Nama mata kuliah', required: true }, { name: 'code', label: 'Kode' }, { name: 'lecturer', label: 'Dosen' },
  { name: 'link', label: 'Tautan mata kuliah (e-learning, Classroom, Drive, dsb.)', type: 'text', attrs: { placeholder: 'https://...' } },
  { name: 'credits', label: 'SKS', type: 'number', attrs: { min: 1, max: 8 } }, { name: 'color', label: 'Warna', type: 'color', default: '#2F6BDB' }];
const opts = (courses) => courses.map((c) => [c.id, c.name]);
export const schedFields = (courses) => [
  { name: 'course_id', label: 'Mata kuliah', type: 'select', options: opts(courses) },
  { name: 'day_of_week', label: 'Hari', type: 'select', default: 1, options: DAYS.slice(1).map((d, i) => [i + 1, d]) },
  { name: 'start_time', label: 'Mulai', type: 'time', required: true }, { name: 'end_time', label: 'Selesai', type: 'time', required: true }, { name: 'room', label: 'Ruang' },
  { name: 'reminder_minutes', label: 'Ingatkan sebelum kelas', type: 'select', default: 30, options: [[10, '10 menit'], [30, '30 menit'], [60, '1 jam'], [120, '2 jam']] }];
export const taskFields = (courses) => [
  { name: 'course_id', label: 'Mata kuliah', type: 'select', options: opts(courses) }, { name: 'title', label: 'Judul tugas', required: true },
  { name: 'description', label: 'Catatan', type: 'textarea' }, { name: 'due_at', label: 'Tenggat', type: 'datetime-local', required: true },
  { name: 'priority', label: 'Prioritas', type: 'select', default: 'medium', options: [['high', 'Tinggi'], ['medium', 'Sedang'], ['low', 'Rendah']] }];
export const quoteFields = () => [{ name: 'text', label: 'Kutipan', type: 'textarea', required: true }, { name: 'author', label: 'Sumber / penulis' }];
export const moveFields = (minDate) => [
  { name: 'to_date', label: 'Pindah ke tanggal', type: 'date', required: true, attrs: { min: minDate } },
  { name: 'start_time', label: 'Jam mulai baru', type: 'time', required: true }, { name: 'end_time', label: 'Jam selesai baru', type: 'time', required: true },
  { name: 'room', label: 'Ruang baru (kosongkan bila sama)' }, { name: 'note', label: 'Catatan (mis. dosen berhalangan)' }];

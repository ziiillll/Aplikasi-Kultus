export const DAYS = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
export const DAY_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
export const ZONES = { 'Asia/Jakarta': 'WIB (Jakarta)', 'Asia/Makassar': 'WITA (Makassar)', 'Asia/Jayapura': 'WIT (Jayapura)' };
export const TIPS = ['Dosen mengganti jadwal? Tekan Pindah di kelas yang bersangkutan.', 'Pilih Online atau Offline untuk kelas langsung di Beranda.', 'Ketuk hari di deretan tanggal untuk mengintip jadwal beberapa hari ke depan.', 'Unggah materi kuliah ke halaman mata kuliah, biar semuanya rapi.', 'Selesaikan tugas yang tenggatnya paling dekat dulu.'];
export const pct = (v, t) => Math.max(0, Math.min(100, Math.round((v / t) * 100)));
export const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tanpa-nama';
export const shade = (hex, p = 0.22) => { const n = parseInt(String(hex).slice(1), 16) || 0; return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(c * (1 - p)).toString(16).padStart(2, '0')).join(''); };
export const fmtSize = (n) => (n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1) + ' MB');
export const fmtDate = (iso) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
export const toLocalInput = (iso) => { const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
const dayStart = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export function dueText(iso) {
  const d = new Date(iso), diff = Math.round((dayStart(d) - dayStart(new Date())) / 864e5), hm = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':');
  return diff === 0 ? 'hari ini ' + hm : diff === 1 ? 'besok ' + hm : diff === -1 ? 'kemarin ' + hm : diff > 1 && diff < 7 ? DAY_SHORT[d.getDay()] + ' ' + hm : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) + ' ' + hm;
}

// ---- Tanggal (YYYY-MM-DD, dihitung di UTC agar bebas zona waktu perangkat) ----
export const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const utc = (d) => new Date(d + 'T00:00:00Z');
export const dayName = (d) => DAYS[((utc(d).getUTCDay() + 6) % 7) + 1];
export const dayNum = (d) => utc(d).getUTCDate();
export const fmtDay = (d) => utc(d).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
export const fmtDayLong = (d) => utc(d).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
export const fmtShort = (d) => utc(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' });
// Waktu selesai tugas, mis. "12 Nov 14:20"
export const fmtDone = (d) => `${d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} ${d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':')}`;

export function dueIn(iso) {
  const ms = new Date(iso) - new Date(), a = Math.abs(ms);
  const t = a < 36e5 ? Math.max(1, Math.round(a / 6e4)) + ' menit' : a < 864e5 ? Math.round(a / 36e5) + ' jam' : Math.round(a / 864e5) + ' hari';
  return ms < 0 ? 'lewat ' + t : t + ' lagi';
}

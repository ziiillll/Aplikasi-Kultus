import { useEffect } from 'react';
import { api } from './api';
import { useApp } from './ctx';

// Pengingat tanpa server: dicek tiap menit selama aplikasi terbuka (tenggat H-3, H-1, 3 jam; kelas sesuai menit pengingatnya).
const SEEN = 'kultus:notified', ON = 'kultus:notif-on', LEVELS = [72, 24, 3];
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* abaikan */ } };
const WORDS = { 72: 'tenggat dalam 3 hari', 24: 'tenggat dalam 24 jam', 3: 'tenggat kurang dari 3 jam' };

async function pending() {
  const now = Date.now(), seen = read(SEEN, {}), out = [];
  const [tasks, dash] = await Promise.all([api('/assignments'), api('/dashboard')]);
  for (const t of tasks) {
    if (t.status === 'done') continue;
    const h = (Date.parse(t.due_at) - now) / 36e5; if (h <= 0) continue;
    const lv = LEVELS.filter((x) => h <= x).pop(); if (!lv) continue;
    const key = `t${t.id}|${t.due_at}|${lv}`; if (!seen[key]) out.push({ key, title: 'Pengingat tugas', body: `${t.title} (${t.course}): ${WORDS[lv]}` });
  }
  for (const c of dash.classes) {
    const mins = (new Date(`${dash.date}T${c.start_time}:00`) - now) / 6e4, key = `c${c.id}|${dash.date}|${c.start_time}`;
    if (mins >= 0 && mins <= c.reminder_minutes && !seen[key]) out.push({ key, title: 'Kelas segera mulai', body: `${c.course} pukul ${c.start_time}${c.room ? ` di ${c.room}` : ''}` });
  }
  const keep = Object.fromEntries(Object.entries(seen).filter(([, ts]) => now - ts < 14 * 864e5));
  out.forEach((o) => { keep[o.key] = now; }); write(SEEN, keep);
  return out;
}

export function useReminders() {
  const { toast } = useApp();
  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const items = await pending(); if (!alive || !items.length) return;
        if (document.hidden && read(ON, false) && Notification.permission === 'granted') {
          const reg = await navigator.serviceWorker.ready;
          items.forEach((i) => reg.showNotification(i.title, { body: i.body, icon: '/icon-192.png', tag: i.key, data: { url: '#/home' } }));
        } else toast(items[0].body + (items.length > 1 ? ` (+${items.length - 1} pengingat lain)` : ''), false, { ms: 9000 });
      } catch { /* abaikan */ }
    };
    tick(); const id = setInterval(tick, 60000), vis = () => { if (!document.hidden) tick(); };
    document.addEventListener('visibilitychange', vis);
    return () => { alive = false; clearInterval(id); document.removeEventListener('visibilitychange', vis); };
  }, [toast]);
}

export function PengingatCard() {
  const { toast } = useApp();
  const supported = typeof Notification !== 'undefined', on = supported && read(ON, false) && Notification.permission === 'granted';
  const enable = async () => {
    if (!supported) return toast('Browser ini belum mendukung notifikasi', true);
    if ((await Notification.requestPermission()) !== 'granted') return toast('Izin notifikasi ditolak. Ubah di pengaturan browser.', true);
    write(ON, true); toast('Notifikasi perangkat aktif'); location.reload();
  };
  return <section className="card backup"><h2>Pengingat</h2>
    <p className="sub">KulTus mengingatkan tenggat tugas (3 hari, 1 hari, dan 3 jam sebelumnya) serta kelas yang segera mulai. Pengingat muncul selama aplikasi terbuka, termasuk saat berada di tab atau jendela lain. Kalau aplikasi benar-benar ditutup, pengingat belum bisa muncul, jadi cek bagian Tenggat di Beranda.</p>
    <div className="backup-act">{on ? <span className="mini">Notifikasi perangkat aktif</span> : <button className="btn" onClick={enable}>Aktifkan notifikasi perangkat</button>}</div></section>;
}

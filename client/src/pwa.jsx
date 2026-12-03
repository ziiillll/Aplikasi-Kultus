import { useEffect, useState } from 'react';

const KEY = 'kultus-install-dismissed';
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
const dismissed = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };

export function OfflineBar() {
  const [off, setOff] = useState(!navigator.onLine);
  useEffect(() => {
    const a = () => setOff(true), b = () => setOff(false);
    addEventListener('offline', a); addEventListener('online', b);
    return () => { removeEventListener('offline', a); removeEventListener('online', b); };
  }, []);
  return off ? <div className="offline-bar" role="status">Kamu sedang offline. Yang tampil adalah salinan terakhir, dan perubahan belum bisa disimpan.</div> : null;
}

export function InstallBar() {
  const [ev, setEv] = useState(null), [hide, setHide] = useState(dismissed() || standalone());
  useEffect(() => {
    const h = (e) => { e.preventDefault(); setEv(e); }, d = () => setHide(true);
    addEventListener('beforeinstallprompt', h); addEventListener('appinstalled', d);
    return () => { removeEventListener('beforeinstallprompt', h); removeEventListener('appinstalled', d); };
  }, []);
  const close = () => { try { localStorage.setItem(KEY, '1'); } catch { /* abaikan */ } setHide(true); };
  if (hide || (!ev && !isIos())) return null;
  return <div className="install-bar" role="region" aria-label="Pasang aplikasi">
    <div><b>Pasang KulTus di ponselmu</b><small>{ev ? 'Buka dari layar utama tanpa bilah browser, dan tetap bisa dilihat saat offline.' : 'Di Safari, ketuk tombol Bagikan lalu pilih Tambah ke Layar Utama.'}</small></div>
    {ev && <button className="btn sm" onClick={async () => { ev.prompt(); await ev.userChoice; setEv(null); setHide(true); }}>Pasang</button>}
    <button className="ib" aria-label="Tutup" onClick={close}>×</button>
  </div>;
}

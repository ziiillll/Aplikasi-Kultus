import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { api } from './api';
import { useApp } from './ctx';
import { encode, decode } from './sharecode';

// Kartu "Bagikan jadwal" (di Profil) dan jendela pratinjau impor (dari link #/impor/... atau dari berkas)
export function Bagikan() {
  const { tree, toast, openModal } = useApp();
  const courses = tree?.courses || [];
  const [off, setOff] = useState([]), [qr, setQr] = useState(null);
  const ids = courses.filter((c) => !off.includes(c.id)).map((c) => c.id);
  const build = async () => { if (!ids.length) throw new Error('Pilih minimal satu mata kuliah'); const p = await api('/share/export?ids=' + ids.join(',')); const code = await encode(p); return { p, code, url: `${location.origin}${location.pathname}#/impor/${code}` }; };
  const run = (fn) => async () => { try { await fn(); } catch (e) { toast(e.message, true); } };
  const copy = run(async () => { const { url } = await build(); await navigator.clipboard.writeText(url); toast('Link jadwal disalin'); });
  const share = run(async () => { const { url } = await build(); await navigator.share({ title: 'Jadwal kuliah KulTus', text: 'Impor jadwal kuliahku di KulTus', url }); });
  const file = run(async () => { const { p } = await build(), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'kultus-jadwal', version: 1, data: p }, null, 2)], { type: 'application/json' })); a.download = 'jadwal-kultus.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
  const showQr = run(async () => { const { url } = await build(); if (url.length > 1200) throw new Error('Jadwal terlalu besar untuk QR. Pakai link atau berkas.'); setQr(await QRCode.toDataURL(url, { margin: 1, width: 280, errorCorrectionLevel: 'L' })); });
  const pick = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const j = JSON.parse(await f.text()); openModal(<ImporModal data={j.data || j} />); } catch { toast('Berkas jadwal tidak valid', true); } };
  return <section className="card backup"><h2>Bagikan jadwal</h2>
    <p className="sub">Kirim mata kuliah, jadwal mingguan, dan pertemuan ke teman sekelas. Tugas pribadimu tidak ikut terkirim.</p>
    {courses.length ? <div className="share-list">{courses.map((c) => <label key={c.id}><input type="checkbox" checked={!off.includes(c.id)} onChange={() => setOff(off.includes(c.id) ? off.filter((x) => x !== c.id) : [...off, c.id])} /> {c.name}</label>)}</div> : <p className="sub">Belum ada mata kuliah untuk dibagikan.</p>}
    <div className="backup-act"><button className="btn" onClick={copy} disabled={!courses.length}>Salin link</button>
      {navigator.share && <button className="btn ghost" onClick={share} disabled={!courses.length}>Bagikan…</button>}
      <button className="btn ghost" onClick={file} disabled={!courses.length}>Unduh berkas</button><button className="btn ghost" onClick={showQr} disabled={!courses.length}>Tampilkan QR</button>
      <label className="btn ghost">Impor dari berkas<input type="file" accept="application/json,.json" hidden onChange={pick} /></label></div>
    {qr && <div className="qr"><img src={qr} alt="Kode QR jadwal" width="220" height="220" /><button className="btn ghost sm" onClick={() => setQr(null)}>Tutup</button></div>}
  </section>;
}

export function ImporModal({ code, data }) {
  const { refresh, closeModal, toast } = useApp();
  const [p, setP] = useState(null), [pre, setPre] = useState(null), [err, setErr] = useState(null), [replace, setReplace] = useState(true);
  useEffect(() => { (async () => { try { const d = data || await decode(code); setP(d); setPre(await api('/share/preview', 'POST', d)); } catch (e) { setErr('Jadwal yang dibagikan tidak valid atau rusak.'); } })(); }, [code, data]);
  const done = () => { closeModal(); location.hash = '#/home'; };
  const go = async () => { try { const r = await api('/share/import', 'POST', { data: p, replace }); await refresh(); toast(`${r.added} mata kuliah baru, ${r.updated} diperbarui`); done(); } catch (e) { toast(e.message, true); } };
  return <div className="impor"><h2>Impor jadwal</h2>
    {err ? <p className="sub">{err}</p> : !pre ? <p className="sub">Membaca jadwal…</p> : <>
      <p className="sub">{pre.from ? `Dibagikan oleh ${pre.from}. ` : ''}Periksa dulu sebelum menambahkannya ke jadwalmu.</p>
      <ul className="impor-list">{pre.courses.map((c, i) => <li key={i}><b>{c.name}</b><span className="sub">{c.schedules} jadwal · {c.meetings} pertemuan</span><span className={'mini' + (c.status === 'baru' ? '' : ' upd')}>{c.status}</span></li>)}</ul>
      <label className="impor-opt"><input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} /> Ganti jadwal mingguan mata kuliah yang sudah ada dengan versi ini</label>
      <p className="sub">Tugas, warna, dan data pribadimu tidak diubah.</p></>}
    <div className="backup-act"><button className="btn" onClick={go} disabled={!pre}>Impor ke jadwalku</button><button className="btn ghost" onClick={done}>Batal</button></div></div>;
}

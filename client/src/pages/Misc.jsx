import { Backup } from '../backup';
import { Bagikan } from '../bagikan';
import { PengingatCard } from '../reminders';
import { useState } from 'react';
import { useApp, useLoad } from '../ctx';
import { api } from '../api';
import { Tiger, Tile, Icon } from '../art';
import { Sec, Empty, PageHead, Loading } from '../ui';
import { ZONES } from '../util';

export function Profil() {
  const { user, setUser, toast, reloadMe, setPicked, canSwitch, switchView } = useApp();
  const [f, setF] = useState({ name: user.name, birth_year: user.birth_year ?? '', university: user.university || '', semester: user.semester ?? '', instagram: user.instagram, linkedin: user.linkedin, github: user.github });
  const bind = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  const submit = async (e) => { e.preventDefault(); try { setUser(await api('/auth/settings', 'PATCH', f)); toast('Profil tersimpan'); } catch (err) { toast(err.message, true); } };
  const logout = async () => { await api('/auth/logout', 'POST'); navigator.serviceWorker?.controller?.postMessage('clear'); setPicked(null); await reloadMe(); location.hash = '#/home'; };
  const info = [user.university || 'Universitas belum diisi', user.semester ? `Semester ${user.semester}` : 'Semester belum diisi', user.birth_year ? `Lahir ${user.birth_year}` : null].filter(Boolean).join(' · ');
  return <>
    <PageHead title="Profil" sub={user.email} />
    <div className="card" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}><Tiger size={72} /><div><p className="disp" style={{ fontSize: '1.3rem' }}>{user.name}</p><p className="sub">{info}</p></div></div>
    <form onSubmit={submit} style={{ marginTop: '1.3rem' }}><Sec title="Data diri" /><div className="card">
      <label className="field"><span className="lbl">Nama</span><input className="fld" required {...bind('name')} /></label>
      <div className="row2">
        <label className="field"><span className="lbl">Tahun lahir</span><input className="fld" type="number" min="1940" max={new Date().getFullYear()} placeholder="mis. 2004" {...bind('birth_year')} /></label>
        <label className="field"><span className="lbl">Semester sekarang</span><select className="fld" {...bind('semester')}><option value="">Belum diisi</option>{Array.from({ length: 14 }, (_, i) => <option key={i + 1} value={i + 1}>Semester {i + 1}</option>)}</select></label></div>
      <label className="field"><span className="lbl">Universitas</span><input className="fld" maxLength={120} placeholder="mis. Universitas Indonesia" {...bind('university')} /></label>
      <Sec title="Tautan sosial" />
      {[['instagram', 'Instagram'], ['linkedin', 'LinkedIn'], ['github', 'GitHub']].map(([k, l]) => <div key={k} className="sorow"><span style={{ color: 'var(--gold-ink)' }}><Icon name={k} size={22} /></span><input className="fld" aria-label={l} placeholder={`${l}: username atau alamat profil`} {...bind(k)} /></div>)}
      <button className="btn mint" style={{ marginTop: '.4rem' }}>Simpan profil</button></div></form>
    <PengingatCard />
    <Bagikan />
    <Backup />
  </>;
}

import { OfflineBar, InstallBar } from './pwa.jsx';
import { ImporModal } from './bagikan.jsx';
import { useReminders } from './reminders.jsx';
import { useEffect } from 'react';
import { useApp, useRoute } from './ctx';
import { useActions } from './actions';
import { Tiger, Tile, Icon, PageBackdrop } from './art';
import { Modal, Toast, Loading } from './ui';
import Home from './pages/Home';
import { Jadwal, Tugas, Matkul } from './pages/Lists';
import { Profil } from './pages/Misc';

const PAGES = { home: Home, jadwal: Jadwal, tugas: Tugas, matkul: Matkul, profil: Profil };
const NC = { home: '#2F6BDB', jadwal: '#1F8FE0', tugas: '#168A5C', matkul: '#D98A1E', profil: '#1E8FA5' };
const NAV = [['home', 'Beranda'], ['jadwal', 'Jadwal'], ['tugas', 'Tugas'], ['matkul', 'Matkul'], ['profil', 'Profil']];

export default function App() {
  const { user } = useApp();
  if (user === undefined) return <Loading />;   // data ada di perangkat: langsung masuk, tanpa login
  return <><Shell /><Modal /><Toast /><InstallBar /></>;
}

function Shell() {
  const { route, param } = useRoute(), { user, tree, closeModal, openModal, readOnly, canSwitch, switchView } = useApp(), A = useActions();
  const nav = NAV;
  const r = PAGES[route] ? route : 'home', Page = PAGES[r];
  useEffect(() => { closeModal(); }, [route, param, closeModal]);
  useEffect(() => { if (route === 'impor' && param) openModal(<ImporModal code={param} />); }, [route, param]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { document.title = `${NAV.find(([k]) => k === r)[1]} · KulTus`; }, [r]);
  useReminders();
  if (!tree) return <Loading />;

  const badge = (k) => (k === 'tugas' && tree.tasks.late ? tree.tasks.late : 0);
  const pickNew = (fn) => () => { closeModal(); fn(); };
  const newMenu = () => openModal(<div><h2>Buat baru</h2><div className="menugrid">
    {[['tugas', 'Tugas baru', () => A.addTask()], ['jadwal', 'Jadwal kuliah', () => A.addSched()], ['matkul', 'Mata kuliah', A.addCourse], ['inspirasi', 'Kutipan', A.addQuote]]
      .map(([t, l, fn]) => <button key={l} className="mi" onClick={pickNew(fn)}><Tile name={t} size={36} />{l}</button>)}</div></div>);

  return <div className="app">
    <PageBackdrop />
    <nav className="rail" aria-label="Navigasi utama"><a className="brand" href="#/home"><Tiger size={44} />KulTus</a>
      <div className="navlist"><span className="nav-ind" style={{ '--nc': NC[r], transform: `translateY(${Math.max(0, nav.findIndex(([k]) => k === r)) * 38}px)` }} />{nav.map(([k, l]) => <a key={k} className={'nav' + (r === k ? ' on' : '')} href={`#/${k}`} title={l}><Tile name={k} size={36} />{l}{badge(k) > 0 && <span className="cnt">{badge(k)}</span>}</a>)}</div></nav>
    <div className="colw">
      <header className="hud"><a className="brand-m" href="#/home"><Tiger size={38} /><span>KulTus</span></a><span className="grow" />
        <button className="btn sm" onClick={newMenu} aria-label="Buat baru">+<span className="lab"> Baru</span></button></header>
      <main className={'page' + (r === 'home' ? ' wide' : '')}><OfflineBar /><Page param={param} /></main></div>
    <nav className="tabs" aria-label="Navigasi bawah">{[['home', 'Beranda'], ['jadwal', 'Jadwal'], ['tugas', 'Tugas'], ['matkul', 'Matkul'], ['profil', 'Profil']].map(([k, l]) => <a key={k} className={'tab' + (r === k ? ' on' : '')} href={`#/${k}`}><Tile name={k} size={30} />{l}</a>)}</nav>
  </div>;
}

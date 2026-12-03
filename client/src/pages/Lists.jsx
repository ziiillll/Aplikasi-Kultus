import { useState, useRef } from 'react';
import { useApp, useLoad } from '../ctx';
import { api, uploadRaw, MAX_MB } from '../api';
import { useActions } from '../actions';
import { Tiger, Tile, CTile, ExtTile, Icon } from '../art';
import { Sec, AddBtn, Empty, PageHead, Loading, Ops, IconBtn } from '../ui';
import { ClassRow, TaskList } from '../cards';
import { Pertemuan } from '../pertemuan';
import { FileViewer, canPreview } from '../viewer';
import { DAYS, fmtSize, fmtDate } from '../util';

export function Jadwal({ param }) {
  const A = useActions(), { readOnly } = useApp();
  const { data: all } = useLoad(() => api('/schedules'), []);
  if (!all) return <Loading />;
  const todayN = ((new Date().getDay() + 6) % 7) + 1, sel = Number(param) || todayN, list = all.filter((s) => s.day_of_week === sel);
  return <>
    <PageHead title="Jadwal kuliah" sub={`${all.length} sesi per minggu`}>{!readOnly && <AddBtn onClick={() => A.addSched(undefined, sel)}>Jadwal</AddBtn>}</PageHead>
    <div className="pills">{[1, 2, 3, 4, 5, 6, 7].map((d) => <a key={d} className={'pill' + (d === sel ? ' on' : '')} href={`#/jadwal/${d}`}>{DAYS[d].slice(0, 3)}{d === todayN ? ' •' : ''}<small>{all.filter((s) => s.day_of_week === d).length}</small></a>)}</div>
    {list.length ? <ul className="stack">{list.map((s) => <ClassRow key={s.id} s={s} manage={!readOnly} onEdit={() => A.editSched(s)} onDelete={() => A.delSched(s)} />)}</ul>
      : <Empty art={<Tiger mood="happy" size={66} />} action={readOnly ? undefined : <AddBtn onClick={() => A.addSched(undefined, sel)}>Jadwal</AddBtn>}>Tidak ada kelas hari {DAYS[sel]}. Nikmati waktu luangmu.</Empty>}
  </>;
}

export function Tugas({ param }) {
  const A = useActions(), { tree, readOnly } = useApp();
  const { data: all } = useLoad(() => api('/assignments'), []);
  const [q, setQ] = useState(''), [cf, setCf] = useState('');
  if (!all) return <Loading />;
  const T = tree.tasks, FIL = { todo: ['Belum selesai', T.todo], late: ['Terlambat', T.late], done: ['Selesai', T.done], all: ['Semua', all.length] }, sel = FIL[param] ? param : 'todo', now = new Date();
  const list = all.filter((t) => (sel === 'done' ? t.status === 'done' : sel === 'late' ? t.status !== 'done' && new Date(t.due_at) < now : sel === 'todo' ? t.status !== 'done' : true));
  const when = (t) => new Date(t.completed_at || t.due_at);

  // ---- Riwayat tugas selesai: ringkasan, pencarian, dan pengelompokan per bulan ----
  let history = null;
  if (sel === 'done') {
    const onTime = list.filter((t) => t.completed_at && new Date(t.completed_at) <= new Date(t.due_at)).length;
    const month = list.filter((t) => when(t).getFullYear() === now.getFullYear() && when(t).getMonth() === now.getMonth()).length;
    const courses = [...new Set(list.map((t) => t.course))].sort();
    const needle = q.trim().toLowerCase();
    const shown = list.filter((t) => (!cf || t.course === cf) && (!needle || `${t.title} ${t.description || ''} ${t.course}`.toLowerCase().includes(needle))).sort((x, y) => when(y) - when(x));
    const groups = [];
    for (const t of shown) {
      const d = when(t), key = `${d.getFullYear()}-${d.getMonth()}`;
      let g = groups[groups.length - 1];
      if (!g || g.key !== key) { g = { key, label: d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }), items: [] }; groups.push(g); }
      g.items.push(t);
    }
    history = <>
      {list.length > 0 && <div className="done-stats">
        <div className="dstat"><b>{list.length}</b><span>Tugas selesai</span></div>
        <div className="dstat"><b>{Math.round((onTime / list.length) * 100)}%</b><span>Tepat waktu</span></div>
        <div className="dstat"><b>{month}</b><span>Bulan ini</span></div></div>}
      {list.length > 3 && <div className="dfilters">
        <input className="fld" type="search" placeholder="Cari tugas selesai…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari tugas selesai" />
        {courses.length > 1 && <select className="fld" value={cf} onChange={(e) => setCf(e.target.value)} aria-label="Filter mata kuliah"><option value="">Semua mata kuliah</option>{courses.map((c) => <option key={c} value={c}>{c}</option>)}</select>}</div>}
      {groups.map((g) => <section key={g.key}><h3 className="grp">{g.label}<small>{g.items.length}</small></h3><TaskList list={g.items} A={A} /></section>)}
      {list.length > 0 && !shown.length && <Empty art={<Tiger mood="happy" size={66} />}>Tidak ada tugas selesai yang cocok dengan pencarianmu.</Empty>}</>;
  }
  return <>
    <PageHead title="Tugas" sub={sel === 'done' ? 'Riwayat tugas yang sudah selesai, tersimpan rapi' : readOnly ? 'Daftar tugas beserta tenggatnya' : 'Centang tugas yang sudah selesai'}>{!readOnly && <AddBtn onClick={() => A.addTask()}>Tugas</AddBtn>}</PageHead>
    <div className="pills">{Object.entries(FIL).map(([k, [l, n]]) => <a key={k} className={'pill' + (k === sel ? ' on' : '')} href={`#/tugas/${k}`}>{l}<small>{n}</small></a>)}</div>
    {sel === 'done' ? (list.length ? history : <Empty art={<Tiger mood="happy" size={66} />}>Belum ada tugas yang selesai. Riwayat muncul setelah ada tugas selesai.</Empty>)
      : list.length ? <TaskList list={list} A={A} /> : <Empty art={<Tiger mood="cheer" size={66} />}>Tidak ada tugas di sini.</Empty>}
  </>;
}

export function Matkul({ param }) { return param ? <MatkulDetail id={param} /> : <MatkulList />; }

function MatkulList() {
  const A = useActions(), { tree, user, readOnly } = useApp();
  const { data: tasks } = useLoad(() => api('/assignments'), []);
  const cs = tree.courses;
  return <>
    <PageHead title="Mata kuliah" sub={`${cs.length} mata kuliah${user.semester ? ` · Semester ${user.semester}` : ' semester ini'}`}>{!readOnly && <AddBtn onClick={A.addCourse}>Mata kuliah</AddBtn>}</PageHead>
    {cs.length ? <div className="grid2">{cs.map((c) => <a key={c.id} className="card course" href={`#/matkul/${c.id}`}><CTile color={c.color} size={52} /><div style={{ minWidth: 0 }}>
      <p className="ttl">{c.name}</p><p className="sub">{[c.code, c.lecturer, c.credits ? c.credits + ' SKS' : ''].filter(Boolean).join(' · ') || 'Belum ada keterangan'}</p>
      <div className="meta"><span className="mini">{c.materials.length} materi</span>{c.link && <span className="mini">ada tautan</span>}<span className="mini">{tasks ? tasks.filter((t) => t.course_id === c.id && t.status !== 'done').length : '–'} tugas aktif</span></div></div></a>)}</div>
      : <Empty art={<Tile name="matkul" size={44} />} action={readOnly ? undefined : <AddBtn onClick={A.addCourse}>Mata kuliah</AddBtn>}>{readOnly ? 'Admin belum menambahkan mata kuliah.' : 'Belum ada mata kuliah. Mulai dari sini, lalu catat jadwal, tugas, dan materinya.'}</Empty>}
  </>;
}

function MatkulDetail({ id }) {
  const A = useActions(), { tree, toast, refresh, readOnly, openModal } = useApp(), [over, setOver] = useState(false), input = useRef();
  const { data } = useLoad(() => Promise.all([api(`/courses/${id}/materials`), api('/schedules'), api('/assignments'), api(`/courses/${id}/meetings`)]), [id]);
  const c = tree.courses.find((x) => x.id == id);
  if (!c) return <><PageHead title="Tidak ditemukan" /><Empty art={<Tiger mood="worried" size={66} />} action={<a className="btn sm" href="#/matkul">Kembali</a>}>Mata kuliah ini sudah dihapus.</Empty></>;
  if (!data) return <Loading />;
  const [mats, scheds, tasks, meets] = data, mine = scheds.filter((s) => s.course_id == id), mt = tasks.filter((t) => t.course_id == id);
  const upload = async (files) => {
    let ok = 0, fail = 0;
    for (const f of files) { try { await uploadRaw(`/courses/${id}/materials`, f); ok++; } catch (e) { fail++; toast(`${f.name}: ${e.message}`, true); } }
    if (ok && !fail) toast(`${ok} berkas terunggah`);
    await refresh();
  };
  return <>
    <div className="page-head"><div style={{ display: 'flex', gap: '.9rem', alignItems: 'center' }}><CTile color={c.color} size={60} /><div><h1>{c.name}</h1>
      <div className="props"><span className="mini">{c.code || 'tanpa kode'}</span><span className="mini">{c.lecturer || 'dosen belum dicatat'}</span><span className="mini">{c.credits || '–'} SKS</span></div>
      {c.link ? <a className="btn sm" style={{ marginTop: '.6rem' }} href={c.link} target="_blank" rel="noopener noreferrer">Buka mata kuliah <Icon name="link" size={14} /></a>
        : !readOnly && <button className="btn ghost sm" style={{ marginTop: '.6rem' }} onClick={() => A.editCourse(c)}>+ Tambah tautan mata kuliah</button>}</div></div>
      {!readOnly && <Ops onEdit={() => A.editCourse(c)} onDelete={() => A.delCourse(c)} />}</div>
    <Sec title="Jadwal">{!readOnly && <AddBtn onClick={() => A.addSched(c.id)}>Jadwal</AddBtn>}</Sec>
    {mine.length ? <ul className="stack">{mine.map((s) => <li key={s.id} className="cls"><div className="time"><b>{s.start_time}</b><span>{s.end_time}</span></div><div className="body"><p className="ttl">{DAYS[s.day_of_week]}</p><p className="sub">{s.room || 'Ruang belum dicatat'}</p></div>{!readOnly && <Ops onEdit={() => A.editSched(s)} onDelete={() => A.delSched(s)} />}</li>)}</ul> : <Empty art={<Tile name="jadwal" size={38} />}>Belum ada jadwal untuk mata kuliah ini.</Empty>}
    <Pertemuan c={c} A={A} readOnly={readOnly} meetings={meets} mats={mats} tasks={mt} />
    <Sec title="Tugas">{!readOnly && <AddBtn onClick={() => A.addTask(c.id)}>Tugas</AddBtn>}</Sec>
    {mt.length ? <TaskList list={mt} A={A} /> : <Empty art={<Tile name="tugas" size={38} />}>Belum ada tugas.</Empty>}
    <Sec title={`Materi (${mats.length})`} />
    {mats.length > 0 && <ul className="stack">{mats.map((m) => <li key={m.id} className="card file" style={{ padding: '.6rem .85rem' }}><ExtTile name={m.name} /><div className="body"><a href={`/api/materials/${m.id}/file`} target="_blank" rel="noopener">{m.name}</a><p className="sub">{fmtSize(m.size)} · {fmtDate(m.created_at)}</p></div>{canPreview(m.name) && <button className="btn ghost sm" onClick={() => openModal(<FileViewer wide url={`/api/materials/${m.id}/file`} name={m.name} />)}>Lihat</button>}{!readOnly && <IconBtn icon="trash" label="Hapus materi" bad onClick={() => A.delMaterial(m)} />}</li>)}</ul>}
    {!readOnly && <div className={'drop' + (over ? ' over' : '')} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); upload([...e.dataTransfer.files]); }}>
      <span className="upic"><Icon name="upload" size={22} /></span>
      <div>Seret berkas ke sini, atau <label>pilih berkas<input ref={input} type="file" multiple hidden accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.md,.csv,.zip,.png,.jpg,.jpeg" onChange={(e) => { upload([...e.target.files]); e.target.value = ''; }} /></label>
        <p className="sub">PDF, Word, PowerPoint, Excel, teks, ZIP, gambar · maks. {MAX_MB} MB</p></div></div>}
  </>;
}

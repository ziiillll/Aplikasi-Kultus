import { UjianStrip } from '../pertemuan';
import { useState } from 'react';
import { useApp, useLoad } from '../ctx';
import { api } from '../api';
import { useActions } from '../actions';
import { Tiger, Tile, Icon } from '../art';
import { Sec, AddBtn, Empty, Loading } from '../ui';
import { ClassRow, TaskList } from '../cards';
import { TIPS, addDays, dayName, fmtDay } from '../util';

export default function Home() {
  const { user, toast, readOnly, tree } = useApp();
  const A = useActions();
  const [shuffle, setShuffle] = useState(0), [tip, setTip] = useState(''), [bump, setBump] = useState(0), [modes, setModes] = useState({});
  const [date, setDate] = useState(null); // date null = hari ini
  const { data: d } = useLoad(() => api(`/dashboard?n=${shuffle}${date ? `&date=${date}` : ''}`), [shuffle, date]);
  if (!d) return <Loading />;

  const today = d.today, shown = d.date, isToday = shown === today;
  const active = d.urgent.length + d.overdue.length;
  const mood = d.overdue.length ? 'worried' : active === 0 ? 'cheer' : 'happy';
  const todayN = isToday ? d.classes.length : null;
  const readMsg = `Jadwal bersama dikelola ${user.ownerName}. ${todayN ? `Hari ini ada ${todayN} kelas` : 'Hari ini tidak ada kelas'}${active ? ` dan ${active} tugas aktif.` : ', dan belum ada tugas mendesak.'}`;
  const msg = tip || (readOnly ? readMsg : d.overdue.length ? `Ada ${d.overdue.length} tugas yang lewat tenggat.`
    : todayN ? `Hari ini ada ${todayN} kelas dan ${active} tugas aktif.` : active ? `Tidak ada kelas hari ini. Waktu bagus untuk mencicil ${active} tugas.` : 'Tidak ada kelas atau tugas mendesak. Tambah tugas atau materi baru kalau ada.');
  const q = d.inspire.quote;
  const nowHM = new Date().toTimeString().slice(0, 5), next = isToday ? d.classes.find((c) => c.start_time > nowHM) : null;

  const tomorrow = addDays(today, 1), days = Array.from({ length: 7 }, (_, i) => addDays(today, i)); // 7 hari ke depan, tiap hari muncul sekali
  const hasMove = (x) => d.moves.some((m) => m.to_date === x || m.from_date === x);
  const pick = (x) => setDate(x === today ? null : x);
  const label = isToday ? 'Kelas hari ini' : shown === tomorrow ? 'Kelas besok' : `Kelas hari ${dayName(shown)}`;

  // Pilihan online/offline: tampil langsung berubah, lalu disimpan ke server (per tanggal)
  const key = (c) => `${c.id}:${shown}`;
  const setMode = async (c, mode) => {
    setModes((m) => ({ ...m, [key(c)]: mode }));
    try { await api(`/schedules/${c.id}/mode`, 'PUT', { mode, date: shown }); toast(`${c.course}: kelas ${mode}`); }
    catch (e) { setModes((m) => { const n = { ...m }; delete n[key(c)]; return n; }); toast(e.message, true); }
  };

  return <>
    <section className="hero">
      <button key={bump} className={'mascot' + (bump ? ' bump' : '')} onClick={() => { setBump((b) => b + 1); }} aria-label="Ajak Maung bicara"><span className="mascot-float"><Tiger mood={mood} size={128} /></span></button>
      <div className="hero-body"><h1>{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</h1><p className="msg">{msg}</p>
        {next && <div className="next"><span className="next-l">Kelas berikutnya</span><b>{next.course}</b><span className="mono">{next.start_time} · {next.mode === 'online' ? 'Online' : next.room || 'Ruang belum dicatat'}</span></div>}</div>
    </section>

    <div className="home-grid"><div className="home-col">
    <UjianStrip />
    <Sec title={label}><a className="btn ghost sm" href="#/jadwal">Lihat jadwal</a></Sec>
    <div className="daystrip" role="group" aria-label="Pilih hari">
      <div className="days">{days.map((x) => <button key={x} className={'day' + (x === shown ? ' on' : '') + (x === today ? ' now' : '')} onClick={() => pick(x)} aria-pressed={x === shown}>
        <small>{x === today ? 'Hari ini' : x === tomorrow ? 'Besok' : '\u00A0'}</small><b>{dayName(x).slice(0, 3)}</b>{hasMove(x) && <i className="mvdot" title="Ada jadwal pindahan" />}</button>)}</div>
    </div>
    {!isToday && <p className="sub dayhint">{dayName(shown)} · <button className="linkbtn" onClick={() => setDate(null)}>kembali ke hari ini</button></p>}
    {d.classes.length ? <ul className="stack">{d.classes.map((c) => <ClassRow key={c.id + ':' + (c.move_id || 0)} s={c} mode={modes[key(c)] ?? c.mode} onMode={(m) => setMode(c, m)}
      onMove={() => A.moveClass(c, c.moved_from || shown, today, shown)} onUndo={c.move_id ? () => A.undoMove(c.move_id) : undefined} />)}</ul>
      : <Empty art={<Tiger mood="cheer" size={66} />}>{isToday ? 'Tidak ada kelas hari ini.' : `Tidak ada kelas pada hari ${dayName(shown)}.`}</Empty>}

    <Sec title="Jadwal pindahan" />
    {d.moves.length ? <ul className="stack">{d.moves.map((m) => <li key={m.id} className={'card mv' + (m.to_date === today || m.from_date === today ? ' today' : '')}>
      <span className="mdot" style={{ background: m.color }} />
      <div className="body"><p className="ttl">{m.course}{m.to_date === today && <span className="tag-moved">Hari ini</span>}</p>
        <p className="mvline"><span className="from">{fmtDay(m.from_date)} · {m.old_start}–{m.old_end}</span><Icon name="chevr" size={14} /><span className="to">{fmtDay(m.to_date)} · {m.start_time}–{m.end_time}{m.room ? ` · ${m.room}` : ''}</span></p>
        {m.note && <p className="sub">{m.note}</p>}</div>
      <button className="btn ghost sm" onClick={() => pick(m.to_date)} title="Lihat harinya">Lihat</button>
      <button className="btn ghost sm" onClick={() => A.undoMove(m.id)} title="Kembalikan ke jadwal semula"><Icon name="undo" size={14} /></button></li>)}</ul>
      : <Empty art={<Tile name="jadwal" size={38} />}>{readOnly ? 'Belum ada kelas yang dipindah.' : <>Belum ada kelas yang dipindah. Kalau jadwal berubah, tekan <b>Pindah</b> di kelas yang bersangkutan.</>}</Empty>}

    </div><div className="home-col">
    <Sec title="Tugas aktif">{!readOnly && <AddBtn onClick={() => A.addTask()}>Tugas</AddBtn>}</Sec>
    {active ? <TaskList list={[...d.overdue, ...d.urgent]} A={A} manage={false} /> : <Empty art={<Tiger mood="cheer" size={66} />}>Belum ada tugas untuk seminggu ke depan.</Empty>}
    {tree?.tasks?.done > 0 && <p className="done-link"><a className="btn ghost sm" href="#/tugas/done">Lihat riwayat tugas selesai ({tree.tasks.done})</a></p>}
    </div></div>
    {q && q.text && <p className="quote-foot">“{q.text}”{q.author ? ` — ${q.author}` : ''}</p>}
  </>;
}

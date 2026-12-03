import { useApp } from './ctx';
import { flash } from './fx';
import { CTile, Icon } from './art';
import { Ops, IconBtn } from './ui';
import { dueText, dayName, fmtDone, dueIn } from './util';

// Pilihan Online / Offline untuk kelas hari ini
export function Seg({ value, onChange }) {
  return <div className="seg" role="group" aria-label="Mode kelas hari ini">
    <button className={'offline' + (value === 'offline' ? ' on' : '')} aria-pressed={value === 'offline'} onClick={() => onChange('offline')}><Icon name="building" size={15} />Offline</button>
    <button className={'online' + (value === 'online' ? ' on' : '')} aria-pressed={value === 'online'} onClick={() => onChange('online')}><Icon name="video" size={15} />Online</button></div>;
}
// Penanda mode kelas untuk pengunjung (tidak bisa diubah)
export function ModeBadge({ value }) {
  return <span className={'seg-ro ' + value}><Icon name={value === 'online' ? 'video' : 'building'} size={15} />{value === 'online' ? 'Online' : 'Offline'}</span>;
}
export function ClassRow({ s, manage, mode, onMode, onEdit, onDelete, onMove, onUndo }) {
  const { readOnly } = useApp();
  const online = mode === 'online', moved = !!s.moved_from;
  return <li style={{ '--c': /^#[0-9a-fA-F]{6}$/.test(s.color) ? s.color : '#2F6BDB' }} className={'cls' + (online ? ' is-online' : '') + (moved ? ' is-moved' : '')}><div className="time"><b>{s.start_time}</b><span>{s.end_time}</span></div><CTile color={s.color} size={40} />
    <div className="body"><p className="ttl">{s.course}{moved && <span className="tag-moved">Pindahan</span>}</p>
      <p className="sub">{online ? 'Kelas online' : s.room || 'Ruang belum dicatat'}{manage && !readOnly && ` · ingatkan ${s.reminder_minutes} menit sebelumnya`}{moved && ` · asalnya hari ${dayName(s.moved_from)}`}{s.note ? ` · ${s.note}` : ''}</p></div>
    <div className="acts">    {!manage && s.link && <a className="btn ghost sm" href={s.link} target="_blank" rel="noopener noreferrer" title="Buka halaman mata kuliah">Buka matkul <Icon name="link" size={14} /></a>}
      {onMove && !readOnly && <button className="btn ghost sm" onClick={onMove} title="Pindahkan ke hari atau jam lain"><Icon name="move" size={14} />{moved ? 'Ubah' : 'Pindah'}</button>}
      {onUndo && !readOnly && <button className="btn ghost sm" onClick={onUndo} title="Kembalikan ke jadwal semula"><Icon name="undo" size={14} />Kembalikan</button>}
      {onMode && (readOnly ? <ModeBadge value={mode} /> : <Seg value={mode} onChange={onMode} />)}{manage && !readOnly && <Ops onEdit={onEdit} onDelete={onDelete} />}</div></li>;
}
export function TaskRow({ t, A, manage }) {
  const { readOnly } = useApp();
  const done = t.status === 'done', due = new Date(t.due_at), late = !done && due < new Date(), soon = !done && !late && due - new Date() < 864e5;
  const doneAt = done && t.completed_at ? new Date(t.completed_at) : null, wasLate = doneAt && doneAt > due, lateDays = wasLate ? Math.max(1, Math.ceil((doneAt - due) / 864e5)) : 0;
  return <li style={{ '--c': /^#[0-9a-fA-F]{6}$/.test(t.color) ? t.color : '#2F6BDB' }} className={'task ' + (done ? 'done' : late ? 'late' : '') + (flash.id === t.id ? ' just' : '')}>
    {readOnly ? <span className={'chk static' + (done ? ' on' : '')} role="img" aria-label={done ? 'Selesai' : 'Belum selesai'}><Icon name="check" size={18} sw={4} /></span>
      : <button className={'chk' + (done ? ' on' : '')} onClick={(e) => A.toggleTask(t, e.currentTarget)} aria-label={`${done ? 'Buka kembali' : 'Selesaikan'}: ${t.title}`}><Icon name="check" size={18} sw={4} /></button>}
    <div className="body"><p className="ttl">{t.title}</p><p className="sub"><span className="mdot" style={{ background: t.color }} />{t.course} · <span className={late ? 'late-t' : soon ? 'soon-t' : ''}>{doneAt ? `selesai ${fmtDone(doneAt)}` : dueText(t.due_at)}</span>{!done && <b className="cd">{dueIn(t.due_at)}</b>}{t.description ? ' · ' + t.description : ''}</p></div>
    {late && <span className="tag-late">Terlambat</span>}{t.file_count > 0 && <button className="tag-file" onClick={() => A.taskFiles(t)} title="Buka berkas tugas"><Icon name="clip" size={13} />{t.file_count} berkas</button>}{doneAt && (wasLate ? <span className="tag-late">Telat {lateDays} hari</span> : <span className="tag-ok">Tepat waktu</span>)}{t.priority === 'high' && !done && <span className="tag-hi">Prioritas</span>}
    {manage && !readOnly && <Ops onEdit={() => A.editTask(t)} onDelete={() => A.delTask(t)} extra={<IconBtn icon="clip" label="Berkas tugas" onClick={() => A.taskFiles(t)} />} />}</li>;
}
export const TaskList = ({ list, A, manage = true }) => <ul className="stack">{list.map((t) => <TaskRow key={t.id} t={t} A={A} manage={manage} />)}</ul>;
export const Footer = () => null;   // tautan sosial & tombol mode ganda dipindah: mode ada di header dan menu Lainnya

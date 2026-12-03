import { api } from './api';
import { useApp, useLoad } from './ctx';
import { Tile } from './art';
import { Sec, AddBtn, Empty, Ops } from './ui';
import { fmtDay } from './util';

const KIND = { uts: 'UTS', uas: 'UAS' };
const days = (d) => Math.round((Date.parse(d) - Date.parse(new Date().toLocaleDateString('sv-SE'))) / 864e5);
const cd = (d) => { const n = days(d); return n < 0 ? null : n === 0 ? 'hari ini' : n === 1 ? 'besok' : `${n} hari lagi`; };
const dueShort = (iso) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

export function Pertemuan({ c, A, readOnly, meetings, mats, tasks }) {
  const { refresh, toast } = useApp();
  const today = new Date().toISOString().slice(0, 10);
  const nowId = meetings.find((m) => m.held_on && m.held_on >= today)?.id;
  const put = async (kind, id, mid) => { try { await api(`/${kind}/${id}/meeting`, 'PUT', { meeting_id: mid || null }); await refresh(); } catch (e) { toast(e.message, true); } };
  const pick = (kind, id, value) => !readOnly && <select className="fld mt-pick" aria-label="Pertemuan" value={value || ''} onChange={(e) => put(kind, id, e.target.value)}>
    <option value="">Belum dikelompokkan</option>{meetings.map((m) => <option key={m.id} value={m.id}>Pertemuan {m.number}</option>)}</select>;
  const items = (ms, ts) => <>
    {ms.map((m) => <div key={'m' + m.id} className="mt-item"><a href={`/api/materials/${m.id}/file`} target="_blank" rel="noopener">{m.name}</a>{pick('materials', m.id, m.meeting_id)}</div>)}
    {ts.map((t) => <div key={'t' + t.id} className="mt-item"><span><span className={t.status === 'done' ? 'mt-done' : ''}>{t.title}</span> <small className="sub">tugas · {dueShort(t.due_at)}</small></span>
      <span className="mt-act">{(!readOnly || t.file_count > 0) && <button className="btn ghost sm" onClick={() => A.taskFiles(t)}>{t.file_count ? `Berkas (${t.file_count})` : '+ Berkas'}</button>}{pick('assignments', t.id, t.meeting_id)}</span></div>)}</>;
  const loose = { m: mats.filter((x) => !x.meeting_id), t: tasks.filter((x) => !x.meeting_id) };
  return <>
    <Sec title="Pertemuan">{!readOnly && (meetings.length ? <AddBtn onClick={() => api(`/courses/${c.id}/meetings`, 'POST').then(refresh)}>Pertemuan</AddBtn> : <AddBtn onClick={() => A.addMeetings(c)}>Buat pertemuan</AddBtn>)}</Sec>
    {meetings.length === 0 ? <Empty art={<Tile name="matkul" size={38} />}>Belum ada pertemuan. Buat 16 pertemuan sekaligus, lalu kelompokkan materi dan tugasnya.</Empty>
      : <div className="stack" style={{ '--c': c.color }}>
        {meetings.map((m) => {
          const ms = mats.filter((x) => x.meeting_id === m.id), ts = tasks.filter((x) => x.meeting_id === m.id);
          return <details key={m.id} className={'mt' + (m.kind !== 'reguler' ? ' exam' : '') + (m.id === nowId ? ' now' : '')} open={m.id === nowId || (m.kind !== 'reguler' && ms.length + ts.length > 0)}>
            <summary><span className="mt-n">{KIND[m.kind] || m.number}</span>
              <span className="mt-t"><b>Pertemuan {m.number}{KIND[m.kind] ? ` · ${KIND[m.kind]}` : ''}</b><small className="sub">{m.topic || 'Topik belum diisi'}</small></span>
              {m.held_on && <span className="mini">{fmtDay(m.held_on)}</span>}{m.kind !== 'reguler' && m.held_on && cd(m.held_on) && <span className="cd">{cd(m.held_on)}</span>}<span className="mini">{ms.length} materi</span><span className="mini">{ts.length} tugas</span></summary>
            <div className="mt-body">{m.kind !== 'reguler' && <p className="mt-scope"><b>Cakupan:</b> {m.scope || 'belum diisi'}</p>}{ms.length + ts.length ? items(ms, ts) : <p className="sub">Belum ada materi atau tugas di pertemuan ini.</p>}
              {!readOnly && <Ops onEdit={() => A.editMeeting(m)} onDelete={() => A.delMeeting(m)} />}</div></details>;
        })}
        {loose.m.length + loose.t.length > 0 && <details className="mt"><summary><span className="mt-n">·</span><span className="mt-t"><b>Belum dikelompokkan</b><small className="sub">Materi dan tugas tanpa pertemuan</small></span><span className="mini">{loose.m.length + loose.t.length} item</span></summary><div className="mt-body">{items(loose.m, loose.t)}</div></details>}
      </div>}
  </>;
}

// Ujian terdekat di Beranda
export function UjianStrip() {
  const { data } = useLoad(() => api('/exams?from=' + new Date().toLocaleDateString('sv-SE')), []);
  if (!data?.length) return null;
  return <div className="exams">{data.slice(0, 3).map((e) => <a key={e.id} className="exam-chip" href={`#/matkul/${e.course_id}`} style={{ '--c': e.color }}>
    <b>{KIND[e.kind]}</b><span>{e.course}</span><small>{fmtDay(e.held_on)} · {cd(e.held_on)}</small></a>)}</div>;
}

import { useEffect, useRef, useState } from 'react';
import { useApp } from './ctx';
import { api, uploadRaw, MAX_MB } from './api';
import { ExtTile, Icon } from './art';
import { IconBtn } from './ui';
import { fmtSize, fmtDate } from './util';
import { FileViewer, canPreview } from './viewer';

const EXP = [[7, '7 hari'], [30, '30 hari'], [90, '90 hari'], [0, 'Tanpa batas']];

export const TASK_ACCEPT = '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.md,.csv,.zip,.rar,.7z,.png,.jpg,.jpeg,.webp,.py,.java,.js,.c,.cpp,.sql,.html';

export function TaskFiles({ task }) {
  const { toast, refresh, closeModal, openModal, readOnly } = useApp();
  const [files, setFiles] = useState(null), [over, setOver] = useState(false), [busy, setBusy] = useState(false), input = useRef();
  const load = () => api(`/assignments/${task.id}/files`).then(setFiles).catch((e) => { toast(e.message, true); setFiles([]); });
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const upload = async (list) => {
    setBusy(true); let ok = 0;
    for (const f of list) { try { await uploadRaw(`/assignments/${task.id}/files`, f); ok++; } catch (e) { toast(`${f.name}: ${e.message}`, true); } }
    if (ok) toast(`${ok} berkas tersimpan`);
    await load(); await refresh(); setBusy(false);
  };
  const remove = async (f) => {
    if (!window.confirm(`Hapus berkas "${f.name}"?`)) return;
    try { await api('/assignment-files/' + f.id, 'DELETE'); toast('Berkas dihapus'); await load(); await refresh(); } catch (e) { toast(e.message, true); }
  };

  return <div>
    <h2>Berkas tugas</h2>
    <p className="sub" style={{ marginBottom: '.8rem' }}>{task.title} · {task.course}. {readOnly ? 'Berkas hasil pengerjaan yang diunggah admin.' : 'Simpan hasil pengerjaanmu di sini.'}</p>
    {files === null ? <p className="sub">Memuat…</p> : files.length === 0 ? <p className="sub" style={{ margin: '0 0 .8rem' }}>Belum ada berkas untuk tugas ini.</p>
      : <ul className="stack" style={{ marginBottom: '.9rem' }}>{files.map((f) => <li key={f.id} className="card file" style={{ padding: '.6rem .85rem' }}>
        <ExtTile name={f.name} /><div className="body"><a href={`/api/assignment-files/${f.id}/file`} target="_blank" rel="noopener">{f.name}</a><p className="sub">{fmtSize(f.size)} · {fmtDate(f.created_at)}</p></div>
        {canPreview(f.name) && <button className="btn ghost sm" onClick={() => openModal(<FileViewer wide url={`/api/assignment-files/${f.id}/file`} name={f.name} onBack={() => openModal(<TaskFiles task={task} />)} />)}>Lihat</button>}
        {!readOnly && <IconBtn icon="trash" label="Hapus berkas" bad onClick={() => remove(f)} />}</li>)}</ul>}
    {!readOnly && <>
    <div className={'drop' + (over ? ' over' : '')} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); upload([...e.dataTransfer.files]); }}>
      <span className="upic"><Icon name="upload" size={22} /></span>
      <div>Seret berkas ke sini, atau <label>pilih berkas<input ref={input} type="file" multiple hidden accept={TASK_ACCEPT} onChange={(e) => { upload([...e.target.files]); e.target.value = ''; }} /></label>
        <p className="sub">{busy ? 'Mengunggah…' : `Maks. ${MAX_MB} MB per berkas, hingga 10 berkas per tugas`}</p></div></div>
    </>}
    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}><button className="btn ghost" onClick={closeModal}>Tutup</button></div>
  </div>;
}

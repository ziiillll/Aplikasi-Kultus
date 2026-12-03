import { useState, useEffect } from 'react';
import { useApp } from './ctx';
import { Icon, Tiger } from './art';
import { pct } from './util';

export function Modal() {
  const { modal, closeModal } = useApp();
  if (!modal) return null;
  return <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && closeModal()}><div className={'sheet' + (modal?.props?.wide ? ' wide' : '')} role="dialog" aria-modal="true">{modal}</div></div>;
}
export function Toast() {
  const { toastState: t, pauseToast, resumeToast, hideToast } = useApp();
  return <div id="toast" role="status" aria-live="polite">{t && <div key={t.id} className={'toast' + (t.bad ? ' err' : '')} onMouseEnter={pauseToast} onMouseLeave={resumeToast}>
    <span>{t.msg}</span>{t.actions?.map((a) => <button key={a.label} className={'toast-act' + (a.pri ? ' pri' : '')} onClick={() => { hideToast(); a.fn(); }}>{a.label}</button>)}</div>}</div>;
}
// Bilah progres: animasi dari nilai sebelumnya berkat transisi CSS
export function Bar({ value, max, cls = '' }) {
  const [w, setW] = useState(0), p = pct(value, max);
  useEffect(() => { const f = requestAnimationFrame(() => setW(p)); return () => cancelAnimationFrame(f); }, [p]);
  return <div className={'bar ' + cls}><i style={{ width: w + '%' }} /></div>;
}
export const Sec = ({ title, children }) => <div className="sec"><h2>{title}</h2>{children}</div>;
export const AddBtn = ({ onClick, children }) => <button className="btn sm" onClick={onClick}>+ {children}</button>;
export const Empty = ({ art, children, action }) => <div className="empty">{art}<div style={{ flex: 1 }}>{children}</div>{action}</div>;
export const PageHead = ({ title, sub, children }) => <div className="page-head"><div><h1>{title}</h1>{sub && <p className="sub">{sub}</p>}</div>{children}</div>;
export const IconBtn = ({ icon, label, onClick, bad }) => <button className={'ib' + (bad ? ' bad' : '')} onClick={onClick} aria-label={label} title={label}><Icon name={icon} size={16} /></button>;
export const Ops = ({ onEdit, onDelete, extra }) => <span className="opsr">{extra}<IconBtn icon="edit" label="Ubah" onClick={onEdit} /><IconBtn icon="trash" label="Hapus" onClick={onDelete} bad /></span>;
export const Loading = () => <div className="boot"><div className="mascot-float"><Tiger size={90} /></div></div>;

// Formulir di dalam dialog; nilai disimpan sebagai state React
export function FormModal({ title, fields, values, onSubmit }) {
  const { closeModal, toast, refresh } = useApp();
  const [v, setV] = useState(() => Object.fromEntries(fields.map((f) => [f.name, values?.[f.name] ?? f.default ?? (f.type === 'select' ? f.options[0]?.[0] : '')])));
  const [busy, setBusy] = useState(false);
  const set = (n, x) => setV((o) => ({ ...o, [n]: x }));
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await onSubmit(v); closeModal(); toast('Tersimpan'); await refresh(); } catch (err) { toast(err.message, true); setBusy(false); }
  };
  return <form onSubmit={submit}><h2>{title}</h2>
    {fields.map((f, i) => <label className="field" key={f.name}><span className="lbl">{f.label}</span>
      {f.type === 'select' ? <select className="fld" value={v[f.name]} onChange={(e) => set(f.name, e.target.value)} required>{f.options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        : f.type === 'textarea' ? <textarea className="fld" rows="3" value={v[f.name]} required={f.required} onChange={(e) => set(f.name, e.target.value)} />
        : f.type === 'file' ? <input className="fld" type="file" accept={f.accept} required={f.required} onChange={(e) => set(f.name, e.target.files[0])} />
        : <input className="fld" type={f.type || 'text'} value={v[f.name]} required={f.required} autoFocus={i === 0} {...(f.attrs || {})} style={f.type === 'color' ? { height: '2.9rem', padding: '.25rem' } : undefined} onChange={(e) => set(f.name, e.target.value)} />}
    </label>)}
    <div style={{ display: 'flex', gap: '.6rem', marginTop: '1rem' }}><button className="btn mint" disabled={busy}>Simpan</button><button type="button" className="btn ghost" onClick={closeModal}>Batal</button></div></form>;
}
export const useForm = () => { const { openModal } = useApp(); return (cfg) => openModal(<FormModal {...cfg} />); };

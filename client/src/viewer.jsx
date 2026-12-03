import { useEffect, useState } from 'react';
import { useApp } from './ctx';

// Pratinjau berkas langsung di web (tanpa mengunduh): PDF, gambar, teks/kode, CSV, Word (.docx), Excel (.xlsx), dan teks PowerPoint (.pptx).
// Semua diolah di browser pengguna; isi dokumen tidak dikirim ke layanan pihak ketiga.
const IMG = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif']);
const TEXT = new Set(['txt', 'md', 'py', 'java', 'js', 'c', 'cpp', 'sql', 'html']);
const OFFICE = new Set(['docx', 'xlsx', 'pptx']);
const MAX_OFFICE = 15 * 1024 * 1024;
export const extOf = (n) => String(n).split('.').pop().toLowerCase();
export const canPreview = (name) => { const e = extOf(name); return e === 'pdf' || e === 'csv' || IMG.has(e) || TEXT.has(e) || OFFICE.has(e); };
export const dlUrl = (url) => url + (url.includes('?') ? '&' : '?') + 'dl=1';

const dec = (u8) => new TextDecoder().decode(u8);
const xml = (u8) => new DOMParser().parseFromString(dec(u8), 'application/xml');
const colIdx = (ref) => { let n = 0; for (const ch of ref.replace(/[^A-Z]/gi, '').toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };

// ---- CSV sederhana (mendukung tanda kutip) ----
function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length && rows.length < 501; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',' || c === ';' || c === '\t') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return [{ name: 'Data', rows }];
}

// ---- Excel (.xlsx) dibaca langsung dari arsip zip-nya ----
async function parseXlsx(buf) {
  const { unzipSync } = await import('fflate');
  const z = unzipSync(new Uint8Array(buf), { filter: (f) => /^xl\/(workbook\.xml|sharedStrings\.xml|_rels\/workbook\.xml\.rels|worksheets\/[^/]+\.xml)$/.test(f.name) && f.originalSize < 40e6 });
  const shared = z['xl/sharedStrings.xml'] ? [...xml(z['xl/sharedStrings.xml']).getElementsByTagName('si')].map((si) => si.textContent) : [];
  const rels = {}; if (z['xl/_rels/workbook.xml.rels']) for (const r of xml(z['xl/_rels/workbook.xml.rels']).getElementsByTagName('Relationship')) rels[r.getAttribute('Id')] = r.getAttribute('Target');
  const wb = z['xl/workbook.xml'] ? [...xml(z['xl/workbook.xml']).getElementsByTagName('sheet')] : [];
  const out = [];
  for (const sh of wb.slice(0, 8)) {
    const target = rels[sh.getAttribute('r:id')] || ''; const path = target.startsWith('/') ? target.slice(1) : 'xl/' + target;
    if (!z[path]) continue;
    const rows = [];
    for (const row of [...xml(z[path]).getElementsByTagName('row')].slice(0, 500)) {
      const cells = [];
      for (const c of row.getElementsByTagName('c')) {
        const i = colIdx(c.getAttribute('r') || ''); if (i < 0 || i > 40) continue;
        const t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0]?.textContent ?? '';
        cells[i] = t === 's' ? shared[Number(v)] ?? '' : t === 'inlineStr' ? c.textContent : t === 'b' ? (v === '1' ? 'TRUE' : 'FALSE') : v;
      }
      rows.push(Array.from(cells, (x) => x ?? ''));
    }
    out.push({ name: sh.getAttribute('name') || 'Sheet', rows });
  }
  return out;
}

// ---- PowerPoint (.pptx): hanya teks pada tiap slide ----
async function parsePptx(buf) {
  const { unzipSync } = await import('fflate');
  const z = unzipSync(new Uint8Array(buf), { filter: (f) => /^ppt\/slides\/slide\d+\.xml$/.test(f.name) && f.originalSize < 20e6 });
  return Object.keys(z).sort((a, b) => parseInt(a.match(/(\d+)\.xml/)[1]) - parseInt(b.match(/(\d+)\.xml/)[1])).slice(0, 100).map((k, i) => ({
    n: i + 1, lines: [...xml(z[k]).getElementsByTagName('a:p')].map((p) => [...p.getElementsByTagName('a:t')].map((t) => t.textContent).join('')).filter((t) => t.trim()),
  }));
}

function Table({ sheets }) {
  const [i, setI] = useState(0), sh = sheets[i];
  if (!sh) return <p className="sub">Lembar kerja kosong.</p>;
  const cols = Math.min(40, Math.max(0, ...sh.rows.map((r) => r.length)));
  return <div>
    {sheets.length > 1 && <div className="pills" style={{ marginBottom: '.6rem' }}>{sheets.map((s, k) => <button key={k} className={'pill' + (k === i ? ' on' : '')} onClick={() => setI(k)}>{s.name}</button>)}</div>}
    <div className="vw-table"><table><tbody>{sh.rows.map((r, ri) => <tr key={ri}>{Array.from({ length: cols }, (_, ci) => ri === 0 ? <th key={ci}>{r[ci] ?? ''}</th> : <td key={ci}>{r[ci] ?? ''}</td>)}</tr>)}</tbody></table></div>
    {sh.rows.length >= 500 && <p className="sub">Hanya 500 baris pertama yang ditampilkan.</p>}</div>;
}

export function FileViewer({ url, name, onBack }) {
  const { closeModal } = useApp(), ext = extOf(name);
  const [st, setSt] = useState({ kind: null, data: null, err: '' });
  useEffect(() => {
    let dead = false; const set = (v) => !dead && setSt(v);
    (async () => {
      try {
        if (ext === 'pdf' || IMG.has(ext)) return set({ kind: ext === 'pdf' ? 'pdf' : 'img' });
        const r = await fetch(url, { credentials: 'same-origin' }); if (!r.ok) throw new Error('Berkas tidak bisa dimuat');
        if (TEXT.has(ext)) return set({ kind: 'text', data: (await r.text()).slice(0, 400000) });
        if (ext === 'csv') return set({ kind: 'sheets', data: parseCsv((await r.text()).slice(0, 2e6)) });
        const buf = await r.arrayBuffer(); if (buf.byteLength > MAX_OFFICE) throw new Error('Berkas terlalu besar untuk pratinjau (maks. 15 MB). Silakan unduh.');
        if (ext === 'docx') { const mammoth = (await import('mammoth/mammoth.browser.js')).default; return set({ kind: 'docx', data: (await mammoth.convertToHtml({ arrayBuffer: buf })).value }); }
        if (ext === 'xlsx') return set({ kind: 'sheets', data: await parseXlsx(buf) });
        if (ext === 'pptx') return set({ kind: 'slides', data: await parsePptx(buf) });
        throw new Error('Pratinjau belum tersedia untuk tipe berkas ini');
      } catch (e) { set({ kind: 'err', err: e.message || 'Pratinjau gagal. Silakan unduh berkas.' }); }
    })();
    return () => { dead = true; };
  }, [url, ext]);

  const body = !st.kind ? <p className="sub">Memuat pratinjau…</p>
    : st.kind === 'pdf' ? <><iframe className="vw-frame" src={url} title={name} /><p className="sub">Jika PDF tidak tampil di ponselmu, gunakan <b>Tab baru</b> atau <b>Unduh</b>.</p></>
    : st.kind === 'img' ? <img className="vw-img" src={url} alt={name} />
    : st.kind === 'text' ? <pre className="vw-pre">{st.data}</pre>
    : st.kind === 'docx' ? <iframe className="vw-frame" title={name} sandbox="" srcDoc={`<!doctype html><meta charset="utf-8"><style>body{font:15px/1.6 system-ui,sans-serif;margin:18px;color:#1a1a1a}img{max-width:100%}table{border-collapse:collapse}td,th{border:1px solid #bbb;padding:4px 8px}</style>${st.data || '<p>(Dokumen kosong)</p>'}`} />
    : st.kind === 'sheets' ? <Table sheets={st.data} />
    : st.kind === 'slides' ? <div><p className="sub">Hanya teks yang ditampilkan; gambar dan tata letak slide tidak ikut. Unduh untuk melihat tampilan aslinya.</p>
        {st.data.map((s) => <section key={s.n} className="vw-slide"><b>Slide {s.n}</b>{s.lines.length ? s.lines.map((l, i) => <p key={i}>{l}</p>) : <p className="sub">(tanpa teks)</p>}</section>)}</div>
    : <div><p className="sub">{st.err}</p></div>;

  return <div className="vw">
    <div className="vw-head"><h2 title={name}>{name}</h2>
      <div className="vw-acts"><a className="btn ghost sm" href={url} target="_blank" rel="noopener noreferrer">Tab baru</a><a className="btn sm" href={dlUrl(url)}>Unduh</a>
        <button className="btn ghost sm" onClick={onBack || closeModal}>{onBack ? 'Kembali' : 'Tutup'}</button></div></div>
    {body}</div>;
}

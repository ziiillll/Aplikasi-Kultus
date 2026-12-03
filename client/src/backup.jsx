import { api } from './api';
import { useApp } from './ctx';

// Cadangan data: unduh sebagai berkas .json, pulihkan dari berkas yang sama (data ada di perangkat ini saja)
export function Backup() {
  const { toast } = useApp();
  const down = async () => {
    const d = await api('/backup'), a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })); a.download = `kultus-cadangan-${d.exported_at.slice(0, 10)}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast('Cadangan diunduh');
  };
  const up = async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    if (!window.confirm('Pulihkan dari cadangan ini? Semua data di perangkat ini akan diganti, termasuk berkas yang tersimpan.')) return;
    try { await api('/backup/import', 'POST', JSON.parse(await f.text())); location.reload(); } catch (err) { toast(err instanceof SyntaxError ? 'Berkas cadangan tidak valid' : err.message, true); }
  };
  return <section className="card backup"><h2>Cadangan data</h2>
    <p className="sub">Jadwal dan tugasmu disimpan di perangkat ini saja. Unduh cadangan secara berkala, supaya aman kalau ganti ponsel atau data browser terhapus. Isi berkas materi dan tugas tidak ikut cadangan, jadi simpan salinannya di tempat lain.</p>
    <div className="backup-act"><button className="btn" onClick={down}>Unduh cadangan</button>
      <label className="btn ghost">Pulihkan dari berkas<input type="file" accept="application/json,.json" hidden onChange={up} /></label></div></section>;
}

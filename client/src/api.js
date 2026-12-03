import { localApi, localUpload } from './localapi';

// Semua data ada di perangkat (lihat localapi.js); tidak ada server.
export const api = (path, method = 'GET', body) => localApi(path, method, body);
export let MAX_MB = 20;                       // diperbarui dari tree (lihat ctx.refresh)
export const setMaxMb = (v) => { if (v > 0) MAX_MB = v; };
export async function uploadRaw(path, file) {
  if (!file || !file.size) throw new Error('Pilih berkas terlebih dahulu');
  if (file.size > MAX_MB * 1024 * 1024) throw new Error(`Ukuran berkas maksimal ${MAX_MB} MB`);
  return localUpload(path, file);
}

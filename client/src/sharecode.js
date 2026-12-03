// Mengubah data jadwal menjadi kode pendek untuk link: JSON -> deflate -> base64url. Awalan "z" = terkompresi, "r" = mentah.
const toB64u = (u8) => { let s = ''; for (const b of u8) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const fromB64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const pipe = async (u8, stream) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(stream)).arrayBuffer());
export async function encode(obj) {
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  return typeof CompressionStream === 'undefined' ? 'r' + toB64u(raw) : 'z' + toB64u(await pipe(raw, new CompressionStream('deflate-raw')));
}
export async function decode(code) {
  const u8 = fromB64u(String(code).slice(1));
  const raw = code[0] === 'z' ? await pipe(u8, new DecompressionStream('deflate-raw')) : code[0] === 'r' ? u8 : (() => { throw new Error('kode tidak dikenal'); })();
  return JSON.parse(new TextDecoder().decode(raw));
}

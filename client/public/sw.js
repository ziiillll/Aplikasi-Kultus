// Service worker KulTus: cache untuk offline, berkas lokal dari IndexedDB, dan membuka aplikasi saat notifikasi diketuk
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow('/' + (event.notification.data.url || '')));
});

// ---- Berkas lokal: isi berkas ada di IndexedDB 'kultus-files', dilayani lewat alamat /api/.../file agar tampilan tidak perlu diubah ----
const idbOpen = () => new Promise((res, rej) => { const r = indexedDB.open('kultus-files', 1); r.onupgradeneeded = () => r.result.createObjectStore('blobs'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
async function idbFile(id) {
  try {
    const d = await idbOpen(), rec = await new Promise((res, rej) => { const q = d.transaction('blobs').objectStore('blobs').get(id); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
    if (!rec) return new Response(JSON.stringify({ error: 'Berkas tidak ditemukan' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
    return new Response(rec.blob, { headers: { 'Content-Type': rec.type || 'application/octet-stream', 'Content-Disposition': "inline; filename*=UTF-8''" + encodeURIComponent(rec.name), 'Cache-Control': 'no-store' } });
  } catch { return new Response('Gagal membaca berkas', { status: 500 }); }
}
// ---- Offline: cangkang aplikasi, aset ber-hash, dan salinan terakhir data (JSON) ----
const SHELL = 'kultus-shell-v1', API = 'kultus-api-v1', ASSETS = 'kultus-assets-v1';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(['/', '/manifest.json', '/icon-192.png', '/icon.svg'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => ![SHELL, API, ASSETS].includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'clear') caches.delete(API); });   // dikirim saat keluar akun
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const fm = /^\/api\/(materials|assignment-files)\/(\d+)\/file$/.exec(url.pathname);
  if (fm) return e.respondWith(idbFile(Number(fm[2])));   // berkas milik pengguna: dibaca dari penyimpanan perangkat
  if (req.mode === 'navigate') {   // halaman: utamakan jaringan, cadangan dari cache
    return e.respondWith(fetch(req).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(SHELL).then((c) => c.put('/', cp)); } return r; }).catch(() => caches.match('/')));
  }
  if (url.pathname.startsWith('/assets/') || /\.(woff2?|png|svg)$/.test(url.pathname)) {   // aset: cache dulu
    return e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(ASSETS).then((c) => c.put(req, cp)); } return r; })));
  }
  if (url.pathname.startsWith('/api/')) {   // data: utamakan jaringan; hanya JSON yang disalin (berkas tidak)
    e.respondWith(fetch(req).then((r) => { if (r.ok && (r.headers.get('content-type') || '').includes('application/json')) { const cp = r.clone(); caches.open(API).then((c) => c.put(req, cp)); } return r; })
      .catch(() => caches.match(req).then((hit) => hit || new Response(JSON.stringify({ error: 'Sedang offline' }), { status: 503, headers: { 'Content-Type': 'application/json' } }))));
  }
});

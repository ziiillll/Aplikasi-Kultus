# KulTus

Jadwal kuliah, tugas, pertemuan, dan materi untuk mahasiswa. Aplikasi web (PWA) tanpa server dan tanpa akun:
semua data tersimpan di perangkat (localStorage untuk data, IndexedDB untuk berkas).

## Menjalankan

```bash
npm install
npm run dev        # pengembangan
npm run build      # hasil di dist/
npm run preview    # mencoba hasil build
```

## Deploy (situs statis, gratis)

Folder `dist/` adalah situs statis. Tanpa pengaturan server, tanpa database, tanpa variabel lingkungan.

- **Vercel / Netlify / Cloudflare Pages:** hubungkan repo, perintah build `npm run build`, folder output `dist`. Berkas `vercel.json` dan `client/public/_headers` sudah mengatur agar `sw.js` tidak di-cache lama.
- **GitHub Pages:** pakai domain sendiri atau repo bernama `<user>.github.io` (alamat dasar harus `/`). Untuk subfolder, `start_url` di `client/public/manifest.json` dan scope service worker perlu disesuaikan.

HTTPS wajib untuk pemasangan sebagai aplikasi dan service worker (semua layanan di atas sudah HTTPS).

## Catatan

- Data hanya ada di perangkat. Pengguna perlu mengunduh cadangan dari halaman Profil secara berkala. Isi berkas tidak ikut cadangan.
- Pengingat berjalan selama aplikasi terbuka (tidak ada server yang mengirim notifikasi saat aplikasi ditutup).
- Bagikan jadwal ke teman lewat link, QR, atau berkas dari halaman Profil.

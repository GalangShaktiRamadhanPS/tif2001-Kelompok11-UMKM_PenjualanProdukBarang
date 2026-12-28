# Deployment Otomatis (CD) — LokalKarya Kediri

Dokumen ini adalah konfigurasi T6 untuk Peran 3 (DevOps & QA): pipeline
Continuous Deployment yang menerbitkan aplikasi ke hosting publik gratis
setiap kode masuk ke cabang `main`, tanpa unggah manual.

## Alur deployment

1. Perubahan digabungkan ke `main` melalui pull request yang lulus CI.
2. Workflow `.github/workflows/cd.yml` berjalan otomatis pada push ke `main`.
3. Workflow menjalankan lint, test backend, test frontend, dan build
   frontend terlebih dahulu. Jika ada yang gagal, deployment tidak dipicu.
4. Setelah verifikasi lulus, workflow memanggil deploy hook Vercel untuk
   backend dan deploy hook Vercel untuk frontend.
5. Vercel mengambil kode terbaru dari `main` dan menerbitkan
   versi terbaru ke URL publik masing-masing.

Alamat deploy hook disimpan sebagai GitHub Secrets
(`VERCEL_BACKEND_DEPLOY_HOOK_URL` dan
`VERCEL_FRONTEND_DEPLOY_HOOK_URL`), tidak ditulis di
file workflow maupun repositori. Jika secret belum dikonfigurasi, langkah
deployment dilewati dengan pesan yang jelas dan workflow tetap hijau,
sehingga pipeline dapat digabungkan sebelum akun hosting siap.

## Konfigurasi hosting

### Backend di Vercel

- Proyek Vercel: `localkarya-kediri-api`
- Root directory: `backend`
- Framework preset: Express
- URL publik: https://localkarya-kediri-api.vercel.app
- Variabel environment yang diisi di dashboard Vercel:
  `JWT_SECRET` (nilai acak baru), `ADMIN_NAME`, `ADMIN_EMAIL`,
  `ADMIN_PASSWORD` (diganti dari contoh demo), `CORS_ORIGIN` dan
  `FRONTEND_URL` berisi domain frontend Vercel, serta
  `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`,
  `CLOUDINARY_API_SECRET`, dan `CLOUDINARY_UPLOAD_FOLDER`.

### Frontend di Vercel

- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- URL publik: https://tif2001-kelompok11-umkm-penjualan-p.vercel.app
- Variabel environment yang diisi di dashboard Vercel:
  `VITE_API_URL` berisi URL publik backend ditambah `/api`.

Render sempat dipertimbangkan untuk backend, tetapi akun baru diminta
menambahkan kartu verifikasi walaupun memilih paket Free, sehingga
backend diterbitkan di Vercel yang tidak meminta kartu.

## Keterbatasan yang dicatat apa adanya

Basis data backend saat ini masih SQLite berupa file lokal. Pada hosting
gratis, file lokal dapat hilang setiap instance berganti atau redeploy,
sehingga data yang ditambahkan dapat tereset. Migrasi ke PostgreSQL
cloud merupakan pekerjaan lanjutan yang perlu disepakati tim; variabel
`DATABASE_URL` sudah disiapkan pada `backend/.env.example` tetapi belum
dibaca kode.

Siklus CD diuji pada 28 Desember 2026: merge ke `main` memicu workflow CD yang memanggil deploy hook Vercel backend dan frontend.

# LOKALKARYA KEDIRI - Project Mata Kuliah Software Development

## Nama Anggota Kelompok 11 (TIF2001)
1. Galang Shakti Ramadhan Putra Setiawan (QA, DevOps & Integration Specialist)
2. [Nama Teman 1] (Backend & Database Engineer)
3. [Nama Teman 2] (Frontend & UI/UX Specialist)

## Deskripsi Singkat Proyek
LokalKarya Kediri merupakan platform *e-commerce hyper-lokal* untuk produk UMKM kriya, anyaman, aksesoris, dan batik khas Kediri. Aplikasi menyediakan katalog dan alur pesanan bagi pelanggan serta dashboard dasar untuk admin UMKM. Grafik tren penjualan dan fitur lain yang belum ada di aplikasi saat ini tetap menjadi rencana pengembangan, bukan klaim fitur siap pakai.

## Fitur MVP
- **Katalog:** daftar produk, kategori, pencarian, dan detail produk.
- **Akun:** registrasi, login, reset kata sandi untuk demo lokal, serta pemisahan akses pelanggan/admin.
- **Pesanan:** keranjang, pembuatan pesanan, validasi stok, riwayat, dan pembatalan sesuai status pesanan.
- **Admin:** CRUD produk, dashboard ringkasan, indikator stok rendah, daftar pesanan, dan perubahan status.
- **Batasan saat ini:** pembayaran dan ongkos kirim belum terintegrasi; reset kata sandi mencetak tautan ke terminal backend lokal; grafik penjualan tujuh hari belum tersedia.

## Target Pengguna dan Hak Akses
- **Admin UMKM (Penjual):** Pelaku usaha mikro dan pengrajin lokal Kediri. Berhak mengelola produk dan stok, melihat ringkasan dashboard, serta memantau dan memperbarui status pesanan.
- **Customer (Pembeli):** Masyarakat umum, kolektor kain etnik, atau wisatawan yang ingin mencari cinderamata otentik khas Kediri secara praktis melalui akses digital.

## Teknologi yang Digunakan
- **Frontend:** React 19, Vite 7, JavaScript, dan CSS.
- **Backend:** Node.js (>=22.5), Express 5, JWT, dan bcryptjs.
- **Basis data:** SQLite melalui `node:sqlite` bawaan Node.js.
- **Pengujian:** Vitest dan Testing Library untuk frontend; Node.js test runner untuk backend.

## Struktur Repositori
Proyek ini menggunakan arsitektur monorepo yang memisahkan kode program menjadi dua modul utama:
- **frontend/** : Berisi seluruh kode antarmuka pengguna (UI), halaman login, katalog, dan keranjang belanja pembeli.
- **backend/** : Berisi core API, arsitektur basis data, sistem otentikasi JWT, dan logika bisnis utama platform.

## Menjalankan Secara Lokal

Gunakan Node.js 22.5 atau lebih baru. Jalankan backend dan frontend pada terminal terpisah:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
npm run dev
```

```powershell
cd frontend
npm ci
npm run dev
```

Backend menyediakan pemeriksaan kesehatan di `http://localhost:3000/api/health`; Vite biasanya berjalan di `http://localhost:5173`. Lihat [backend/README.md](./backend/README.md) untuk catatan API dan keamanan demo lokal.

Jalankan tes backend:

```powershell
cd backend
npm test
```

Jalankan tes frontend dan build:

```powershell
cd frontend
npm test
npm run build
```

Proposal proyek dan QA/DevOps tersedia di [T11-Proposal-LokalKarya.md](./T11-Proposal-LokalKarya.md).

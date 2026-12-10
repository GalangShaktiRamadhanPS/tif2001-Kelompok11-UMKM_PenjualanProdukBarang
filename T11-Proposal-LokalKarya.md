# Proposal Proyek dan Rancangan QA/DevOps

## LokalKarya Kediri — Kelompok 11 (TIF2001)

- **Nama:** Galang Shakti Ramadhan Putra Setiawan
- **NPM:** 2413020044
- **GitHub:** [@GalangShaktiRamadhanPS](https://github.com/GalangShaktiRamadhanPS)
- **Peran:** QA, DevOps & Integration Specialist
- **Repositori:** [tif2001-Kelompok11-UMKM_PenjualanProdukBarang](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang)
- **Tanggal dokumen:** 10 Desember 2026
- **Anggota lain:** Belum dikonfirmasi

> **Status dokumen:** Proposal ini merangkum implementasi yang diperiksa di repositori lokal dan membedakannya dari pekerjaan usulan. Nama anggota lain, persetujuan tim, dan bukti yang hanya dapat diperoleh setelah perubahan dipublikasikan perlu dilengkapi oleh kelompok. Tidak ada klaim bahwa sistem sudah di-deploy atau diuji pengguna.

## Team Contract

### Susunan dan tanggung jawab

| Anggota | Identitas | Peran dan tanggung jawab |
|---|---|---|
| Galang Shakti Ramadhan Putra Setiawan | NPM 2413020044; `@GalangShaktiRamadhanPS` | QA, DevOps & Integration Specialist: strategi pengujian, pemeriksaan integrasi, workflow CI, dan dokumentasi deployment. |
| [Nama anggota 2] | [NPM dan username GitHub] | Backend & Database Engineer — penugasan sementara berdasarkan README; konfirmasi kepada tim. |
| [Nama anggota 3] | [NPM dan username GitHub] | Frontend & UI/UX Specialist — penugasan sementara berdasarkan README; konfirmasi kepada tim. |

README repositori hanya mencantumkan slot nama untuk dua anggota lain. Pembagian peran di atas belum menjadi persetujuan final sampai dikonfirmasi semua anggota.

### Kesepakatan kerja

1. Setiap anggota mengerjakan tugas sesuai pembagian, memperbarui status, dan menyampaikan hambatan.
2. Perubahan kode dikerjakan pada branch kerja dan ditinjau melalui pull request sebelum digabungkan.
3. Issue mencantumkan konteks, kriteria penerimaan, dan dependensi yang relevan.
4. Token, kredensial, dan nilai `.env` tidak dimasukkan ke repositori, issue, atau screenshot.
5. Semua anggota meninjau dokumen akhir dan memberikan persetujuan sebelum dikumpulkan.

**Pernyataan persetujuan:** Kami telah membaca dan menyetujui pembagian tugas serta aturan kerja di atas.

| Nama anggota | Tanda tangan / persetujuan | Tanggal |
|---|---|---|
| Galang Shakti Ramadhan Putra Setiawan | [Persetujuan] | [Tanggal] |
| [Nama anggota 2] | [Persetujuan] | [Tanggal] |
| [Nama anggota 3] | [Persetujuan] | [Tanggal] |

## BAB I — Gambaran Proyek dan Peta Fitur

### 1.1 Latar belakang

LokalKarya Kediri adalah marketplace hiper-lokal untuk membantu pengrajin dan UMKM Kediri menampilkan produk seperti batik, anyaman, kerajinan tangan, dan aksesoris. MVP berfokus pada katalog, akun, pemesanan dasar, serta sarana administrasi produk dan pesanan. Aplikasi berjalan sebagai implementasi lokal; kesiapan produksi belum dinyatakan.

### 1.2 Pengguna dan tujuan

- **Pelanggan:** menjelajahi katalog, mencari dan memfilter produk, mengelola keranjang, membuat pesanan, melihat riwayat, dan membatalkan pesanan yang masih memenuhi syarat.
- **Admin UMKM:** mengelola produk dan stok, melihat ringkasan toko dan pesanan, serta memperbarui status pesanan.
- **Tujuan MVP:** menyediakan alur katalog hingga pesanan yang dapat diuji melalui frontend dan API, dengan pemisahan hak akses pelanggan dan admin.

### 1.3 Peta fitur dan status implementasi

Status berikut berdasarkan pembacaan kode repositori pada 10 Desember 2026. Tersedia di kode tidak berarti sudah diuji pengguna atau siap produksi.

| Area | Fitur | Status |
|---|---|---|
| Katalog | Kategori, daftar produk, pencarian, filter kategori, detail, dan paginasi API | Tersedia; alur frontend perlu uji penerimaan. |
| Akun | Registrasi, login, JWT, reset kata sandi | Tersedia. Reset kata sandi hanya mencetak tautan ke terminal backend lokal; belum mengirim email. |
| Pesanan | Keranjang, checkout menjadi pesanan, validasi stok, riwayat, pembatalan pelanggan | Tersedia; pembayaran dan ongkos kirim belum terintegrasi. |
| Admin | CRUD produk, dashboard ringkasan, indikator stok rendah, daftar dan pembaruan status pesanan | Tersedia pada UI/API; perlu uji hak akses dan alur admin. |
| Analitik | Grafik tren penjualan tujuh hari | Belum tersedia; pekerjaan lanjutan. |
| Deployment | Hosting frontend/API dan basis data terkelola | Belum dikonfirmasi aktif; rancangan kandidat dijelaskan pada Bab II. |

## BAB II — QA, DevOps, dan Integrasi

### 2.1 Arsitektur yang berjalan

```text
Browser
   | HTTP lokal (Vite: localhost:5173)
   v
Frontend React + Vite
   | REST/JSON (API: localhost:3000)
   v
Backend Express + Node.js
   | node:sqlite
   v
SQLite lokal (backend/data/localkarya.sqlite)
```

Frontend menggunakan React 19 dan Vite 7. Backend menggunakan Node.js versi 22.5 atau lebih baru, Express 5, JWT, bcryptjs, dan SQLite melalui modul bawaan `node:sqlite`. Skema mencakup pengguna, token reset kata sandi, produk, pesanan, dan item pesanan. Port dan secret dapat dikonfigurasi melalui `.env`; secret tidak dicantumkan di proposal.

### 2.2 Target arsitektur deployment (usulan)

```text
Browser pengguna
      | HTTPS
      v
Hosting frontend statis (contoh kandidat: Vercel)
      | HTTPS REST API; CORS dibatasi ke origin frontend
      v
Hosting API Node.js (contoh kandidat: Render)
      | koneksi server-ke-server melalui DATABASE_URL
      v
Basis data PostgreSQL terkelola (contoh kandidat: Neon)
```

Diagram ini adalah usulan, bukan layanan yang sudah dibuat atau di-deploy. Implementasi saat ini menggunakan SQLite; perpindahan ke PostgreSQL membutuhkan migrasi skema dan data, penyesuaian akses database, serta pengujian ulang transaksi. Sebelum memilih layanan, tim harus memeriksa kuota, durasi tidur, lokasi, backup, dan syarat paket pada saat deployment. Simpan secret hanya pada pengaturan environment layanan, bukan di frontend atau source code.

### 2.3 Strategi pengujian

| Tingkat | Cakupan | Kriteria penerimaan |
|---|---|---|
| Unit/komponen frontend | Form login/reset, katalog, keranjang, dan riwayat pesanan | Tes otomatis lulus; error dan state kosong terlihat dan mudah dipahami. |
| API/backend | Health, autentikasi, akses admin, stok, checkout, dan status pesanan | Kode status dan respons sesuai kontrak; permintaan tanpa izin ditolak; stok konsisten. |
| Integrasi | Frontend ↔ API untuk alur pelanggan dan admin | Alur katalog → akun → pesanan serta admin → pengelolaan produk/status lolos di lingkungan uji. |
| Regresi UI | Tampilan mobile/desktop, loading/error/kosong, navigasi | Fungsi inti dapat digunakan pada viewport yang disepakati; tidak ada regresi kritis. |
| Smoke test deployment | Health endpoint, database, CORS, dan environment | Endpoint HTTPS merespons dan tidak bergantung pada data lokal pengembang. |

Catat prasyarat, langkah, hasil aktual, hasil yang diharapkan, dan bukti. Gunakan data uji, bukan data pribadi nyata.

### 2.4 CI dan hasil verifikasi lokal

Workflow GitHub Actions di `.github/workflows/ci.yml` berjalan pada push dan pull request, menyiapkan Node.js 22, menjalankan `npm ci` dan `npm test` di `backend/` serta `frontend/`, lalu membangun frontend. Workflow tidak memerlukan secret deployment. Run push dan pull request pada commit `8b9d6b5` berhasil.

Validasi lokal pada 10 Desember 2026 menggunakan Node.js 24.16.0: **5/5 tes backend lulus, 8/8 tes frontend lulus, dan build produksi frontend berhasil**. Hasil CI GitHub pada branch ini juga sudah tersedia; tinjau status terbaru pada pull request sebelum merge.

### 2.5 Risiko dan mitigasi

- **Migrasi SQLite ke PostgreSQL:** siapkan migrasi teruji dan validasi transaksi sebelum mengganti database.
- **Batas paket hosting:** periksa kuota, tidur layanan, wilayah, dan backup sebelum demo; sediakan cara menjalankan lokal.
- **Secret dan akun demo:** gunakan secret acak pada deployment, batasi CORS, dan jangan gunakan kredensial demo lokal di produksi.
- **Coverage backend:** pertahankan tes API untuk autentikasi, otorisasi, stok, pesanan, dan reset kata sandi.
- **Roster belum lengkap:** konfirmasi anggota, assignee, dan persetujuan sebelum menetapkan milestone tim.
- **Reset kata sandi lokal:** tautan dicetak ke terminal; jangan paparkan endpoint ini sebagai layanan produksi sebelum integrasi email dan proteksi operasional ditinjau.

## BAB III — GitHub Projects dan Rencana Pekerjaan

### 3.1 Status GitHub saat pemeriksaan

Repositori: [GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang).

Pada 10 Desember 2026, dibuat milestone [Sprint 1](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/milestone/1) tanpa due date serta delapan issue terbuka (#9–#16). Kedelapan issue sudah masuk ke [Sprint Board UMKM_PenjualanProdukBarang](https://github.com/users/GalangShaktiRamadhanPS/projects/1), berada di status `Backlog`, dan ditautkan ke milestone Sprint 1. Issue belum diberi assignee karena roster tim belum dikonfirmasi.

Board tersebut sudah ada sebelum pemeriksaan dan berstatus **private**. Kolom yang tersedia adalah `Backlog`, `Ready`, `In progress`, `In review`, dan `Done`; delapan issue berada di `Backlog`. Pastikan semua anggota tim yang perlu mengakses board sudah memiliki akses. Label repositori yang dipakai adalah `documentation` dan `enhancement`.

Workflow CI sekarang sudah berjalan dari branch fitur dan pull request [#17](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/pull/17) sudah dibuat. Push run dan PR check pada commit `8b9d6b5` berhasil. Dua issue template sudah berada di branch PR dan akan menjadi template default repositori setelah PR digabungkan.

### 3.2 Backlog usulan Sprint 1

| No. | Issue | Kriteria selesai / status |
|---:|---|---|
| 1 | [#9 Menyepakati ruang lingkup MVP dan kriteria penerimaan](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/issues/9) | Terbuka; menunggu kesepakatan seluruh tim. |
| 2 | [#10 Meninjau workflow CI dan menetapkan branch utama](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/issues/10) | Terbuka; workflow lokal belum dipublikasikan. |
| 3 | [#11 Memperluas tes API untuk autentikasi dan otorisasi](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/issues/11) | Terbuka; tes API tambahan belum dikerjakan. |
| 4 | [#12 Menguji katalog, pencarian, filter, dan state kosong](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/issues/12) | Terbuka; menunggu pengujian dan pencatatan hasil. |
| 5 | [#13 Menguji checkout, validasi stok, dan pembatalan pesanan](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/issues/13) | Terbuka; menunggu pengujian dan pencatatan hasil. |
| 6 | [#14 Menguji fitur admin produk dan perubahan status pesanan](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/issues/14) | Terbuka; menunggu pengujian dan pencatatan hasil. |
| 7 | [#15 Mendokumentasikan konfigurasi environment dan cara menjalankan aplikasi](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/issues/15) | Terbuka; dokumentasi dan instruksi perlu ditinjau tim. |
| 8 | [#16 Menyusun rancangan migrasi SQLite ke PostgreSQL](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/issues/16) | Terbuka; rancangan migrasi belum dibuat. |
| 9 | Menjalankan smoke test pada environment deployment | Usulan; belum dibuat. |
| 10 | Mengonfirmasi roster tim dan pembagian assignee | Usulan; belum dibuat. |

### 3.3 Alur kontribusi

1. Buat issue dengan tujuan dan kriteria penerimaan yang disetujui.
2. Kerjakan perubahan di branch fitur dan hubungkan pull request dengan issue.
3. Pastikan workflow CI hijau dan minta tinjauan anggota lain.
4. Gabungkan setelah kriteria penerimaan terpenuhi; perbarui status item di project board.
5. Jangan menaruh secret, token, data pribadi, atau kredensial demo di issue dan pull request.

Template issue yang disiapkan:

- [Bug report](./.github/ISSUE_TEMPLATE/bug_report.md)
- [Feature request](./.github/ISSUE_TEMPLATE/feature_request.md)

### 3.4 Kelengkapan sebelum dikumpulkan

- [ ] Ganti placeholder anggota dengan identitas dan peran yang telah disetujui.
- [ ] Lengkapi persetujuan dan tanggal tanda tangan seluruh anggota.
- [ ] Tinjau dan gabungkan pull request #17 setelah hasil CI dan isi proposal disetujui.
- [ ] Pastikan issue templates tersedia setelah PR digabungkan.
- [ ] Konfirmasi anggota tim dapat mengakses project board yang saat ini privat.
- [ ] Tetapkan due date Sprint 1 dan assignee setelah disepakati seluruh anggota.
- [ ] Buat issue smoke test deployment bila sudah ada environment deployment yang siap diuji.
- [ ] Tambahkan hasil tes/CI dan bukti deployment hanya setelah dijalankan.
- [ ] Tambahkan wireframe Figma bila dibuat atau diwajibkan.
- [ ] Cocokkan format, batas halaman/kata, sitasi, serta kebutuhan PDF dengan instruksi tugas.
- [ ] Tinjau proposal final bersama tim sebelum diekspor/dikumpulkan.

T12 atau audit terpisah tidak dikerjakan di proposal ini. Kerjakan audit hanya sesuai prompt dan metode yang ditetapkan pada instruksi tugas.

## Daftar Pustaka

1. GitHub. [GitHub Actions documentation](https://docs.github.com/actions).
2. GitHub. [About Projects](https://docs.github.com/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects).
3. Express. [Express documentation](https://expressjs.com/).
4. Node.js. [SQLite documentation](https://nodejs.org/api/sqlite.html).
5. React. [React documentation](https://react.dev/).
6. Vite. [Vite guide](https://vite.dev/guide/).
7. Neon. [Neon documentation](https://neon.tech/docs).
8. Vercel. [Vercel documentation](https://vercel.com/docs).
9. Render. [Render documentation](https://render.com/docs).
10. Galang Shakti Ramadhan Putra Setiawan. [Repositori LokalKarya Kediri](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang).

Periksa kembali dokumentasi dan batas layanan penyedia sebelum finalisasi karena paket dan kuota dapat berubah.

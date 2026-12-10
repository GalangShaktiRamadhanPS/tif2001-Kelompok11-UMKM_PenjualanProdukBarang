# Proposal Proyek dan Rancangan QA/DevOps

## LokalKarya Kediri — Kelompok 11 (TIF2001)

- **Nama:** Galang Shakti Ramadhan Putra Setiawan
- **NPM:** 2413020044
- **GitHub:** [@GalangShaktiRamadhanPS](https://github.com/GalangShaktiRamadhanPS)
- **Kontributor aktif:** Galang Shakti Ramadhan Putra Setiawan
- **Peran aktual:** Satu-satunya pelaksana aktif proyek saat ini; menangani pekerjaan teknis, pengujian, DevOps, integrasi, dan dokumentasi.
- **Repositori:** [tif2001-Kelompok11-UMKM_PenjualanProdukBarang](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang)
- **Tanggal dokumen:** 10 Desember 2026
- **Anggota lain:** Belum dikonfirmasi oleh instruksi atau dokumen formal.

> **Status dokumen:** Proposal ini merangkum implementasi yang diperiksa di repositori lokal dan membedakannya dari pekerjaan usulan. Hanya Galang yang didokumentasikan sebagai kontributor aktif. Roster formal kelompok, identitas anggota lain, persyaratan penamaan/submisi, dan persetujuan formal masih perlu dikonfirmasi. Tidak ada klaim bahwa sistem sudah di-deploy atau diuji pengguna.

## Catatan Kontribusi dan Status Pekerjaan

### Susunan dan tanggung jawab

| Kontributor aktif | Identitas | Niat kepemilikan pekerjaan |
|---|---|---|
| Galang Shakti Ramadhan Putra Setiawan | NPM 2413020044; `@GalangShaktiRamadhanPS` | Melaksanakan pengujian, pemeriksaan integrasi, workflow CI, dokumentasi, dan penyiapan rencana deployment sesuai arahan. |

Tidak ada anggota lain yang dinyatakan aktif. README atau sumber lain belum membuktikan identitas, pembagian peran, atau persetujuan formal anggota lain. Roster dan tata cara pengumpulan tugas belum dapat ditetapkan sampai instruksi atau dokumen resmi kelompok dikonfirmasi.

### Aturan kerja aktual

1. Galang adalah satu-satunya kontributor aktif yang tercatat untuk pekerjaan yang ada saat ini.
2. Perubahan lokal perlu dipisahkan antara pekerjaan aktual dan rencana usulan; tidak ada perubahan GitHub remote yang dinyatakan terjadi hanya karena dicantumkan di proposal.
3. Issue atau backlog menggunakan kriteria penerimaan yang dapat diverifikasi dan status aktual yang teramati.
4. Token, kredensial, dan nilai `.env` tidak dimasukkan ke repositori, issue, atau screenshot.
5. Roster, persetujuan formal, format submisi, dan komitmen anggota lain harus dikonfirmasi oleh instruksi kelompok sebelum dianggap final.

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

### 1.4 Catatan ruang lingkup MVP

Usulan ruang lingkup untuk evaluasi: pelanggan dapat mendaftar/login, menjelajahi katalog berdasarkan kategori/pencarian, mengelola keranjang, membuat pesanan, melihat riwayat, dan membatalkan pesanan yang belum dikirim. Admin dapat mengelola produk/stok dan memperbarui status pesanan. Pembayaran, kalkulasi ongkos kirim, dan analitik tren penjualan tidak termasuk MVP yang tersedia saat ini.

Alur dapat diuji dengan acceptance test katalog/detail, autentikasi/otorisasi, checkout dan konsistensi stok, pembatalan milik sendiri, CRUD admin, serta perubahan status. Catatan ini adalah keputusan kerja yang diusulkan oleh satu-satunya kontributor aktif, bukan persetujuan semua anggota; issue #9 tetap terbuka sampai persetujuan yang diwajibkan benar-benar diperoleh.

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

Diagram ini adalah usulan, bukan layanan yang sudah dibuat atau di-deploy. Implementasi saat ini menggunakan SQLite; perpindahan ke PostgreSQL membutuhkan migrasi skema dan data, penyesuaian akses database, serta pengujian ulang transaksi. Sebelum memilih layanan, perlu diperiksa kuota, durasi tidur, lokasi, backup, dan syarat paket pada saat deployment. Simpan secret hanya pada pengaturan environment layanan, bukan di frontend atau source code.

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

Workflow GitHub Actions di `.github/workflows/ci.yml` berjalan pada push dan pull request, menyiapkan Node.js 22, menjalankan `npm ci` dan `npm test` di `backend/` serta `frontend/`, lalu membangun frontend. Workflow tidak memerlukan secret deployment. CI pada branch utama setelah PR #17 berhasil di commit `a9dbee7`. CI PR #18 berhasil sebelum merge; issue teknis #11–#16 kemudian ditutup otomatis saat PR tersebut digabung.

Validasi lokal pada 10 Desember 2026 menggunakan Node.js 24.16.0: **6/6 tes backend dan 15/15 tes frontend lulus, serta build produksi frontend berhasil** setelah `npm ci`. Tes API memakai database sementara; tes UI mencakup katalog, loading/error/kosong, produk stok rendah, CRUD admin, dan perubahan status pesanan. Pemeriksaan browser lokal pada lebar 320, 390, 700, 1.024, dan 1.440 px tidak menunjukkan horizontal overflow; pencarian Batik dan filter Anyaman menampilkan hasil yang sesuai. Ini bukan bukti uji pengguna atau deployment.

### 2.5 Risiko dan mitigasi

- **Migrasi SQLite ke PostgreSQL:** siapkan migrasi teruji dan validasi transaksi sebelum mengganti database.
- **Batas paket hosting:** periksa kuota, tidur layanan, wilayah, dan backup sebelum demo; sediakan cara menjalankan lokal.
- **Secret dan akun demo:** gunakan secret acak pada deployment, batasi CORS, dan jangan gunakan kredensial demo lokal di produksi.
- **Coverage backend:** tes integrasi kini memeriksa autentikasi, otorisasi, stok, checkout, pembatalan, CRUD produk, dashboard, dan status pesanan; pertahankan saat perubahan berikutnya.
- **Advisori dependency:** `npm ci` melaporkan 2 advisori backend (1 moderate, 1 high) dan 1 advisori high frontend pada lockfile saat validasi; tinjau advisori sebelum deployment dan rencanakan upgrade teruji.
- **Roster belum lengkap:** identitas anggota lain, persyaratan pengumpulan, dan persetujuan formal belum dikonfirmasi; jangan menyimpulkan adanya tim aktif di luar Galang.
- **Reset kata sandi lokal:** tautan dicetak ke terminal; jangan paparkan endpoint ini sebagai layanan produksi sebelum integrasi email dan proteksi operasional ditinjau.

## BAB III — GitHub Projects dan Rencana Pekerjaan

### 3.1 Status GitHub saat pemeriksaan

Repositori: [GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang).

Pada 10 Desember 2026, tersedia milestone [Sprint 1](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/milestone/1) tanpa due date serta delapan issue (#9–#16), seluruhnya ditugaskan kepada `@GalangShaktiRamadhanPS`. Issue terkait tersedia di [Sprint Board UMKM_PenjualanProdukBarang](https://github.com/users/GalangShaktiRamadhanPS/projects/1). Issue #9 dan #10 tetap memerlukan keputusan/persetujuan formal yang tidak dapat diberikan atas nama anggota lain. Pekerjaan teknis #11–#16 telah digabung melalui PR #18 dan issue tersebut tertutup otomatis.

Board tersebut sudah ada sebelum pemeriksaan dan berstatus **private**. Kolom yang tersedia adalah `Backlog`, `Ready`, `In progress`, `In review`, dan `Done`. Setelah PR #18 digabung, issue #9 dan #10 tetap berada di `Backlog`, sedangkan issue #11–#16 berada di `Done`. Penugasan GitHub mencerminkan bahwa Galang mengambil tanggung jawab atas backlog aktif. Label repositori yang dipakai adalah `documentation` dan `enhancement`.

Pull request [#17](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/pull/17) sudah digabung ke `main` pada commit `a9dbee7`; CI push setelah merge berhasil. Merge dilakukan dengan bypass approval atas permintaan pemilik repo. Tidak ada approval reviewer, sehingga ini bukan bukti bahwa aturan review disetujui tim atau layak dilewati pada PR selanjutnya. Template issue sekarang tersedia pada branch utama.

Pull request [#18](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/pull/18) mengajukan pekerjaan teknis untuk issue #11–#16. Check `test-and-build` berhasil pada commit implementasi dan pembaruan dokumen. PR digabung pada 10 Desember 2026 dengan bypass approval atas permintaan pemilik repo; tidak ada approval reviewer yang tercatat. Issue #11–#16 tertutup otomatis setelah merge. Ini bukan bukti bahwa aturan review disetujui tim atau layak dilewati pada PR selanjutnya.

### 3.2 Backlog usulan Sprint 1

| No. | Issue | Kriteria selesai / status |
|---:|---|---|
| 1 | [#9 Menyepakati ruang lingkup MVP dan kriteria penerimaan](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/issues/9) | Ruang lingkup dan batas MVP terdokumentasi; persetujuan semua anggota belum diperoleh, jadi issue tetap terbuka. |
| 2 | [#10 Meninjau workflow CI dan menetapkan branch utama](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/issues/10) | CI dan branch `main` diverifikasi; kesepakatan formal tentang kebijakan review belum ada, jadi issue tetap terbuka. |
| 3 | [#11 Memperluas tes API untuk autentikasi dan otorisasi](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/issues/11) | Tes API integrasi mencakup validasi/duplikasi registrasi, login, token, dan penolakan akses pelanggan ke endpoint admin. |
| 4 | [#12 Menguji katalog, pencarian, filter, dan state kosong](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/issues/12) | Tes UI mencakup daftar, pencarian, kategori, hasil kosong, loading, dan error; endpoint detail diuji melalui tes API. Browser lokal diperiksa pada desktop dan mobile tanpa overflow horizontal. |
| 5 | [#13 Menguji checkout, validasi stok, dan pembatalan pesanan](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/issues/13) | Tes API mencakup stok kurang, checkout, kepemilikan pesanan, pembatalan berulang, dan pemulihan stok. |
| 6 | [#14 Menguji fitur admin produk dan perubahan status pesanan](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/issues/14) | Tes API/UI mencakup CRUD, hak akses, stok rendah, error/state kosong, dan transisi status. |
| 7 | [#15 Mendokumentasikan konfigurasi environment dan cara menjalankan aplikasi](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/issues/15) | README backend/frontend mencantumkan variabel, fungsi, default lokal, instruksi install/start/test, health check, dan batas secret. |
| 8 | [#16 Menyusun rancangan migrasi SQLite ke PostgreSQL](https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang/issues/16) | Rancangan skema, query/transaksi, cutover, validasi, rollback, dan risiko tersedia di [rencana migrasi](./docs/sqlite-postgresql-migration-plan.md). |
| 9 | Menjalankan smoke test pada environment deployment | Usulan lokal; belum dibuat sebagai issue remote dan belum dijalankan. |
| 10 | Mengonfirmasi roster formal dan persyaratan submisi | Usulan lokal; belum dikonfirmasi karena identitas anggota lain dan format tugas belum tersedia. |

### 3.3 Alur kontribusi

1. Galang menyiapkan issue atau pembaruan dengan tujuan dan kriteria penerimaan yang dapat diverifikasi.
2. Kerjakan perubahan di branch fitur lokal dan hubungkan pull request secara manual bila workflow remote dikonfirmasi.
3. Pastikan workflow CI hijau dan catat hasil pemeriksaan aktual.
4. Gabungkan setelah kriteria penerimaan terpenuhi; perbarui status item di project board.
5. Jangan menaruh secret, token, data pribadi, atau kredensial demo di issue dan pull request.

Template issue yang disiapkan:

- [Bug report](./.github/ISSUE_TEMPLATE/bug_report.md)
- [Feature request](./.github/ISSUE_TEMPLATE/feature_request.md)
- [Environment backend](./backend/README.md#environment-backend)
- [Environment frontend](./frontend/README.md#environment-frontend)
- [Rencana migrasi SQLite–PostgreSQL](./docs/sqlite-postgresql-migration-plan.md)

### 3.4 Kelengkapan sebelum dikumpulkan

- [ ] Konfirmasi roster dan persetujuan formal sesuai instruksi pengajar; jangan mengisi identitas atau tanda tangan orang lain.
- [ ] Sepakati kebijakan review/branch protection dengan pihak yang berwenang sebelum menyatakan issue #10 selesai.
- [x] Pull request #17 digabung; CI main dan template issue diverifikasi.
- [x] Tetapkan dan verifikasi Galang sebagai assignee seluruh issue terbuka #9–#16.
- [x] PR #18 lulus CI dan digabung; issue #11–#16 tertutup otomatis.
- [ ] Konfirmasi akses board privat dan kebutuhan akses sesuai persyaratan kelompok.
- [ ] Tetapkan due date Sprint 1 bila sesuai dengan jadwal dan persyaratan tugas.
- [ ] Jalankan smoke test deployment hanya setelah environment deployment disiapkan; saat ini belum ada deployment yang dapat diuji.
- [x] Catat hasil tes lokal dan CI hanya berdasarkan run yang berhasil.
- [ ] Tambahkan wireframe Figma bila dibuat atau diwajibkan.
- [ ] Cocokkan format, batas halaman/kata, sitasi, serta kebutuhan PDF dengan instruksi tugas.
- [ ] Cocokkan proposal final dengan instruksi, roster, dan persyaratan submisi resmi sebelum dikumpulkan.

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

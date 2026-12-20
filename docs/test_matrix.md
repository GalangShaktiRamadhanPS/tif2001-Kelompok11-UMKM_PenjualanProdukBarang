# Matriks Pengujian Sprint 1 — LokalKarya Kediri

Dokumen ini memetakan skenario pengujian fondasi autentikasi dan otorisasi
Sprint 1 ke test otomatis yang benar-benar ada di repositori. Status
**Tercakup** berarti skenario tersebut diperiksa oleh file test yang dirujuk.
Status **Belum tercakup** berarti skenario penting tersebut belum mempunyai
test otomatis dan tidak diklaim sudah diuji.

## Skenario autentikasi dan RBAC

| ID      | Skenario                                                              | Jenis                | Hasil yang diharapkan                                                                                                  | Bukti test                             | Status         |
| ------- | --------------------------------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | -------------- |
| AUTH-01 | Registrasi dengan nama kosong, email tidak valid, dan password pendek | Negatif              | API menolak dengan status 400                                                                                          | `backend/tests/api-acceptance.test.js` | Tercakup       |
| AUTH-02 | Registrasi pelanggan dengan data valid                                | Positif              | API membuat akun `customer` dengan status 201 dan tidak mengembalikan `password_hash`                                  | `backend/tests/api-acceptance.test.js` | Tercakup       |
| AUTH-03 | Registrasi memakai email yang sudah terdaftar                         | Negatif              | API menolak dengan status 409                                                                                          | `backend/tests/api-acceptance.test.js` | Tercakup       |
| AUTH-04 | Login pelanggan dengan password salah                                 | Negatif              | API menolak dengan status 401                                                                                          | `backend/tests/api-acceptance.test.js` | Tercakup       |
| AUTH-05 | Login pelanggan dengan kredensial benar                               | Positif              | API mengembalikan token JWT untuk sesi pelanggan                                                                       | `backend/tests/api-acceptance.test.js` | Tercakup       |
| AUTH-06 | Login admin dengan kredensial benar                                   | Positif              | API mengembalikan status 200 dan token admin                                                                           | `backend/tests/api-acceptance.test.js` | Tercakup       |
| AUTH-07 | Akses dashboard admin tanpa token                                     | Negatif              | API menolak dengan status 401                                                                                          | `backend/tests/api-acceptance.test.js` | Tercakup       |
| AUTH-08 | Pelanggan mengakses dashboard atau daftar pesanan admin               | Negatif              | API menolak dengan status 403                                                                                          | `backend/tests/api-acceptance.test.js` | Tercakup       |
| AUTH-09 | Form login frontend mengirim email dan password                       | Positif              | Handler login menerima email, password, dan mode `login`                                                               | `frontend/tests/auth-form.test.jsx`    | Tercakup       |
| AUTH-10 | Login frontend gagal dari server                                      | Negatif              | Pesan error server tampil sebagai alert                                                                                | `frontend/tests/auth-form.test.jsx`    | Tercakup       |
| AUTH-11 | Meminta tautan reset password dari frontend                           | Positif              | Email diteruskan ke handler dan pesan status tampil                                                                    | `frontend/tests/auth-form.test.jsx`    | Tercakup       |
| AUTH-12 | Konfirmasi password reset tidak sama                                  | Negatif              | Form menampilkan error dan tidak mengirim reset                                                                        | `frontend/tests/auth-form.test.jsx`    | Tercakup       |
| AUTH-13 | Meminta reset untuk email terdaftar dan tidak terdaftar               | Negatif/keamanan     | Respon keduanya sama (202) dan tidak membocorkan token reset                                                           | `backend/tests/password-reset.test.js` | Tercakup       |
| AUTH-14 | Reset memakai token tidak valid atau token lama                       | Negatif              | API menolak dengan status 400                                                                                          | `backend/tests/password-reset.test.js` | Tercakup       |
| AUTH-15 | Reset password berhasil, lalu token yang sama dipakai lagi            | Positif lalu negatif | Reset pertama berhasil (200), pemakaian ulang ditolak (400), password lama ditolak (401), password baru diterima (200) | `backend/tests/password-reset.test.js` | Tercakup       |
| AUTH-16 | Sesi lama dipakai setelah password direset                            | Negatif              | Token lama ditolak karena `auth_version` berubah                                                                       | `backend/tests/password-reset.test.js` | Tercakup       |
| AUTH-17 | Submit form registrasi dari frontend                                  | Positif              | Handler registrasi menerima nama, email, password, dan mode `register`                                                 | —                                      | Belum tercakup |
| AUTH-18 | Token JWT kedaluwarsa atau tanda tangannya diubah                     | Negatif              | API menolak token dengan status 401                                                                                    | —                                      | Belum tercakup |
| AUTH-19 | Form login/registrasi dikosongkan                                     | Negatif              | Validasi sisi klien mencegah submit dan memberi pesan yang jelas                                                       | —                                      | Belum tercakup |

## Cakupan pendukung di luar autentikasi

| Area                  | Skenario yang sudah mempunyai test                                                                                                      | Bukti test                                | Status         |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | -------------- |
| Katalog               | Memuat kategori/produk, pencarian, filter, hasil kosong, loading, error API dengan retry, dan tautan admin tidak tampil untuk pelanggan | `frontend/tests/catalog.test.jsx`         | Tercakup       |
| Pesanan pelanggan     | Pengelompokan status riwayat, keadaan kosong, konfirmasi pembatalan, dan halaman keranjang                                              | `frontend/tests/order-history.test.jsx`   | Tercakup       |
| Aturan status pesanan | Status yang dikenal, pesanan batal tidak dapat diaktifkan lagi, dan batas pembatalan pelanggan                                          | `backend/tests/order-status.test.js`      | Tercakup       |
| Checkout dan stok     | Pembuatan pesanan, stok tidak cukup, jumlah tidak valid, pembatalan, dan pemulihan stok                                                 | `backend/tests/api-acceptance.test.js`    | Tercakup       |
| Admin                 | Ringkasan stok menipis, keadaan kosong, ubah status pesanan, buat produk, dan error API dashboard                                       | `frontend/tests/admin-dashboard.test.jsx` | Tercakup       |
| CRUD produk admin     | Tambah, ubah, hapus produk serta penolakan untuk pelanggan                                                                              | `backend/tests/api-acceptance.test.js`    | Tercakup       |
| Migrasi PostgreSQL    | Menjalankan `docs/database_schema.sql` pada PostgreSQL nyata dan menguji API di atasnya                                                 | —                                         | Belum tercakup |

## Keselarasan skema database dengan autentikasi dan RBAC

`docs/database_schema.sql` adalah rancangan skema PostgreSQL. Backend yang
berjalan saat ini masih memakai SQLite melalui `DATABASE_PATH`, sedangkan
`DATABASE_URL` disiapkan untuk migrasi PostgreSQL dan belum dibaca kode.
Struktur tabel pada skema PostgreSQL sudah selaras dengan skema SQLite yang
dibuat `backend/src/server.js`, terutama untuk autentikasi:

| Elemen skema                                        | Pemakaian di backend                                                                              | Skenario terkait                            |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `users.role` dengan nilai `customer`/`admin`        | Registrasi membuat `customer`; middleware admin menolak peran selain `admin`                      | AUTH-02, AUTH-06, AUTH-08                   |
| `users.password_hash`                               | Password disimpan sebagai hash bcrypt dan tidak dikembalikan pada respon registrasi               | AUTH-02, AUTH-04, AUTH-05                   |
| `users.auth_version`                                | Nilai ini dimasukkan ke JWT dan dinaikkan setelah reset password sehingga sesi lama tidak berlaku | AUTH-15, AUTH-16                            |
| `password_reset_tokens.token_hash` dan `expires_at` | Token reset disimpan sebagai hash, mempunyai masa berlaku, dan dihapus setelah dipakai            | AUTH-13, AUTH-14, AUTH-15                   |
| Relasi `orders.user_id` dan `order_items.order_id`  | Pesanan terikat ke pemiliknya dan item pesanan terikat ke pesanannya                              | Cakupan checkout, stok, dan riwayat pesanan |

Keselarasan ini adalah keselarasan struktur dan alur kode. Pengujian skema
pada instance PostgreSQL nyata masih menjadi pekerjaan lanjutan ketika
migrasi database cloud diterapkan.

## Menjalankan pemeriksaan

Backend memakai Node.js test runner:

```bash
cd backend
npm test
npm run lint
npm run format:check
```

Frontend memakai Vitest dan Testing Library:

```bash
cd frontend
npm test
npm run lint
npm run format:check
npm run build
```

ESLint memeriksa kesalahan kode pada frontend dan backend. Prettier memakai
konfigurasi bersama `.prettierrc.json` di root. Pada tahap T3,
`format:check` diterapkan pada file konfigurasi dan `package.json` yang baru
atau disentuh agar adopsi format tidak menghasilkan diff besar pada file lama;
perluasan cakupan format ke seluruh source dapat dilakukan bertahap pada
pekerjaan berikutnya.

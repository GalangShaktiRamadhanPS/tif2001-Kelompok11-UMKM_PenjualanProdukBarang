# LokalKarya Kediri API

REST API untuk katalog dan transaksi marketplace UMKM lokal Kediri. Data disimpan di SQLite pada `backend/data/localkarya.sqlite` dan akan tetap ada setelah server dimatikan.

## Menjalankan

Perlu Node.js 22.5 atau lebih baru.

```powershell
cd backend
npm ci
Copy-Item .env.example .env
npm run dev
```

Server berjalan di `http://localhost:3000`. Endpoint pemeriksaan: `GET /api/health`.

Admin demo lokal: `admin@localkarya.test` / `KediriDemo123!`. Ganti `JWT_SECRET` dan `ADMIN_PASSWORD` di `.env` sebelum memakai backend di lingkungan selain lokal. Kredensial demo ini tidak aman untuk produksi.

### Environment backend

Salin `.env.example` menjadi `.env` untuk pengembangan lokal. File `.env` berisi konfigurasi lokal dan tidak boleh di-commit.

| Variabel | Fungsi | Default/contoh lokal |
|---|---|---|
| `PORT` | Port HTTP backend | `3000` |
| `JWT_SECRET` | Kunci penandatanganan sesi JWT | Nilai contoh di `.env.example`; ganti dengan nilai acak untuk deployment |
| `ADMIN_NAME` | Nama admin demo yang dibuat saat database kosong | `Admin LokalKarya` |
| `ADMIN_EMAIL` | Email admin demo awal | `admin@localkarya.test` |
| `ADMIN_PASSWORD` | Password admin demo awal | Password demo di `.env.example`; jangan gunakan di deployment |
| `CORS_ORIGIN` | Daftar origin browser yang diizinkan, dipisahkan koma | `http://localhost:5173,http://localhost:3000` |
| `FRONTEND_URL` | Origin frontend yang dipakai dalam tautan reset lokal | `http://127.0.0.1:5173` |
| `DATABASE_PATH` | Lokasi file database SQLite; variabel opsional yang tidak dicantumkan di `.env.example` | `backend/data/localkarya.sqlite` |

Nilai `JWT_SECRET` dan kredensial admin contoh hanya untuk demo lokal. Rahasia deployment harus diatur pada secret manager/environment platform, bukan di repository. Jangan memakai data atau akun lokal di produksi.

### Lupa kata sandi (demo lokal)

Di halaman login, pilih **Lupa kata sandi?** dan masukkan email akun. Jika akun ditemukan, backend mencetak tautan reset ke terminal tempat `npm run dev` berjalan. Buka tautan tersebut di browser dan buat kata sandi baru. Token hanya berlaku 15 menit dan hanya dapat digunakan sekali.

Fitur ini hanya untuk demo lokal: tautan tidak dikirim lewat email. Jangan gunakan mode ini di produksi; integrasikan pengiriman email dan konfigurasi `FRONTEND_URL` yang sesuai.

## Menjalankan tes

```powershell
npm ci
npm test
```

## Endpoint

- `GET /api/categories`
- `GET /api/products?search=&category=&page=1&limit=12`
- `GET /api/products/:id`
- `POST /api/auth/register` dengan `{ "name", "email", "password" }`
- `POST /api/auth/login` dengan `{ "email", "password" }`
- `POST /api/orders` dengan token customer dan `{ "items": [{ "productId", "quantity" }] }`
- `GET /api/orders/me` dengan token pengguna
- `PATCH /api/orders/:id/cancel` untuk membatalkan pesanan milik sendiri yang masih menunggu/diproses; stok dikembalikan otomatis
- `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` (admin)
- `GET /api/admin/dashboard`, `GET /api/admin/orders`, `PATCH /api/admin/orders/:id/status` (admin)

Kirim token dengan header `Authorization: Bearer <token>`. Harga menggunakan bilangan rupiah, misalnya `150000` berarti Rp150.000. Kategori: `Batik`, `Anyaman`, `Kerajinan Tangan`, dan `Aksesoris`.

Frontend dapat diizinkan melalui `CORS_ORIGIN` di `.env`; pisahkan beberapa origin dengan koma.
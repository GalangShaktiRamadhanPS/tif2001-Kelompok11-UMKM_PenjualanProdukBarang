# LokalKarya frontend

Frontend React + Vite untuk marketplace LokalKarya Kediri. Aplikasi ini memakai REST API dari folder `backend/`.

## Menjalankan secara lokal

Gunakan Node.js 22.5 atau lebih baru, lalu buka dua terminal dari root repositori.

Terminal pertama:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
npm run dev
```

Terminal kedua:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Frontend berjalan pada `http://localhost:5173` dan secara default mengakses API di `http://localhost:3000/api`. Ubah `VITE_API_URL` pada `frontend/.env` jika alamat API berbeda. Jika origin frontend berubah, sesuaikan `CORS_ORIGIN` di `backend/.env`.

### Environment frontend

| Variabel | Fungsi | Default/contoh lokal |
|---|---|---|
| `VITE_API_URL` | URL dasar API yang dipanggil browser | `http://localhost:3000/api` |

Semua variabel `VITE_*` akan dimasukkan ke bundle browser dan dapat dibaca pengguna. Jangan pernah menaruh password, token, `DATABASE_URL`, atau secret server-side di `frontend/.env`; hanya URL API publik yang sesuai.

Untuk masuk sebagai admin lokal, gunakan kredensial demo yang tercantum di `backend/README.md`. Ganti kredensial dan `JWT_SECRET` sebelum menggunakan backend di luar lingkungan lokal.

## Fitur

- Katalog produk, pencarian, dan filter kategori yang mengambil data dari API.
- Halaman keranjang di `/keranjang` dan checkout melalui `POST /api/orders`.
- Halaman riwayat di `/riwayat` dengan filter Menunggu, Batal, dan Selesai serta pembatalan untuk pesanan yang belum dikirim.
- Daftar akun dan login pelanggan.
- Reset kata sandi demo lokal melalui tautan yang dicetak backend.
- Dashboard admin untuk ringkasan toko, CRUD produk, dan pembaruan status pesanan.

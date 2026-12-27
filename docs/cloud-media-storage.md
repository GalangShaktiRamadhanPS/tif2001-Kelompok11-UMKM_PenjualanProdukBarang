# Penyimpanan Media Cloud dan CORS — LokalKarya Kediri

Dokumen ini adalah konfigurasi integrasi T5 untuk Peran 3 (DevOps & QA):
tempat penyimpanan gambar produk di cloud, izin CORS, dan variabel
konfigurasi yang dipakai backend. Layanan yang dipilih adalah Cloudinary
(free tier), sesuai pilihan layanan cloud gratis pada dokumen penugasan
(Supabase Storage / Cloudinary).

## Alur unggah gambar produk

1. Admin memilih berkas gambar pada form produk di frontend.
2. Frontend mengirim berkas ke backend sebagai `multipart/form-data`.
3. Backend memvalidasi tipe MIME (hanya gambar) dan batas ukuran berkas,
   lalu meneruskan berkas dari memori (memory buffer) ke Cloudinary.
4. Cloudinary menyimpan berkas pada folder `CLOUDINARY_UPLOAD_FOLDER`
   dan mengembalikan URL publik (`secure_url`).
5. Backend menyimpan URL tersebut pada kolom `image_url` produk, dan
   frontend menampilkan gambar langsung dari URL cloud tersebut.

Kredensial Cloudinary tidak pernah dikirim ke frontend. Frontend hanya
menerima URL gambar hasil unggahan.

## Variabel konfigurasi

| Variabel | Letak | Keterangan |
| --- | --- | --- |
| `CLOUDINARY_CLOUD_NAME` | `backend/.env` | Nama cloud pada akun Cloudinary tim |
| `CLOUDINARY_API_KEY` | `backend/.env` | API key Cloudinary |
| `CLOUDINARY_API_SECRET` | `backend/.env` | API secret Cloudinary, rahasia, hanya backend |
| `CLOUDINARY_UPLOAD_FOLDER` | `backend/.env` | Folder tujuan, bawaan `localkarya/products` |
| `CORS_ORIGIN` | `backend/.env` | Daftar origin frontend yang diizinkan, dipisahkan koma |

Contoh nama variabel tersedia di `backend/.env.example` tanpa nilai asli.
File `.env` asli tidak boleh masuk repositori.

## Izin CORS

Backend memakai middleware `cors` dengan daftar origin dari `CORS_ORIGIN`:

```js
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',').map((origin) => origin.trim()) || true }));
```

Origin pengembangan yang diizinkan:

- `http://localhost:5173`
- `http://127.0.0.1:5173`

Saat frontend diterbitkan ke domain publik, tambahkan origin publik
tersebut ke `CORS_ORIGIN` di lingkungan deployment, tanpa menghapus
origin pengembangan bila masih dibutuhkan. Origin di luar daftar tidak
menerima header `Access-Control-Allow-Origin`, sehingga browser menolak
membaca respons API dari origin tersebut.

## Verifikasi

Jalankan backend, lalu skrip pengujian integrasi:

```bash
cd backend
npm run test:integration
```

Skrip memeriksa health check, header CORS untuk origin yang diizinkan dan
yang tidak diizinkan, daftar produk dengan pencarian dan paginasi, serta
kelengkapan variabel konfigurasi Cloudinary.

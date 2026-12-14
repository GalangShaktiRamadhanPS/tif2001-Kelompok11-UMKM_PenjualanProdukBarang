# TUGAS 2
## Konfigurasi Repositori Remote, GitHub Flow & Cloud Database Baseline

**Nama:** Risfalda Hanum Ihwan  
**NPM:** 2413020045  
**Peran:** Client / Frontend Specialist  
**Kelompok:** K11  
**Platform:** Web React + Node.js Express + PostgreSQL/SQLite lokal  
**Repositori:** https://github.com/GalangShaktiRamadhanPS/tif2001-Kelompok11-UMKM_PenjualanProdukBarang

## 1. Konfigurasi Repositori dan Struktur Folder

Repositori tim bersifat publik dan memakai lisensi MIT. Struktur utama:

- `frontend/`: aplikasi React/Vite milik peran client.
- `backend/`: API Express dan konfigurasi server.
- `docs/`: baseline SQL, rencana migrasi, dan dokumentasi teknis.
- `.github/`: issue template, pull request template, dan workflow CI.
- `tests/`: suite pengujian frontend/backend.

File `frontend/.env.example` telah tersedia dengan satu variabel publik:

```text
VITE_API_URL=http://localhost:3000/api
```

Variabel tersebut sinkron dengan `frontend/src/api.js`, yang membaca `import.meta.env.VITE_API_URL`. Nilai fallback aplikasi juga menggunakan `http://localhost:3000/api`.

File `backend/.env.example` berisi konfigurasi server. `DATABASE_URL` ditulis sebagai placeholder saja dan tidak memuat kredensial nyata. File `.env` asli tetap dikecualikan oleh `.gitignore`. Pengecekan riwayat Git menggunakan `git ls-files '*.env' '.env' '.env.*'` tidak boleh menghasilkan berkas rahasia yang terlacak.

## 2. Baseline Repositori

Repositori menyediakan:

- Lisensi MIT pada `LICENSE`.
- `.gitignore` untuk `node_modules/`, `.env`, `build/`, `.gradle/`, `*.jks`, dan output build lain.
- `.github/pull_request_template.md`.
- Template issue `bug_report.md` dan `feature_request.md`.
- Struktur folder `frontend/`, `backend/`, `docs/`, dan `.github/`.

## 3. Branch Protection

Status yang wajib dikonfigurasi pada GitHub untuk cabang `main`:

- Require a pull request before merging.
- Required approving reviews: minimal 1.
- Dismiss stale pull request approvals when new commits are pushed.
- Do not allow bypassing the above settings.
- Require status checks to pass before merging pada workflow CI.

![Tempelkan screenshot halaman Settings -> Branches -> Branch protection rule untuk main](screenshots/t21/branch-protection.png)

## 4. Implementasi Sesuai Peran

Sebagai Client / Frontend Specialist, kerangka awal frontend sudah dipisahkan ke folder komponen, halaman, dan utilitas API. Struktur contoh dapat diperluas melalui komponen React yang dapat digunakan kembali. Konfigurasi `VITE_API_URL` memungkinkan klien mengubah URL API tanpa mengubah kode.

Pekerjaan baseline cloud database disiapkan secara aman pada repositori:

- `docs/database_schema.sql` berisi lima tabel utama dan indeks PostgreSQL.
- `backend/.env.example` menyediakan placeholder `DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require`.
- `docs/sqlite-postgresql-migration-plan.md` menjelaskan pemetaan SQLite ke PostgreSQL dan langkah migrasi.

Saat laporan ini disusun, provider Neon/Supabase belum disediakan dan tidak ada koneksi cloud nyata yang dapat dibuktikan. Karena itu, nilai `DATABASE_URL` tidak disimpan atau dilaporkan.

![Tempelkan screenshot struktur folder dari VS Code atau terminal](screenshots/t21/repository-structure.png)

## 5. Bukti Eksekusi GitHub Flow

Siklus GitHub Flow yang dilaksanakan:

```powershell
git switch main
git pull origin main
git switch -c feat/client-t2-repository-baseline
# ubah berkas
git add .github/pull_request_template.md .gitignore backend/.env.example docs/database_schema.sql docs/sqlite-postgresql-migration-plan.md
git diff --cached
git commit -m "feat(repo): add T2 repository and database baseline"
git push -u origin feat/client-t2-repository-baseline
```

Bentuk PR:

- Ajukan PR dari `feat/client-t2-repository-baseline` ke `main`.
- Isi `.github/pull_request_template.md`.
- Link issue terkait melalui `Closes #...`.
- Tunggu minimal satu peer approval.
- Pastikan workflow CI berstatus hijau sebelum merge.

![Tempelkan log git branch](screenshots/t21/git-branch-log.png)

![Tempelkan tautan dan status approval PR](screenshots/t21/pull-request.png)

## 6. Pengecekan Keamanan

Pemeriksaan yang dilakukan sebelum commit:

```powershell
git ls-files '*.env' '.env' '.env.*'
git diff --check
git --no-pager status --short
```

Tidak boleh ada output berisi `.env` asli, password, token, atau URL database lengkap.

## Daftar Pustaka

- GitHub Docs. *About protected branches*. https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches
- GitHub Docs. *GitHub flow*. https://docs.github.com/en/get-started/using-github/github-flow
- GitHub Docs. *Using pull request templates*. https://docs.github.com/en/communicating-with-the-communities/using-templates-to-encourage-useful-issues-and-pull-requests/creating-a-pull-request-template-for-your-repository
- Neon. *PostgreSQL connection strings*. https://neon.com/docs/connect/connect-from-any-app
- PostgreSQL Documentation. *Indexes and constraints*. https://www.postgresql.org/docs/current/ddl-constraints.html

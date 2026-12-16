# Visit Flow — Prototype Manajemen Kunjungan

Aplikasi web prototype untuk membantu tim lapangan (**Sales**) dan **Admin** mencatat, memfilter, dan memantau rencana maupun hasil kunjungan ke berbagai entitas (`B2G` dan `B2B`).

---

## 1. Akun Demo

Seluruh endpoint data dilindungi autentikasi sesi **Laravel Sanctum + Fortify**. Silakan login menggunakan akun demo berikut (hasil seeder):

| Role | Nama | Email | Password | Hak Akses |
|---|---|---|---|---|
| **Admin** | Admin VisitFlow | `admin@visitflow.test` | `password` | Lihat semua kunjungan, buat rencana & pilih sales, ubah status/catatan, hapus (soft delete) |
| **Sales** | Daniel Carter | `sales1@visitflow.test` | `password` | Lihat kunjungan sendiri, buat rencana (otomatis atas nama sendiri), ubah status/catatan milik sendiri |
| **Sales** | Sarah Jenkins | `sales2@visitflow.test` | `password` | Lihat kunjungan sendiri, buat rencana (otomatis atas nama sendiri), ubah status/catatan milik sendiri |

---

## 2. Cara Menjalankan Project

### Prasyarat
- PHP `>= 8.2` & Composer
- Node.js `>= 18` & npm
- MySQL (misal via Laragon) dengan database `visit_flow`

### A. Clone Repository & Buat Database
```bash
git clone https://github.com/Batagor-dev/visit-flow.git
cd visit-flow
```
Buat database MySQL baru bernama **`visit_flow`** (misalnya lewat HeidiSQL, phpMyAdmin, atau MySQL CLI: `CREATE DATABASE visit_flow;`).

### B. Setup Backend (`backend/`)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Pastikan konfigurasi database dan URL di `backend/.env` sesuai environment lokal:
```env
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173
SANCTUM_STATEFUL_DOMAINS=localhost:5173,localhost:8000,127.0.0.1:5173,127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=visit_flow
DB_USERNAME=root
DB_PASSWORD=
```

Jalankan migrasi dan seeder (akun demo, permission, master entitas, dan data kunjungan fiktif):
```bash
php artisan migrate:fresh --seed
php artisan serve
```
Backend akan berjalan di `http://localhost:8000`.

### C. Setup Frontend (`frontend/`)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Pastikan `VITE_API_URL=http://localhost:8000` di `frontend/.env`. Frontend akan berjalan di `http://localhost:5173`.

### D. Menjalankan Pengujian (Tests)
```bash
cd backend
php artisan test
```
Saat ini terdapat **25 test (135 assertions)** yang mencakup autentikasi, filter tanggal inklusif, kombinasi filter, validasi input, otorisasi permission & kepemilikan data, soft delete, serta fallback entitas tanpa duplikat.

---

## 3. Tech Stack & Alasan Pemilihan Library

### Backend
- **Laravel 11**: Framework PHP dengan arsitektur terstruktur (`Controller`, `FormRequest`, `Service`, `Model`) sehingga mudah dipelihara dan diuji dengan PHPUnit.
- **Laravel Fortify + Laravel Sanctum (SPA Cookie Auth)**: Menyediakan autentikasi berbasis HTTP-only session cookie & CSRF protection (`XSRF-TOKEN`) yang lebih aman untuk SPA dibanding menyimpan token mentah di `localStorage`.
- **Spatie Laravel Permission**: Mengelola role (`admin`, `sales`) dan granular permissions (`activities.view-all`, `activities.create`, `activities.assign-sales`, `activities.update-own`, `activities.update-any`, `activities.delete`) tanpa hardcode pengecekan role di kode bisnis.
- **MySQL**: Database relasional yang mendukung foreign key, soft deletes, serta indexing komposit untuk query filter yang cepat.

### Frontend
- **React 19 + Vite**: Setup cepat, hot-reload instan, dan bundle produksi yang ringan.
- **Tailwind CSS v4**: Mempercepat styling UI monokrom yang konsisten dan responsif (desktop, tablet, mobile).
- **Axios**: HTTP client dengan dukungan `withCredentials: true` dan `withXSRFToken: true` yang terintegrasi mulus dengan Sanctum SPA.
- **React Router DOM**: Mengelola navigasi SPA (`/login`, `/dashboard`).
- **react-loading-skeleton**: Menampilkan indikator loading berbasis skeleton per komponen (`StatCard`, baris tabel, form login) agar transisi loading terasa halus.
- **react-icons (Lucide)**: Ikon vektor yang ringan dan seragam untuk tombol aksi dan indikator UI.

---

## 4. Keputusan Teknis

1. **UUID-Only Route Binding (`HasUuid`)**:
   - Tabel `entities` dan `activities` menggunakan kolom `uuid` unik sebagai identifier eksternal di API dan `getRouteKeyName()` pada model.
   - ID numerik auto-increment tetap dipakai sebagai primary key internal relasi database, tetapi endpoint API tidak menerima ID numerik agar tidak mudah ditebak lewat URL.
2. **Otorisasi Berbasis Permission**:
   - Seluruh akses fitur (melihat semua aktivitas, memilih sales saat create, mengubah data milik sales lain, hingga menghapus data) dikontrol melalui permission Spatie di backend (`$user->can(...)`) dan dikirim ke frontend lewat `/api/user` agar UI menyesuaikan hak akses secara dinamis.
3. **Snapshot Entitas & Fallback Riwayat**:
   - Tabel `activities` menyimpan `entity_id` (nullable dengan `nullOnDelete`) sekaligus salinan `entity_name`, `entity_type`, dan `entity_region`.
   - `GET /api/entities` memprioritaskan master data `entities`; jika tidak ada kecocokan, sistem otomatis melakukan fallback `DISTINCT` dari riwayat `activities` tanpa duplikat dan tetap membedakan entitas bernama serupa melalui `type`.
4. **Filter, Pagination, & Konsistensi Statistik di Backend**:
   - Seluruh filter (`segment`, `status`, `from`–`to` inklusif, `search` dengan escaping wildcard SQL `LIKE`) diproses di backend (`ActivityService`).
   - `stats` (`total_plans`, `visited`, `not_visited`) dihitung dalam satu query agregasi dari dataset terfilter yang sama sebelum pagination, sehingga angka ringkasan selalu konsisten dengan daftar.
5. **Soft Delete pada Aktivitas**:
   - Penghapusan rencana kunjungan oleh user dengan permission `activities.delete` menggunakan `SoftDeletes` agar jejak riwayat tetap aman di database.

---

## 5. Kontrak API Utama

| Method | Endpoint | Fungsi |
|---|---|---|
| `GET` | `/sanctum/csrf-cookie` | Inisialisasi cookie CSRF Sanctum |
| `POST` | `/login` | Login sesi Fortify |
| `POST` | `/logout` | Logout sesi aktif |
| `GET` | `/api/auth/check` | Cek status autentikasi |
| `GET` | `/api/user` | Profil user login beserta roles & permissions |
| `GET` | `/api/activities` | Daftar kunjungan terfilter (`segment`, `status`, `from`, `to`, `search`, `page`, `per_page`) + `stats` + `meta` |
| `POST` | `/api/activities` | Tambah rencana kunjungan baru |
| `PATCH` | `/api/activities/{uuid}` | Ubah status (`VISITED`/`NOT_VISITED`) atau catatan kunjungan |
| `DELETE` | `/api/activities/{uuid}` | Soft delete kunjungan (butuh permission `activities.delete`) |
| `GET` | `/api/entities` | Daftar entitas dari master data + fallback riwayat |
| `GET` | `/api/sales-users` | Daftar akun role `sales` untuk pilihan penugasan |

---

## 6. Batasan yang Diketahui

- **Database Lokal**: Penyimpanan menggunakan MySQL lokal; aplikasi belum dideploy ke server publik.
- **Manajemen Master Data**: Belum tersedia halaman UI khusus untuk CRUD master `entities` maupun manajemen user/role (data awal dikelola melalui seeder).
- **Fitur Auth Tambahan**: Registrasi mandiri, verifikasi email, dan reset password dinonaktifkan karena akses menggunakan akun yang disediakan sistem.
- **Pencarian Entity di Modal Create**: Dropdown Entity pada modal Create memuat daftar dari `GET /api/entities?segment=...` lalu memfilter di sisi klien; pengujian fallback riwayat berdasarkan kata kunci spesifik dapat dilakukan langsung melalui endpoint `GET /api/entities?segment=...&search=...` (sudah tercakup di automated test `EntityApiTest`).

---

## 7. Penggunaan AI

Dalam pengembangan prototype ini, bantuan AI digunakan sekitar **~70%** sebagai *coding assistant* yang bekerja sepenuhnya di bawah arahan, review, dan standar kode milik developer. Seluruh fitur dan perubahan tidak dibiarkan berjalan otomatis, melainkan diarahkan langkah demi langkah agar selaras dengan pola kode yang sudah biasa dipakai developer di proyek-proyek sebelumnya.

### Bagian yang Dibangun dengan Bantuan AI (~70%)
- **Konfigurasi Auth & SPA**: Penyesuaian Laravel Fortify, Sanctum SPA (`SANCTUM_STATEFUL_DOMAINS`), CORS, serta `api/auth.js` untuk alur login, logout, dan cek sesi.
- **Database, Model, & Seeder**: Pembuatan migration `entities` dan `activities` (`SoftDeletes` & kolom `uuid`), trait `HasUuid`, relasi model, serta seeder fiktif (`EntitySeeder`, `ActivitySeeder`, dan permission di `UserSeeder`).
- **Service, Filter, & Otorisasi Backend**: Penyusunan `ActivityService` (filter segmen, status, rentang tanggal inklusif, pencarian aman wildcard `LIKE`, pagination, dan ringkasan statistik konsisten), `EntityService` (master data + fallback riwayat tanpa duplikat), `FormRequest`, serta otorisasi berbasis Spatie Permission (`$user->can(...)`).
- **Komponen & Penyesuaian Frontend**: Pembuatan `ActivityModal` (create & edit notes), `ActivityActions`, `DeleteConfirmModal`, `ToastProvider`, integrasi `react-loading-skeleton`, mode `single` pada `DatePicker`, layout responsif tabel (expandable child row), dan animasi CSS.
- **Automated Testing & Dokumentasi**: Penulisan Feature Test (`AuthTest`, `ActivityFilterTest`, `ActivityCrudTest`, `EntityApiTest`, `DashboardApiTest`), komentar dokumentasi berbahasa Indonesia, serta penyusunan `README.md`.

### Peran Developer (~30%), Cara Mengarahkan AI, & Standar yang Diterapkan
Developer merancang pondasi proyek, UI awal (`Login`, `Dashboard`, komponen dasar `Card`, `Select`, `DatePicker`, `Email`, `Password`, `Button`), skema database, serta melakukan review dan pengujian langsung di setiap tahap. Cara developer menggunakan AI dan standar yang diwajibkan:
1. **Mengacu pada Referensi Proyek Sendiri**: AI diarahkan untuk mempelajari gaya penulisan Controller, Model, Trait `HasUuid`, dan UI komponen (seperti avatar dropdown, toast progress bar, dan expandable row) dari proyek developer sebelumnya.
2. **Standar Clean Code & Arsitektur**:
   - Route API menggunakan `Route::apiResource` tanpa closure inline.
   - Controller dibuat tipis; validasi dipisah ke `FormRequest`, dan logika bisnis/query dipisah ke `Service`.
   - Menghindari pengulangan kode dengan memecah komponen (`ActivityActions`, `DeleteConfirmModal`) serta menulis dokumentasi berbahasa Indonesia.
3. **Standar Keamanan & Performa**:
   - Binding endpoint wajib **UUID-only** (tanpa fallback ID numerik).
   - Otorisasi wajib berbasis **Spatie Permission** (`$user->can(...)`), bukan hardcode role.
   - Query bebas **N+1** (eager loading + agregasi tunggal untuk `stats`) dan pencarian `LIKE` aman dari karakter wildcard (`addcslashes`).
4. **Verifikasi Ketat & Pengujian Profesional**: Developer membangun dan menguji aplikasi secara profesional — setiap perubahan divalidasi melalui automated test (`php artisan test`), static analysis & production build (`npm run lint`, `npm run build`), pengecekan log server, serta uji alur end-to-end langsung di browser.

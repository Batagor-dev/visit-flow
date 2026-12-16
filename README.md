# Visit Flow — Prototype Manajemen Kunjungan

Aplikasi web prototype untuk membantu tim lapangan (**Sales**) dan **Admin** mencatat, memfilter, dan memantau rencana maupun hasil kunjungan ke berbagai entitas (`B2G` dan `B2B`).

### Fitur Utama
- **Autentikasi & Otorisasi Berbasis Permission**: Login/Logout menggunakan Laravel Fortify + Sanctum SPA, dengan hak akses dikontrol via Spatie Permission (`admin` vs `sales`).
- **Daftar & Filter Backend**: Filter `Segment` (`B2G`/`B2B`), `Status` (`VISITED`/`NOT_VISITED`), rentang `Planned Date` inklusif, pencarian nama entitas, pagination, serta ringkasan statistik (`Total Plans`, `Visited`, `Not Visited`) yang selalu konsisten.
- **Create, Quick Toggle Status, Edit Notes, & Soft Delete**: Admin dapat menugaskan rencana ke akun Sales pilihan; Sales otomatis membuat rencana atas namanya sendiri. Status kunjungan dapat diubah 1-klik sekaligus mencatat `Visited At`.
- **Master Entitas + Fallback Riwayat**: Pilihan entitas memprioritaskan master data (membedakan nama serupa lewat jenis entitas) dan otomatis fallback ke riwayat kunjungan tanpa duplikat.
- **UI Responsif & Feedback Halus**: Skeleton loading per komponen, toast notifikasi dengan progress bar durasi, animasi ringan, serta tabel responsif (expandable row di mobile/tablet).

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

### E. Skenario Uji Cepat di Browser (Untuk Reviewer)
1. **Login sebagai Admin** (`admin@visitflow.test` / `password`): pastikan seluruh data Sales terlihat, lalu coba kombinasi filter (`B2G` + `VISITED` + rentang tanggal) dan perhatikan angka `StatCard` selalu sama dengan jumlah data terfilter.
2. **Buat Rencana Kunjungan**: klik **Create**, pilih `Sales`, `Segment`, `Entity`, dan `Visit Date`, lalu simpan (toast hijau muncul dan data masuk ke tabel sebagai `Not Visited`).
3. **Catat Hasil Kunjungan**: klik ikon centang (1-klik) pada baris `Not Visited` untuk menandai `Visited` beserta tanggal `Visited At`, atau ikon pensil untuk mengedit `Notes`.
4. **Login sebagai Sales** (`sales1@visitflow.test` / `password`): pastikan hanya data milik Daniel Carter yang tampil, field `Sales` pada modal Create otomatis terisi & terkunci, dan tombol `Delete` tidak muncul.

### F. Struktur Folder Utama
```text
visit-flow/
├── backend/
│   ├── app/
│   │   ├── Http/Controllers/Api/   # ActivityController, EntityController, DashboardController
│   │   ├── Http/Requests/          # StoreActivityRequest, UpdateActivityStatusRequest
│   │   ├── Models/                 # Activity, Entity, User, Traits/HasUuid
│   │   └── Services/               # ActivityService, EntityService
│   ├── database/
│   │   ├── migrations/             # Schema users, permissions, entities, activities (UUID + SoftDeletes)
│   │   └── seeders/                # UserSeeder, EntitySeeder, ActivitySeeder
│   ├── routes/api.php              # Route::apiResource('activities', ...) & endpoint SPA
│   └── tests/Feature/              # AuthTest, ActivityFilterTest, ActivityCrudTest, EntityApiTest
└── frontend/
    └── src/
        ├── api/                    # Axios client, auth, activities, dashboard
        ├── components/             # ActivityModal, ActivityActions, DatePicker, Select, Toast, Skeletons
        ├── layouts/                # AuthLayout
        └── pages/                  # Login, Dashboard
```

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

## 5. Kontrak API Lengkap & Panduan Test di Postman (`http://localhost:8000`)

Base URL backend lokal: **`http://localhost:8000`**

### Daftar Semua Route API

| Method | Endpoint | Auth | Permission | Fungsi |
|---|---|---|---|---|
| `GET` | `http://localhost:8000/sanctum/csrf-cookie` | Publik | - | Ambil cookie CSRF (`XSRF-TOKEN`) & sesi awal |
| `POST` | `http://localhost:8000/login` | Publik | - | Login sesi Fortify |
| `POST` | `http://localhost:8000/logout` | Session | - | Logout & hapus sesi aktif |
| `GET` | `http://localhost:8000/api/auth/check` | Publik | - | Cek apakah sesi saat ini terautentikasi |
| `GET` | `http://localhost:8000/api/user` | `auth:sanctum` | - | Ambil profil user login + `roles` + `permissions` |
| `GET` | `http://localhost:8000/api/dashboard` | `auth:sanctum` | - | Ambil ringkasan profil, `stats`, dan daftar rencana |
| `GET` | `http://localhost:8000/api/activities` | `auth:sanctum` | `activities.view-all` (opsional) | Daftar kunjungan terfilter + `stats` + `meta` pagination |
| `POST` | `http://localhost:8000/api/activities` | `auth:sanctum` | `activities.create` (+ `activities.assign-sales`) | Tambah rencana kunjungan baru |
| `PATCH` | `http://localhost:8000/api/activities/{uuid}` | `auth:sanctum` | `activities.update-own` / `activities.update-any` | Ubah status (`VISITED`/`NOT_VISITED`) atau `notes` |
| `DELETE` | `http://localhost:8000/api/activities/{uuid}` | `auth:sanctum` | `activities.delete` | Soft delete kunjungan |
| `GET` | `http://localhost:8000/api/entities` | `auth:sanctum` | - | Ambil pilihan entitas (master + fallback riwayat) |
| `GET` | `http://localhost:8000/api/sales-users` | `auth:sanctum` | - | Daftar akun role `sales` |

---

### Persiapan Header di Postman (Sanctum SPA + CSRF)

Karena backend menggunakan autentikasi cookie **Laravel Sanctum SPA**, gunakan header berikut di Postman:

- **Untuk semua request (`GET`, `POST`, `PATCH`, `DELETE`)**:
  - `Accept: application/json`
  - `Referer: http://localhost:5173`
  - `Origin: http://localhost:5173`
- **Tambahan untuk `POST`, `PATCH`, `DELETE`**:
  - `Content-Type: application/json`
  - `X-XSRF-TOKEN: <nilai_cookie_XSRF-TOKEN>` *(ambil dari tab **Cookies** Postman setelah memanggil `/sanctum/csrf-cookie`; ubah `%3D` di akhir menjadi `=`)*

---

### Cara Pakai & Contoh Request/Response Semua Route

#### 1. Ambil CSRF Cookie
- **Request**: `GET http://localhost:8000/sanctum/csrf-cookie`
- **Response (`204 No Content`)**: Cookie `XSRF-TOKEN` dan `laravel_session` otomatis tersimpan di Postman.

#### 2. Login
- **Request**: `POST http://localhost:8000/login`
```json
{
  "email": "admin@visitflow.test",
  "password": "password"
}
```
- **Response (`200 OK`)**: Login berhasil; jika kredensial salah mengembalikan `422 Unprocessable Entity`.

#### 3. Cek Status Auth
- **Request**: `GET http://localhost:8000/api/auth/check`
- **Response (`200 OK`)**:
```json
{
  "authenticated": true
}
```

#### 4. Profil User Login
- **Request**: `GET http://localhost:8000/api/user`
- **Response (`200 OK`)**:
```json
{
  "id": 1,
  "name": "Admin VisitFlow",
  "email": "admin@visitflow.test",
  "roles": [
    {
      "id": 1,
      "name": "admin"
    }
  ],
  "permissions": [
    "activities.view-all",
    "activities.create",
    "activities.assign-sales",
    "activities.update-own",
    "activities.update-any",
    "activities.delete"
  ]
}
```

#### 5. Dashboard Summary
- **Request**: `GET http://localhost:8000/api/dashboard`
- **Response (`200 OK`)**: Mengembalikan objek `user`, `stats` (`total_plans`, `visited`, `not_visited`), dan `plans`.

#### 6. Daftar Kunjungan & Filter
- **Request**: `GET http://localhost:8000/api/activities?segment=B2G&status=VISITED&from=2026-03-01&to=2026-03-31&search=Metro&page=1&per_page=10`
- **Query Opsional**: `segment` (`B2G`/`B2B`), `status` (`VISITED`/`NOT_VISITED`), `from` (`YYYY-MM-DD`), `to` (`YYYY-MM-DD`), `search`, `sales` (khusus user dengan permission `activities.view-all`), `page`, `per_page`.
- **Response (`200 OK`)**:
```json
{
  "data": [
    {
      "id": "9b4a2f10-3c4d-4e5f-9a1b-1234567890ab",
      "uuid": "9b4a2f10-3c4d-4e5f-9a1b-1234567890ab",
      "entity_id": "8c1e7d20-1a2b-4c3d-8e9f-abcdef123456",
      "entity": "Metro Public Service Office",
      "entity_type": "Government Agency",
      "segment": "B2G",
      "region": "Austin",
      "date": "2026-03-01",
      "status": "VISITED",
      "sales": "Daniel Carter",
      "sales_id": 2,
      "visited_at": "2026-03-01T10:30:00.000000Z",
      "notes": "Completed initial platform presentation."
    }
  ],
  "stats": {
    "total_plans": 1,
    "visited": 1,
    "not_visited": 0
  },
  "meta": {
    "current_page": 1,
    "last_page": 1,
    "per_page": 10,
    "total": 1,
    "from": 1,
    "to": 1
  }
}
```

#### 7. Daftar Pilihan Entitas (Master & Fallback Riwayat)
- **Request (Master)**: `GET http://localhost:8000/api/entities?segment=B2G&search=Oakridge`
- **Response (`200 OK`)**:
```json
{
  "source": "master",
  "data": [
    {
      "id": "8c1e7d20-...",
      "uuid": "8c1e7d20-...",
      "entity_id": "8c1e7d20-...",
      "name": "Oakridge Public Health Center",
      "type": "Government Agency",
      "segment": "B2G",
      "region": "Austin",
      "source": "master"
    }
  ]
}
```
- **Request (Fallback Riwayat)**: `GET http://localhost:8000/api/entities?segment=B2G&search=Riverdale`
- **Response (`200 OK`)**:
```json
{
  "source": "history",
  "data": [
    {
      "id": "history-4f9c2a1b8e",
      "entity_id": null,
      "name": "Riverdale District Office",
      "type": "Government Agency",
      "segment": "B2G",
      "region": "Portland",
      "source": "history"
    }
  ]
}
```

#### 8. Daftar Akun Sales
- **Request**: `GET http://localhost:8000/api/sales-users`
- **Response (`200 OK`)**:
```json
{
  "data": [
    {
      "id": 2,
      "name": "Daniel Carter",
      "email": "sales1@visitflow.test"
    },
    {
      "id": 3,
      "name": "Sarah Jenkins",
      "email": "sales2@visitflow.test"
    }
  ]
}
```

#### 9. Tambah Rencana Kunjungan
- **Request**: `POST http://localhost:8000/api/activities`
  - Menggunakan master entitas (ambil `uuid` dari `/api/entities`):
    ```json
    {
      "entityId": "8c1e7d20-1a2b-4c3d-8e9f-abcdef123456",
      "segment": "B2G",
      "visitDate": "2026-03-15",
      "sales": 2,
      "notes": "Initial visit plan"
    }
    ```
    *(Field `sales` wajib jika login dengan permission `activities.assign-sales`; jika role `sales`, otomatis memakai akun yang login)*
  - Menggunakan fallback riwayat (tanpa `entityId`):
    ```json
    {
      "entity_name": "Riverdale District Office",
      "entity_type": "Government Agency",
      "entity_region": "Portland",
      "segment": "B2G",
      "visitDate": "2026-03-18",
      "sales": 2
    }
    ```
- **Response (`201 Created`)**: Mengembalikan `message` dan objek `data` kunjungan baru berstatus `NOT_VISITED`.

#### 10. Ubah Status atau Catatan Kunjungan
- **Request**: `PATCH http://localhost:8000/api/activities/{uuid}`
```json
{
  "status": "VISITED",
  "notes": "Client demo completed."
}
```
- **Response (`200 OK`)**: Mengembalikan `data` terbaru dengan `visited_at` terisi (atau `null` jika diubah kembali ke `NOT_VISITED`). Mengembalikan `403` jika `sales` mencoba mengubah milik sales lain, dan `404` jika `{uuid}` tidak ditemukan (ID numerik ditolak `404`).

#### 11. Hapus Rencana Kunjungan (Soft Delete)
- **Request**: `DELETE http://localhost:8000/api/activities/{uuid}`
- **Response (`200 OK`)**:
```json
{
  "message": "Visit plan deleted."
}
```
*(Mengembalikan `403 Forbidden` jika user tidak memiliki permission `activities.delete`)*

#### 12. Logout
- **Request**: `POST http://localhost:8000/logout`
- **Response (`204 No Content`)**: Sesi dihapus; request berikutnya ke `/api/*` terproteksi akan mengembalikan `401 Unauthorized`.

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

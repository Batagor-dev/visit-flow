# Visit Flow: Checklist Kebutuhan Project

Aplikasi web untuk tim lapangan mencatat dan memantau kunjungan ke berbagai entitas.
**Deadline:** 2 hari setelah soal diberikan.

## 1. Komponen wajib
- [ ] Frontend dan backend yang saling terhubung
- [ ] Login dengan autentikasi (akun demo)
- [ ] Data seed fiktif buatan sendiri
- [ ] Pengujian untuk aturan bisnis atau API
- [ ] README

Dilarang memakai kode, data, desain, API, kredensial, atau resource internal MabelHub.

## 2. Fitur

### Login
- [ ] Halaman login dan logout
- [ ] Password disimpan dalam bentuk hash
- [ ] Semua endpoint data menolak request tanpa token/sesi (401)
- [ ] Mengubah ID atau parameter di URL tidak membuka atau mengubah data yang bukan haknya (403/404)

### Daftar rencana kunjungan
- [ ] Kolom: nama entitas, segmen, wilayah, tanggal kunjungan, status
- [ ] Nama Sales (nilai tambah)
- [ ] Status: `NOT_VISITED` dan `VISITED`
- [ ] Pencarian berdasarkan nama entitas

### Filter
- [ ] Segmen: `B2G` / `B2B`
- [ ] Status kunjungan
- [ ] Tanggal mulai dan akhir (**inklusif**)
- [ ] Beberapa filter bisa dipakai sekaligus
- [ ] Diproses di backend, bukan sekadar menyembunyikan baris di tampilan
- [ ] Empty state yang jelas

### Tambah rencana kunjungan
- [ ] Pilih entitas, tanggal, segmen
- [ ] Nama Sales (nilai tambah, bisa otomatis dari user yang login)
- [ ] Validasi input wajib di frontend **dan** backend
- [ ] Pesan error yang mudah dipahami

### Catat hasil kunjungan
- [ ] Tandai `VISITED` atau `NOT_VISITED`
- [ ] Tersimpan lewat backend dan langsung terlihat di frontend

### Pilihan entitas
- [ ] Sumber utama: master data
- [ ] Fallback ke riwayat kunjungan jika master data tidak punya pilihan yang relevan
- [ ] Tidak ada pilihan duplikat
- [ ] Nama serupa dibedakan dengan jenis entitas

### Kondisi UI
- [ ] Indikator loading
- [ ] Pesan error
- [ ] Empty state
- [ ] Jumlah ringkasan (jika ditampilkan) konsisten dengan daftar

## 3. API minimum

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth/login` | Login (tambahan, karena auth wajib) |
| GET | `/api/activities?segment=&status=&from=&to=&search=` | Daftar kunjungan sesuai filter |
| POST | `/api/activities` | Tambah rencana |
| PATCH | `/api/activities/:id` | Ubah status |
| GET | `/api/entities?segment=&search=` | Pilihan entitas + fallback riwayat |

Desain API boleh disesuaikan asal fungsinya setara.

```json
// POST /api/activities
{ "entityId": "ent-001", "segment": "B2G", "visitDate": "2026-03-15" }

// PATCH /api/activities/:id
{ "status": "VISITED" }
```

## 4. Model data (usulan)
- **User**: id, name, email, passwordHash, role
- **Entity**: id, name, type, segment, region
- **Activity**: id, entityId, salesId, segment, visitDate, status, serta salinan nama, jenis, dan wilayah entitas (untuk fallback riwayat)

## 5. Data seed
- [ ] Minimal 2 akun Sales
- [ ] Entitas B2G dan B2B di beberapa wilayah
- [ ] Dua entitas bernama serupa dengan jenis berbeda
- [ ] Kunjungan dengan variasi status dan tanggal
- [ ] Riwayat yang entitasnya tidak ada di master data (untuk menguji fallback)

## 6. Pengujian (usulan)
- [ ] Request tanpa token ditolak
- [ ] Filter tanggal menyertakan tanggal awal dan akhir
- [ ] Kombinasi beberapa filter menghasilkan data yang benar
- [ ] POST dengan field kosong atau tidak valid ditolak
- [ ] PATCH menolak status selain dua yang diizinkan
- [ ] Fallback entitas berjalan tanpa duplikat
- [ ] Sales tidak bisa mengubah data Sales lain (jika aturan ini diterapkan)

## 7. Isi README
- [ ] Cara menjalankan frontend dan backend
- [ ] Akun demo
- [ ] Alasan memilih tech stack dan library
- [ ] Keputusan teknis
- [ ] Batasan yang diketahui, termasuk batasan penyimpanan (memori/database lokal)
- [ ] Penggunaan AI: berapa persen dan fungsi apa saja (isi sesuai kenyataan)

## 8. Usulan tech stack
Bebas memilih. Pakai yang paling Anda kuasai.

| Bagian | Usulan | Alasan |
|---|---|---|
| Frontend | React + Vite + TypeScript | Setup cepat, tipe data jelas |
| Backend | Node.js + Express | Ringan, satu bahasa dengan frontend |
| Database | SQLite | Tanpa server terpisah |
| Auth | JWT + bcrypt | Sederhana untuk prototype |
| Validasi | Zod | Skema validasi ringkas |
| Testing | Vitest + Supertest | Mudah menguji API |

## 9. Pengumpulan
- [ ] Push ke GitHub dengan repo **public**
- [ ] Kirim link ke `mabelsolusi.recruitment@gmail.com`
- [ ] Deployment tidak diperlukan
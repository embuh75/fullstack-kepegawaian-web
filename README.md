# Panduan Menjalankan Project SMA

Dokumen ini menjelaskan cara menjalankan aplikasi di komputer sendiri (mode **development/lokal**). Panduan ditujukan untuk pengguna yang belum terlalu familier dengan web development.

Aplikasi ini terdiri dari dua bagian:

- **Backend** — bagian server yang mengatur API, proses aplikasi, autentikasi, dan komunikasi dengan database. Backend dibuat menggunakan PHP Native.
- **Frontend** — bagian tampilan yang dibuka melalui browser. Frontend dibuat menggunakan React dan Vite.

Agar aplikasi bisa digunakan, backend, database, dan frontend perlu disiapkan dan dijalankan.

---

## 1. Persiapan sebelum instalasi

Pastikan program berikut sudah terpasang:

| Program | Kegunaan |
| --- | --- |
| **XAMPP atau Laragon** | Menjalankan Apache (web server) dan MySQL (database) di komputer. PHP yang digunakan harus versi **8.4 atau lebih baru**. |
| **Composer** | Mengunduh library/dependency yang dibutuhkan backend PHP. |
| **Node.js dan npm** | Menjalankan dan mengelola dependency frontend React. npm biasanya sudah ikut terpasang bersama Node.js. |
| **Browser** | Membuka aplikasi, misalnya Chrome, Firefox, atau Edge. |

Tautan unduhan:

- [XAMPP](https://www.apachefriends.org/)
- [Laragon](https://laragon.org/)
- [Composer](https://getcomposer.org/)
- [Node.js](https://nodejs.org/)

### Periksa apakah program sudah terpasang

Buka Terminal, Command Prompt, atau PowerShell, kemudian jalankan:

```bash
php -v
composer --version
node -v
npm -v
```

Perintah tersebut akan menampilkan versi program. Pastikan PHP menunjukkan versi 8.4 atau lebih baru. Jika muncul pesan bahwa perintah tidak dikenali, program terkait mungkin belum terpasang atau belum masuk ke `PATH` Windows.

---

## 2. Kenali susunan folder project

Panduan ini mengasumsikan folder project memiliki susunan seperti berikut:

```text
project-sma/
├── backend/
│   ├── public/
│   ├── database/
│   │   └── db_kepegawaian_sma.sql
│   ├── .env.example
│   └── composer.json
│
└── frontend/
    ├── .env.example
    └── package.json
```

Folder `backend` dan `frontend` adalah dua bagian yang dijalankan secara terpisah. Jika nama atau letak folder di komputer berbeda, sesuaikan perintah `cd` pada langkah berikut.

---

## 3. Siapkan database MySQL

Database adalah tempat aplikasi menyimpan data. Database dijalankan melalui MySQL dari XAMPP atau Laragon.

1. Buka XAMPP atau Laragon.
2. Jalankan **Apache** dan **MySQL**.
3. Buka halaman pengelolaan database. Pada instalasi XAMPP, biasanya dapat diakses melalui `http://localhost/phpmyadmin`.
4. Buat database baru. Sebagai contoh, beri nama `spmb_sma`.
5. Pilih database yang baru dibuat, lalu buka menu **Import**.
6. Pilih file `backend/database/db_kepegawaian_sma.sql` dari folder project, kemudian jalankan proses import.

Setelah selesai, database sudah berisi struktur awal yang disediakan oleh project.

> Nama database yang dibuat harus sama dengan nilai `DB_NAME` pada konfigurasi backend di langkah berikutnya. Jika Anda menggunakan nama lain, gunakan nama tersebut secara konsisten.

---

## 4. Siapkan dan jalankan backend

Backend bertugas menyediakan API yang akan digunakan frontend. Pastikan Apache dan MySQL sudah aktif sebelum melanjutkan.

### A. Buat file konfigurasi `.env`

File `.env` berisi pengaturan lokal, seperti koneksi database dan alamat frontend yang diizinkan mengakses API.

Buka Terminal atau PowerShell di folder project, kemudian masuk ke folder backend:

```bash
cd backend
```

Salin file contoh konfigurasi:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**Command Prompt (CMD):**

```bat
copy .env.example .env
```

**macOS/Linux:**

```bash
cp .env.example .env
```

Buka file `backend/.env` menggunakan editor teks, misalnya Visual Studio Code. Sesuaikan nilai konfigurasi yang tersedia di dalamnya. Beberapa nilai penting:

```env
DB_NAME=spmb_sma
DB_USER=username_mysql_anda
DB_PASS=password_mysql_anda
JWT_SECRET=ganti_dengan_string_acak_yang_panjang
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

Penjelasan:

- `DB_NAME`: nama database yang dibuat pada langkah 3.
- `DB_USER`: username MySQL di komputer Anda.
- `DB_PASS`: password untuk username MySQL tersebut.
- `JWT_SECRET`: secret untuk proses autentikasi. Ganti dengan string acak milik Anda; jangan gunakan contoh ini sebagai secret produksi.
- `CORS_ALLOWED_ORIGINS`: alamat frontend yang diizinkan mengakses backend. Untuk frontend yang dijalankan sesuai panduan ini, nilainya adalah `http://localhost:5173`.

Jika file `.env.example` juga menyediakan pengaturan `APP_URL`, isi dengan alamat dasar backend/API sesuai konfigurasi Apache lokal Anda. Alamat inilah yang nantinya dipakai oleh frontend sebagai `VITE_API_URL`.

> Jangan membagikan file `.env` atau mengunggahnya ke repository publik karena file ini dapat berisi password dan secret aplikasi.

### B. Install dependency backend

Masih di dalam folder `backend`, jalankan:

```bash
composer install
```

Composer akan mengunduh library yang diperlukan backend. Tunggu sampai proses selesai. Perintah ini perlu dijalankan satu kali setelah project pertama kali diunduh, atau ketika dependency project berubah.

### C. Atur Apache agar mengarah ke folder `public`

Arahkan **document root** atau root website Apache ke folder:

```text
backend/public
```

Artinya, folder `public` di dalam backend menjadi folder yang diakses oleh web server. Cara mengubah document root berbeda tergantung konfigurasi XAMPP atau Laragon yang digunakan. Pastikan alamat backend yang dihasilkan sesuai dengan nilai `APP_URL` di `backend/.env`.

Backend siap digunakan setelah Apache dan MySQL aktif, konfigurasi `.env` benar, dependency terpasang, dan Apache mengarah ke `backend/public`.

---

## 5. Siapkan dan jalankan frontend

Frontend adalah tampilan aplikasi yang akan dibuka melalui browser.

Buka **Terminal/PowerShell baru** agar proses backend tetap berjalan, kemudian masuk ke folder frontend dari folder utama project:

```bash
cd frontend
```

### A. Buat file `.env`

Salin file contoh konfigurasi frontend:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**Command Prompt (CMD):**

```bat
copy .env.example .env
```

**macOS/Linux:**

```bash
cp .env.example .env
```

Buka `frontend/.env`, kemudian atur:

```env
VITE_API_URL=alamat_backend_api
```

Ganti `alamat_backend_api` dengan alamat dasar API backend yang sesuai dengan `APP_URL` di `backend/.env`. Jangan biarkan teks contoh tersebut jika belum diganti dengan alamat backend yang benar.

### B. Install dependency frontend

Jalankan perintah berikut dari folder `frontend`:

```bash
npm install
```

Perintah ini akan mengunduh package yang dibutuhkan oleh React dan Vite.

### C. Jalankan frontend

Setelah instalasi selesai, jalankan:

```bash
npm run dev
```

Jika berhasil, Vite akan menampilkan alamat server development. Secara default, alamatnya adalah:

```text
http://localhost:5173
```

Buka alamat tersebut menggunakan browser untuk melihat aplikasi.

---

## 6. Urutan menjalankan project setelah instalasi pertama

Setelah semua langkah instalasi selesai, Anda tidak perlu mengulangi `composer install` dan `npm install` setiap kali ingin membuka project.

Setiap kali akan menjalankan aplikasi:

1. Buka XAMPP atau Laragon, kemudian aktifkan **Apache** dan **MySQL**.
2. Jalankan backend melalui Apache dengan document root yang sudah diarahkan ke `backend/public`.
3. Buka Terminal di folder `frontend`.
4. Jalankan `npm run dev`.
5. Buka `http://localhost:5173` di browser.

Biarkan terminal yang menjalankan `npm run dev` tetap terbuka selama aplikasi digunakan. Untuk menghentikan frontend, tekan `Ctrl + C` pada terminal tersebut. Apache dan MySQL dapat dihentikan melalui XAMPP/Laragon jika sudah tidak digunakan.

---

## 7. Akun admin awal

Dokumentasi backend menyediakan akun admin awal berikut:

| Email | Password |
| --- | --- |
| `admin@email.com` | `admin1234` |

Gunakan akun tersebut untuk login pertama kali apabila akun bawaan masih tersedia di database. **Segera ganti password setelah berhasil login.** Jangan gunakan password bawaan untuk server publik atau produksi.

---

## 8. Jika aplikasi tidak bisa dijalankan

Berikut beberapa hal dasar yang bisa diperiksa:

| Masalah | Hal yang perlu diperiksa |
| --- | --- |
| Perintah `php`, `composer`, `node`, atau `npm` tidak dikenali | Pastikan program sudah terpasang dan sudah masuk ke `PATH`, lalu buka ulang Terminal. |
| Backend tidak bisa dibuka atau muncul halaman 404 | Pastikan Apache aktif dan document root mengarah ke folder `backend/public`. Periksa juga alamat backend yang digunakan. |
| Backend gagal terhubung ke database | Pastikan MySQL aktif. Periksa `DB_NAME`, `DB_USER`, dan `DB_PASS` pada `backend/.env`. Pastikan database dan file SQL sudah diimport. |
| Frontend tidak bisa mengambil data dari backend | Pastikan backend dapat diakses. Cocokkan `VITE_API_URL` di `frontend/.env` dengan `APP_URL`/alamat API backend. Pastikan `CORS_ALLOWED_ORIGINS` di backend berisi `http://localhost:5173`. |
| Muncul error dependency PHP | Pastikan sudah menjalankan `composer install` dari folder `backend`. |
| Muncul error dependency atau command frontend | Pastikan sudah menjalankan `npm install` dari folder `frontend`. |

Jika masih gagal, catat pesan error yang muncul di terminal atau browser. Pesan tersebut biasanya membantu menemukan bagian yang bermasalah.

---

## 9. Catatan keamanan dan dokumentasi

- Nilai konfigurasi pada `.env` harus disesuaikan dengan komputer atau server masing-masing.
- Jangan membagikan password database, `JWT_SECRET`, atau isi file `.env`.
- Ganti akun dan password admin bawaan sebelum aplikasi digunakan secara publik.
- Panduan ini ditujukan untuk menjalankan project di komputer lokal, bukan panduan deployment ke server produksi.
- Dokumentasi awal backend menyebut aplikasi SPMB Online SMA Muhammadiyah Sokaraja, sedangkan dokumentasi awal frontend menggunakan judul Sistem Kepegawaian SMA. Pastikan penamaan dan tujuan aplikasi di dalam tampilan frontend sudah sesuai dengan project yang sebenarnya.


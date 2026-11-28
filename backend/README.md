# SPMB Backend — SMA Muhammadiyah Sokaraja

Backend API untuk Sistem Penerimaan Murid Baru (SPMB) Online SMA Muhammadiyah Sokaraja, dibangun dengan **PHP Native** (tanpa framework).

## Tech Stack

- **PHP** ≥ 8.4 (Native, tanpa framework)
- **MySQL** — Database relasional
- **illuminate/database** — ORM database
- **rakit/validation** — Validator
- **JWT Authentication** — [firebase/php-jwt](https://github.com/firebase/php-jwt)
- **Composer** — Autoloading PSR-4 saja (tanpa framework)

## Cara Menjalankan (Development)

### Prasyarat

- [XAMPP/Laragon](https://www.apachefriends.org/) (Apache + MySQL + PHP ≥ 8.4)
- [Composer](https://getcomposer.org/)

### Langkah Instalasi

1. **Buat .env dari sample**:
   ```bash
   cp .env.example .env
   ```

2. **Atur .env sesuai kebutuhan**:
   ```
   DB_NAME=nama_db
   DB_USER=username_db
   DB_PASS=password_db
   JWT_SECRET=ganti_dengan_secret_key_anda
   CORS_ALLOWED_ORIGINS=base_url_frontend
   ```

4. **Migrasi Database**:
   ```
   database/db_kepegawaian_sma.sql
   ```

5. **Install dependency**:
   ```bash
   composer install
   ```

6. **Arahkan root di server apache (Laragon/XAMPP)**:
   ```bash
   backend/public
   ```

### Akun Admin Default

| Email | Password |
|-------|----------|
| `admin@email.com` | `admin1234` |

> ⚠️ **Segera ganti password admin** setelah pertama kali login.

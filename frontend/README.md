# Frontend - Sistem Kepegawaian SMA

Starter project React + Vite untuk konsumsi API backend PHP Native.

## Cara menjalankan

1. Install dependency:
   ```bash
   npm install
   ```

2. Copy file environment:
   ```bash
   cp .env.example .env
   ```
   Sesuaikan `VITE_API_URL` dengan base url api mu (cek APP_URL di `backend/.env`).

3. Pastikan backend (XAMPP/Apache) sudah jalan duluan.

4. Jalankan dev server:
   ```bash
   npm run dev
   ```
   Server akan jalan di `http://localhost:5173` (gunakan url ini untuk cors (CORS_ALLOWED_ORIGINS) di backend pada: `backend/.env`).

# Pasar Lokal — Backend API

Backend Express + SQLite untuk marketplace "Pasar Lokal": registrasi/login (JWT),
daftar produk, dan pesanan (checkout) yang tersimpan permanen di database.

## Menjalankan

```bash
npm install
cp .env.example .env   # lalu ganti JWT_SECRET dengan string acak
npm start               # server jalan di http://localhost:4000
```

Database SQLite (`pasar-lokal.db`) dibuat otomatis saat pertama kali dijalankan,
lengkap dengan 8 produk contoh.

## Endpoint

| Method | Endpoint             | Auth | Keterangan                          |
|--------|-----------------------|------|--------------------------------------|
| POST   | /api/auth/register     | -    | `{ nama, email, password }`          |
| POST   | /api/auth/login        | -    | `{ email, password }` → `{ token }`  |
| GET    | /api/products           | -    | `?q=kopi` untuk cari                 |
| POST   | /api/orders             | ✔    | `{ items:[{productId,qty}], namaPenerima, alamat, metodePembayaran }` |
| GET    | /api/orders             | ✔    | Riwayat pesanan user yang login      |

Untuk endpoint ber-auth, kirim header:
```
Authorization: Bearer <token>
```

## Menghubungkan ke frontend

Di `pasar-lokal.jsx`, set `API_URL` ke alamat server ini (mis. `http://localhost:4000/api`)
dan simpan `token` yang didapat dari login/register (mis. di state React atau
`window.storage` jika dipakai sebagai artifact) untuk dikirim di setiap request
ke `/orders`.

## Deploy

Untuk online, deploy folder ini ke layanan seperti Render, Railway, atau Fly.io
(SQLite ikut ter-bundle sebagai file, atau ganti ke Postgres untuk skala lebih besar),
lalu arahkan frontend ke URL production-nya.

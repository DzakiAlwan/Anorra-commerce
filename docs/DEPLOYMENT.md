# Deployment & Release Guide - Anorra Commerce

Proyek ini menggunakan stack Next.js (App Router), Prisma (PostgreSQL), dan Supabase Storage.

## Persyaratan Lingkungan (Production)

Pastikan variabel lingkungan berikut sudah dikonfigurasi di platform hosting (Vercel/Railway/VPS):

- `DATABASE_URL` (wajib): URL PostgreSQL session pooler Supabase. URL-encode karakter khusus pada password (mis. `@` menjadi `%40`) dan sertakan `?schema=public`.
- `AUTH_SECRET`: String acak minimal 32 karakter untuk enkripsi sesi admin.
- `SUPABASE_URL`: URL proyek Supabase Anda.
- `SUPABASE_SECRET_KEY`: Service role key untuk akses storage (jangan pakai prefix `NEXT_PUBLIC_`).
- `SUPABASE_STORAGE_BUCKET`: Nama bucket (default: `product-images`).
- `APP_URL`: URL publik aplikasi, mis. `https://<project>.vercel.app` atau domain custom. Dipakai untuk callback Midtrans.
- `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`: Kredensial Midtrans Snap.
- `MIDTRANS_IS_PRODUCTION`: `false` untuk sandbox, `true` untuk produksi.

`NODE_ENV` diatur otomatis sebagai `production` oleh Vercel, tidak perlu diset manual.

## Deploy ke Vercel lewat Dashboard

Repo sudah terhubung ke GitHub: `https://github.com/DzakiAlwan/Anorra-commerce.git` (branch `main`). Vercel tidak menerima `git push` langsung — Anda push ke GitHub, lalu Vercel yang men-deploy otomatis.

1. Buka `https://vercel.com/new`, pilih **Add New → Project**, lalu import repository `Anorra-commerce`.
2. Framework preset terdeteksi sebagai **Next.js**. Biarkan **Build Command** `npm run build` dan **Output Directory** bawaan. Proyek ini tidak memerlukan `vercel.json`.
3. Isi **Environment Variables** di dashboard dengan daftar pada `.env.example` (lihat juga daftar di atas). Centang environment **Production**, **Preview**, dan **Development** sesuai kebutuhan.
4. Klik **Deploy**. Selanjutnya setiap `git push origin main` memicu deploy produksi otomatis.
5. Jalankan migrasi database produksi sekali sebelum pakai aplikasi: dengan `DATABASE_URL` produksi terset di lokal, jalankan `npx prisma migrate deploy`, lalu opsional `npx tsx prisma/seed.ts` untuk data awal.
6. Verifikasi deploy dengan mengakses `https://<project>.vercel.app/api/health`.
7. Jika memakai Midtrans, daftarkan URL `APP_URL` produksi sebagai callback di dashboard Midtrans.

## Langkah Deployment

1. **Persiapan Database**:
   - Jalankan migrasi ke database produksi: `npx prisma migrate deploy`.
   - Generate client: `npm run postinstall`.
   - (Opsional) Seed data awal: `npx tsx prisma/seed.ts`.

2. **Build**:
   - Jalankan `npm run build`. Pastikan tidak ada error lint atau typecheck.

3. **Inisialisasi Admin**:
   - Akun admin dibuat lewat database atau script seed. Gunakan `src/lib/password.ts` untuk hash password secara manual jika diperlukan.

## Pemeliharaan

- **Storage**: Gambar produk disimpan di bucket publik Supabase. Pastikan policy bucket mengizinkan baca publik.
- **Log**: Pantau log lewat platform hosting untuk memantau error pembayaran atau pesanan.

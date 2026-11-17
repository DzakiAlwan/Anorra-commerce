# Deployment & Release Guide - Anorra Commerce

Proyek ini menggunakan stack Next.js (App Router), Prisma (PostgreSQL), dan Supabase Storage.

## Persyaratan Lingkungan (Production)

Pastikan variabel lingkungan berikut sudah dikonfigurasi di platform hosting (Vercel/Railway/VPS):

- `DATABASE_URL`: URL PostgreSQL (disarankan menggunakan session pooler untuk Serverless).
- `AUTH_SECRET`: String acak panjang untuk enkripsi sesi admin.
- `SUPABASE_URL`: URL proyek Supabase Anda.
- `SUPABASE_SECRET_KEY`: Service role key untuk akses storage.
- `SUPABASE_STORAGE_BUCKET`: Nama bucket (default: `product-images`).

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

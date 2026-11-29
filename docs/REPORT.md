# Laporan Perbaikan Halaman Login & Halaman Admin

**Tanggal:** 20 November 2026
**Proyek:** anorra-commerce
**Scope:** Perbaikan halaman login admin, proteksi route, dan detail halaman admin/toko lainnya.

---

## 1. Ringkasan

Halaman login admin sebelumnya **tidak bisa dibuka** karena `/admin/login` berada di dalam `src/app/admin/layout.tsx` yang memanggil `requireAdmin()`. Karena layout tersebut membungkus semua halaman di bawah `/admin`, permintaan ke `/admin/login` selalu dialihkan kembali ke `/admin/login` (redirect loop / 307 berulang). Selain itu, database belum memiliki user dengan role `ADMIN`, sehingga proses login tidak akan pernah berhasil meskipun halamannya diperbaiki.

Perbaikan mencakup:

- Memisahkan route login dari route admin yang diproteksi.
- Membuat akun admin awal lewat seed database.
- Merapikan form login (client component, error state, loading state, redirect jika sudah login).
- Memperbaiki halaman admin yang rusak/inkonsisten (params Next.js 16, event handler di server component, route gambar yang hilang, validasi aksi, tampilan dashboard & daftar pesanan).
- Memisahkan layout toko dan admin agar header toko tidak muncul di area admin.

---

## 2. Masalah yang Ditemukan

| No | Masalah | Dampak | Status |
| --- | --- | --- | --- |
| 1 | `/admin/login` dibungkus `admin/layout.tsx` yang memanggil `requireAdmin()` | Redirect loop: `/admin/login` → `/admin/login` (307) | Diperbaiki |
| 2 | Tidak ada user `ADMIN` di database | Login selalu gagal walau form benar | Diperbaiki |
| 3 | `admin/login/page.tsx` (Server Component) memakai `useActionState` | Tidak valid di Server Component | Diperbaiki |
| 4 | Halaman dinamis admin memakai `params: { slug/id: string }` | Next.js 16 mengirim `params` sebagai Promise; berisiko `undefined` | Diperbaiki |
| 5 | `StatusUpdater` memakai `onChange` di Server Component | Event handler tidak boleh dikirim dari Server Component | Diperbaiki |
| 6 | Link `Kelola Gambar` mengarah ke `/admin/produk/[slug]/gambar` | Route tidak ada → 404 | Diperbaiki |
| 7 | `uploadProductImageAction` tidak memanggil `requireAdmin()` | Upload gambar bisa dipanggil tanpa login | Diperbaiki |
| 8 | Root layout merender `SiteHeader` + `CartProvider` untuk semua halaman | Header toko muncul di halaman login/admin | Diperbaiki |
| 9 | Dashboard menjumlahkan omzet dari semua order termasuk `PENDING`/`CANCELLED` | Angka omzet menyesatkan | Diperbaiki |
| 10 | Form produk duplikat dan error validasi tidak ditampilkan | Admin tidak tahu mengapa simpan gagal | Diperbaiki |
| 11 | Harga "Mulai dari" di beranda (Rp99.000) tidak cocok dengan seed (Rp129.000) | Inkonsistensi informasi | Diperbaiki |
| 12 | `updateOrderStatusAction` menerima status apa pun | Risiko status invalid masuk database | Diperbaiki |

---

## 3. Detail Perubahan

### 3.1 Struktur Route

- Halaman admin yang butuh login dipindah ke route group:
  - `src/app/admin/(protected)/layout.tsx`
  - `src/app/admin/(protected)/page.tsx`
  - `src/app/admin/(protected)/produk/**`
  - `src/app/admin/(protected)/pesanan/**`
- `src/app/admin/login/**` sengaja dibiarkan di luar group `(protected)` sehingga tidak kena `requireAdmin()`.
- Layout toko dipindah ke `src/app/(shop)/layout.tsx` berisi `CartProvider` + `SiteHeader`.
- `src/app/layout.tsx` sekarang hanya layout global (font, metadata, body).
- `src/app/page.tsx` dipindah ke `src/app/(shop)/page.tsx` agar tetap mendapat header toko.

### 3.2 Autentikasi

- `src/server/actions/auth.ts`
  - Email dinormalisasi (`trim` + lowercase).
  - Proses DB + verifikasi password dibungkus `try/catch` agar error infra tidak menampilkan stack trace.
  - `redirect("/admin")` dilakukan setelah cookie session berhasil dibuat.
  - Diekspor tipe `LoginState`.
- `src/app/admin/login/page.tsx`
  - Jika sudah ada session admin → `redirect("/admin")`.
  - Metadata `Login Admin` + `robots: noindex`.
- `src/app/admin/login/form.tsx`
  - Client component dengan `useActionState` + `useFormStatus`.
  - Error tampil dengan `role="alert"`, tombol berubah menjadi "Memeriksa..." saat pending.
  - `autoComplete="username"` / `"current-password"`, fokus otomatis, tautan kembali ke toko.
- `prisma/seed.ts`
  - Membuat/upsert user admin dengan role `ADMIN`.
  - Email/password diambil dari `ADMIN_EMAIL` / `ADMIN_PASSWORD`, default:
    - Email: `admin@anorra.local`
    - Password: `AnorraAdmin123!`
  - Password di-hash memakai scrypt yang sudah ada di `src/lib/password.ts`.
- `.env.example` ditambahi variabel `ADMIN_EMAIL` dan `ADMIN_PASSWORD`.

### 3.3 Halaman Admin

- `(protected)/layout.tsx`: navigasi Dashboard/Produk/Pesanan, email admin, tautan "Lihat toko", tombol Keluar.
- `(protected)/page.tsx` (Dashboard): omzet hanya dari order berstatus `PAID/PROCESSING/SHIPPED/COMPLETED`, ditambah kartu stok menipis (≤ 5) dan daftar 5 pesanan terbaru.
- `(protected)/produk/page.tsx`: daftar produk menampilkan status, jumlah gambar, varian, harga, serta tautan Lihat/Gambar/Edit.
- `(protected)/produk/baru/page.tsx` dan `(protected)/produk/[slug]/page.tsx`:
  - `params` kini `Promise<{ slug: string }>` dan di-`await`.
  - Memakai komponen form produk baru yang sama.
  - Tombol "Kelola gambar" mengarah ke route yang sekarang tersedia.
- `(protected)/produk/[slug]/gambar/page.tsx` **(baru)**: galeri gambar + upload + hapus gambar.
- `(protected)/pesanan/page.tsx`: tabel responsif, empty state, badge status, kolom pembayaran.
- `(protected)/pesanan/[id]/page.tsx`:
  - `params` di-`await`.
  - Form status dipindah ke client component.
  - Ditambahkan section Pembayaran dan Pengiriman.

### 3.4 Komponen & Aksi Baru / Diubah

| File | Keterangan |
| --- | --- |
| `src/components/admin/product-form.tsx` | Form produk client-side, error validasi tampil, tombol pending |
| `src/components/admin/order-status-form.tsx` | Update status pesanan via server action dengan `useTransition` |
| `src/components/admin/delete-image-button.tsx` | Hapus gambar dengan konfirmasi |
| `src/server/actions/products.ts` | Signature `useActionState`, cek slug duplikat, validasi lebih ketat, revalidate |
| `src/server/actions/orders.ts` | Validasi status memakai `orderStatusSchema` |
| `src/server/actions/product-images.ts` | `requireAdmin()` ditambahkan, revalidate halaman gambar, aksi hapus gambar |
| `src/app/(shop)/page.tsx` | Harga awal diselaraskan ke Rp129.000 |

---

## 4. Verifikasi

### 4.1 Perintah

| Perintah | Hasil |
| --- | --- |
| `npm run lint` | Lolos |
| `npm run typecheck` | Lolos |
| `npm run build` | Lolos, route `/admin/produk/[slug]/gambar` ikut terdaftar |
| `npm run db:seed` | Lolos, admin `admin@anorra.local` dibuat |

### 4.2 Uji HTTP (dev server :3100)

| URL | Sebelum | Sesudah |
| --- | --- | --- |
| `/admin/login` (tanpa cookie) | 307 → `/admin/login` (loop) | **200** |
| `/admin` (tanpa cookie) | 307 → `/admin/login` | 307 → `/admin/login` (benar) |
| `/admin/login` (dengan cookie admin) | – | 307 → `/admin` (benar) |
| `/admin`, `/admin/produk`, `/admin/produk/baru` | – | **200** |
| `/admin/produk/kaos-anorra-basic` | – | **200** |
| `/admin/produk/kaos-anorra-basic/gambar` | 404 | **200** |
| `/admin/pesanan`, `/admin/pesanan/[id]` | – | **200** |
| `/`, `/produk`, `/produk/[slug]`, `/keranjang`, `/checkout`, `/pesanan`, `/pesanan/[orderNumber]?token=...` | – | **200** |
| `/api/health` | 200 | 200 |

### 4.3 Uji Kredensial

User admin hasil seed diverifikasi: role `ADMIN`, password `AnorraAdmin123!` lolos `verifyPassword()`.

---

## 5. Cara Pakai

1. Pastikan `.env` berisi `DATABASE_URL` dan `AUTH_SECRET` (minimal 32 karakter).
2. Jalankan seed:
   ```bash
   npm run db:seed
   ```
3. Buka `http://localhost:3000/admin/login`.
4. Login dengan:
   - Email: `admin@anorra.local`
   - Password: `AnorraAdmin123!`
5. Untuk mengubah kredensial, isi `ADMIN_EMAIL` dan `ADMIN_PASSWORD` di `.env`, lalu jalankan ulang seed.
   - Catatan: seed hanya mengubah role menjadi `ADMIN` untuk user yang sudah ada; password baru dipakai saat user dibuat pertama kali.

---

## 6. Catatan Lanjutan

- Ganti password default sebelum aplikasi dipakai bersama/dipublikasikan.
- Upload gambar sengaja dinonaktifkan di `NODE_ENV=production` (perilaku lama dipertahankan).
- Penghapusan gambar hanya menghapus record database; objek di Supabase Storage belum ikut terhapus.
- Status pesanan yang diubah admin menjadi `PAID` belum otomatis mengurangi stok; penurunan stok saat ini hanya terjadi lewat alur pembayaran mock (`settleMockPayment`).
- Pembayaran masih mock (Midtrans/Xendit membutuhkan API key).

---

## 7. Kesimpulan

Semua perbaikan yang diminta sudah diterapkan dan terverifikasi: halaman login dapat dibuka dan dipakai, akun admin tersedia, seluruh halaman admin dapat diakses setelah login, serta beberapa detail halaman lain (dashboard, produk, gambar, pesanan, beranda) sudah diperbaiki dan konsisten.

---

## 8. Pembaruan Tambahan — Katalog Menampilkan Semua Produk

Permintaan lanjutan: daftar produk di katalog harus menampilkan **semua produk yang tersedia**, bukan hanya satu produk.

Perubahan:

- `src/server/queries/catalog.ts`
  - `listCatalogProducts()` tidak lagi memfilter `status: "ACTIVE"`; semua status (Active, Draft, Arsip) ikut tampil.
  - `getCatalogProductBySlug()` juga tidak lagi memfilter `status: "ACTIVE"` agar halaman detail produk arsip/draft tetap bisa dibuka (penting untuk "Kelola gambar").
  - Field `status` ditambahkan ke tipe `CatalogProduct` dan `CatalogProductDetail`.
- `src/components/product/product-card.tsx`
  - Badge status ("Draft" / "Arsip") ditampilkan pada kartu produk yang tidak aktif.
- `src/app/(shop)/produk/[slug]/page.tsx`
  - Badge status ditampilkan di halaman detail.
  - `VariantPicker` menerima prop `isActive`.
- `src/components/product/variant-picker.tsx`
  - Tombol "Tambah ke keranjang" dinonaktifkan dan muncul pesan untuk produk yang tidak aktif, sehingga user tidak mencheckout produk yang akan ditolak server.

Verifikasi:

- `npm run build`, `npm run lint`, `npm run typecheck` lolos.
- Uji produksi (`npm run start` port 3200): `/produk` menampilkan **2 produk ditemukan** (sebelumnya hanya 1 karena filter status).
- `/produk/kaos-anorra-basic` dan `/produk/apa-ajaaa` keduanya **200**.
- Saat pengujian, status `apa ajaaa` sudah diubah menjadi `ACTIVE` melalui form admin, sehingga badge "Arsip" tidak muncul; logika badge aktif otomatis bila ada produk berstatus Draft/Arsip.

---

## 9. Pembaruan Tambahan — Input Stok & Ukuran di Form Produk

Permintaan: form **Tambah produk** dan **Edit produk** harus bisa memasukkan stok dan ukuran/varian yang tersedia.

Perubahan:

- `src/components/admin/product-form.tsx`
  - Ditambahkan section dinamis **"Ukuran, warna & stok"**.
  - Setiap baris varian berisi: **Ukuran**, **Warna**, **SKU**, **Stok tersedia**, dan **Harga varian (opsional)**.
  - Tombol **"+ Tambah ukuran/varian"** untuk menambah baris dan **"Hapus varian"** per baris.
  - Data varian dikirim sebagai JSON lewat input hidden `variants`; baris kosong otomatis diabaikan.
  - Saat edit, varian yang sudah ada ditampilkan dan nilainya diisi otomatis.
- `src/server/actions/products.ts`
  - `upsertProductAction` kini mem-parsing dan memvalidasi array varian memakai `variantInputSchema`.
  - Validasi: SKU unik, kombinasi warna/ukuran tidak duplikat, varian harus milik produk yang sedang diedit, stok minimal 0.
  - Produk baru dibuat dengan varian nested; produk yang diedit variannya di-update atau ditambahkan.
  - `revalidatePath` ditambahkan untuk halaman edit dan kelola gambar.
- `src/app/admin/(protected)/produk/[slug]/page.tsx`
  - Query varian produk diambil dan diteruskan ke `ProductForm`.

Verifikasi:

- `npm run build`, `npm run lint`, `npm run typecheck` lolos.
- `/admin/produk/baru` dan `/admin/produk/kaos-anorra-basic` mengembalikan **200** dan menampilkan input ukuran, SKU, stok, serta tombol tambah varian.
- Schema validasi varian diuji langsung: `{ size: "M", color: "Hitam", sku: "ANR-BASIC-M-HITAM", stock: "12" }` lolos dan `stock` terkonversi menjadi angka `12`.

---

## 10. Penyesuaian UI Mengikuti Template Cozastore

Sumber desain: `E:/job website/cozastore-v1.0.0.zip` (template statis Cozastore, diekstrak sementara untuk referensi).

Perubahan:

- `src/app/globals.css` & `src/app/layout.tsx`
  - Font diganti ke **Poppins** (teks) dan **Playfair Display** (judul) lewat `next/font/google`.
  - Warna utama template dipakai: ungu `#717fe0`, hitam `#222`, abu, dan putih.
  - Tombol dan judul memakai gaya uppercase/letter-spacing khas template.
- `src/components/layout/site-header.tsx`
  - Top bar gelap dengan promo, tautan lacak pesanan/admin, dan mata uang.
  - Navbar putih dengan logo "ANORRA.", menu desktop, ikon pencarian & keranjang dengan badge, serta menu mobile.
- `src/components/layout/site-footer.tsx` **(baru)**
  - Footer gelap dengan 4 kolom: brand, Katalog, Bantuan, Admin, dan copyright.
  - Dipasang di `src/app/(shop)/layout.tsx` sehingga muncul di semua halaman toko.
- `src/app/(shop)/page.tsx`
  - Hero dua kolom dengan gradasi, label uppercase, judul besar, tombol utama, dan kartu produk unggulan.
  - Blok kategori bergaya banner Cozastore, produk terbaru dari database, serta section "tentang".
- `src/components/product/product-card.tsx`
  - Kartu tanpa border: gambar rasio 3/4, overlay "Lihat produk" saat hover, nama abu kecil, harga dengan letter-spacing, badge status.
- `src/app/(shop)/produk/page.tsx` & `src/components/product/product-filters.tsx`
  - Breadcrumb, judul display, filter kotak dengan fokus ungu, grid produk 4 kolom.
- `src/app/(shop)/produk/[slug]/page.tsx` & `src/components/product/variant-picker.tsx`
  - Detail produk dua kolom bergaya Cozastore: galeri gambar + info produk.
  - Pilihan warna/ukuran memakai dropdown, stepper jumlah, tombol "Tambah ke keranjang" ungu, dan keterangan stok/SKU.
- `src/components/cart/cart-view.tsx`, `src/app/(shop)/keranjang/page.tsx`, `src/app/(shop)/checkout/page.tsx`, `src/components/checkout/checkout-view.tsx`
  - Tabel keranjang dan ringkasan kotak, form checkout kotak dengan aksen ungu, breadcrumb konsisten.
- `src/components/ui/button.tsx` & `src/components/orders/order-history-list.tsx`
  - Tombol kotak uppercase ungu/hitam, riwayat pesanan disesuaikan.

Verifikasi:

- `npm run build`, `npm run lint`, `npm run typecheck` lolos.
- Cek HTTP: `/`, `/produk`, `/produk/[slug]`, `/keranjang`, `/checkout`, `/pesanan`, `/admin/login` semuanya **200**.
- Halaman beranda terdeteksi memuat hero, top bar, dan footer baru.

Catatan: template Cozastore memakai Bootstrap + jQuery; tidak diimpor langsung. Gaya visualnya diterjemahkan ke komponen React/Tailwind yang sudah ada agar fungsionalitas Next.js tetap berjalan.

---

## 11. Penyempurnaan Visual Tambahan

Permintaan: tampilan dibuat lebih menarik lagi.

Perubahan:

- `src/components/home/hero-carousel.tsx` **(baru)**
  - Hero slider 3 slide dengan auto-advance (6,5 detik), tombol prev/next, dan indikator dot.
  - Setiap slide punya gradasi, judul besar, deskripsi, CTA, dan kartu produk.
  - Animasi `fadeUp` ditambahkan di `globals.css`.
  - Hero lama di `src/app/(shop)/page.tsx` diganti dengan komponen ini.
- Beranda
  - Promo strip tiga poin (kualitas, pengiriman, stok) di bawah hero.
  - Section newsletter/CTA ungu sebelum footer.
- `src/components/layout/site-header.tsx`
  - Ikon pencarian kini membuka modal search (GET `/produk?q=`), bisa ditutup dengan ESC atau klik luar.
- `src/components/product/product-gallery.tsx` **(baru)**
  - Galeri produk interaktif: klik thumbnail untuk mengganti gambar utama, dengan border ungu pada gambar aktif.
  - Dipasang di `src/app/(shop)/produk/[slug]/page.tsx`.
- `src/components/product/product-card.tsx`
  - Ikon hati muncul saat hover, garis bawah ungu animasi, dan efek zoom pada gambar.
- `src/components/layout/back-to-top.tsx` **(baru)**
  - Tombol mengambang "kembali ke atas" yang muncul setelah scroll 400px, dipasang di layout toko.

Verifikasi:

- `npm run build`, `npm run lint`, `npm run typecheck` lolos.
- Semua halaman utama (**/**, **/produk**, detail produk, keranjang, checkout, pesanan, login) mengembalikan **200**.
- HTML beranda terdeteksi memuat carousel, promo strip, dan newsletter; halaman detail terdeteksi memuat thumbnail galeri interaktif.

---

## 12. Payment Gateway Midtrans

Permintaan: pembayaran memakai **Midtrans** menggantikan pembayaran mock.

### Implementasi

- `src/lib/midtrans.ts` **(baru)**
  - Konfigurasi sandbox/produksi (`MIDTRANS_IS_PRODUCTION`).
  - `createSnapTransaction()` membuat transaksi Snap lewat API Midtrans.
  - `verifyMidtransSignature()` memverifikasi SHA512 `order_id + status_code + gross_amount + server_key`.
- `src/server/services/orders.ts`
  - Order dibuat dengan `provider: "midtrans"` dan `externalId` = nomor pesanan.
  - Logika settlement diekstrak jadi `settlePaidOrderInTransaction()` agar idempoten (stok hanya berkurang sekali).
  - Ditambahkan `settleMidtransOrder()` dan `failMidtransOrder()`.
- `src/server/actions/orders.ts`
  - `createMidtransPaymentAction(orderNumber, accessToken)`: membuat Snap token, mengirim detail pelanggan, item, ongkir, dan callback finish.
  - `confirmMidtransPaymentAction(orderNumber, accessToken)`: memverifikasi status transaksi ke Core API Midtrans (signature bila tersedia + nominal) sebelum order ditandai lunas, sehingga tidak bisa dipalsukan dari browser.
  - `payOrderAction` (mock) tetap ada sebagai fallback development.
- `src/app/api/payments/midtrans/notification/route.ts` **(baru)**
  - Webhook notifikasi Midtrans: verifikasi signature, cocokkan `gross_amount` dengan total order.
  - `settlement` / `capture + accept` → order `PAID`, payment `PAID`, stok dikurangi sekali.
  - `expire` → order `CANCELLED`, payment `EXPIRED`; `cancel`/`deny` → `FAILED`.
- `src/components/orders/midtrans-payment-button.tsx` **(baru)**
  - Memuat Snap.js dari URL sandbox/produksi, membuka popup `window.snap.pay`, lalu `router.refresh()`.
- `src/app/(shop)/pesanan/[orderNumber]/page.tsx`
  - Halaman detail pesanan menampilkan tombol Midtrans saat tagihan masih `PENDING`.
  - Jika Midtrans belum dikonfigurasi: produksi menampilkan pesan, development menampilkan tombol simulasi lama.

### Variabel Environment Baru

```env
MIDTRANS_SERVER_KEY="SB-Mid-server-..."
MIDTRANS_CLIENT_KEY="SB-Mid-client-..."
MIDTRANS_IS_PRODUCTION="false"
APP_URL="http://localhost:3000"
```

### Cara Pakai

1. Ambil Server Key & Client Key dari Dashboard Midtrans (sandbox) dan isi ke `.env`.
2. Di Dashboard Midtrans, atur **Notification URL** ke:
   `https://<domain-anda>/api/payments/midtrans/notification`
3. Jalankan aplikasi, buat pesanan, lalu klik **Bayar dengan Midtrans** di halaman detail pesanan.

### Verifikasi

- `npm run build`, `npm run lint`, `npm run typecheck` lolos.
- Route webhook terdaftar: `ƒ /api/payments/midtrans/notification`.
- Uji webhook dengan Server Key dummy:
  - Signature valid → **200** `{"status":"ok"}`.
  - Signature salah → **401** `Signature tidak valid.`
- Kredensial dummy hanya dipakai saat uji dan sudah dihapus; aplikasi kembali ke kondisi tanpa konfigurasi Midtrans sampai `.env` diisi.

# Product Requirements Document (PRD)
**Nama Proyek:** Website E-Commerce Pakaian (Apparel Store)  
**Versi Dokumen:** 1.0  
**Status:** Siap Pengembangan (Development / Sandbox)  
**Tech Stack Rekomendasi:** Python (FastAPI / Flask / Django), Supabase (PostgreSQL, Auth, Storage), Midtrans Snap API (Sandbox $\rightarrow$ Production).

---

## 1. Tujuan Produk & Ruang Lingkup
Membangun platform *e-commerce* berbasis web khusus penjualan pakaian yang memisahkan peran secara tegas antara **Admin** (pengelola operasional, katalog, stok varian ukuran/warna, dan pemrosesan pesanan) dan **User** (pelanggan yang menelusuri katalog, memilih varian pakaian, melakukan *checkout*, serta membayar secara otomatis menggunakan Midtrans).

### Batasan Ruang Lingkup (MVP)
* **Single-Store (Toko Tunggal):** Dikelola oleh satu tim admin internal (bukan *marketplace* multi-vendor).
* **Pembayaran Otomatis:** Menggunakan Midtrans Snap (QRIS, Virtual Account, E-Wallet) dengan sinkronisasi status pesanan *real-time* melalui Webhook.
* **Manajemen Varian Pakaian:** Setiap produk memiliki kombinasi **Ukuran (S, M, L, XL, XXL)** dan **Warna** dengan pencatatan stok per varian.

---

## 2. Peran Pengguna & Hak Akses (Role-Based Access Control)

| Fitur / Modul | User (Customer) | Admin |
| :--- | :---: | :---: |
| Registrasi, Login, & Profil Akun | Ya | Ya |
| Melihat Katalog, Filter Kategori, & Detail Produk | Ya | Ya |
| Melihat Ketersediaan Stok per Ukuran & Warna | Ya | Ya |
| Mengelola Keranjang Belanja (*Cart*) | Ya | Tidak |
| Melakukan *Checkout* & Pembayaran Midtrans | Ya | Tidak |
| Melihat Riwayat Pesanan & Nomor Resi | Ya | Ya (Semua User) |
| CRUD Kategori & Produk Pakaian | Tidak | Ya |
| Mengelola Varian Produk (Ukuran, Warna, Harga, Stok) | Tidak | Ya |
| Upload Foto Produk ke Supabase Storage | Tidak | Ya |
| Mengubah Status Pengiriman & Input Nomor Resi | Tidak | Ya |
| Melihat Ringkasan Penjualan & Laporan Transaksi | Tidak | Ya |

---

## 3. Kebutuhan Fungsional (Functional Requirements)

### A. Modul Autentikasi & Manajemen Akun
* **FR-01 (Registrasi & Login):** Pengguna dapat mendaftar menggunakan email dan kata sandi (terintegrasi dengan Supabase Auth atau sistem JWT *custom*) dengan peran default `user`.
* **FR-02 (Manajemen Alamat):** User dapat menyimpan dan memperbarui alamat pengiriman lengkap (Nama Penerima, No. HP, Provinsi, Kota/Kabupaten, Kecamatan, Kode Pos, Alamat Detail).
* **FR-03 (Proteksi Rute):** Endpoint `/admin/*` hanya dapat diakses oleh akun dengan kolom `role = 'admin'`.

### B. Modul Katalog & Varian Pakaian (Admin & User)
* **FR-04 (Manajemen Kategori):** Admin dapat membuat, mengubah, dan menghapus kategori pakaian (misalnya: *Kaos, Kemeja, Jaket, Celana, Aksesoris*).
* **FR-05 (Manajemen Produk Utama):** Admin dapat mengelola informasi dasar produk: nama pakaian, *slug* URL, deskripsi bahan/ukuran (*size chart*), harga dasar, berat (gram) untuk kalkulasi ongkir, dan status aktif.
* **FR-06 (Manajemen Varian / SKU):** Satu produk pakaian dapat memiliki banyak varian (contoh: *Kaos Hitam - L*, *Kaos Hitam - XL*, *Kaos Putih - L*). Stok dikurangi berdasarkan `variant_id` yang dibeli.
* **FR-07 (Pencarian & Filter):** User dapat mencari pakaian berdasarkan nama, memfilter berdasarkan kategori, rentang harga, atau ketersediaan ukuran.

### C. Modul Keranjang Belanja & Checkout (User)
* **FR-08 (Keranjang Belanja):** User dapat menambahkan varian pakaian ke keranjang, mengubah jumlah (*quantity*), atau menghapus item. Sistem wajib memvalidasi agar `quantity` tidak melebihi `stock` varian saat ini.
* **FR-09 (Perhitungan Total & Ongkir):** Sistem menghitung `subtotal` + `shipping_cost` = `grand_total`.
* **FR-10 (Pembuatan Pesanan & Token Midtrans):** Saat user menekan tombol **Bayar Sekarang**, backend membuat record pesanan berstatus `PENDING`, meminta `snap_token` ke API Midtrans, dan mengembalikannya ke frontend untuk memunculkan pop-up pembayaran.

### D. Modul Pembayaran & Webhook (Sistem & Midtrans)
* **FR-11 (Penerimaan Webhook):** Backend menyediakan endpoint `POST /api/payments/webhook` yang menerima notifikasi HTTP dari server Midtrans.
* **FR-12 (Validasi Keamanan):** Backend menghitung hash `SHA512(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY)` dan mencocokkannya dengan `signature_key` dari payload Midtrans.
* **FR-13 (Pembaruan Status & Pengurangan Stok Otomatis):**
  * Jika `transaction_status` adalah `settlement` atau `capture` (dan `fraud_status == 'accept'`), status pesanan berubah menjadi `PAID`, waktu bayar dicatat, dan stok pada tabel `product_variants` otomatis berkurang.
  * Jika `expire`, `cancel`, atau `deny`, status pesanan berubah menjadi `CANCELLED`.

### E. Modul Manajemen Pesanan & Pengiriman (Admin)
* **FR-14 (Daftar Pesanan Masuk):** Admin melihat daftar seluruh pesanan beserta filter status (`PENDING`, `PAID`, `PROCESSING`, `SHIPPED`, `COMPLETED`, `CANCELLED`).
* **FR-15 (Proses & Input Resi):** Untuk pesanan berstatus `PAID`, Admin mengemas barang (status `PROCESSING`), lalu menginput nama kurir dan nomor resi sehingga status berubah menjadi `SHIPPED` dan dapat dipantau oleh User.

---

## 4. Alur Sistem (System Flows)

### 4.1 Alur Pembelian & Pembayaran User (End-to-End)
1. **Eksplorasi:** User membuka halaman katalog $\rightarrow$ memilih pakaian $\rightarrow$ memilih **Warna** dan **Ukuran**.
2. **Keranjang:** User klik **Tambah ke Keranjang** $\rightarrow$ sistem menyimpan `variant_id` dan `qty` ke tabel `cart_items`.
3. **Checkout:** User membuka halaman *Checkout* $\rightarrow$ mengisi/memilih alamat pengiriman $\rightarrow$ memilih layanan pengiriman $\rightarrow$ klik **Buat Pesanan**.
4. **Inisiasi Transaksi:**
   * Backend memvalidasi ulang ketersediaan stok semua item.
   * Backend membuat record baru di tabel `orders` dengan `order_code` unik (misal: `ORD-20261129-XXXX`) dan status `PENDING`.
   * Backend memanggil Midtrans Snap API menggunakan `MIDTRANS_SERVER_KEY` $\rightarrow$ memperoleh `snap_token`.
5. **Pembayaran:** Frontend memanggil `window.snap.pay(snap_token)` menggunakan `MIDTRANS_CLIENT_KEY`. User menyelesaikan pembayaran via QRIS / VA / E-Wallet.
6. **Sinkronisasi Webhook:**
   * Server Midtrans mengirim POST request ke `/api/payments/webhook`.
   * Backend memverifikasi `signature_key` dan mengecek *idempotency* (memastikan order belum berstatus `PAID`).
   * Backend mengubah status `orders` menjadi `PAID` dan mengurangi `stock` di tabel `product_variants` dalam satu transaksi database (*atomic transaction*).
7. **Pengiriman:** Admin memproses pesanan $\rightarrow$ memasukkan nomor resi (`SHIPPED`) $\rightarrow$ User menerima paket dan mengonfirmasi pesanan selesai (`COMPLETED`).

### 4.2 Alur Manajemen Katalog oleh Admin
1. Admin login ke `/admin/dashboard`.
2. Admin membuat Kategori (jika belum ada) $\rightarrow$ membuat Produk baru (mengisi nama, deskripsi, berat, dan mengunggah gambar ke Supabase Storage untuk mendapatkan URL publik).
3. Admin menambahkan baris Varian Produk (SKU, Ukuran, Warna, Stok Awal, Harga Tambahan jika ada).
4. Produk tampil secara langsung di halaman toko User.

---

## 5. Entity Relationship Diagram (ERD) & Skema Database

### Diagram Relasi (Mermaid ERD)

```mermaid
erDiagram
    USERS ||--o{ USER_ADDRESSES : "memiliki"
    USERS ||--|| CARTS : "memiliki"
    USERS ||--o{ ORDERS : "membuat"
    CARTS ||--o{ CART_ITEMS : "berisi"
    CATEGORIES ||--o{ PRODUCTS : "mengelompokkan"
    PRODUCTS ||--o{ PRODUCT_IMAGES : "memiliki"
    PRODUCTS ||--o{ PRODUCT_VARIANTS : "memiliki"
    PRODUCT_VARIANTS ||--o{ CART_ITEMS : "dipilih_di"
    PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : "dipesan_di"
    ORDERS ||--o{ ORDER_ITEMS : "memuat"
    ORDERS ||--|| PAYMENTS : "dibayar_melalui"
```

### Detail Struktur Tabel (PostgreSQL / Supabase)

#### 1. `users`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `UUID` (PK) | Primary Key (sinkron dengan `auth.users.id` Supabase) |
| `full_name` | `VARCHAR(100)` | Nama lengkap pengguna |
| `email` | `VARCHAR(150)` | Unique, email login |
| `phone` | `VARCHAR(20)` | Nomor WhatsApp / telepon |
| `role` | `VARCHAR(20)` | `'user'` atau `'admin'` (Default: `'user'`) |
| `created_at` | `TIMESTAMPTZ` | Waktu pendaftaran |

#### 2. `user_addresses`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `UUID` (PK) | Primary Key |
| `user_id` | `UUID` (FK) | Referensi ke `users.id` |
| `recipient_name` | `VARCHAR(100)` | Nama penerima paket |
| `phone` | `VARCHAR(20)` | Nomor telepon penerima |
| `province` | `VARCHAR(100)` | Nama provinsi |
| `city` | `VARCHAR(100)` | Nama kota/kabupaten |
| `district` | `VARCHAR(100)` | Nama kecamatan |
| `postal_code` | `VARCHAR(10)` | Kode pos |
| `address_line` | `TEXT` | Jalan, nomor rumah, patokan |
| `is_default` | `BOOLEAN` | Penanda alamat utama |

#### 3. `categories`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `UUID` (PK) | Primary Key |
| `name` | `VARCHAR(100)` | Nama kategori (Kaos, Kemeja, Jaket, dll.) |
| `slug` | `VARCHAR(120)` | Unique, URL-friendly |

#### 4. `products`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `UUID` (PK) | Primary Key |
| `category_id` | `UUID` (FK) | Referensi ke `categories.id` |
| `name` | `VARCHAR(200)` | Nama produk pakaian |
| `slug` | `VARCHAR(220)` | Unique |
| `description` | `TEXT` | Deskripsi bahan, potongan (*fitting*), dan perawatan |
| `size_chart_url` | `TEXT` | URL gambar panduan ukuran (opsional) |
| `base_price` | `NUMERIC(12,2)` | Harga dasar produk |
| `weight_gram` | `INT` | Berat per item dalam gram (untuk ongkir) |
| `is_active` | `BOOLEAN` | Status tampil di katalog (Default: `true`) |
| `created_at` | `TIMESTAMPTZ` | Waktu dibuat |

#### 5. `product_images`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `UUID` (PK) | Primary Key |
| `product_id` | `UUID` (FK) | Referensi ke `products.id` |
| `image_url` | `TEXT` | URL publik dari Supabase Storage |
| `is_primary` | `BOOLEAN` | Penanda foto sampul utama |

#### 6. `product_variants`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `UUID` (PK) | Primary Key |
| `product_id` | `UUID` (FK) | Referensi ke `products.id` |
| `sku` | `VARCHAR(50)` | Unique, kode stok (misal: `KAO-HTM-L`) |
| `size` | `VARCHAR(20)` | Ukuran (`S`, `M`, `L`, `XL`, `XXL`) |
| `color` | `VARCHAR(50)` | Nama warna (`Hitam`, `Putih`, `Navy`) |
| `price_override` | `NUMERIC(12,2)` | Nullable; diisi jika ukuran besar (misal XXL) harganya berbeda |
| `stock` | `INT` | Jumlah stok tersedia (`CHECK (stock >= 0)`) |

#### 7. `carts` & `cart_items`
* **`carts`:** `id` (UUID PK), `user_id` (UUID FK Unique), `updated_at` (TIMESTAMPTZ).
* **`cart_items`:** `id` (UUID PK), `cart_id` (UUID FK), `variant_id` (UUID FK), `quantity` (INT).

#### 8. `orders`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `UUID` (PK) | Primary Key |
| `order_code` | `VARCHAR(50)` | Unique, dikirim sebagai `order_id` ke Midtrans |
| `user_id` | `UUID` (FK) | Referensi ke `users.id` |
| `shipping_address_snapshot` | `JSONB` | Salinan alamat saat checkout agar tidak berubah jika user edit profil |
| `subtotal` | `NUMERIC(12,2)` | Total harga barang |
| `shipping_cost` | `NUMERIC(12,2)` | Biaya pengiriman |
| `grand_total` | `NUMERIC(12,2)` | Total tagihan (`subtotal + shipping_cost`) |
| `courier_name` | `VARCHAR(50)` | Kurir pengiriman (JNE, J&T, SiCepat, dll.) |
| `tracking_number` | `VARCHAR(100)` | Nomor resi pengiriman (diisi Admin) |
| `status` | `VARCHAR(30)` | `'PENDING'`, `'PAID'`, `'PROCESSING'`, `'SHIPPED'`, `'COMPLETED'`, `'CANCELLED'` |
| `created_at` | `TIMESTAMPTZ` | Waktu pesanan dibuat |

#### 9. `order_items`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `UUID` (PK) | Primary Key |
| `order_id` | `UUID` (FK) | Referensi ke `orders.id` |
| `variant_id` | `UUID` (FK) | Referensi ke `product_variants.id` |
| `product_name_snapshot` | `VARCHAR(200)` | Nama produk saat dibeli |
| `variant_info_snapshot` | `VARCHAR(100)` | Contoh: `"Hitam - L"` |
| `unit_price` | `NUMERIC(12,2)` | Harga satuan saat transaksi terjadi |
| `quantity` | `INT` | Jumlah yang dibeli |

#### 10. `payments`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `UUID` (PK) | Primary Key |
| `order_id` | `UUID` (FK) | Referensi ke `orders.id` |
| `snap_token` | `TEXT` | Token pop-up Snap dari Midtrans |
| `snap_redirect_url` | `TEXT` | URL pembayaran alternatif Midtrans |
| `midtrans_transaction_id` | `VARCHAR(100)` | ID transaksi dari Midtrans |
| `payment_type` | `VARCHAR(50)` | Contoh: `qris`, `bank_transfer`, `gopay` |
| `transaction_status` | `VARCHAR(50)` | Status mentah dari webhook (`pending`, `settlement`, `expire`) |
| `raw_webhook_payload` | `JSONB` | Log respons webhook untuk kebutuhan audit/debugging |
| `paid_at` | `TIMESTAMPTZ` | Waktu pembayaran terkonfirmasi lunas |

---

## 6. Spesifikasi Endpoint API Utama

### Autentikasi & Produk (Publik & User)
* `POST /api/auth/register` — Registrasi akun baru (`role: user`).
* `POST /api/auth/login` — Autentikasi dan pengambilan token sesi.
* `GET /api/products` — Daftar produk dengan query filter (`?category=`, `?search=`, `?size=`).
* `GET /api/products/{slug}` — Detail produk beserta galeri foto dan daftar varian ukuran/warna.

### Keranjang & Checkout (User Terautentikasi)
* `GET /api/cart` — Melihat isi keranjang user saat ini.
* `POST /api/cart/items` — Menambah/memperbarui jumlah varian di keranjang.
* `POST /api/orders/checkout` — Validasi stok, buat record `orders`, generate `snap_token` Midtrans, dan kosongkan keranjang.
* `GET /api/orders/my-orders` — Melihat riwayat pesanan dan status pengiriman user.

### Pembayaran Webhook (Server-to-Server Midtrans)
* `POST /api/payments/webhook` — Menerima notifikasi dari Midtrans, memverifikasi `signature_key`, memperbarui status `orders` $\rightarrow$ `PAID`, dan mengurangi stok varian.

### Manajemen Toko (Khusus Role `admin`)
* `POST /api/admin/products` — Membuat produk pakaian baru.
* `POST /api/admin/products/{id}/variants` — Menambahkan varian ukuran, warna, dan stok.
* `PATCH /api/admin/variants/{id}/stock` — Penyesuaian stok manual (*restock*).
* `GET /api/admin/orders` — Melihat seluruh transaksi masuk.
* `PATCH /api/admin/orders/{id}/ship` — Memperbarui status menjadi `SHIPPED` dan menyimpan nomor resi.

---

## 7. Kebutuhan Non-Fungsional & Keamanan
1. **Atomic Stock Deduction (Pencegahan Overselling):** Pengurangan stok varian wajib menggunakan transaksi database (*database transaction* / `SELECT ... FOR UPDATE`) agar dua pembeli yang membayar di detik yang sama untuk stok terakhir tidak menyebabkan stok menjadi minus.
2. **Idempotency pada Webhook:** Endpoint webhook harus memeriksa apakah status pesanan sudah `PAID` sebelum mengeksekusi pengurangan stok, karena Midtrans dapat mengirim ulang notifikasi jika terjadi keterlambatan jaringan.
3. **Kerahasiaan Kredensial:** Variabel `MIDTRANS_SERVER_KEY` dan `SUPABASE_SERVICE_ROLE_KEY` hanya disimpan di sisi server (`.env`) dan tidak pernah dikirim ke sisi klien/browser.
4. **Responsivitas Antarmuka:** Tampilan katalog, pemilih ukuran, dan pop-up pembayaran Midtrans Snap wajib optimal di layar ponsel (*mobile-first*) maupun desktop.
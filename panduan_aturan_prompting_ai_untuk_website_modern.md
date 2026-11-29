# Panduan Aturan & Best Practices Memerintahkan AI Membuat Website Kreatif & Modern

Dokumen ini berisi kumpulan aturan, struktur, dan kata kunci ajaib (*magic keywords*) yang dapat Anda gunakan sebagai instruksi (*system prompt* atau *user prompt*) agar AI menghasilkan kode website yang modern, interaktif, responsif, dan jauh dari kesan kaku/jadul.

---

## 1. Aturan Dasar (Core Rules)
Saat memulai percakapan dengan AI, selalu tetapkan batasan teknis dan ekspektasi kualitas sejak awal:

* **Hindari Desain Generik:** Perintahkan AI untuk *tidak* menggunakan tampilan standar bawaan (seperti Bootstrap default atau warna biru/abu-abu standar yang membosankan).
* **Mobile-First & Responsif:** Wajibkan AI memastikan tampilan sempurna di layar HP (*mobile*), tablet, dan desktop menggunakan CSS Grid dan Flexbox modern.
* **Konten Realistis:** Larang penggunaan teks *Lorem Ipsum*. Minta AI membuat teks (*copywriting*) yang relevan, persuasif, dan sesuai dengan tema website.
* **Aset Visual Berkualitas:** Minta AI menggunakan ikon dari pustaka modern (seperti *Lucide Icons*, *Heroicons*, atau *Phosphor Icons*) dan gambar *placeholder* berkualitas tinggi (misalnya dari *Unsplash*).

---

## 2. Aturan Estetika & Desain UI/UX Modern
Gunakan istilah-istilah desain berikut untuk mengarahkan gaya visual AI:

* **Gaya Visual (Pilih salah satu yang sesuai):**
  * *Bento Grid Layout* (tata letak kotak-kotak modular seperti desain Apple).
  * *Glassmorphism* (efek kaca transparan buram dengan *backdrop-blur* dan border tipis).
  * *Dark Mode Sleek* (latar belakang gelap pekat seperti `#09090b` atau `#0f172a` dengan aksen warna neon atau gradien lembut).
  * *Minimalist Editorial* (banyak ruang kosong/*whitespace*, tipografi besar dan tegas, serta garis pemisah tipis).
  * *Neubrutalism* (warna kontras tinggi, garis tepi hitam tebal, bayangan keras tanpa blur).
* **Tipografi & Hierarki:**
  * Gunakan font modern dari Google Fonts (seperti *Plus Jakarta Sans*, *Inter*, *Space Grotesk*, atau *Outfit*).
  * Terapkan kontras ukuran yang jelas antara judul utama (*Hero Heading*), sub-judul, dan teks paragraf.
* **Palet Warna:**
  * Terapkan aturan **60-30-10** (60% warna dominan/latar, 30% warna sekunder/kartu, 10% warna aksen untuk tombol *Call-to-Action*).

---

## 3. Aturan Interaktivitas & Mikro-Animasi
Website modern terasa "hidup" karena interaksi kecilnya. Selalu sertakan aturan ini:

* **Hover States:** Setiap tombol, kartu, dan tautan wajib memiliki efek transisi halus saat kursor diarahkan (misalnya: sedikit terangkat `translateY(-4px)`, perubahan warna latar, atau efek cahaya/*glow*).
* **Animasi Scroll:** Minta AI menambahkan efek kemunculan elemen secara halus (*fade-in* atau *slide-up*) saat pengguna menggulir halaman (*scroll*).
* **Smooth Scrolling:** Aktifkan navigasi gulir yang mulus antar bagian (*section*).

---

## 4. Aturan Teknis & Arsitektur Kode
Agar kode bersih dan mudah dikelola:

* **Tech Stack Modern:** Spesifikasikan alat yang digunakan, misalnya: *"Gunakan HTML5 semantik, Tailwind CSS (via CDN), dan Vanilla JavaScript modern (ES6+)"* atau *"Gunakan React dengan Tailwind CSS dan Framer Motion"*.
* **Komponen Modular:** Minta kode ditulis dengan struktur yang rapi, diberi komentar pada setiap bagian (*Navbar, Hero, Features, Testimonials, Footer*), dan mudah dimodifikasi.

---

## 5. Template Prompt Siap Pakai (Copy-Paste)

Anda bisa menyalin dan menempelkan (*paste*) aturan di bawah ini setiap kali meminta AI membuatkan website:

```text
Bertindaklah sebagai Senior UI/UX Designer dan Frontend Developer ahli. Buatkan saya website [SEBUTKAN JENIS WEBSITE, misal: Agensi Kreatif / Portofolio / SaaS] dengan standar desain modern tahun 2026.

PATUHI ATURAN BERIKUT:
1. Desain & Tata Letak: Gunakan gaya [PILIH GAYA, misal: Dark Mode dengan Bento Grid dan sentuhan Glassmorphism]. Pastikan banyak whitespace agar tidak sesak.
2. Tipografi: Gunakan font modern dari Google Fonts (kombinasi Space Grotesk untuk judul dan Inter untuk teks).
3. Warna: Gunakan palet warna yang harmonis dengan kontras tinggi dan aksen gradien yang elegan.
4. Interaktivitas: Tambahkan mikro-animasi yang halus (efek hover pada kartu dan tombol, animasi transisi, serta navigasi yang responsif untuk mobile/hamburger menu).
5. Konten: DILARANG menggunakan Lorem Ipsum. Buat copywriting dalam bahasa Indonesia yang profesional, menarik, dan relevan dengan topik.
6. Teknis: Gunakan HTML5 semantik, Tailwind CSS, dan Lucide Icons. Pastikan 100% responsif di semua ukuran layar.

Struktur halaman yang harus ada:
- Sticky Navbar dengan efek blur
- Hero Section yang mencolok dengan tombol CTA utama dan sekunder
- Bagian Fitur/Layanan menggunakan tata letak Bento Grid
- Bagian Testimoni atau Studi Kasus
- Bagian FAQ (Accordion interaktif)
- Footer modern yang lengkap
```

---

## 6. Tips Melakukan Iterasi (Revisi)
Jika hasil pertama belum memuaskan, gunakan perintah lanjutan berikut:
* *"Buat bagian Hero Section lebih berani dengan tipografi yang lebih besar dan tambahkan efek cahaya (glow) di belakang elemen utama."*
* *"Perbaiki jarak (padding dan margin) antar bagian agar terlihat lebih lega dan profesional."*
* *"Tambahkan fitur interaktif menggunakan JavaScript pada bagian [nama bagian], seperti filter kategori atau modal popup."*
import Image from "next/image";
import Link from "next/link";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { ProductCard } from "@/components/product/product-card";
import { listCatalogProducts } from "@/server/queries/catalog";

export const dynamic = "force-dynamic";

const highlights = [
  {
    title: "Katalog rapi",
    description: "Produk dikelompokkan per kategori dengan varian ukuran dan warna.",
  },
  {
    title: "Checkout jelas",
    description: "Alamat, ongkir, dan ringkasan biaya tampil sebelum pembayaran.",
  },
  {
    title: "Stok terkendali",
    description: "Stok per varian mengikuti pesanan yang sudah dibayar.",
  },
];

const CATEGORY_BANNERS = [
  {
    href: "/produk",
    image: "/images/tailstore/cat-image1.jpg",
    title: "Semua produk",
    subtitle: "Lihat katalog",
    cta: "Belanja",
  },
  {
    href: "/produk?kategori=kaos",
    image: "/images/tailstore/cat-image4.jpg",
    title: "Kaos",
    subtitle: "Basic & nyaman",
    cta: "Belanja",
  },
  {
    href: "/pesanan",
    image: "/images/tailstore/cat-image5.jpg",
    title: "Pesanan saya",
    subtitle: "Lacak pesanan",
    cta: "Pesanan",
  },
];

const POSTS = [
  {
    href: "/produk",
    image: "/images/tailstore/image.png",
    category: "Fashion trends",
    title: "Tren fashion terkini untuk keseharian",
  },
  {
    href: "/produk",
    image: "/images/tailstore/image2.png",
    category: "Styling tips",
    title: "Tips styling sederhana dengan satu kaos",
  },
  {
    href: "/pesanan",
    image: "/images/tailstore/image3.png",
    category: "Customer stories",
    title: "Cerita pelanggan Anorra",
  },
];

export default async function Home() {
  const products = await listCatalogProducts({});

  return (
    <div className="flex flex-1 flex-col">
      <main className="flex-1">
        <HeroCarousel />

        {/* <section className="border-b border-line bg-white">
          <div className="mx-auto grid max-w-[1200px] gap-6 px-4 py-7 sm:grid-cols-3 sm:px-6">
            {[
              { title: "Kualitas terjamin", text: "Bahan pilihan dan jahitan rapi." },
              { title: "Pengiriman jelas", text: "Ongkir transparan di checkout." },
              { title: "Stok selalu update", text: "Tersedia per ukuran dan warna." },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  ✓
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-ink">{item.title}</p>
                  <p className="text-[12px] text-muted">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section> */}

        <section className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6">
          <div className="mb-10 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">
              Belanja sesuai kebutuhan
            </p>
            <h2 className="mt-2 font-display te
            xt-3xl font-bold text-ink">Jelajahi katalog</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {CATEGORY_BANNERS.map((banner) => (
              <Link
                key={banner.title}
                href={banner.href}
                className="group relative flex h-72 items-end overflow-hidden rounded-lg shadow-lg"
              >
                <Image
                  src={banner.image}
                  alt=""
                  fill
                  unoptimized
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/30 to-transparent transition-colors group-hover:from-ink/90" />
                <div className="relative p-7">
                  <h3 className="text-3xl font-bold text-white">{banner.title}</h3>
                  <p className="mt-2 text-[12px] uppercase tracking-[0.2em] text-white/80">
                    {banner.subtitle}
                  </p>
                  <span className="mt-4 inline-flex items-center justify-center rounded-full border border-primary bg-primary px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-white transition-colors group-hover:border-white group-hover:bg-transparent group-hover:text-white">
                    {banner.cta}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">
                Pilihan Anorra
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink">Produk terbaru</h2>
            </div>
            <Link
              href="/produk"
              className="rounded-full border border-line px-5 py-2 text-[12px] font-semibold uppercase tracking-wider text-ink transition-colors hover:border-primary hover:text-primary"
            >
              Lihat semua
            </Link>
          </div>

          {products.length === 0 ? (
            <p className="rounded-lg border border-dashed border-line bg-white px-6 py-10 text-center text-sm text-muted">
              Belum ada produk. Jalankan seed database terlebih dahulu.
            </p>
          ) : (
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {products.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

        {/* <section className="mx-auto max-w-[1200px] px-4 pb-14 sm:px-6">
          <div className="relative h-72 overflow-hidden rounded-lg shadow-lg md:h-96">
            <Image
              src="/images/tailstore/banner1.jpg"
              alt=""
              fill
              unoptimized
              sizes="(min-width: 1024px) 1200px, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/50 to-ink/20" />
            <div className="relative flex h-full max-w-xl flex-col items-start justify-center gap-4 px-6 sm:px-12">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/70">
                Promo spesial
              </p>
              <h2 className="text-3xl font-bold leading-tight text-white md:text-4xl">
                Gaya baru, harga bersahabat.
              </h2>
              <Link
                href="/produk"
                className="inline-flex items-center justify-center rounded-full border border-primary bg-primary px-6 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-white transition-colors hover:border-white hover:bg-transparent hover:text-white"
              >
                Belanja sekarang
              </Link>
            </div>
          </div>
        </section> */}
{/* 
        <section className="mx-auto max-w-[1200px] px-4 pb-14 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">
                Cerita & inspirasi
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink">Dari blog Anorra</h2>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {POSTS.map((post) => (
              <Link
                key={post.title}
                href={post.href}
                className="group overflow-hidden rounded-lg bg-white shadow-lg transition-shadow duration-300 hover:shadow-xl"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-zinc-100">
                  <Image
                    src={post.image}
                    alt=""
                    fill
                    unoptimized
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                    {post.category}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-ink transition-colors group-hover:text-primary">
                    {post.title}
                  </h3>
                  <span className="mt-4 inline-flex items-center rounded-full border border-line px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-ink transition-colors group-hover:border-primary group-hover:text-primary">
                    Baca selengkapnya
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section> */}

        {/* <section id="tentang" className="border-t border-line bg-white">
          <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-16 sm:px-6 md:grid-cols-3">
            {highlights.map((item) => (
              <div key={item.title} className="border-l-2 border-primary pl-5">
                <h3 className="font-display text-xl font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-muted">{item.description}</p>
              </div>
            ))}
          </div>
        </section> */}

        
      </main>
    </div>
  );
}

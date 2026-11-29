"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

type Slide = {
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
  href: string;
  image: string;
};

const SLIDES: Slide[] = [
  {
    eyebrow: "New season · Anorra",
    title: "Kaos basic untuk setiap hari.",
    description:
      "Potongan sederhana, bahan nyaman, dan pilihan ukuran yang lengkap. Temukan favorit baru Anda.",
    cta: "Belanja sekarang",
    href: "/produk",
    image: "/images/tailstore/main-slider/5.jpg",
  },
  {
    eyebrow: "Anorra essentials",
    title: "Nyaman dipakai, mudah dipadukan.",
    description:
      "Satu kaos, banyak gaya. Kualitas yang konsisten dengan harga yang tetap bersahabat.",
    cta: "Lihat katalog",
    href: "/produk?kategori=kaos",
    image: "/images/tailstore/main-slider/2.png",
  },
  {
    eyebrow: "Belanja tanpa ribet",
    title: "Checkout cepat, stok terpantau.",
    description:
      "Alamat jelas, ongkir transparan, dan status pesanan yang bisa Anda cek kapan saja.",
    cta: "Lacak pesanan",
    href: "/pesanan",
    image: "/images/tailstore/main-slider/4.jpg",
  },
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;

    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % SLIDES.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [paused]);

  const slide = SLIDES[active];

  function go(direction: number) {
    setActive((current) => (current + direction + SLIDES.length) % SLIDES.length);
  }

  return (
    <section
      className="relative overflow-hidden bg-ink"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div key={slide.image} className="absolute inset-0">
        <Image
          src={slide.image}
          alt=""
          fill
          unoptimized
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/60 to-ink/30" />

      <div className="relative mx-auto flex max-w-[1200px] flex-col items-start px-4 py-20 sm:px-6 md:py-28">
        <div key={`text-${active}`} className="max-w-2xl space-y-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/70">
            {slide.eyebrow}
          </p>
          <h1 className="text-4xl font-bold leading-[1.1] text-white md:text-6xl">
            {slide.title}
          </h1>
          <p className="max-w-lg text-[15px] leading-relaxed text-white/80">
            {slide.description}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={slide.href}
              className="inline-flex items-center justify-center rounded-full border border-primary bg-primary px-8 py-3 text-[12px] font-semibold uppercase tracking-wider text-white transition-colors hover:border-white hover:bg-transparent hover:text-white"
            >
              {slide.cta}
            </Link>
          </div>
        </div>
      </div>

      <div className="relative mx-auto flex max-w-[1200px] items-center justify-between px-4 pb-8 sm:px-6">
        <div className="flex gap-2">
          {SLIDES.map((item, index) => (
            <button
              key={item.eyebrow}
              type="button"
              aria-label={`Slide ${index + 1}`}
              aria-current={active === index}
              onClick={() => setActive(index)}
              className={`h-2 rounded-full transition-all ${
                active === index ? "w-10 bg-primary" : "w-5 bg-white/50 hover:bg-white"
              }`}
            />
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Slide sebelumnya"
            onClick={() => go(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 text-xl text-white transition-colors hover:border-primary hover:bg-primary"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Slide berikutnya"
            onClick={() => go(1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 text-xl text-white transition-colors hover:border-primary hover:bg-primary"
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}

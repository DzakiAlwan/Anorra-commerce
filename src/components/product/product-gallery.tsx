"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type UIEvent } from "react";

type GalleryImage = {
  id: string;
  url: string;
  alt: string | null;
};

export function ProductGallery({
  images,
  productName,
}: {
  images: GalleryImage[];
  productName: string;
}) {
  const [active, setActive] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPreview(null);
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  function goTo(index: number) {
    setActive(index);
    const track = trackRef.current;

    if (track) {
      track.scrollTo({ left: index * track.clientWidth, behavior: "smooth" });
    }
  }

  function handleScroll(event: UIEvent<HTMLDivElement>) {
    const track = event.currentTarget;

    if (track.clientWidth === 0) return;

    const index = Math.round(track.scrollLeft / track.clientWidth);
    setActive(Math.min(images.length - 1, Math.max(0, index)));
  }

  function movePreview(step: number) {
    if (preview === null) return;

    const next = (preview + step + images.length) % images.length;
    setPreview(next);
    goTo(next);
  }

  if (images.length === 0) {
    return (
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-zinc-100 shadow">
        <Image
          src="/images/tailstore/single-product/1.jpg"
          alt={productName}
          fill
          unoptimized
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="rounded-lg object-cover"
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="no-scrollbar flex aspect-[3/4] snap-x snap-mandatory overflow-x-auto rounded-lg bg-zinc-100 shadow"
        >
          {images.map((image, index) => (
            <div key={image.id} className="relative h-full w-full shrink-0 snap-center">
              <button
                type="button"
                onClick={() => setPreview(index)}
                aria-label={`Perbesar gambar ${index + 1}`}
                className="relative block h-full w-full cursor-zoom-in"
              >
                <Image
                  src={image.url}
                  alt={image.alt ?? productName}
                  fill
                  unoptimized
                  priority
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover"
                />
              </button>
            </div>
          ))}
        </div>

        {images.length > 1 ? (
          <>
            <button
              type="button"
              aria-label="Gambar sebelumnya"
              onClick={() => goTo((active - 1 + images.length) % images.length)}
              className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/80 hover:text-primary"
            >
              <Chevron direction="left" />
            </button>
            <button
              type="button"
              aria-label="Gambar berikutnya"
              onClick={() => goTo((active + 1) % images.length)}
              className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/80 hover:text-primary"
            >
              <Chevron direction="right" />
            </button>
          </>
        ) : null}
      </div>

      {images.length > 1 ? (
        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              aria-label={`Lihat gambar ${index + 1}`}
              aria-current={active === index}
              onClick={() => goTo(index)}
              className={`relative aspect-square w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                active === index ? "border-primary" : "border-transparent hover:border-line"
              }`}
            >
              <Image
                src={image.url}
                alt={image.alt ?? productName}
                fill
                unoptimized
                sizes="80px"
                className="rounded-lg object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}

      {preview !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau gambar produk"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/90 p-4 sm:p-10"
          onClick={() => setPreview(null)}
        >
          <button
            type="button"
            onClick={() => setPreview(null)}
            aria-label="Tutup pratinjau"
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-2xl text-white transition-colors hover:border-primary hover:text-primary"
          >
            ×
          </button>

          <div
            className="relative h-full w-full max-w-6xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={images[preview].url}
              alt={images[preview].alt ?? productName}
              fill
              unoptimized
              sizes="100vw"
              className="object-contain"
            />
          </div>

          {images.length > 1 ? (
            <>
              <button
                type="button"
                aria-label="Gambar sebelumnya"
                onClick={(event) => {
                  event.stopPropagation();
                  movePreview(-1);
                }}
                className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-primary hover:text-primary"
              >
                <Chevron direction="left" />
              </button>
              <button
                type="button"
                aria-label="Gambar berikutnya"
                onClick={(event) => {
                  event.stopPropagation();
                  movePreview(1);
                }}
                className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-primary hover:text-primary"
              >
                <Chevron direction="right" />
              </button>
            </>
          ) : null}

          <p className="absolute bottom-5 left-0 right-0 text-center text-sm text-white/80">
            {images[preview].alt ?? productName}
          </p>
        </div>
      ) : null}
    </div>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {direction === "left" ? <path d="m15 18-6-6 6-6" /> : <path d="m9 18 6-6-6-6" />}
    </svg>
  );
}

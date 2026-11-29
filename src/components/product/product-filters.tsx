"use client";

import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { CatalogCategory } from "@/server/queries/catalog";

type ProductFiltersProps = {
  categories: CatalogCategory[];
  query: string;
  categorySlug: string;
};

export function ProductFilters({ categories, query, categorySlug }: ProductFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [term, setTerm] = useState(query);
  const hasFilter = query.length > 0 || categorySlug.length > 0;

  useEffect(() => {
    const timeout = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      const value = term.trim();

      if (value) {
        params.set("q", value);
      } else {
        params.delete("q");
      }

      const next = params.toString();
      if (next !== searchParams.toString()) {
        router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [term, pathname, router, searchParams]);

  function chooseCategory(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    const searchValue = term.trim();

    if (searchValue) {
      params.set("q", searchValue);
    } else {
      params.delete("q");
    }

    if (value) {
      params.set("kategori", value);
    } else {
      params.delete("kategori");
    }

    const next = params.toString();
    router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
  }

  function resetFilters() {
    setTerm("");
    router.replace(pathname, { scroll: false });
  }

  return (
    <div className="mb-6 flex flex-col gap-4 rounded-lg border-b border-line bg-white px-4 pb-8 pt-4 shadow sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <label htmlFor="q" className="sr-only">
          Cari produk
        </label>
        <Image
          src="/images/tailstore/search-icon.svg"
          alt=""
          width={16}
          height={16}
          unoptimized
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 opacity-60"
        />
        <input
          id="q"
          name="q"
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Cari nama atau deskripsi produk..."
          className="w-full rounded-full border border-line bg-white py-2 pl-10 pr-3 text-[13px] focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
        />
      </div>

      <div>
        <label htmlFor="kategori" className="sr-only">
          Kategori
        </label>
        <select
          id="kategori"
          name="kategori"
          value={categorySlug}
          onChange={(event) => chooseCategory(event.target.value)}
          className="w-full rounded-full border border-line bg-white px-3 py-2 text-[13px] focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary sm:w-52"
        >
          <option value="">Semua kategori</option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {hasFilter ? (
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center justify-center rounded-full border border-primary bg-primary px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-white transition-colors hover:bg-transparent hover:text-primary"
        >
          Reset
        </button>
      ) : null}
    </div>
  );
}

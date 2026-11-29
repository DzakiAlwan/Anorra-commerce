"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { BrandLogo } from "@/components/layout/brand-logo";
import { customerLogoutAction } from "@/server/actions/auth";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/produk", label: "Katalog" },
  { href: "/pesanan", label: "Pesanan" },
  { href: "/#tentang", label: "Tentang" },
];

type HeaderAccount = { email: string; name: string | null };

export type SiteHeaderProps = {
  user?: HeaderAccount | null;
};

export function SiteHeader({ user }: SiteHeaderProps) {
  const { itemCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-ink">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" aria-label="Anorra Studio beranda" className="flex shrink-0 items-center">
          <BrandLogo tone="light" />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-white transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <div className="hidden items-center gap-2 rounded-full border border-white/20 bg-white/10 py-1 pl-1 pr-2 sm:flex">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                {(user.name ?? user.email).charAt(0).toUpperCase()}
              </span>
              <span className="max-w-[150px] truncate text-[12px] font-medium text-white/90">
                {user.email}
              </span>
              <form action={customerLogoutAction}>
                <button
                  type="submit"
                  className="rounded-full border border-white/20 px-3 py-1 text-[11px] font-semibold text-white/80 transition-colors hover:border-primary hover:text-primary"
                >
                  Keluar
                </button>
              </form>
            </div>
          ) : (
            <Link
              href="/masuk"
              className="hidden rounded-full bg-primary px-4 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-white hover:text-ink sm:inline-flex"
            >
              Masuk
            </Link>
          )}

          <Link
            href="/keranjang"
            aria-label="Keranjang belanja"
            className="relative flex h-10 w-10 items-center justify-center text-white transition-opacity hover:opacity-70"
          >
            <Image
              src="/images/tailstore/cart-shopping.svg"
              alt=""
              width={24}
              height={24}
              unoptimized
              className="h-6 w-6"
            />
            {itemCount > 0 ? (
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-white">
                {itemCount}
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            aria-label="Buka menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="ml-1 flex h-10 w-10 items-center justify-center text-white md:hidden"
          >
            <MenuIcon open={menuOpen} />
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav className="border-t border-white/10 bg-ink md:hidden">
          <div className="mx-auto flex max-w-[1200px] flex-col px-4 pb-4 sm:px-6">
            {user ? (
              <div className="mb-2 space-y-2 border-b border-white/10 pb-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                      {(user.name ?? user.email).charAt(0).toUpperCase()}
                    </span>
                    <span className="truncate text-[12px] text-white/80">{user.email}</span>
                  </span>
                  <form action={customerLogoutAction}>
                    <button
                      type="submit"
                      className="rounded-full border border-white/20 px-3 py-1 text-[11px] font-semibold text-white/80 hover:border-primary hover:text-primary"
                    >
                      Keluar
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <Link
                href="/masuk"
                onClick={() => setMenuOpen(false)}
                className="mb-2 rounded-full bg-primary px-4 py-2 text-center text-[12px] font-semibold text-white"
              >
                Masuk
              </Link>
            )}

            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-white/10 py-3 text-sm font-semibold text-white transition-colors hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      {open ? (
        <>
          <path d="M5 5l14 14" />
          <path d="M19 5 5 19" />
        </>
      ) : (
        <>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </>
      )}
    </svg>
  );
}

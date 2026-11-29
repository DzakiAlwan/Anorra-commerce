import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";
import { requireAdmin } from "@/lib/session";
import { logoutAction } from "@/server/actions/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s | Anorra Admin",
  },
  robots: { index: false, follow: false },
};

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/produk", label: "Produk" },
  { href: "/admin/pesanan", label: "Pesanan" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-ink">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-6 sm:gap-10">
            <Link href="/admin" className="flex items-center" aria-label="Anorra Studio Admin">
              <BrandLogo tone="light" />
            </Link>
            <div className="flex flex-wrap items-center gap-5">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm font-semibold text-white transition-colors hover:text-primary"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 py-1 pl-1 pr-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                {(session.name ?? session.email).charAt(0).toUpperCase()}
              </span>
              <span className="max-w-[150px] truncate text-[12px] font-medium text-white/90">
                {session.email}
              </span>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="rounded-full border border-white/20 px-3 py-1 text-[11px] font-semibold text-white/80 transition-colors hover:border-primary hover:text-primary"
                >
                  Keluar
                </button>
              </form>
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { requireCustomer } from "@/lib/session";
import ProfileForm from "./form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profil Saya",
  robots: { index: false, follow: false },
};

export default async function ProfilePage() {
  const session = await requireCustomer();

  return (
    <div className="mx-auto w-full max-w-[1200px] flex-1 px-6 py-10">
      <nav className="mb-8 flex items-center gap-2 text-[12px] text-zinc-400">
        <Link href="/" className="hover:text-primary">
          Beranda
        </Link>
        <span>/</span>
        <span className="text-ink">Profil saya</span>
      </nav>

      <header className="mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">
          Akun
        </p>
        <h1 className="mt-2 font-display text-4xl text-ink">Profil saya</h1>
      </header>

      <ProfileForm session={session} />
    </div>
  );
}

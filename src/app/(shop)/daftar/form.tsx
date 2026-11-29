"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { CustomerAuthState } from "@/server/actions/auth";

export type RegisterFormProps = {
  action: (prevState: CustomerAuthState | null, formData: FormData) => Promise<CustomerAuthState>;
};

export default function RegisterForm({ action }: RegisterFormProps) {
  const [state, formAction] = useActionState(action, null);

  return (
    <div className="flex min-h-screen flex-1 items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-md space-y-8 rounded-lg bg-white p-6 shadow-md md:p-10">
        <header className="space-y-2 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Anorra</p>
          <h1 className="text-2xl font-bold text-ink">Daftar akun baru</h1>
          <p className="text-sm text-zinc-600">
            Sudah punya akun?{" "}
            <Link href="/masuk" className="font-semibold text-primary hover:underline">
              Masuk
            </Link>
          </p>
        </header>

        <form className="space-y-0" action={formAction} noValidate>
          {state?.error ? (
            <div
              role="alert"
              aria-live="polite"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {state.error}
            </div>
          ) : null}

          <div className="mb-4">
            <label htmlFor="name" className="mb-1 block text-sm font-medium text-ink">
              Nama lengkap
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              autoComplete="name"
              autoFocus
              placeholder="Budi Santoso"
              className="w-full rounded-full border border-line bg-white px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="mb-4">
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-ink">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="username"
              placeholder="nama@contoh.com"
              className="w-full rounded-full border border-line bg-white px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="mb-4">
            <label htmlFor="phone" className="mb-1 block text-sm font-medium text-ink">
              Nomor telepon (WhatsApp)
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              placeholder="08123456789"
              className="w-full rounded-full border border-line bg-white px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="mb-4">
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-ink">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="new-password"
              placeholder="•••••••• (minimal 8 karakter)"
              className="w-full rounded-full border border-line bg-white px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <SubmitButton />
        </form>

        <div className="space-y-2 border-t border-line pt-5 text-center text-sm text-zinc-500">
          <p>
            Kembali ke{" "}
            <Link href="/" className="font-semibold text-primary hover:underline">
              Beranda
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center rounded-full border border-primary bg-primary px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-white transition-colors hover:bg-transparent hover:text-primary disabled:pointer-events-none disabled:opacity-60"
    >
      {pending ? "Membuat..." : "Daftar"}
    </button>
  );
}

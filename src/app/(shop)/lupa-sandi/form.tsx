"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { ForgotPasswordState } from "@/server/actions/auth";

export type ForgotPasswordFormProps = {
  action: (prevState: ForgotPasswordState | null, formData: FormData) => Promise<ForgotPasswordState>;
};

export default function ForgotPasswordForm({ action }: ForgotPasswordFormProps) {
  const [state, formAction] = useActionState(action, null);

  return (
    <div className="flex min-h-screen flex-1 items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-md space-y-8 rounded-lg bg-white p-6 shadow-md md:p-10">
        <header className="space-y-2 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Anorra</p>
          <h1 className="text-2xl font-bold text-ink">Lupa sandi?</h1>
          <p className="text-sm text-zinc-600">
            Masukkan email Anda, kami akan kirim instruksi pembuatan ulang sandi.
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

          {state?.success ? (
            <div
              role="status"
              aria-live="polite"
              className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
            >
              Jika email terdaftar, instruksi telah dikirim.
            </div>
          ) : null}

          <div className="mb-4">
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-ink">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              autoFocus
              placeholder="nama@contoh.com"
              className="w-full rounded-full border border-line bg-white px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <SubmitButton />
        </form>

        <div className="space-y-2 border-t border-line pt-5 text-center text-sm text-zinc-500">
          <p>
            Sudah ingat sandi?{" "}
            <Link href="/masuk" className="font-semibold text-primary hover:underline">
              Masuk
            </Link>
          </p>
          <p>
            Belum punya akun?{" "}
            <Link href="/daftar" className="font-semibold text-primary hover:underline">
              Daftar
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
      {pending ? "Mengirim..." : "Kirim instruksi"}
    </button>
  );
}

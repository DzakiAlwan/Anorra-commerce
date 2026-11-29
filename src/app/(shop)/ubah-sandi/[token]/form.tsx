"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { ResetPasswordState } from "@/server/actions/auth";

export type ResetPasswordFormProps = {
  action: (prevState: ResetPasswordState | null, formData: FormData) => Promise<ResetPasswordState>;
  token: string;
};

export default function ResetPasswordForm({
  action,
  token,
}: ResetPasswordFormProps) {
  const [state, formAction] = useActionState(action, null);

  return (
    <div className="flex min-h-screen flex-1 items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-md space-y-8 rounded-lg bg-white p-6 shadow-md md:p-10">
        <header className="space-y-2 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Anorra</p>
          <h1 className="text-2xl font-bold text-ink">Ubah sandi</h1>
          <p className="text-sm text-zinc-600">
            Buat sandi baru untuk akun Anda.
          </p>
        </header>

        <form className="space-y-0" action={formAction} noValidate>
          <input name="token" type="hidden" defaultValue={token} />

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
              Sandi berhasil diubah. Silakan masuk.
            </div>
          ) : null}

          <div className="mb-4">
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-ink">
              Sandi baru
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="new-password"
              autoFocus
              placeholder="•••••••• (minimal 8 karakter)"
              className="w-full rounded-full border border-line bg-white px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <SubmitButton />
        </form>

        <div className="space-y-2 border-t border-line pt-5 text-center text-sm text-zinc-500">
          <p>
            Kembali ke{" "}
            <Link href="/masuk" className="font-semibold text-primary hover:underline">
              halaman masuk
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
      {pending ? "Mengubah..." : "Simpan sandi baru"}
    </button>
  );
}

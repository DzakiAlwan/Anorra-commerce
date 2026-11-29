"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { updateCustomerProfileAction } from "@/server/actions/auth";

export type ProfileFormProps = {
  session: { email: string; name: string | null };
};

export default function ProfileForm({ session }: ProfileFormProps) {
  const [state, formAction] = useActionState(updateCustomerProfileAction, null);

  return (
    <form action={formAction} className="max-w-md space-y-0" noValidate>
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
          Profil berhasil diperbarui.
        </div>
      ) : null}

      <div className="mb-4">
        <label htmlFor="email" className="mb-1 block text-sm font-medium text-ink">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={session.email}
          readOnly
          className="w-full rounded-full border border-line bg-surface px-3 py-2 text-sm text-zinc-600"
        />
      </div>

      <div className="mb-4">
        <label htmlFor="name" className="mb-1 block text-sm font-medium text-ink">
          Nama lengkap
        </label>
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={session.name ?? ""}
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
          defaultValue={""}
          className="w-full rounded-full border border-line bg-white px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
        />
      </div>

      <SubmitButton />
    </form>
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
      {pending ? "Menyimpan..." : "Simpan perubahan"}
    </button>
  );
}

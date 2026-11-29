import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resetPasswordAction } from "@/server/actions/auth";
import ResetPasswordForm from "./form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ubah Sandi",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage({
  params,
}: { params: { token: string } }) {
  if (!params.token) {
    notFound();
  }

  return <ResetPasswordForm action={resetPasswordAction} token={params.token} />;
}

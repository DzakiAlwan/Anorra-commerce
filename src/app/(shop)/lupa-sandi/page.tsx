import type { Metadata } from "next";
import { forgotPasswordAction } from "@/server/actions/auth";
import ForgotPasswordForm from "./form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lupa Sandi",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm action={forgotPasswordAction} />;
}

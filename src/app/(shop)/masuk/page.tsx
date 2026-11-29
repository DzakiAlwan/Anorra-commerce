import type { Metadata } from "next";
import { loginAction } from "@/server/actions/auth";
import LoginForm from "./form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masuk",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return <LoginForm action={loginAction} />;
}

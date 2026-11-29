import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCustomerSession } from "@/lib/session";
import { customerRegisterAction } from "@/server/actions/auth";
import RegisterForm from "./form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Daftar",
  robots: { index: false, follow: false },
};

export default async function CustomerRegisterPage() {
  const session = await getCustomerSession().catch(() => null);

  if (session) {
    redirect("/");
  }

  return <RegisterForm action={customerRegisterAction} />;
}

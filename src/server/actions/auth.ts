"use server";

import { randomBytes } from "node:crypto";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { verifyPassword, hashPassword } from "@/lib/password";
import {
  createAdminSession,
  createCustomerSession,
  destroyAdminSession,
  destroyCustomerSession,
  requireCustomer,
} from "@/lib/session";
import { redirect } from "next/navigation";

export type LoginState = {
  error?: string;
};

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export async function loginAction(
  _prevState: LoginState | null,
  formData: FormData,
): Promise<LoginState> {
  const result = loginSchema.safeParse(Object.fromEntries(formData));

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  let destination: string;

  try {
    const db = getDb();
    const user = await db.user.findUnique({
      where: { email: result.data.email },
    });

    if (!user || !(await verifyPassword(result.data.password, user.passwordHash))) {
      return { error: "Email atau password salah" };
    }

    if (user.role === "ADMIN") {
      await createAdminSession({ id: user.id, email: user.email });
      destination = "/admin";
    } else {
      await createCustomerSession({ id: user.id, email: user.email });
      destination = "/";
    }
  } catch (error) {
    console.error("loginAction gagal:", error);
    return { error: "Login gagal diproses. Coba lagi beberapa saat lagi." };
  }

  redirect(destination);
}

export async function logoutAction() {
  await destroyAdminSession();
  redirect("/admin/login");
}

export type CustomerAuthState = {
  error?: string;
};

const customerRegisterSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi").max(100, "Nama maksimal 100 karakter."),
  email: z.string().trim().toLowerCase().email("Email tidak valid"),
  phone: z.string().trim().min(8, "Nomor telepon minimal 8 digit.").max(20, "Nomor telepon maksimal 20 digit."),
  password: z.string().min(8, "Password minimal 8 karakter."),
});

export async function customerRegisterAction(
  _prevState: CustomerAuthState | null,
  formData: FormData,
): Promise<CustomerAuthState> {
  const result = customerRegisterSchema.safeParse(Object.fromEntries(formData));

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { name, email, phone, password } = result.data;

  try {
    const db = getDb();
    const existing = await db.user.findUnique({
      where: { email },
    });

    if (existing) {
      return { error: "Email sudah terdaftar. Masuk alih-alih." };
    }

    const passwordHash = await hashPassword(password);
    const user = await db.user.create({
      data: { email, name, phone, passwordHash, role: "CUSTOMER" },
    });

    await createCustomerSession({ id: user.id, email: user.email });
  } catch (error) {
    console.error("customerRegisterAction gagal:", error);
    return { error: "Pendaftaran gagal diproses. Coba lagi beberapa saat lagi." };
  }

  redirect("/");
}

export async function customerLogoutAction() {
  await destroyCustomerSession();
  redirect("/masuk");
}

const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email tidak valid"),
});

export type ForgotPasswordState = {
  error?: string;
  success?: boolean;
};

export async function forgotPasswordAction(
  _prevState: ForgotPasswordState | null,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const result = forgotPasswordSchema.safeParse(Object.fromEntries(formData));

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  try {
    const db = getDb();
    const user = await db.user.findUnique({
      where: { email: result.data.email },
    });

    if (!user) {
      return { success: true };
    }

    const resetToken = randomBytes(32).toString("hex");
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000);

    await db.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: resetToken,
        passwordResetExpires: resetExpires,
      },
    });
  } catch (error) {
    console.error("forgotPasswordAction gagal:", error);
    return { error: "Gagal memproses permintaan. Coba lagi nanti." };
  }

  return { success: true };
}

const updateProfileSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi").max(100, "Nama maksimal 100 karakter.").optional(),
  phone: z.string().trim().min(8, "Nomor telepon minimal 8 digit.").max(20, "Nomor telepon maksimal 20 digit.").optional(),
});

export type UpdateProfileState = {
  error?: string;
  success?: boolean;
};

export async function updateCustomerProfileAction(
  _prevState: UpdateProfileState | null,
  formData: FormData,
): Promise<UpdateProfileState> {
  const session = await requireCustomer();

  const result = updateProfileSchema.safeParse(Object.fromEntries(formData));

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { name, phone } = result.data;

  try {
    const db = getDb();
    await db.user.update({
      where: { id: session.userId },
      data: {
        ...(name !== undefined ? { name } : {}),
        ...(phone !== undefined ? { phone } : {}),
      },
    });
  } catch (error) {
    console.error("updateCustomerProfileAction gagal:", error);
    return { error: "Gagal memperbarui profil. Coba lagi nanti." };
  }

  return { success: true };
}

const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter."),
});

export type ResetPasswordState = {
  error?: string;
  success?: boolean;
};

export async function resetPasswordAction(
  _prevState: ResetPasswordState | null,
  formData: FormData,
): Promise<ResetPasswordState> {
  const result = resetPasswordSchema.safeParse(Object.fromEntries(formData));

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  try {
    const db = getDb();
    const user = await db.user.findFirst({
      where: {
        passwordResetToken: result.data.token,
        passwordResetExpires: { gt: new Date() },
      },
    });

    if (!user) {
      return { error: "Token tidak valid atau sudah kedaluwarsa." };
    }

    const passwordHash = await hashPassword(result.data.password);

    await db.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        passwordResetToken: null,
        passwordResetExpires: null,
      },
    });
  } catch (error) {
    console.error("resetPasswordAction gagal:", error);
    return { error: "Gagal mengubah password. Coba lagi nanti." };
  }

  return { success: true };
}

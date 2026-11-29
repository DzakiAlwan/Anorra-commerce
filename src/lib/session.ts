import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { createSessionToken, SESSION_MAX_AGE, verifySessionToken } from "@/lib/session-token";

const ADMIN_SESSION_COOKIE = "anorra-admin-session";
const CUSTOMER_SESSION_COOKIE = "anorra-customer-session";

export type SessionRole = "ADMIN" | "CUSTOMER";

export type AdminSession = {
  userId: string;
  email: string;
  name: string | null;
};

export type CustomerSession = AdminSession;

export type Session = AdminSession & {
  role: SessionRole;
};

function cookieNameFor(role: SessionRole): string {
  return role === "ADMIN" ? ADMIN_SESSION_COOKIE : CUSTOMER_SESSION_COOKIE;
}

async function readSession(role: SessionRole): Promise<Session | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieNameFor(role))?.value;

  if (!token) {
    return null;
  }

  const payload = verifySessionToken(token);

  if (!payload || payload.role !== role) {
    return null;
  }

  const db = getDb();
  const user = await db.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true, name: true, role: true },
  });

  if (!user || user.role !== role) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

export async function getAdminSession(): Promise<AdminSession | null> {
  return readSession("ADMIN");
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();

  if (!session) {
    redirect("/masuk");
  }

  return session;
}

export async function getCustomerSession(): Promise<CustomerSession | null> {
  return readSession("CUSTOMER");
}

export async function requireCustomer(): Promise<CustomerSession> {
  const session = await getCustomerSession();

  if (!session) {
    redirect("/masuk");
  }

  return session;
}

async function setSessionCookie(
  user: { id: string; email: string },
  role: SessionRole,
): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(
    cookieNameFor(role),
    createSessionToken({ sub: user.id, email: user.email, role }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_MAX_AGE,
    },
  );
}

export async function createAdminSession(user: { id: string; email: string }): Promise<void> {
  await setSessionCookie(user, "ADMIN");
}

export async function createCustomerSession(user: { id: string; email: string }): Promise<void> {
  await setSessionCookie(user, "CUSTOMER");
}

async function clearSessionCookie(role: SessionRole): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(cookieNameFor(role));
}

export async function destroyAdminSession(): Promise<void> {
  await clearSessionCookie("ADMIN");
}

export async function destroyCustomerSession(): Promise<void> {
  await clearSessionCookie("CUSTOMER");
}

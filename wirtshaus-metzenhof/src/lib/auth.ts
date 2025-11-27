import { cookies } from "next/headers";
import { addHours } from "date-fns";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import type { AdminUser } from "@prisma/client";
import { prisma } from "./prisma";

const SESSION_COOKIE_NAME = "metzenhof_admin_session";
const SESSION_DURATION_HOURS = Number(
  process.env.ADMIN_SESSION_DURATION_HOURS ?? 24
);

function getCookieSettings(expires: Date) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  };
}

export async function verifyAdminCredentials(params: {
  username: string;
  password: string;
}): Promise<AdminUser | null> {
  const admin = await prisma.adminUser.findUnique({
    where: { username: params.username },
  });

  if (!admin) {
    return null;
  }

  const isMatch = await bcrypt.compare(params.password, admin.password);
  return isMatch ? admin : null;
}

export async function createAdminSession(adminUserId: number) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = addHours(new Date(), SESSION_DURATION_HOURS);

  await prisma.adminSession.create({
    data: { token, adminUserId, expiresAt },
  });

  cookies().set(SESSION_COOKIE_NAME, token, getCookieSettings(expiresAt));
}

async function getSessionFromStore(token: string) {
  return prisma.adminSession.findUnique({
    where: { token },
    include: { adminUser: true },
  });
}

export async function getCurrentAdmin() {
  const token = cookies().get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  const session = await getSessionFromStore(token);
  if (!session || session.expiresAt < new Date()) {
    await invalidateSession(token);
    return null;
  }

  return session.adminUser;
}

export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    throw new Error("Nicht authentifiziert");
  }
  return admin;
}

export async function invalidateSession(token: string) {
  await prisma.adminSession.deleteMany({ where: { token } });
  cookies().delete(SESSION_COOKIE_NAME);
}

export async function logoutAdmin() {
  const token = cookies().get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    await invalidateSession(token);
  }
}

export function isAuthenticatedRequest() {
  return Boolean(cookies().get(SESSION_COOKIE_NAME)?.value);
}

export { SESSION_COOKIE_NAME };

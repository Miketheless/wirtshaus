import { Buffer } from "buffer";
import { createHash, timingSafeEqual } from "crypto";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME } from "./config";

export class AdminAuthError extends Error {
  constructor(message = "Nicht autorisiert") {
    super(message);
    this.name = "AdminAuthError";
  }
}

const credentials = () => {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!username || !password || !secret) {
    throw new Error("ADMIN Zugangsdaten sind nicht vollständig konfiguriert.");
  }

  return { username, password, secret } as const;
};

const expectedToken = () => {
  const { username, password, secret } = credentials();
  return createHash("sha256").update(`${username}:${password}:${secret}`).digest("hex");
};

export const createAdminToken = () => expectedToken();

export const matchesAdminCredentials = (username: string, password: string) => {
  const creds = credentials();
  return username === creds.username && password === creds.password;
};

export const isValidAdminCookie = (token?: string | null) => {
  if (!token) return false;
  const expected = expectedToken();
  return timingSafeEqual(Buffer.from(token), Buffer.from(expected));
};

export const assertAdminRequest = (request: NextRequest) => {
  const cookie = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!isValidAdminCookie(cookie)) {
    throw new AdminAuthError();
  }
};

export const buildAdminCookie = () => ({
  name: ADMIN_COOKIE_NAME,
  value: createAdminToken(),
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 8,
});

export const buildLogoutCookie = () => ({
  name: ADMIN_COOKIE_NAME,
  value: "",
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 0,
});

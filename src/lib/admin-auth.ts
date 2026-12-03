// Server-side only (used by server components and server actions under /admin).
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Admin login for /admin (one shared password, no database).
 * Vercel env: ADMIN_PASSWORD (16+ chars) and ADMIN_SESSION_SECRET (32+ chars, random).
 * The cookie holds "<expiry>.<HMAC>"; changing ADMIN_SESSION_SECRET logs everyone out.
 */
export const ADMIN_COOKIE = "os_admin";
const DAYS = 14;

function secret(): string | null {
  const s = (process.env.ADMIN_SESSION_SECRET || "").trim();
  return s.length >= 32 ? s : null;
}

function sign(exp: number, key: string): string {
  return createHmac("sha256", key).update(`admin.${exp}`).digest("base64url");
}

function same(a: string, b: string): boolean {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** True when the env is set up; the login page explains what is missing otherwise. */
export function adminConfigured(): boolean {
  return !!secret() && (process.env.ADMIN_PASSWORD || "").trim().length >= 16;
}

export function passwordOk(input: string): boolean {
  const want = (process.env.ADMIN_PASSWORD || "").trim();
  if (want.length < 16) return false;
  // Compare HMACs so the length of the real password is not leaked by timing.
  const k = secret() || "x";
  return same(createHmac("sha256", k).update(input.trim()).digest("hex"), createHmac("sha256", k).update(want).digest("hex"));
}

export async function startSession(): Promise<void> {
  const key = secret();
  if (!key) throw new Error("ADMIN_SESSION_SECRET missing");
  const exp = Date.now() + DAYS * 86400_000;
  (await cookies()).set(ADMIN_COOKIE, `${exp}.${sign(exp, key)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/admin", maxAge: DAYS * 86400,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
}

export async function isAdmin(): Promise<boolean> {
  const key = secret();
  const v = (await cookies()).get(ADMIN_COOKIE)?.value || "";
  const [e, sig] = v.split(".");
  const exp = Number(e);
  if (!key || !sig || !Number.isFinite(exp) || exp < Date.now()) return false;
  return same(sig, sign(exp, key));
}

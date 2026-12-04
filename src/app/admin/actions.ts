"use server";
import { redirect } from "next/navigation";
import { adminConfigured, endSession, passwordOk, startSession } from "@/lib/admin-auth";

export async function login(_: string | null, form: FormData): Promise<string | null> {
  if (!adminConfigured()) return "Admin-ka lama dejin: Vercel ku dar ADMIN_PASSWORD (16+ xaraf) iyo ADMIN_SESSION_SECRET (32+ xaraf), kadib Redeploy.";
  const pw = String(form.get("password") || "");
  if (!pw || pw.length > 200 || !passwordOk(pw)) {
    await new Promise(r => setTimeout(r, 800)); // slows down guessing
    return "Password-ku ma saxna.";
  }
  await startSession();
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await endSession();
  redirect("/admin/login");
}

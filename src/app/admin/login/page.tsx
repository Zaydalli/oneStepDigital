import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLogin() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-ink dark:text-white">OneStep Admin</h1>
        <p className="mb-6 mt-1 text-sm text-slate-500">Warbixinta xayeysiisyada Meta</p>
        <LoginForm />
      </div>
    </main>
  );
}

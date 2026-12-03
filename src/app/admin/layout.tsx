import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin | OneStep Digital",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-mist dark:bg-slate-950">{children}</div>;
}

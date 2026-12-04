"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { refreshAds } from "./actions";

/** Re-reads today + yesterday from Meta now, then reloads the numbers. */
export default function RefreshButton({ label }: { label: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <span className="flex flex-wrap items-center gap-2">
      <button type="button" disabled={pending}
        onClick={() => start(async () => {
          setMsg(null);
          const r = await refreshAds();
          setMsg({ ok: r.ok, text: r.message });
          if (r.ok) router.refresh();
        })}
        className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 hover:bg-white/20 disabled:opacity-60">
        <RefreshCw className={`h-3.5 w-3.5 ${pending ? "animate-spin" : ""}`} />
        {pending ? "Waa la cusboonaysiinayaa…" : label}
      </button>
      {msg && <span role="status" className={`text-xs ${msg.ok ? "text-emerald-300" : "text-sun"}`}>{msg.text}</span>}
    </span>
  );
}

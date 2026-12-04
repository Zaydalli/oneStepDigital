"use client";
import { useState } from "react";

/** Copies a ready request for Claude (OneStep Ads connector) or ChatGPT (getAdsReport Action). */
export default function CopyPrompt({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 2000); } catch {} }}
      className="shrink-0 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:bg-sun">
      {done ? "✓ La koobiyeeyay" : "Koobiyee codsiga Claude"}
    </button>
  );
}

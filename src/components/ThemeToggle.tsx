"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

/** onDark: transparent style for use over the hero video. */
export function ThemeToggle({ onDark = false }: { onDark?: boolean }) {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800" />
    );
  }

  return (
    <button
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={`relative inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors border ${onDark ? "border-white/35 bg-transparent text-white hover:bg-white/10" : "bg-slate-100 dark:bg-slate-800 text-ink dark:text-gray-200 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-brand border-slate-200/80 dark:border-slate-700/80"}`}
      aria-label={resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
    >
      {/* Shows where you will go: moon in light mode, sun in dark mode */}
      <Moon className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Sun className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
    </button>
  );
}

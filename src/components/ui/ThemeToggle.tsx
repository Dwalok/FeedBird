"use client";

import { MoonStar, SunMedium } from "lucide-react";
import { useTheme } from "@/lib/theme/theme-provider";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(
        "inline-flex h-11 items-center gap-2 rounded-2xl border border-line/70 bg-panel/90 px-4 text-sm font-medium text-ink shadow-soft transition hover:-translate-y-0.5 hover:border-accent/40 hover:bg-panelAlt/90",
        className
      )}
      aria-label="Basculer le thème"
    >
      {theme === "dark" ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
      <span>{theme === "dark" ? "Clair" : "Sombre"}</span>
    </button>
  );
}

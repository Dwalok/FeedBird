"use client";

import { cn } from "@/lib/utils";

export function LogoMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-sky-400 via-teal-300 to-cyan-100 shadow-soft">
        <span className="font-display text-lg font-semibold text-slate-950">F</span>
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.7),transparent_45%)]" />
      </div>
      <div className={cn("min-w-0", compact && "hidden")}>
        <p className="font-display text-lg font-semibold tracking-tight text-ink">FeedBird</p>
        <p className="text-sm text-muted">Veille informatique personnelle</p>
      </div>
    </div>
  );
}

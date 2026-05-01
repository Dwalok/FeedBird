"use client";

import { SearchX } from "lucide-react";

export function EmptyState() {
  return (
    <div className="surface-card flex min-h-[320px] flex-col items-center justify-center gap-4 p-10 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-accentSoft/20 text-accent">
        <SearchX className="h-8 w-8" />
      </div>
      <div className="space-y-2">
        <h3 className="font-display text-2xl font-semibold tracking-tight text-ink">
          Rien ne correspond à ce filtre
        </h3>
        <p className="mx-auto max-w-md text-sm leading-6 text-muted">
          Essaie de relâcher un filtre, d’élargir la fenêtre de temps ou d’utiliser un terme de recherche
          plus large.
        </p>
      </div>
    </div>
  );
}

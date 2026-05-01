"use client";

import { Database, Menu, RefreshCw, Search, X } from "lucide-react";
import type { FeedDegradedState, FeedRuntimeMode } from "@/lib/types";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/utils";

export function TopSearchBar({
  query,
  onQueryChange,
  onOpenMenu,
  onClearQuery,
  resultCount,
  isRefreshing,
  mode,
  degraded
}: {
  query: string;
  onQueryChange: (value: string) => void;
  onOpenMenu: () => void;
  onClearQuery: () => void;
  resultCount: number;
  isRefreshing: boolean;
  mode: FeedRuntimeMode;
  degraded?: FeedDegradedState;
}) {
  return (
    <div className="surface-card overflow-hidden p-4 lg:p-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
        <div className="flex min-w-0 flex-1 gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-line/70 bg-panelAlt/70 text-muted transition hover:border-accent/30 hover:text-ink lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="section-label">Reading timeline</span>
              <p className="text-sm text-muted">
                Les articles restent au centre, les commandes globales passent au second plan.
              </p>
            </div>

            <div className="relative min-w-0">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Rechercher dans le titre, le contenu, la source ou les tags"
                className="h-[52px] w-full rounded-[24px] border border-line/70 bg-panelAlt/70 pl-11 pr-12 text-sm text-ink transition focus:border-accent/30"
              />
              {query ? (
                <button
                  type="button"
                  onClick={onClearQuery}
                  className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:bg-panel hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="metric-pill">
                <Database className="h-4 w-4 text-accent" />
                <span>{mode === "fresh" ? "FreshRSS live" : "Mock data"}</span>
              </div>
              <div className="metric-pill">
                <span className="text-ink">{resultCount}</span>
                <span>articles dans la selection</span>
              </div>
              <div className={cn("metric-pill", isRefreshing && "border-accent/30 text-accent")}>
                <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
                <span>{isRefreshing ? "Actualisation" : "Flux a jour"}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end xl:self-start">
          <ThemeToggle className="w-full justify-center sm:w-auto" />
        </div>
      </div>

      {degraded ? (
        <div className="mt-4 rounded-[22px] border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-ink">
          {degraded.message}
        </div>
      ) : null}
    </div>
  );
}

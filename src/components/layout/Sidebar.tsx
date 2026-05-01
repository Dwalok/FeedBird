"use client";

import { LayoutGrid, LogOut, X } from "lucide-react";
import type { FeedCategoryMeta, FeedDegradedState } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CategoryTree } from "@/components/layout/CategoryTree";
import { LogoMark } from "@/components/ui/LogoMark";

export function Sidebar({
  categories,
  activeCategory,
  activeSource,
  onReset,
  onSelectCategory,
  onSelectSource,
  onLogout,
  isMobileOpen,
  onClose,
  degraded
}: {
  categories: FeedCategoryMeta[];
  activeCategory: string;
  activeSource: string;
  onReset: () => void;
  onSelectCategory: (categoryId: string) => void;
  onSelectSource: (sourceId: string, categoryId: string) => void;
  onLogout: () => void;
  isMobileOpen: boolean;
  onClose: () => void;
  degraded?: FeedDegradedState;
}) {
  return (
    <>
      <button
        type="button"
        aria-label="Fermer le menu"
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-sm transition lg:hidden",
          isMobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        )}
      />

      <aside
        className={cn(
          "fixed inset-y-4 left-4 z-40 w-[312px] transition duration-300 lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)] lg:translate-x-0",
          isMobileOpen ? "translate-x-0" : "-translate-x-[120%]"
        )}
      >
        <div className="surface-card flex h-full flex-col overflow-hidden p-4 lg:p-5">
          <div className="flex items-start justify-between gap-3 pb-5">
            <div className="space-y-2">
              <LogoMark />
              <p className="text-sm text-muted">
                Une navigation plus editoriale, pensee pour retrouver rapidement le bon flux.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-2xl border border-line/70 bg-panelAlt/70 text-muted transition hover:border-accent/30 hover:text-ink lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {degraded ? (
            <div className="mb-4 rounded-[22px] border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-ink">
              <p className="font-semibold">Mode degrade</p>
              <p className="mt-1 leading-6 text-muted">{degraded.message}</p>
            </div>
          ) : null}

          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="section-label">Navigation</p>
              <p className="mt-2 text-sm text-muted">Categories, sources et etats actifs.</p>
            </div>
            <button
              type="button"
              onClick={onReset}
              className="text-sm font-medium text-muted transition hover:text-ink"
            >
              Reinitialiser
            </button>
          </div>

          <button
            type="button"
            onClick={onReset}
            className={cn(
              "mb-4 flex items-center gap-3 rounded-[26px] border px-4 py-3 text-left transition duration-200 hover:-translate-y-px hover:border-accent/30 hover:bg-panelAlt/70",
              !activeCategory && !activeSource
                ? "border-accent/30 bg-accent/10 shadow-soft"
                : "border-line/70 bg-panelAlt/60"
            )}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-line/60 bg-panel/80 text-accent">
              <LayoutGrid className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">Toute la timeline</p>
              <p className="text-xs text-muted">Vue globale, sans focus de navigation.</p>
            </div>
          </button>

          <div className="min-h-0 flex-1 overflow-y-auto pr-1">
            <CategoryTree
              categories={categories}
              activeCategory={activeCategory}
              activeSource={activeSource}
              onSelectCategory={(categoryId) => {
                onSelectCategory(categoryId);
                onClose();
              }}
              onSelectSource={(sourceId, categoryId) => {
                onSelectSource(sourceId, categoryId);
                onClose();
              }}
            />
          </div>

          <div className="mt-4 border-t border-line/70 pt-4">
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center justify-between rounded-[26px] border border-line/70 bg-panelAlt/60 px-4 py-3 text-left transition hover:border-danger/30 hover:bg-danger/10"
            >
              <div>
                <p className="text-sm font-semibold text-ink">Quitter la session</p>
                <p className="text-xs text-muted">Cookie securise, usage personnel.</p>
              </div>
              <LogOut className="h-4 w-4 text-muted" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, FolderOpen, Rss } from "lucide-react";
import type { FeedCategoryMeta } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CategoryTree({
  categories,
  activeCategory,
  activeSource,
  onSelectCategory,
  onSelectSource
}: {
  categories: FeedCategoryMeta[];
  activeCategory: string;
  activeSource: string;
  onSelectCategory: (categoryId: string) => void;
  onSelectSource: (sourceId: string, categoryId: string) => void;
}) {
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setOpenCategories((current) => {
      const next = { ...current };

      for (const category of categories) {
        if (!(category.id in next)) {
          next[category.id] = true;
        }
      }

      if (activeCategory) {
        next[activeCategory] = true;
      }

      return next;
    });
  }, [activeCategory, categories]);

  return (
    <div className="space-y-3">
      {categories.map((category) => {
        const isOpen = openCategories[category.id] ?? true;
        const isCategoryContextActive = activeCategory === category.id;
        const isCategoryActive = isCategoryContextActive && !activeSource;

        return (
          <div
            key={category.id}
            className={cn(
              "relative overflow-hidden rounded-[26px] border p-2.5 transition duration-200",
              isCategoryContextActive
                ? "border-accent/30 bg-[linear-gradient(180deg,rgba(56,189,248,0.1),transparent_48%)] shadow-soft"
                : "border-line/60 bg-panelAlt/50 hover:border-line/80 hover:bg-panelAlt/60"
            )}
          >
            <div
              className={cn(
                "absolute bottom-4 left-0 top-4 w-[3px] rounded-r-full bg-transparent transition",
                isCategoryContextActive && "bg-gradient-to-b from-accent via-accentSoft to-transparent"
              )}
            />

            <button
              type="button"
              onClick={() =>
                setOpenCategories((current) => ({
                  ...current,
                  [category.id]: !isOpen
                }))
              }
              className="flex w-full items-start justify-between gap-3 rounded-[22px] px-3 py-2 text-left transition hover:bg-panel/60"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div
                  className={cn(
                    "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-line/60 bg-panel/70 text-muted",
                    isCategoryContextActive && "border-accent/30 bg-accent/10 text-accent"
                  )}
                >
                    <FolderOpen className="h-[18px] w-[18px]" />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold tracking-tight text-ink">
                      {category.name}
                    </p>
                    <span className="rounded-full border border-line/60 bg-panel/70 px-2 py-0.5 text-[11px] font-medium text-muted">
                      {category.totalCount}
                    </span>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 font-medium",
                        category.unreadCount > 0 ? "bg-accent/10 text-accent" : "bg-panel/70"
                      )}
                    >
                      {category.unreadCount} non lus
                    </span>
                    <span>sources organisees par signal</span>
                  </div>
                </div>
              </div>

              {isOpen ? (
                <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-muted" />
              ) : (
                <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted" />
              )}
            </button>

            <div className="space-y-1.5 pt-2">
              <button
                type="button"
                onClick={() => onSelectCategory(category.id)}
                className={cn(
                  "flex w-full items-center justify-between rounded-[20px] border px-3 py-2.5 text-left text-sm transition",
                  isCategoryActive
                    ? "border-accent/30 bg-panel text-ink shadow-soft"
                    : "border-transparent text-muted hover:border-line/60 hover:bg-panel/60 hover:text-ink"
                )}
              >
                <div>
                  <p className="font-medium">Toute la categorie</p>
                  <p className="mt-0.5 text-xs text-muted">Vue elargie sans sous-source selectionnee</p>
                </div>
                <span className="rounded-full border border-line/60 bg-panelAlt/70 px-2 py-0.5 text-xs text-muted">
                  {category.totalCount}
                </span>
              </button>

              {isOpen
                ? category.sources.map((source) => {
                    const isSourceActive = activeSource === source.id;

                    return (
                      <button
                        key={source.id}
                        type="button"
                        onClick={() => onSelectSource(source.id, category.id)}
                        className={cn(
                          "flex w-full items-center justify-between gap-3 rounded-[20px] border px-3 py-2.5 text-left transition",
                          isSourceActive
                            ? "border-accent/30 bg-panel text-ink shadow-soft"
                            : "border-transparent text-muted hover:border-line/60 hover:bg-panel/60 hover:text-ink"
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className={cn(
                              "flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl border border-line/60 bg-panel/70 text-muted",
                              isSourceActive && "border-accent/30 bg-accent/10 text-accent"
                            )}
                          >
                            <Rss className="h-3.5 w-3.5" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{source.name}</p>
                            <p className="mt-0.5 text-xs text-muted">{source.totalCount} articles indexes</p>
                          </div>
                        </div>

                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2.5 py-1 text-xs font-medium",
                            source.unreadCount > 0
                              ? "bg-accent/10 text-accent"
                              : "bg-panel/70 text-muted"
                          )}
                        >
                          {source.unreadCount}
                        </span>
                      </button>
                    );
                  })
                : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

"use client";

import type { FeedCategoryMeta, FeedFilters, FeedSourceMeta } from "@/lib/types";

const readStatusOptions: Array<{ value: FeedFilters["readStatus"]; label: string }> = [
  { value: "all", label: "Tous" },
  { value: "unread", label: "Non lus" },
  { value: "read", label: "Lus" }
];

const importanceOptions: Array<{ value: FeedFilters["importance"]; label: string }> = [
  { value: "all", label: "Importance" },
  { value: "high", label: "Haute" },
  { value: "medium", label: "Moyenne" },
  { value: "low", label: "Basse" }
];

export function FilterBar({
  filters,
  categories,
  sources,
  selectionCount,
  isMarkingSelectionRead,
  onChange,
  onReset,
  onMarkSelectionRead
}: {
  filters: FeedFilters;
  categories: FeedCategoryMeta[];
  sources: FeedSourceMeta[];
  selectionCount: number;
  isMarkingSelectionRead: boolean;
  onChange: (patch: Partial<FeedFilters>) => void;
  onReset: () => void;
  onMarkSelectionRead: () => void;
}) {
  return (
    <div className="grid gap-3">
      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <section className="surface-card p-4 lg:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="section-label">Filtres structurels</p>
              <p className="mt-2 text-sm text-muted">
                Categorie, source, date et tri restent regroupes dans un meme bloc.
              </p>
            </div>
            <div className="rounded-full border border-line/60 bg-panelAlt/70 px-3 py-1.5 text-xs font-medium text-muted">
              {selectionCount} articles cibles
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <select
              value={filters.category}
              onChange={(event) => onChange({ category: event.target.value, source: "" })}
              className="h-12 rounded-[22px] border border-line/70 bg-panelAlt/70 px-4 text-sm text-ink transition focus:border-accent/30"
            >
              <option value="">Toutes les categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <select
              value={filters.source}
              onChange={(event) => onChange({ source: event.target.value })}
              className="h-12 rounded-[22px] border border-line/70 bg-panelAlt/70 px-4 text-sm text-ink transition focus:border-accent/30"
            >
              <option value="">Toutes les sources</option>
              {sources.map((source) => (
                <option key={source.id} value={source.id}>
                  {source.name}
                </option>
              ))}
            </select>

            <select
              value={filters.dateRange}
              onChange={(event) => onChange({ dateRange: event.target.value as FeedFilters["dateRange"] })}
              className="h-12 rounded-[22px] border border-line/70 bg-panelAlt/70 px-4 text-sm text-ink transition focus:border-accent/30"
            >
              <option value="all">Toutes les dates</option>
              <option value="24h">24 heures</option>
              <option value="7d">7 jours</option>
              <option value="30d">30 jours</option>
            </select>

            <select
              value={filters.sort}
              onChange={(event) => onChange({ sort: event.target.value as FeedFilters["sort"] })}
              className="h-12 rounded-[22px] border border-line/70 bg-panelAlt/70 px-4 text-sm text-ink transition focus:border-accent/30"
            >
              <option value="newest">Plus recents</option>
              <option value="oldest">Plus anciens</option>
            </select>
          </div>
        </section>

        <section className="surface-card p-4 lg:p-5">
          <div>
            <p className="section-label">Vues rapides</p>
            <p className="mt-2 text-sm text-muted">
              Les vues de lecture restent visibles, mais separentes des actions.
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {readStatusOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                data-active={filters.readStatus === option.value}
                onClick={() => onChange({ readStatus: option.value })}
                className="filter-chip"
              >
                {option.label}
              </button>
            ))}

            <button
              type="button"
              data-active={filters.favoriteStatus === "only"}
              onClick={() =>
                onChange({
                  favoriteStatus: filters.favoriteStatus === "only" ? "all" : "only"
                })
              }
              className="filter-chip"
            >
              Favoris
            </button>

            {importanceOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                data-active={filters.importance === option.value}
                onClick={() => onChange({ importance: option.value })}
                className="filter-chip"
              >
                {option.label}
              </button>
            ))}
          </div>
        </section>
      </div>

      <section className="surface-card p-4 lg:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="section-label">Actions de masse</p>
            <p className="mt-2 text-sm text-muted">
              Le marquage s applique a toute la selection courante definie par les filtres actifs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onMarkSelectionRead}
              disabled={selectionCount === 0 || filters.readStatus === "read" || isMarkingSelectionRead}
              className="rounded-full border border-accent/30 bg-accent/10 px-4 py-2.5 text-sm font-medium text-accent transition hover:border-accent/60 hover:bg-accent/20 disabled:cursor-not-allowed disabled:border-line/70 disabled:bg-transparent disabled:text-muted"
            >
              {isMarkingSelectionRead ? "Marquage..." : "Marquer la selection comme lue"}
            </button>
            <button
              type="button"
              onClick={onReset}
              className="rounded-full border border-line/70 bg-panelAlt/60 px-4 py-2.5 text-sm font-medium text-muted transition hover:border-accent/30 hover:bg-panel hover:text-ink"
            >
              Reinitialiser les filtres
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

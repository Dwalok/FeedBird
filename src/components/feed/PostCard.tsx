"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import { Clock3, ExternalLink, Eye, EyeOff, Sparkles, Star, TriangleAlert } from "lucide-react";
import type { FeedArticle } from "@/lib/types";
import { cn, formatAbsoluteDate, formatRelativeDate } from "@/lib/utils";
import { SourceBadge } from "@/components/ui/SourceBadge";
import { TagList } from "@/components/ui/TagList";

const importanceBadgeClasses = {
  high: "border-danger/30 bg-danger/10 text-danger",
  medium: "border-warning/30 bg-warning/10 text-warning",
  low: "border-line/60 bg-panelAlt/70 text-muted"
} as const;

const railClasses = {
  high: "from-danger via-warning to-transparent",
  medium: "from-warning via-accent/30 to-transparent",
  low: "from-accent via-accentSoft to-transparent"
} as const;

function isArticleNew(publishedAt: string) {
  return Date.now() - new Date(publishedAt).getTime() <= 24 * 60 * 60 * 1000;
}

export function PostCard({
  article,
  onToggleFavorite,
  onToggleRead
}: {
  article: FeedArticle;
  onToggleFavorite: (articleId: string, nextValue: boolean) => void;
  onToggleRead: (articleId: string, nextValue: boolean) => void;
}) {
  const [hasImageError, setHasImageError] = useState(false);
  const showImage = Boolean(article.imageUrl) && !hasImageError;
  const isNew = isArticleNew(article.publishedAt);
  const metaTextClass = article.isRead ? "text-muted" : "text-ink/70";
  const excerptClass = article.isRead ? "text-muted" : "text-ink/80";

  return (
    <article
      className={cn(
        "surface-card group relative overflow-hidden transition-all duration-300 hover:-translate-y-[3px] hover:shadow-float",
        article.isRead
          ? "border-line/70 bg-panel/80"
          : "border-accent/30 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.1),transparent_34%)]",
        article.isFavorite && "ring-1 ring-warning/20"
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute bottom-8 left-0 top-8 w-[3px] rounded-r-full bg-gradient-to-b opacity-90",
          railClasses[article.importance],
          article.isRead && article.importance === "low" && "opacity-45"
        )}
      />
      <div className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent opacity-60" />

      <div className={cn("flex flex-col gap-0", showImage && "xl:flex-row xl:items-stretch")}>
        <div className="min-w-0 flex-1 p-5 sm:p-6 lg:p-7 xl:p-8">
          <header className="border-b border-line/60 pb-4">
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <SourceBadge source={article.source} categoryName={article.category.name} />

                <div className="flex flex-wrap items-center justify-end gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em]",
                      importanceBadgeClasses[article.importance]
                    )}
                  >
                    {article.importance === "high" ? (
                      <TriangleAlert className="h-3.5 w-3.5" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    {article.importance === "high"
                      ? "haute priorite"
                      : article.importance === "medium"
                        ? "a surveiller"
                        : "lecture"}
                  </span>

                  <span
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-medium",
                      article.isRead
                        ? "border-line/60 bg-panelAlt/70 text-muted"
                        : "border-accent/30 bg-accent/10 text-accent"
                    )}
                  >
                    {article.isRead ? "Lu" : "Non lu"}
                  </span>

                  {isNew ? (
                    <span className="rounded-full border border-success/25 bg-success/10 px-3 py-1.5 text-xs font-medium text-success">
                      Nouveau
                    </span>
                  ) : null}

                  {article.isFavorite ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning/10 px-3 py-1.5 text-xs font-medium text-warning">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      Favori
                    </span>
                  ) : null}
                </div>
              </div>

              <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-2 text-sm", metaTextClass)}>
                <span title={formatAbsoluteDate(article.publishedAt)}>{formatRelativeDate(article.publishedAt)}</span>
                <span className="flex items-center gap-1.5">
                  <Clock3 className="h-3.5 w-3.5" />
                  {article.readingTimeMinutes} min
                </span>
                <span>{article.category.name}</span>
              </div>
            </div>
          </header>

          <div className="space-y-4 pt-5">
            <h2 className="max-w-4xl font-display text-[1.8rem] font-semibold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[2rem]">
              {article.title}
            </h2>

            <p className={cn("max-w-4xl text-[15px] leading-8", excerptClass)}>{article.excerpt}</p>

            <TagList tags={article.tags} />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line/60 pt-4">
            <a
              href={article.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-accent hover:bg-accent/20"
            >
              Ouvrir l&apos;article
              <ExternalLink className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={() => onToggleFavorite(article.id, !article.isFavorite)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition",
                article.isFavorite
                  ? "border-warning/30 bg-warning/10 text-ink hover:bg-warning/20"
                  : "border-line/60 bg-panelAlt/60 text-muted hover:border-warning/25 hover:text-ink"
              )}
            >
              <Star className={cn("h-4 w-4", article.isFavorite && "fill-current")} />
              {article.isFavorite ? "Favori enregistre" : "Ajouter au favori"}
            </button>

            <button
              type="button"
              onClick={() => onToggleRead(article.id, !article.isRead)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition",
                article.isRead
                  ? "border-line/60 bg-panelAlt/60 text-muted hover:text-ink"
                  : "border-accent/25 bg-panel/70 text-ink hover:border-accent/40 hover:bg-accent/10"
              )}
            >
              {article.isRead ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {article.isRead ? "Marquer non lu" : "Marquer lu"}
            </button>
          </div>
        </div>

        {showImage ? (
          <div className="border-t border-line/60 p-4 sm:p-5 xl:w-[360px] 2xl:w-[420px] xl:border-l xl:border-t-0 xl:p-6">
            <div className="relative h-full min-h-[260px] overflow-hidden rounded-[30px] border border-line/70 bg-panelAlt/70 sm:min-h-[300px] xl:min-h-[360px]">
              <img
                src={article.imageUrl}
                alt={article.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]"
                loading="lazy"
                onError={() => setHasImageError(true)}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 rounded-full border border-white/10 bg-slate-950/60 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-100 backdrop-blur-md">
                Apercu
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </article>
  );
}

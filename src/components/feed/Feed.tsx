"use client";

import type { FeedArticle } from "@/lib/types";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { PostCard } from "@/components/feed/PostCard";

export function Feed({
  items,
  isLoading,
  isRefreshing,
  total,
  hasMore,
  onToggleFavorite,
  onToggleRead,
  onLoadMore
}: {
  items: FeedArticle[];
  isLoading: boolean;
  isRefreshing: boolean;
  total: number;
  hasMore: boolean;
  onToggleFavorite: (articleId: string, nextValue: boolean) => void;
  onToggleRead: (articleId: string, nextValue: boolean) => void;
  onLoadMore: () => void;
}) {
  if (isLoading) {
    return <LoadingState />;
  }

  if (items.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-4 lg:space-y-5">
      {isRefreshing ? (
        <div className="metric-pill w-fit border-accent/30 bg-accent/10 text-accent">
          Actualisation de la timeline...
        </div>
      ) : null}

      {items.map((article) => (
        <PostCard
          key={article.id}
          article={article}
          onToggleFavorite={onToggleFavorite}
          onToggleRead={onToggleRead}
        />
      ))}

      {hasMore ? (
        <div className="flex items-center justify-center pt-3">
          <button
            type="button"
            onClick={onLoadMore}
            className="rounded-full border border-line/70 bg-panel/80 px-5 py-3 text-sm font-medium text-ink transition hover:-translate-y-px hover:border-accent/30 hover:bg-panelAlt/80"
          >
            Afficher plus ({items.length}/{total})
          </button>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { useDeferredValue, useEffect, useRef, useState, useTransition } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { FilterBar } from "@/components/layout/FilterBar";
import { Sidebar } from "@/components/layout/Sidebar";
import { StatsHeader } from "@/components/layout/StatsHeader";
import { TopSearchBar } from "@/components/layout/TopSearchBar";
import { Feed } from "@/components/feed/Feed";
import { defaultFeedFilters, type FeedFilters, type FeedMetaResponse, type FeedResponse } from "@/lib/types";

function buildQueryString(filters: FeedFilters) {
  const params = new URLSearchParams();

  if (filters.query) {
    params.set("query", filters.query);
  }
  if (filters.category) {
    params.set("category", filters.category);
  }
  if (filters.source) {
    params.set("source", filters.source);
  }
  if (filters.dateRange !== "all") {
    params.set("dateRange", filters.dateRange);
  }
  if (filters.readStatus !== "all") {
    params.set("readStatus", filters.readStatus);
  }
  if (filters.favoriteStatus !== "all") {
    params.set("favoriteStatus", filters.favoriteStatus);
  }
  if (filters.importance !== "all") {
    params.set("importance", filters.importance);
  }
  if (filters.sort !== "newest") {
    params.set("sort", filters.sort);
  }

  params.set("limit", String(filters.limit));
  return params.toString();
}

export function DashboardShell({
  initialFeed,
  initialMeta
}: {
  initialFeed: FeedResponse;
  initialMeta: FeedMetaResponse;
}) {
  const [filters, setFilters] = useState<FeedFilters>(defaultFeedFilters);
  const [feed, setFeed] = useState<FeedResponse>(initialFeed);
  const [meta, setMeta] = useState<FeedMetaResponse>(initialMeta);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMarkingSelectionRead, setIsMarkingSelectionRead] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const hasHydrated = useRef(false);
  const deferredQuery = useDeferredValue(filters.query);

  const effectiveFilters = {
    ...filters,
    query: deferredQuery
  };
  const requestKey = buildQueryString(effectiveFilters);

  useEffect(() => {
    if (!hasHydrated.current) {
      hasHydrated.current = true;
      return;
    }

    const controller = new AbortController();
    setIsRefreshing(true);

    fetch(`/api/feed?${requestKey}`, {
      signal: controller.signal
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to fetch feed");
        }

        return (await response.json()) as FeedResponse;
      })
      .then((nextFeed) => {
        setFeed(nextFeed);
        setRequestError(null);
      })
      .catch((error) => {
        if ((error as Error).name === "AbortError") {
          return;
        }

        setRequestError("La timeline n'a pas pu etre actualisee.");
      })
      .finally(() => setIsRefreshing(false));

    return () => controller.abort();
  }, [requestKey]);

  useEffect(() => {
    fetch("/api/meta")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to fetch meta");
        }

        return (await response.json()) as FeedMetaResponse;
      })
      .then((nextMeta) => setMeta(nextMeta))
      .catch(() => {
        setRequestError("Les metadonnees de navigation n'ont pas pu etre rechargees.");
      });
  }, []);

  async function refreshAll(nextFilters = effectiveFilters) {
    setIsRefreshing(true);

    try {
      const [feedResponse, metaResponse] = await Promise.all([
        fetch(`/api/feed?${buildQueryString(nextFilters)}`),
        fetch("/api/meta")
      ]);

      if (!feedResponse.ok || !metaResponse.ok) {
        throw new Error("Refresh failed");
      }

      const [nextFeed, nextMeta] = (await Promise.all([
        feedResponse.json(),
        metaResponse.json()
      ])) as [FeedResponse, FeedMetaResponse];

      setFeed(nextFeed);
      setMeta(nextMeta);
      setRequestError(null);
    } catch {
      setRequestError("Une mise a jour a echoue. Recharge la page si le probleme persiste.");
    } finally {
      setIsRefreshing(false);
    }
  }

  function handleFiltersChange(patch: Partial<FeedFilters>) {
    startTransition(() => {
      setFilters((current) => {
        const isLimitOnlyPatch = Object.keys(patch).length === 1 && "limit" in patch;
        const next = isLimitOnlyPatch
          ? {
              ...current,
              ...patch
            }
          : {
              ...current,
              ...patch,
              limit: defaultFeedFilters.limit
            };

        if ("category" in patch && !("source" in patch)) {
          next.source = "";
        }

        return next;
      });
    });
  }

  async function updateArticleState(
    articleId: string,
    endpoint: "favorite" | "read",
    key: "isFavorite" | "isRead",
    nextValue: boolean
  ) {
    setFeed((current) => ({
      ...current,
      items: current.items.map((article) =>
        article.id === articleId ? { ...article, [key]: nextValue } : article
      )
    }));

    try {
      const response = await fetch(`/api/articles/${encodeURIComponent(articleId)}/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ value: nextValue })
      });

      if (!response.ok) {
        throw new Error("Mutation failed");
      }

      await refreshAll();
    } catch {
      await refreshAll();
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  async function handleMarkSelectionRead() {
    setIsMarkingSelectionRead(true);

    try {
      const response = await fetch("/api/articles/bulk-read", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          filters: effectiveFilters
        })
      });

      if (!response.ok) {
        throw new Error("Bulk read failed");
      }

      setRequestError(null);
      await refreshAll();
    } catch {
      setRequestError("Le marquage de la selection comme lue a echoue. Reessaie.");
    } finally {
      setIsMarkingSelectionRead(false);
    }
  }

  const visibleSources = filters.category
    ? meta.sources.filter((source) => source.categoryId === filters.category)
    : meta.sources;

  return (
    <AppLayout
      sidebar={
        <Sidebar
          categories={meta.categories}
          activeCategory={filters.category}
          activeSource={filters.source}
          onReset={() => {
            setFilters(defaultFeedFilters);
            setIsSidebarOpen(false);
          }}
          onSelectCategory={(categoryId) => handleFiltersChange({ category: categoryId, source: "" })}
          onSelectSource={(sourceId, categoryId) =>
            handleFiltersChange({ category: categoryId, source: sourceId })
          }
          onLogout={handleLogout}
          isMobileOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          degraded={feed.degraded || meta.degraded}
        />
      }
      header={
        <div className="space-y-4">
          <TopSearchBar
            query={filters.query}
            onQueryChange={(value) => handleFiltersChange({ query: value })}
            onOpenMenu={() => setIsSidebarOpen(true)}
            onClearQuery={() => handleFiltersChange({ query: "" })}
            resultCount={feed.total}
            isRefreshing={isRefreshing || isPending}
            mode={feed.mode}
            degraded={feed.degraded || meta.degraded}
          />
          <StatsHeader stats={meta.stats} />
          <FilterBar
            filters={filters}
            categories={meta.categories}
            sources={visibleSources}
            selectionCount={feed.total}
            isMarkingSelectionRead={isMarkingSelectionRead}
            onChange={handleFiltersChange}
            onReset={() => setFilters(defaultFeedFilters)}
            onMarkSelectionRead={handleMarkSelectionRead}
          />
          {requestError ? (
            <div className="rounded-[24px] border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-ink">
              {requestError}
            </div>
          ) : null}
        </div>
      }
    >
      <Feed
        items={feed.items}
        isLoading={false}
        isRefreshing={isRefreshing}
        total={feed.total}
        hasMore={feed.hasMore}
        onToggleFavorite={(articleId, nextValue) =>
          updateArticleState(articleId, "favorite", "isFavorite", nextValue)
        }
        onToggleRead={(articleId, nextValue) =>
          updateArticleState(articleId, "read", "isRead", nextValue)
        }
        onLoadMore={() => handleFiltersChange({ limit: filters.limit + defaultFeedFilters.limit })}
      />
    </AppLayout>
  );
}

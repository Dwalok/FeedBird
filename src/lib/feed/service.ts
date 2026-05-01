import { unstable_noStore as noStore } from "next/cache";
import { env, hasFreshRssConfig } from "@/lib/env";
import { fetchFreshRssSnapshot } from "@/lib/feed/freshrss";
import { getMockArticles } from "@/lib/feed/mock-feed";
import { buildMetaFromArticles, buildStats, overlayArticleStates } from "@/lib/feed/normalizers";
import { getArticleStates, upsertArticleReadStates, upsertArticleState } from "@/lib/storage/database";
import {
  defaultFeedFilters,
  type FeedArticle,
  type FeedFilters,
  type FeedMetaResponse,
  type FeedResponse,
  type FeedSnapshot
} from "@/lib/types";
import { resolveDateThreshold } from "@/lib/utils";

const SNAPSHOT_CACHE_TTL_MS = 60 * 1000;

let snapshotCache:
  | {
      expiresAt: number;
      value: FeedSnapshot;
    }
  | undefined;

function buildMockSnapshot(reason?: FeedSnapshot["degraded"]): FeedSnapshot {
  const articles = getMockArticles();
  const meta = buildMetaFromArticles(articles);

  return {
    articles,
    categories: meta.categories,
    sources: meta.sources,
    mode: "mock",
    degraded: reason
  };
}

async function loadSnapshot() {
  if (snapshotCache && snapshotCache.expiresAt > Date.now()) {
    return snapshotCache.value;
  }

  let snapshot: FeedSnapshot;

  if (env.freshRssMode === "mock") {
    snapshot = buildMockSnapshot();
  } else if (!hasFreshRssConfig()) {
    if (env.freshRssMode === "remote") {
      throw new Error("FreshRSS mode is set to remote but configuration is incomplete");
    }

    snapshot = buildMockSnapshot({
      reason: "missing-config",
      message: "FreshRSS n'est pas configure. Le dashboard utilise les donnees mock pour le developpement."
    });
  } else {
    try {
      snapshot = await fetchFreshRssSnapshot();
    } catch (error) {
      if (env.freshRssMode === "remote") {
        throw error;
      }

      snapshot = buildMockSnapshot({
        reason: "remote-unavailable",
        message:
          "FreshRSS est temporairement indisponible. Le dashboard bascule automatiquement sur les donnees mock."
      });
    }
  }

  snapshotCache = {
    value: snapshot,
    expiresAt: Date.now() + SNAPSHOT_CACHE_TTL_MS
  };

  return snapshot;
}

async function getArticlesWithLocalState() {
  const snapshot = await loadSnapshot();
  const stateMap = getArticleStates(snapshot.articles.map((article) => article.id));

  return {
    snapshot,
    articles: overlayArticleStates(snapshot.articles, stateMap)
  };
}

function normalizeSearchValue(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function filterArticles(articles: FeedArticle[], filters: FeedFilters) {
  const threshold = resolveDateThreshold(filters.dateRange);
  const normalizedQuery = normalizeSearchValue(filters.query.trim());

  const filtered = articles.filter((article) => {
    if (filters.category && article.category.id !== filters.category) {
      return false;
    }

    if (filters.source && article.source.id !== filters.source) {
      return false;
    }

    if (filters.readStatus === "read" && !article.isRead) {
      return false;
    }

    if (filters.readStatus === "unread" && article.isRead) {
      return false;
    }

    if (filters.favoriteStatus === "only" && !article.isFavorite) {
      return false;
    }

    if (filters.importance !== "all" && article.importance !== filters.importance) {
      return false;
    }

    if (threshold && new Date(article.publishedAt).getTime() < threshold) {
      return false;
    }

    if (normalizedQuery) {
      const haystack = normalizeSearchValue(
        [
          article.title,
          article.excerpt,
          article.contentText,
          article.source.name,
          article.category.name,
          article.tags.join(" ")
        ].join(" ")
      );

      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });

  filtered.sort((left, right) => {
    const leftValue = new Date(left.publishedAt).getTime();
    const rightValue = new Date(right.publishedAt).getTime();
    return filters.sort === "newest" ? rightValue - leftValue : leftValue - rightValue;
  });

  return filtered;
}

export function parseFeedFilters(searchParams: URLSearchParams): FeedFilters {
  const rawLimit = searchParams.get("limit");
  const parsedLimit =
    typeof rawLimit === "string" && rawLimit.trim() !== "" ? Number(rawLimit) : Number.NaN;
  const limit =
    Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.floor(parsedLimit) : defaultFeedFilters.limit;
  const dateRange = searchParams.get("dateRange");
  const readStatus = searchParams.get("readStatus");
  const importance = searchParams.get("importance");

  return {
    query: searchParams.get("query") || "",
    category: searchParams.get("category") || "",
    source: searchParams.get("source") || "",
    dateRange: dateRange === "24h" || dateRange === "7d" || dateRange === "30d" ? dateRange : "all",
    readStatus: readStatus === "read" || readStatus === "unread" ? readStatus : "all",
    favoriteStatus: searchParams.get("favoriteStatus") === "only" ? "only" : "all",
    importance:
      importance === "low" || importance === "medium" || importance === "high" ? importance : "all",
    sort: searchParams.get("sort") === "oldest" ? "oldest" : "newest",
    limit
  };
}

export async function getFeed(filters: FeedFilters): Promise<FeedResponse> {
  noStore();

  const { snapshot, articles } = await getArticlesWithLocalState();
  const filteredArticles = filterArticles(articles, filters);
  const visibleArticles = filteredArticles.slice(0, filters.limit);

  return {
    items: visibleArticles,
    total: filteredArticles.length,
    hasMore: visibleArticles.length < filteredArticles.length,
    stats: buildStats(articles),
    mode: snapshot.mode,
    degraded: snapshot.degraded
  };
}

export async function getFeedMeta(): Promise<FeedMetaResponse> {
  noStore();

  const { snapshot, articles } = await getArticlesWithLocalState();
  const meta = buildMetaFromArticles(articles);

  return {
    categories: meta.categories,
    sources: meta.sources,
    stats: buildStats(articles),
    mode: snapshot.mode,
    degraded: snapshot.degraded
  };
}

export async function updateArticleReadState(articleId: string, isRead: boolean) {
  return upsertArticleState(articleId, { isRead });
}

export async function updateArticleFavoriteState(articleId: string, isFavorite: boolean) {
  return upsertArticleState(articleId, { isFavorite });
}

export async function markFilteredArticlesAsRead(filters: FeedFilters) {
  const { articles } = await getArticlesWithLocalState();
  const filteredArticles = filterArticles(articles, filters);
  const unreadArticleIds = filteredArticles.filter((article) => !article.isRead).map((article) => article.id);
  const updatedCount = upsertArticleReadStates(unreadArticleIds, true);

  return {
    matchedCount: filteredArticles.length,
    updatedCount
  };
}

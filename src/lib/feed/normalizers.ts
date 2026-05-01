import { env } from "@/lib/env";
import type {
  ArticleImportance,
  ArticleStateRecord,
  FeedArticle,
  FeedCategoryMeta,
  FeedSourceMeta
} from "@/lib/types";
import {
  buildImageProxyUrl,
  estimateReadingTime,
  extractImageFromHtml,
  getDomainFromUrl,
  normalizeRemoteAssetUrl,
  slugify,
  stripHtml,
  truncate
} from "@/lib/utils";

export interface FreshRssSubscription {
  id: string;
  title: string;
  htmlUrl?: string;
  iconUrl?: string;
  categories?: Array<{
    id: string;
    label: string;
  }>;
}

export interface FreshRssEntry {
  id: string;
  title?: string;
  published?: number;
  updated?: number;
  categories?: string[];
  alternate?: Array<{ href: string }>;
  summary?: { content: string };
  content?: { content: string };
  origin?: {
    streamId?: string;
    title?: string;
    htmlUrl?: string;
  };
}

function cleanLabel(label: string) {
  const marker = "/label/";
  const index = label.indexOf(marker);
  return index >= 0 ? label.slice(index + marker.length) : label;
}

function deriveImportance(title: string, tags: string[], isFavorite: boolean): ArticleImportance {
  const keywords = /(critical|zero-day|incident|breach|cve|exploit|ransomware|urgent)/i;

  if (isFavorite || keywords.test(title) || tags.some((tag) => keywords.test(tag))) {
    return "high";
  }

  if (tags.length >= 4) {
    return "medium";
  }

  return "low";
}

export function normalizeFreshRssArticle(
  entry: FreshRssEntry,
  subscriptionMap: Map<string, FreshRssSubscription>
): FeedArticle {
  const sourceId = entry.origin?.streamId || "";
  const subscription = subscriptionMap.get(sourceId);
  const sourceName = subscription?.title || entry.origin?.title || "Unknown source";
  const categoryName = subscription?.categories?.[0]?.label || "General";
  const contentHtml = entry.content?.content || entry.summary?.content || "";
  const contentText = stripHtml(contentHtml);
  const articleImageUrl = buildImageProxyUrl(
    normalizeRemoteAssetUrl(extractImageFromHtml(contentHtml), entry.alternate?.[0]?.href)
  );
  const sourceIconUrl = buildImageProxyUrl(
    normalizeRemoteAssetUrl(subscription?.iconUrl, env.freshRssBaseUrl)
  );
  const entryTags = (entry.categories || [])
    .filter((category) => category.includes("/label/"))
    .map(cleanLabel);
  const isRead = (entry.categories || []).some((category) => category.endsWith("/state/com.google/read"));
  const isFavorite = (entry.categories || []).some((category) =>
    category.endsWith("/state/com.google/starred")
  );

  return {
    id: String(entry.id),
    title: entry.title || "Untitled article",
    url: entry.alternate?.[0]?.href || subscription?.htmlUrl || "#",
    excerpt: truncate(contentText, 280),
    contentText,
    imageUrl: articleImageUrl,
    publishedAt: new Date(((entry.published || entry.updated || Date.now() / 1000) as number) * 1000).toISOString(),
    tags: entryTags,
    isRead,
    isFavorite,
    importance: deriveImportance(entry.title || "", entryTags, isFavorite),
    readingTimeMinutes: estimateReadingTime(contentText),
    source: {
      id: sourceId || slugify(sourceName),
      name: sourceName,
      siteUrl: subscription?.htmlUrl || entry.origin?.htmlUrl,
      iconUrl: sourceIconUrl,
      domain: getDomainFromUrl(subscription?.htmlUrl || entry.origin?.htmlUrl)
    },
    category: {
      id: slugify(categoryName),
      name: categoryName
    }
  };
}

export function overlayArticleStates(
  articles: FeedArticle[],
  stateMap: Map<string, ArticleStateRecord>
) {
  return articles.map((article) => {
    const localState = stateMap.get(article.id);

    if (!localState) {
      return article;
    }

    return {
      ...article,
      isRead: localState.isRead,
      isFavorite: localState.isFavorite
    };
  });
}

export function buildMetaFromArticles(articles: FeedArticle[]) {
  const categoryMap = new Map<
    string,
    {
      category: Omit<FeedCategoryMeta, "sources">;
      sources: Map<string, FeedSourceMeta>;
    }
  >();

  for (const article of articles) {
    const categoryKey = article.category.id;
    const existingCategory = categoryMap.get(categoryKey) || {
      category: {
        id: article.category.id,
        name: article.category.name,
        slug: slugify(article.category.name),
        unreadCount: 0,
        totalCount: 0
      },
      sources: new Map<string, FeedSourceMeta>()
    };

    existingCategory.category.totalCount += 1;
    if (!article.isRead) {
      existingCategory.category.unreadCount += 1;
    }

    const existingSource = existingCategory.sources.get(article.source.id) || {
      id: article.source.id,
      name: article.source.name,
      slug: slugify(article.source.name),
      siteUrl: article.source.siteUrl,
      iconUrl: article.source.iconUrl,
      categoryId: article.category.id,
      categoryName: article.category.name,
      unreadCount: 0,
      totalCount: 0
    };

    existingSource.totalCount += 1;
    if (!article.isRead) {
      existingSource.unreadCount += 1;
    }

    existingCategory.sources.set(article.source.id, existingSource);
    categoryMap.set(categoryKey, existingCategory);
  }

  const categories = Array.from(categoryMap.values())
    .map(({ category, sources }) => ({
      ...category,
      sources: Array.from(sources.values()).sort(
        (left, right) => right.unreadCount - left.unreadCount || left.name.localeCompare(right.name)
      )
    }))
    .sort((left, right) => right.unreadCount - left.unreadCount || left.name.localeCompare(right.name));

  const sources = categories.flatMap((category) => category.sources);

  return {
    categories,
    sources
  };
}

export function buildStats(articles: FeedArticle[]) {
  return {
    total: articles.length,
    unread: articles.filter((article) => !article.isRead).length,
    favorites: articles.filter((article) => article.isFavorite).length,
    highPriority: articles.filter((article) => article.importance === "high").length
  };
}

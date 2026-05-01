export type AppTheme = "light" | "dark";
export type FeedRuntimeMode = "mock" | "fresh";
export type FeedSourceMode = "auto" | "mock" | "remote";
export type ArticleImportance = "low" | "medium" | "high";
export type DateRangeFilter = "all" | "24h" | "7d" | "30d";
export type ReadStatusFilter = "all" | "read" | "unread";
export type FavoriteStatusFilter = "all" | "only";
export type SortOrder = "newest" | "oldest";

export interface FeedSourceMeta {
  id: string;
  name: string;
  slug: string;
  siteUrl?: string;
  iconUrl?: string;
  categoryId: string;
  categoryName: string;
  unreadCount: number;
  totalCount: number;
}

export interface FeedCategoryMeta {
  id: string;
  name: string;
  slug: string;
  unreadCount: number;
  totalCount: number;
  sources: FeedSourceMeta[];
}

export interface FeedArticle {
  id: string;
  title: string;
  url: string;
  excerpt: string;
  contentText: string;
  imageUrl?: string;
  publishedAt: string;
  tags: string[];
  isRead: boolean;
  isFavorite: boolean;
  importance: ArticleImportance;
  readingTimeMinutes: number;
  source: {
    id: string;
    name: string;
    siteUrl?: string;
    iconUrl?: string;
    domain?: string;
  };
  category: {
    id: string;
    name: string;
  };
}

export interface FeedFilters {
  query: string;
  category: string;
  source: string;
  dateRange: DateRangeFilter;
  readStatus: ReadStatusFilter;
  favoriteStatus: FavoriteStatusFilter;
  importance: ArticleImportance | "all";
  sort: SortOrder;
  limit: number;
}

export interface FeedStats {
  total: number;
  unread: number;
  favorites: number;
  highPriority: number;
}

export interface FeedDegradedState {
  reason: "missing-config" | "remote-unavailable";
  message: string;
}

export interface FeedSnapshot {
  articles: FeedArticle[];
  categories: FeedCategoryMeta[];
  sources: FeedSourceMeta[];
  mode: FeedRuntimeMode;
  degraded?: FeedDegradedState;
}

export interface FeedResponse {
  items: FeedArticle[];
  total: number;
  hasMore: boolean;
  stats: FeedStats;
  mode: FeedRuntimeMode;
  degraded?: FeedDegradedState;
}

export interface FeedMetaResponse {
  categories: FeedCategoryMeta[];
  sources: FeedSourceMeta[];
  stats: FeedStats;
  mode: FeedRuntimeMode;
  degraded?: FeedDegradedState;
}

export interface ArticleStateRecord {
  articleId: string;
  isRead: boolean;
  isFavorite: boolean;
  updatedAt: string;
}

export interface SessionPayload {
  sub: string;
  iat: number;
  exp: number;
}

export const defaultFeedFilters: FeedFilters = {
  query: "",
  category: "",
  source: "",
  dateRange: "all",
  readStatus: "all",
  favoriteStatus: "all",
  importance: "all",
  sort: "newest",
  limit: 60
};

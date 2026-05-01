import { env } from "@/lib/env";
import type { FeedSnapshot } from "@/lib/types";
import {
  buildMetaFromArticles,
  type FreshRssEntry,
  type FreshRssSubscription,
  normalizeFreshRssArticle
} from "@/lib/feed/normalizers";

interface FreshRssSubscriptionListResponse {
  subscriptions?: FreshRssSubscription[];
}

interface FreshRssItemRefsResponse {
  itemRefs?: Array<{
    id: string;
  }>;
  continuation?: string;
}

interface FreshRssStreamContentsResponse {
  items?: FreshRssEntry[];
  continuation?: string;
}

const FRESHRSS_UNREAD_STATE = "user/-/state/com.google/read";
const FRESHRSS_READING_LIST_STREAM = "user/-/state/com.google/reading-list";
const FRESHRSS_STREAM_PAGE_SIZE = 250;

function getBaseUrl() {
  return env.freshRssBaseUrl.replace(/\/+$/, "");
}

function toReaderItemId(id: string) {
  if (id.startsWith("tag:google.com,2005:reader/item/")) {
    return id;
  }

  return `tag:google.com,2005:reader/item/${BigInt(id).toString(16).padStart(16, "0")}`;
}

async function authenticate() {
  const response = await fetch(`${getBaseUrl()}/accounts/ClientLogin`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      Email: env.freshRssUsername,
      Passwd: env.freshRssApiPassword
    }),
    cache: "no-store",
    redirect: "follow"
  });

  if (!response.ok) {
    throw new Error(`FreshRSS authentication failed (${response.status})`);
  }

  const text = await response.text();
  const authLine = text
    .split("\n")
    .find((line) => line.startsWith("Auth="))
    ?.replace("Auth=", "")
    .trim();

  if (!authLine) {
    throw new Error("FreshRSS authentication token missing in response");
  }

  return authLine;
}

async function fetchReaderJson<T>(token: string, pathname: string, params?: Record<string, string>) {
  const url = new URL(`${getBaseUrl()}/reader/api/0/${pathname}`);
  url.searchParams.set("output", "json");

  for (const [key, value] of Object.entries(params || {})) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url, {
    headers: {
      Authorization: `GoogleLogin auth=${token}`
    },
    cache: "no-store",
    redirect: "follow"
  });

  if (!response.ok) {
    throw new Error(`FreshRSS request failed (${response.status}) on ${pathname}`);
  }

  return (await response.json()) as T;
}

async function fetchReaderItemContents(token: string, itemIds: string[]) {
  if (itemIds.length === 0) {
    return [];
  }

  const url = new URL(`${getBaseUrl()}/reader/api/0/stream/items/contents`);
  url.searchParams.set("output", "json");

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `GoogleLogin auth=${token}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams(itemIds.flatMap((itemId) => [["i", itemId]])),
    cache: "no-store",
    redirect: "follow"
  });

  if (!response.ok) {
    throw new Error(`FreshRSS request failed (${response.status}) on stream/items/contents`);
  }

  const payload = (await response.json()) as FreshRssStreamContentsResponse;
  return payload.items || [];
}

async function fetchUnreadEntries(token: string) {
  const entries: FreshRssEntry[] = [];
  let continuation: string | undefined;
  const seenContinuations = new Set<string>();

  while (true) {
    const idsResponse = await fetchReaderJson<FreshRssItemRefsResponse>(token, "stream/items/ids", {
      s: FRESHRSS_READING_LIST_STREAM,
      xt: FRESHRSS_UNREAD_STATE,
      n: String(FRESHRSS_STREAM_PAGE_SIZE),
      ...(continuation ? { c: continuation } : {})
    });

    const pageItemIds = (idsResponse.itemRefs || []).map((itemRef) => toReaderItemId(itemRef.id));

    if (pageItemIds.length === 0) {
      break;
    }

    entries.push(...(await fetchReaderItemContents(token, pageItemIds)));

    if (!idsResponse.continuation) {
      break;
    }

    if (seenContinuations.has(idsResponse.continuation)) {
      throw new Error("FreshRSS pagination loop detected on stream/items/ids");
    }

    seenContinuations.add(idsResponse.continuation);
    continuation = idsResponse.continuation;
  }

  return entries;
}

async function fetchRecentEntries(
  token: string,
  options?: {
    maxItems?: number;
  }
) {
  const entries: FreshRssEntry[] = [];
  let continuation: string | undefined;
  const seenContinuations = new Set<string>();

  while (true) {
    const remainingItems =
      typeof options?.maxItems === "number" ? options.maxItems - entries.length : undefined;

    if (typeof remainingItems === "number" && remainingItems <= 0) {
      break;
    }

    const pageResponse = await fetchReaderJson<FreshRssStreamContentsResponse>(
      token,
      "stream/contents/reading-list",
      {
        n: String(
          typeof remainingItems === "number"
            ? Math.min(FRESHRSS_STREAM_PAGE_SIZE, remainingItems)
            : FRESHRSS_STREAM_PAGE_SIZE
        ),
        ...(continuation ? { continuation } : {})
      }
    );

    const pageItems = pageResponse.items || [];
    entries.push(...pageItems);

    if (!pageResponse.continuation || pageItems.length === 0) {
      break;
    }

    if (seenContinuations.has(pageResponse.continuation)) {
      throw new Error("FreshRSS pagination loop detected on stream/contents/reading-list");
    }

    seenContinuations.add(pageResponse.continuation);
    continuation = pageResponse.continuation;
  }

  return entries;
}

export async function fetchFreshRssSnapshot(): Promise<FeedSnapshot> {
  const token = await authenticate();
  const [subscriptionResponse, unreadEntries, recentEntries] = await Promise.all([
    fetchReaderJson<FreshRssSubscriptionListResponse>(token, "subscription/list"),
    fetchUnreadEntries(token),
    env.freshRssRecentItemsLimit > 0
      ? fetchRecentEntries(token, { maxItems: env.freshRssRecentItemsLimit })
      : Promise.resolve([])
  ]);

  const subscriptions = subscriptionResponse.subscriptions || [];
  const subscriptionMap = new Map(subscriptions.map((subscription) => [subscription.id, subscription]));
  const mergedEntries = new Map<string, FreshRssEntry>();

  for (const entry of [...unreadEntries, ...recentEntries]) {
    mergedEntries.set(String(entry.id), entry);
  }

  const articles = Array.from(mergedEntries.values())
    .map((entry) => normalizeFreshRssArticle(entry, subscriptionMap))
    .sort(
      (left, right) =>
        new Date(right.publishedAt).getTime() - new Date(left.publishedAt).getTime()
    );
  const meta = buildMetaFromArticles(articles);

  return {
    articles,
    categories: meta.categories,
    sources: meta.sources,
    mode: "fresh"
  };
}

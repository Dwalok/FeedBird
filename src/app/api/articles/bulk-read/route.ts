export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/api";
import { markFilteredArticlesAsRead } from "@/lib/feed/service";
import { defaultFeedFilters, type FeedFilters } from "@/lib/types";

function normalizeFilters(input: Partial<FeedFilters> | undefined): FeedFilters {
  const candidate = input || {};

  return {
    query: typeof candidate.query === "string" ? candidate.query : defaultFeedFilters.query,
    category: typeof candidate.category === "string" ? candidate.category : defaultFeedFilters.category,
    source: typeof candidate.source === "string" ? candidate.source : defaultFeedFilters.source,
    dateRange:
      candidate.dateRange === "24h" ||
      candidate.dateRange === "7d" ||
      candidate.dateRange === "30d" ||
      candidate.dateRange === "all"
        ? candidate.dateRange
        : defaultFeedFilters.dateRange,
    readStatus:
      candidate.readStatus === "all" ||
      candidate.readStatus === "read" ||
      candidate.readStatus === "unread"
        ? candidate.readStatus
        : defaultFeedFilters.readStatus,
    favoriteStatus:
      candidate.favoriteStatus === "all" || candidate.favoriteStatus === "only"
        ? candidate.favoriteStatus
        : defaultFeedFilters.favoriteStatus,
    importance:
      candidate.importance === "all" ||
      candidate.importance === "low" ||
      candidate.importance === "medium" ||
      candidate.importance === "high"
        ? candidate.importance
        : defaultFeedFilters.importance,
    sort:
      candidate.sort === "newest" || candidate.sort === "oldest"
        ? candidate.sort
        : defaultFeedFilters.sort,
    limit:
      typeof candidate.limit === "number" && Number.isFinite(candidate.limit) && candidate.limit > 0
        ? Math.floor(candidate.limit)
        : defaultFeedFilters.limit
  };
}

export async function POST(request: Request) {
  const unauthorizedResponse = await requireApiSession();
  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  const body = (await request.json()) as { filters?: Partial<FeedFilters> };
  const result = await markFilteredArticlesAsRead(normalizeFilters(body.filters));

  return NextResponse.json(result);
}

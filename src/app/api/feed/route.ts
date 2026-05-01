export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/api";
import { getFeed, parseFeedFilters } from "@/lib/feed/service";

export async function GET(request: Request) {
  const unauthorizedResponse = await requireApiSession();
  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  const url = new URL(request.url);
  const filters = parseFeedFilters(url.searchParams);
  const feed = await getFeed(filters);

  return NextResponse.json(feed);
}

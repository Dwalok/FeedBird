export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/api";
import { readCachedImage, writeCachedImage } from "@/lib/image-cache";
import { normalizeRemoteAssetUrl } from "@/lib/utils";

export async function GET(request: Request) {
  const unauthorizedResponse = await requireApiSession();
  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  const requestUrl = new URL(request.url);
  const target = normalizeRemoteAssetUrl(requestUrl.searchParams.get("url") || undefined);

  if (!target) {
    return NextResponse.json({ message: "Invalid image URL" }, { status: 400 });
  }

  const cached = await readCachedImage(target);
  if (cached) {
    return new NextResponse(cached.buffer, {
      headers: {
        "Content-Type": cached.contentType,
        "Cache-Control": "private, max-age=86400, stale-while-revalidate=604800"
      }
    });
  }

  const upstreamResponse = await fetch(target, {
    headers: {
      "User-Agent": "FeedBird/1.0"
    },
    cache: "no-store",
    redirect: "follow"
  });

  if (!upstreamResponse.ok) {
    return NextResponse.json({ message: "Upstream image unavailable" }, { status: 404 });
  }

  const contentType = upstreamResponse.headers.get("content-type") || "";

  if (!contentType.startsWith("image/")) {
    return NextResponse.json({ message: "Upstream asset is not an image" }, { status: 415 });
  }

  const buffer = Buffer.from(await upstreamResponse.arrayBuffer());
  await writeCachedImage(target, buffer, contentType);

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "private, max-age=86400, stale-while-revalidate=604800"
    }
  });
}

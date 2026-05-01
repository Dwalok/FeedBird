export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/api";
import { getFeedMeta } from "@/lib/feed/service";

export async function GET() {
  const unauthorizedResponse = await requireApiSession();
  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  const meta = await getFeedMeta();
  return NextResponse.json(meta);
}

export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/api";
import { updateArticleFavoriteState } from "@/lib/feed/service";

export async function POST(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  const unauthorizedResponse = await requireApiSession();
  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  const body = (await request.json()) as { value?: boolean };
  if (typeof body.value !== "boolean") {
    return NextResponse.json({ message: "Invalid favorite value" }, { status: 400 });
  }

  const { id } = await context.params;
  const state = await updateArticleFavoriteState(id, body.value);
  return NextResponse.json(state);
}

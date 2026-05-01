export const dynamic = "force-dynamic";

import { DashboardShell } from "@/components/layout/DashboardShell";
import { requireSession } from "@/lib/auth/server";
import { getFeed, getFeedMeta } from "@/lib/feed/service";
import { defaultFeedFilters } from "@/lib/types";

export default async function DashboardPage() {
  await requireSession();

  const [initialFeed, initialMeta] = await Promise.all([
    getFeed(defaultFeedFilters),
    getFeedMeta()
  ]);

  return <DashboardShell initialFeed={initialFeed} initialMeta={initialMeta} />;
}

"use client";

import { CircleDot, Newspaper, Star, TriangleAlert } from "lucide-react";
import type { FeedStats } from "@/lib/types";
import { cn } from "@/lib/utils";

const statCards = [
  {
    key: "total",
    label: "Corpus",
    helper: "toute la veille",
    icon: Newspaper,
    valueKey: "total" as const,
    className: "border-line/70 bg-panel/70"
  },
  {
    key: "unread",
    label: "Non lus",
    helper: "a lire",
    icon: CircleDot,
    valueKey: "unread" as const,
    className: "border-accent/30 bg-accent/10"
  },
  {
    key: "favorites",
    label: "Favoris",
    helper: "mis de cote",
    icon: Star,
    valueKey: "favorites" as const,
    className: "border-warning/25 bg-warning/10"
  },
  {
    key: "highPriority",
    label: "Priorite",
    helper: "signal fort",
    icon: TriangleAlert,
    valueKey: "highPriority" as const,
    className: "border-danger/25 bg-danger/10"
  }
];

export function StatsHeader({ stats }: { stats: FeedStats }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {statCards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.key}
            className={cn(
              "rounded-[24px] border px-4 py-4 shadow-soft backdrop-blur-md transition duration-200 hover:-translate-y-px hover:shadow-float",
              card.className
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="section-label">{card.label}</p>
                <p className="mt-3 font-display text-[2rem] font-semibold leading-none tracking-tight text-ink">
                  {stats[card.valueKey]}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-line/60 bg-panel/70 text-accent">
                <Icon className="h-[18px] w-[18px]" />
              </div>
            </div>
            <p className="mt-3 text-sm text-muted">{card.helper}</p>
          </div>
        );
      })}
    </div>
  );
}

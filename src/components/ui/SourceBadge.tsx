"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import { Globe } from "lucide-react";
import { getInitials } from "@/lib/utils";

export function SourceBadge({
  source,
  categoryName
}: {
  source: {
    name: string;
    domain?: string;
    iconUrl?: string;
  };
  categoryName: string;
}) {
  const [hasImageError, setHasImageError] = useState(false);
  const showImage = Boolean(source.iconUrl) && !hasImageError;

  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-[18px] border border-line/60 bg-accentSoft/20 text-xs font-semibold uppercase tracking-wide text-accent shadow-soft">
        {showImage ? (
          <img
            src={source.iconUrl}
            alt={source.name}
            className="h-full w-full object-cover"
            loading="lazy"
            onError={() => setHasImageError(true)}
          />
        ) : (
          getInitials(source.name) || <Globe className="h-4 w-4" />
        )}
      </div>

      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-[15px] font-semibold tracking-tight text-ink">{source.name}</p>
          {source.domain ? (
            <span className="rounded-full border border-line/60 bg-panelAlt/70 px-2 py-0.5 text-[11px] font-medium text-muted">
              {source.domain}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
          <span className="rounded-full bg-accent/10 px-2 py-0.5 text-accent">{categoryName}</span>
        </div>
      </div>
    </div>
  );
}

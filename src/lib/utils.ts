import type { DateRangeFilter } from "@/lib/types";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function stripHtml(value: string) {
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function decodeHtmlEntities(value: string) {
  return value
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

export function extractImageFromHtml(value?: string) {
  if (!value) {
    return undefined;
  }

  const match = value.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match?.[1] ? decodeHtmlEntities(match[1]) : undefined;
}

export function estimateReadingTime(value: string) {
  const words = stripHtml(value).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function getDomainFromUrl(value?: string) {
  if (!value) {
    return undefined;
  }

  try {
    const url = new URL(value);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return undefined;
  }
}

export function getInitials(value: string) {
  return value
    .split(/[\s/-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export function truncate(value: string, maxLength: number) {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength - 1).trimEnd()}…`;
}

export function formatRelativeDate(value: string) {
  const target = new Date(value).getTime();
  const now = Date.now();
  const diffSeconds = Math.round((target - now) / 1000);
  const absSeconds = Math.abs(diffSeconds);
  const formatter = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });

  if (absSeconds < 3600) {
    return formatter.format(Math.round(diffSeconds / 60), "minute");
  }

  if (absSeconds < 86400) {
    return formatter.format(Math.round(diffSeconds / 3600), "hour");
  }

  if (absSeconds < 604800) {
    return formatter.format(Math.round(diffSeconds / 86400), "day");
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

export function formatAbsoluteDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export function resolveDateThreshold(filter: DateRangeFilter) {
  const now = Date.now();

  switch (filter) {
    case "24h":
      return now - 24 * 60 * 60 * 1000;
    case "7d":
      return now - 7 * 24 * 60 * 60 * 1000;
    case "30d":
      return now - 30 * 24 * 60 * 60 * 1000;
    default:
      return null;
  }
}

export function absoluteUrl(pathname: string) {
  if (pathname.startsWith("http://") || pathname.startsWith("https://")) {
    return pathname;
  }

  return pathname.startsWith("/") ? pathname : `/${pathname}`;
}

export function normalizeRemoteAssetUrl(value?: string, baseUrl?: string) {
  if (!value) {
    return undefined;
  }

  const decoded = decodeHtmlEntities(value.trim());

  try {
    const base = baseUrl ? new URL(baseUrl) : undefined;
    const normalized = base ? new URL(decoded, base) : new URL(decoded);

    if (
      base &&
      normalized.hostname === base.hostname &&
      !normalized.port &&
      base.port
    ) {
      normalized.port = base.port;
    }

    if (normalized.protocol !== "http:" && normalized.protocol !== "https:") {
      return undefined;
    }

    return normalized.toString();
  } catch {
    return undefined;
  }
}

export function buildImageProxyUrl(value?: string) {
  if (!value) {
    return undefined;
  }

  if (value.startsWith("/")) {
    return value;
  }

  return `/api/image?url=${encodeURIComponent(value)}`;
}

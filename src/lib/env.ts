import path from "node:path";
import type { AppTheme, FeedSourceMode } from "@/lib/types";

function parseNonNegativeInteger(value: string | undefined, fallback: number) {
  if (typeof value !== "string" || value.trim() === "") {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : fallback;
}

const sourceModeValue = process.env["FRESHRSS_MODE"];
const sourceMode: FeedSourceMode =
  sourceModeValue === "mock" || sourceModeValue === "remote" || sourceModeValue === "auto"
    ? sourceModeValue
    : "auto";
const defaultTheme: AppTheme =
  process.env["NEXT_PUBLIC_DEFAULT_THEME"] === "light" ? "light" : "dark";

export const env = {
  appName: process.env["NEXT_PUBLIC_APP_NAME"] || "FeedBird",
  appUsername: process.env["APP_USERNAME"] || "admin",
  appPasswordHash: process.env["APP_PASSWORD_HASH"] || "plain:changeme",
  sessionSecret:
    process.env["SESSION_SECRET"] || "feedbird-dev-secret-change-this-before-production",
  freshRssMode: sourceMode,
  freshRssBaseUrl: process.env["FRESHRSS_BASE_URL"] || "",
  freshRssUsername: process.env["FRESHRSS_USERNAME"] || "",
  freshRssApiPassword: process.env["FRESHRSS_API_PASSWORD"] || "",
  freshRssRecentItemsLimit: parseNonNegativeInteger(process.env["FRESHRSS_RECENT_ITEMS_LIMIT"], 240),
  sqliteDbPath: process.env["SQLITE_DB_PATH"] || path.join(process.cwd(), "data", "feedbird.db"),
  defaultTheme
};

export function hasFreshRssConfig() {
  return Boolean(env.freshRssBaseUrl && env.freshRssUsername && env.freshRssApiPassword);
}

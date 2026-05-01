import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { env } from "@/lib/env";
import type { ArticleStateRecord } from "@/lib/types";

declare global {
  var __feedBirdDb: Database.Database | undefined;
}

function ensureDatabaseDirectory(filePath: string) {
  const directory = path.dirname(filePath);
  fs.mkdirSync(directory, { recursive: true });
}

function createDatabase() {
  ensureDatabaseDirectory(env.sqliteDbPath);

  const db = new Database(env.sqliteDbPath);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS article_state (
      article_id TEXT PRIMARY KEY,
      is_read INTEGER NOT NULL DEFAULT 0,
      is_favorite INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_preference (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  return db;
}

const db = globalThis.__feedBirdDb ?? createDatabase();

if (process.env.NODE_ENV !== "production") {
  globalThis.__feedBirdDb = db;
}

export function getArticleStates(articleIds: string[]) {
  if (articleIds.length === 0) {
    return new Map<string, ArticleStateRecord>();
  }

  const placeholders = articleIds.map(() => "?").join(", ");
  const statement = db.prepare(`
    SELECT article_id as articleId, is_read as isRead, is_favorite as isFavorite, updated_at as updatedAt
    FROM article_state
    WHERE article_id IN (${placeholders})
  `);

  const rows = statement.all(...articleIds) as Array<{
    articleId: string;
    isRead: number;
    isFavorite: number;
    updatedAt: string;
  }>;

  return new Map(
    rows.map((row) => [
      row.articleId,
      {
        articleId: row.articleId,
        isRead: Boolean(row.isRead),
        isFavorite: Boolean(row.isFavorite),
        updatedAt: row.updatedAt
      }
    ])
  );
}

export function upsertArticleState(
  articleId: string,
  patch: Partial<Pick<ArticleStateRecord, "isRead" | "isFavorite">>
) {
  const existing = db
    .prepare("SELECT is_read as isRead, is_favorite as isFavorite FROM article_state WHERE article_id = ?")
    .get(articleId) as { isRead: number; isFavorite: number } | undefined;

  const nextState = {
    isRead: patch.isRead ?? Boolean(existing?.isRead),
    isFavorite: patch.isFavorite ?? Boolean(existing?.isFavorite),
    updatedAt: new Date().toISOString()
  };

  db.prepare(`
    INSERT INTO article_state (article_id, is_read, is_favorite, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(article_id) DO UPDATE SET
      is_read = excluded.is_read,
      is_favorite = excluded.is_favorite,
      updated_at = excluded.updated_at
  `).run(articleId, Number(nextState.isRead), Number(nextState.isFavorite), nextState.updatedAt);

  return {
    articleId,
    ...nextState
  };
}

export function upsertArticleReadStates(articleIds: string[], isRead: boolean) {
  if (articleIds.length === 0) {
    return 0;
  }

  const selectStatement = db.prepare(
    "SELECT is_favorite as isFavorite FROM article_state WHERE article_id = ?"
  );
  const upsertStatement = db.prepare(`
    INSERT INTO article_state (article_id, is_read, is_favorite, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(article_id) DO UPDATE SET
      is_read = excluded.is_read,
      is_favorite = excluded.is_favorite,
      updated_at = excluded.updated_at
  `);

  const transaction = db.transaction((nextArticleIds: string[]) => {
    const updatedAt = new Date().toISOString();

    for (const articleId of nextArticleIds) {
      const existing = selectStatement.get(articleId) as { isFavorite: number } | undefined;
      upsertStatement.run(articleId, Number(isRead), Number(Boolean(existing?.isFavorite)), updatedAt);
    }
  });

  transaction(articleIds);
  return articleIds.length;
}

export function getPreference(key: string) {
  const row = db
    .prepare("SELECT value FROM user_preference WHERE key = ?")
    .get(key) as { value: string } | undefined;

  return row?.value;
}

export function setPreference(key: string, value: string) {
  const updatedAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO user_preference (key, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET
      value = excluded.value,
      updated_at = excluded.updated_at
  `).run(key, value, updatedAt);
}

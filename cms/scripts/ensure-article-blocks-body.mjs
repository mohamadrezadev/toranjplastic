import { Client } from "pg";
import { pathToFileURL } from "node:url";

export function plainTextToBlocks(rawText) {
  if (typeof rawText !== "string") return [];
  const paragraphs = rawText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return paragraphs.map((text) => ({
    type: "paragraph",
    children: [{ type: "text", text }],
  }));
}

export function normalizeBodyValueToBlocksJson(rawBody) {
  if (rawBody === null || rawBody === undefined) return null;
  const trimmed = String(rawBody).trim();
  if (!trimmed) return JSON.stringify([]);
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return trimmed;
    } catch {
      // Fall through to plain-text conversion when bracketed text is not valid JSON.
    }
  }
  return JSON.stringify(plainTextToBlocks(trimmed));
}

function readDbConfig() {
  const host = process.env.STRAPI_DATABASE_HOST || process.env.DATABASE_HOST || "localhost";
  const port = Number(process.env.STRAPI_DATABASE_PORT || process.env.DATABASE_PORT || 5433);
  const database = process.env.STRAPI_DATABASE_NAME || process.env.DATABASE_NAME || "toranj_strapi";
  const user = process.env.STRAPI_DATABASE_USERNAME || process.env.DATABASE_USERNAME || "toranj";
  const password = process.env.STRAPI_DATABASE_PASSWORD || process.env.DATABASE_PASSWORD || "";
  const sslRaw = (process.env.STRAPI_DATABASE_SSL || process.env.DATABASE_SSL || "false").toLowerCase();
  const ssl = sslRaw === "true" || sslRaw === "1" ? { rejectUnauthorized: false } : false;

  return { host, port, database, user, password, ssl };
}

export async function runPrestartMigration() {
  const clientType = (process.env.STRAPI_DATABASE_CLIENT || process.env.DATABASE_CLIENT || "postgres").toLowerCase();
  if (clientType !== "postgres") return;

  const client = new Client(readDbConfig());
  await client.connect();
  try {
    const colRes = await client.query(
      `SELECT data_type
       FROM information_schema.columns
       WHERE table_schema = 'public'
         AND table_name = 'articles'
         AND column_name = 'body'`,
    );

    if (colRes.rows.length === 0) {
      return;
    }

    const dataType = String(colRes.rows[0].data_type || "").toLowerCase();
    if (dataType === "jsonb" || dataType === "json") {
      return;
    }

    const rowsRes = await client.query(`SELECT id, body FROM articles WHERE body IS NOT NULL`);
    let updatedCount = 0;

    for (const row of rowsRes.rows) {
      const normalized = normalizeBodyValueToBlocksJson(row.body);
      if (normalized !== null && normalized !== row.body) {
        await client.query(`UPDATE articles SET body = $1 WHERE id = $2`, [normalized, row.id]);
        updatedCount += 1;
      }
    }

    if (updatedCount > 0) {
      console.log(`[cms prestart] Converted ${updatedCount} article body row(s) to Strapi Blocks JSON.`);
    }
  } finally {
    await client.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runPrestartMigration().catch((err) => {
    console.error("[cms prestart] Failed to normalize articles.body:", err);
    process.exit(1);
  });
}

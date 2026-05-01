import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const IMAGE_CACHE_DIR = path.join(process.cwd(), "cache", "image-proxy");
const IMAGE_CACHE_TTL_MS = 1000 * 60 * 60 * 24;

interface ImageCacheMeta {
  contentType: string;
  updatedAt: number;
}

function getPaths(targetUrl: string) {
  const hash = createHash("sha256").update(targetUrl).digest("hex");

  return {
    filePath: path.join(IMAGE_CACHE_DIR, `${hash}.bin`),
    metaPath: path.join(IMAGE_CACHE_DIR, `${hash}.json`)
  };
}

export async function readCachedImage(targetUrl: string) {
  const { filePath, metaPath } = getPaths(targetUrl);

  try {
    const [file, metaText] = await Promise.all([
      fs.readFile(filePath),
      fs.readFile(metaPath, "utf8")
    ]);

    const meta = JSON.parse(metaText) as ImageCacheMeta;

    if (Date.now() - meta.updatedAt > IMAGE_CACHE_TTL_MS) {
      return null;
    }

    return {
      buffer: file,
      contentType: meta.contentType
    };
  } catch {
    return null;
  }
}

export async function writeCachedImage(targetUrl: string, buffer: Buffer, contentType: string) {
  const { filePath, metaPath } = getPaths(targetUrl);
  await fs.mkdir(IMAGE_CACHE_DIR, { recursive: true });

  await Promise.all([
    fs.writeFile(filePath, buffer),
    fs.writeFile(
      metaPath,
      JSON.stringify({
        contentType,
        updatedAt: Date.now()
      } satisfies ImageCacheMeta)
    )
  ]);
}

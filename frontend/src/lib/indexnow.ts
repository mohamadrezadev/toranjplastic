import { absoluteUrl, siteOrigin } from "./site";

export const INDEXNOW_DEFAULT_KEY = "8f3c9d4e7a1b20654c8e9f1a2b3d4e5f";
const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const DISALLOWED_PREFIXES = ["/admin", "/auth", "/account", "/inquiry", "/api/"];

export function filterIndexNowUrls(paths: readonly string[]): string[] {
  const unique = new Set<string>();
  for (const raw of paths) {
    const path = raw.trim();
    if (!path.startsWith("/")) continue;
    if (path === "/sitemap.xml") continue;
    if (DISALLOWED_PREFIXES.some((prefix) => path.startsWith(prefix))) continue;
    unique.add(absoluteUrl(path));
  }
  return Array.from(unique);
}

export async function submitIndexNow(
  paths: readonly string[],
  fetchImpl: typeof fetch = fetch,
): Promise<{ submitted: number; ok: boolean }> {
  const urlList = filterIndexNowUrls(paths);
  if (urlList.length === 0) {
    return { submitted: 0, ok: true };
  }

  const key = process.env.INDEXNOW_KEY?.trim() || INDEXNOW_DEFAULT_KEY;
  const host = new URL(siteOrigin).host;
  const keyLocation = absoluteUrl(`/${key}.txt`);

  try {
    const response = await fetchImpl(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key,
        keyLocation,
        urlList,
      }),
      signal: AbortSignal.timeout(4000),
    });
    return { submitted: urlList.length, ok: response.ok };
  } catch {
    return { submitted: urlList.length, ok: false };
  }
}

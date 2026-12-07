import { NextRequest, NextResponse } from "next/server";
import {
  isAllowedRasterImageType,
  resolveUpstreamCmsMediaUrl,
  validateCmsMediaRequestUrl,
} from "@/lib/cms-media";

const CMS_MEDIA_TIMEOUT_MS = 8_000;
const PUBLIC_CACHE_CONTROL = "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000";

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get("url");
  const validation = validateCmsMediaRequestUrl(rawUrl);
  if (!validation.ok) {
    return new NextResponse(null, { status: validation.status });
  }

  const upstreamUrl = resolveUpstreamCmsMediaUrl(validation.url);

  let upstream: Response;
  try {
    upstream = await fetch(upstreamUrl, {
      method: "GET",
      redirect: "error",
      signal: AbortSignal.timeout(CMS_MEDIA_TIMEOUT_MS),
      headers: {
        Accept: "image/avif,image/webp,image/*;q=0.8",
      },
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    const status = name === "TimeoutError" || name === "AbortError" ? 504 : 502;
    return new NextResponse(null, { status });
  }

  if (!upstream.ok) {
    const status = upstream.status === 404 ? 404 : 502;
    return new NextResponse(null, { status });
  }

  const verifiedMime = isAllowedRasterImageType(upstream.headers.get("content-type"));
  if (!verifiedMime) {
    return new NextResponse(null, { status: 415 });
  }

  const headers: Record<string, string> = {
    "content-type": verifiedMime,
    "cache-control": PUBLIC_CACHE_CONTROL,
    "x-content-type-options": "nosniff",
  };

  const etag = upstream.headers.get("etag");
  if (etag) headers.etag = etag;
  const lastModified = upstream.headers.get("last-modified");
  if (lastModified) headers["last-modified"] = lastModified;

  return new NextResponse(upstream.body, {
    status: 200,
    headers,
  });
}

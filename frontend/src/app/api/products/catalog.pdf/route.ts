import { NextResponse } from "next/server";

const backend = (process.env.BACKEND_API_URL ?? "http://127.0.0.1:3001/api/v1").replace(/\/$/, "");

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category")?.trim();
  const upstreamUrl = category
    ? `${backend}/public/content/products/catalog.pdf?category=${encodeURIComponent(category)}`
    : `${backend}/public/content/products/catalog.pdf`;

  const upstream = await fetch(upstreamUrl, {
    next: { revalidate: 300 },
  });

  if (!upstream.ok || !upstream.body) {
    return new NextResponse(null, {
      status: upstream.status || 404,
      headers: {
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
      },
    });
  }

  const headers = new Headers();
  headers.set("content-type", upstream.headers.get("content-type") ?? "application/pdf");
  headers.set(
    "content-disposition",
    upstream.headers.get("content-disposition") ?? 'attachment; filename="toranj-plastic-catalog.pdf"',
  );
  headers.set(
    "cache-control",
    upstream.headers.get("cache-control") ?? "public, max-age=300, stale-while-revalidate=600",
  );
  headers.set("x-content-type-options", "nosniff");

  return new NextResponse(upstream.body, { status: 200, headers });
}

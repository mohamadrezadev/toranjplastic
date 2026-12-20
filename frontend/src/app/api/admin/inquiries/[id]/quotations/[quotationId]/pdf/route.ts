import { NextResponse } from "next/server";
import { protectedHeaders } from "@/lib/auth";

const backend = (process.env.BACKEND_API_URL ?? "http://127.0.0.1:3001/api/v1").replace(/\/$/, "");

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string; quotationId: string }> },
) {
  const { id, quotationId } = await context.params;
  const upstream = await fetch(
    `${backend}/admin/inquiries/${encodeURIComponent(id)}/quotations/${encodeURIComponent(quotationId)}/pdf`,
    { cache: "no-store", headers: await protectedHeaders() },
  );
  if (!upstream.ok || !upstream.body) {
    return new NextResponse(null, {
      status: upstream.status || 404,
      headers: { "cache-control": "private, no-store" },
    });
  }
  const headers = new Headers();
  const contentType = upstream.headers.get("content-type");
  const contentDisposition = upstream.headers.get("content-disposition");
  if (contentType) headers.set("content-type", contentType);
  if (contentDisposition) headers.set("content-disposition", contentDisposition);
  headers.set("cache-control", "private, no-store");
  headers.set("x-content-type-options", "nosniff");
  return new NextResponse(upstream.body, { status: 200, headers });
}

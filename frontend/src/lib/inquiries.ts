import "server-only";
import { protectedHeaders } from "./auth";

export const inquiryTypes = ["PRODUCT", "INJECTION_SERVICE", "MATERIAL", "GENERAL_CONTACT"] as const;
export const inquiryStatuses = ["SUBMITTED", "UNDER_REVIEW", "NEED_MORE_INFO", "QUOTED", "ACCEPTED", "IN_PROGRESS", "COMPLETED", "REJECTED", "CANCELLED"] as const;
export type InquiryType = (typeof inquiryTypes)[number];
export type InquiryStatus = (typeof inquiryStatuses)[number];

export interface InquiryMessage {
  id: string;
  senderType: "CUSTOMER" | "STAFF";
  authorDisplayName: string;
  text: string;
  createdAt: string;
}

export interface CustomerInquiry {
  id: string; trackingCode?: string | null; type: InquiryType; status: InquiryStatus; version?: number;
  categoryId?: string | null; categoryName?: string | null; catalogItemName: string | null;
  description: string | null; approximateQuantity: string | null; quantityUnit: string | null;
  deliveryCity: string | null; requestedTiming: string | null; partDescription: string | null;
  moldStatus: string | null; materialName: string | null; color: string | null;
  materialRequestKind: "PRICE_QUOTE" | "SUPPLY_REQUEST" | "AVAILABILITY_REVIEW" | null;
  polymerName: string | null; grade: string | null; brand: string | null;
  materialCondition: "NEW" | "RECYCLED" | null; application: string | null;
  specifications: string | null; createdAt: string; updatedAt: string;
  statusHistory: Array<{ id: string; fromStatus: InquiryStatus | null; toStatus: InquiryStatus; createdAt: string }>;
}

export interface InquiryAttachment {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

export interface CustomerInquiryDetail extends CustomerInquiry {
  messages: InquiryMessage[];
  attachments?: InquiryAttachment[];
}

export interface InquiryPage { items: CustomerInquiry[]; page: number; pageSize: number; total: number; pageCount: number }
export interface CustomerInquirySummary { total: number; open: number; quoted: number }
export class InquiryApiError extends Error {
  constructor(
    public status: number,
    public detail?: string,
    public code?: string,
    public existingInquiryId?: string,
    public trackingCode?: string,
  ) {
    super("Inquiry API error");
  }
}

const backend = (process.env.BACKEND_API_URL ?? "http://127.0.0.1:3001/api/v1").replace(/\/$/, "");
const record = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const nullableString = (value: unknown) => value === null || typeof value === "string";

export function isCustomerInquiry(value: unknown): value is CustomerInquiry {
  if (!record(value) || typeof value.id !== "string" || !inquiryTypes.includes(value.type as InquiryType) || !inquiryStatuses.includes(value.status as InquiryStatus)) return false;
  if (value.trackingCode !== undefined && !nullableString(value.trackingCode)) return false;
  if (value.categoryId !== undefined && !nullableString(value.categoryId)) return false;
  if (value.categoryName !== undefined && !nullableString(value.categoryName)) return false;
  const nullableKeys = ["catalogItemName", "description", "approximateQuantity", "quantityUnit", "deliveryCity", "requestedTiming", "partDescription", "moldStatus", "materialName", "color", "polymerName", "grade", "brand", "application", "specifications"];
  return nullableKeys.every((key) => nullableString(value[key])) && typeof value.createdAt === "string" && typeof value.updatedAt === "string" && Array.isArray(value.statusHistory) && value.statusHistory.every((item) => record(item) && typeof item.id === "string" && inquiryStatuses.includes(item.toStatus as InquiryStatus) && typeof item.createdAt === "string");
}

const isInquiryMessage = (value: unknown): value is InquiryMessage => record(value) && typeof value.id === "string" && (value.senderType === "CUSTOMER" || value.senderType === "STAFF") && typeof value.authorDisplayName === "string" && typeof value.text === "string" && typeof value.createdAt === "string";
export const isCustomerInquiryDetail = (value: unknown): value is CustomerInquiryDetail => isCustomerInquiry(value) && record(value) && Array.isArray(value.messages) && value.messages.every(isInquiryMessage);
const isCount = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0;
export const isCustomerInquirySummary = (value: unknown): value is CustomerInquirySummary => record(value) && isCount(value.total) && isCount(value.open) && isCount(value.quoted);

async function parse(response: Response) {
  if (!response.ok) {
    let detail: string | undefined;
    let code: string | undefined;
    let existingInquiryId: string | undefined;
    let trackingCode: string | undefined;
    try {
      const body = (await response.json()) as {
        message?: unknown;
        code?: unknown;
        existingInquiryId?: unknown;
        trackingCode?: unknown;
      };
      if (typeof body?.code === "string") code = body.code;
      if (typeof body?.existingInquiryId === "string") existingInquiryId = body.existingInquiryId;
      if (typeof body?.trackingCode === "string") trackingCode = body.trackingCode;
      if (typeof body?.message === "string" && body.message.trim().length > 0 && body.message.length <= 240) {
        detail = body.message.trim();
      } else if (Array.isArray(body?.message)) {
        const first = body.message.find((item): item is string => typeof item === "string" && item.trim().length > 0);
        if (first && first.length <= 240) detail = first.trim();
      }
    } catch {
      // Ignore non-JSON error body
    }
    throw new InquiryApiError(response.status, detail, code, existingInquiryId, trackingCode);
  }
  try { return await response.json() as unknown; } catch { throw new InquiryApiError(502); }
}

export async function getCustomerInquirySummary(): Promise<CustomerInquirySummary> {
  const payload = await parse(await fetch(`${backend}/inquiries/summary`, { cache: "no-store", headers: await protectedHeaders() }));
  if (!isCustomerInquirySummary(payload)) throw new InquiryApiError(502);
  return payload;
}

export async function listInquiries(filters: { type?: string; status?: string; page?: number } = {}): Promise<InquiryPage> {
  const query = new URLSearchParams({ page: String(filters.page ?? 1), pageSize: "12" });
  if (inquiryTypes.includes(filters.type as InquiryType)) query.set("type", filters.type!);
  if (inquiryStatuses.includes(filters.status as InquiryStatus)) query.set("status", filters.status!);
  const payload = await parse(await fetch(`${backend}/inquiries?${query}`, { cache: "no-store", headers: await protectedHeaders() }));
  if (!record(payload) || !Array.isArray(payload.items) || !payload.items.every(isCustomerInquiry) || typeof payload.total !== "number" || typeof payload.page !== "number" || typeof payload.pageSize !== "number" || typeof payload.pageCount !== "number") throw new InquiryApiError(502);
  return payload as unknown as InquiryPage;
}

export async function getInquiry(id: string): Promise<CustomerInquiryDetail> {
  const payload = await parse(await fetch(`${backend}/inquiries/${encodeURIComponent(id)}`, { cache: "no-store", headers: await protectedHeaders() }));
  if (!isCustomerInquiryDetail(payload)) throw new InquiryApiError(502);
  return payload;
}

export async function addInquiryMessage(id: string, text: string): Promise<CustomerInquiryDetail> {
  const payload = await parse(await fetch(`${backend}/inquiries/${encodeURIComponent(id)}/messages`, {
    method: "POST",
    cache: "no-store",
    headers: { ...(await protectedHeaders(true)), "content-type": "application/json" },
    body: JSON.stringify({ text }),
  }));
  if (!isCustomerInquiryDetail(payload)) throw new InquiryApiError(502);
  return payload;
}

export async function createInquiry(kind: string, payload: Record<string, string>) {
  const segment = { product: "product", injection: "injection-service", material: "material", contact: "contact" }[kind];
  if (!segment) throw new InquiryApiError(400);
  const response = await fetch(`${backend}/inquiries/${segment}`, { method: "POST", cache: "no-store", headers: { ...(await protectedHeaders(true)), "content-type": "application/json" }, body: JSON.stringify(payload) });
  const body = await parse(response);
  if (!isCustomerInquiry(body)) throw new InquiryApiError(502);
  return body;
}

export async function uploadInquiryAttachment(inquiryId: string, file: File): Promise<InquiryAttachment> {
  const form = new FormData();
  form.append("file", file, file.name);
  const response = await fetch(`${backend}/inquiries/${encodeURIComponent(inquiryId)}/attachments`, {
    method: "POST",
    cache: "no-store",
    headers: await protectedHeaders(true),
    body: form,
  });
  const body = await parse(response);
  if (!record(body) || typeof body.id !== "string" || typeof body.originalName !== "string") {
    throw new InquiryApiError(502);
  }
  return body as unknown as InquiryAttachment;
}

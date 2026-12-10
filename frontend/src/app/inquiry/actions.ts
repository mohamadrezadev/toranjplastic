"use server";
import { redirect } from "next/navigation";
import { getAccountAccess } from "@/lib/auth";
import { createInquiry, InquiryApiError, uploadInquiryAttachment } from "@/lib/inquiries";

export interface InquiryFormState {
  error?: string;
  existingInquiryId?: string;
  trackingCode?: string;
}

const value = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const optional = (form: FormData, name: string, target: Record<string, string>) => {
  const current = value(form, name);
  if (current) target[name] = current;
};

export async function createInquiryAction(_state: InquiryFormState, form: FormData): Promise<InquiryFormState> {
  const access = await getAccountAccess();
  const returnTo = value(form, "returnTo");
  const safeNext = returnTo.startsWith("/inquiry") ? returnTo : "/inquiry";
  if (access.status === 401 || !access.account) redirect(`/auth/login?next=${encodeURIComponent(safeNext)}`);
  const kind = value(form, "kind");
  const payload: Record<string, string> = {};
  const allowed: Record<string, string[]> = {
    product: ["productId", "categoryId", "approximateQuantity", "description", "deliveryCity", "requestedTiming", "idempotencyKey", "website"],
    injection: ["injectionServiceId", "partDescription", "approximateQuantity", "moldStatus", "materialName", "color", "deliveryCity", "requestedTiming", "description", "idempotencyKey", "website"],
    material: ["materialId", "materialRequestKind", "polymerName", "grade", "brand", "materialCondition", "approximateQuantity", "quantityUnit", "application", "specifications", "color", "deliveryCity", "requestedTiming", "description", "idempotencyKey", "website"],
    contact: ["description", "idempotencyKey", "website"],
  };
  for (const name of allowed[kind] ?? []) optional(form, name, payload);
  try {
    const created = await createInquiry(kind, payload);
    const attachment = form.get("attachment");
    if (attachment instanceof File && attachment.size > 0) {
      await uploadInquiryAttachment(created.id, attachment);
    }
    redirect(`/account/inquiries/${created.id}?created=1`);
  } catch (error) {
    if (error instanceof InquiryApiError) {
      const hasPersian = Boolean(error.detail && /[\u0600-\u06FF]/.test(error.detail));
      if (error.status === 409 && error.code === "INQUIRY_DUPLICATE_RECENT") {
        return {
          error: hasPersian ? error.detail : "درخواست مشابهی دقایقی پیش برای شما ثبت شده است.",
          existingInquiryId: error.existingInquiryId,
          trackingCode: error.trackingCode,
        };
      }
      if (error.status === 429) {
        return {
          error: hasPersian
            ? error.detail
            : "تعداد درخواست‌های ثبت‌شده در بازه کوتاه زیاد است. لطفاً چند دقیقه بعد دوباره تلاش کنید.",
        };
      }
      if (error.status === 400) {
        return { error: hasPersian ? error.detail : "اطلاعات فرم کامل یا معتبر نیست. لطفاً فیلدهای ضروری را بررسی کنید." };
      }
      return { error: "ثبت درخواست فعلاً ممکن نیست. کمی بعد دوباره تلاش کنید." };
    }
    throw error;
  }
}

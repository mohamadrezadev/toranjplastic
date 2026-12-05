"use server";
import { redirect } from "next/navigation";
import { getAccountAccess } from "@/lib/auth";
import { createInquiry, InquiryApiError, uploadInquiryAttachment } from "@/lib/inquiries";

export interface InquiryFormState { error?: string }
const value = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const optional = (form: FormData, name: string, target: Record<string,string>) => { const current = value(form, name); if (current) target[name] = current; };

export async function createInquiryAction(_state: InquiryFormState, form: FormData): Promise<InquiryFormState> {
  const access = await getAccountAccess();
  if (access.status === 401) redirect("/auth/login?next=/inquiry");
  const kind = value(form, "kind");
  const payload: Record<string,string> = {};
  const allowed: Record<string,string[]> = {
    product: ["productId", "approximateQuantity", "description", "deliveryCity", "requestedTiming"],
    injection: ["injectionServiceId", "partDescription", "approximateQuantity", "moldStatus", "materialName", "color", "deliveryCity", "requestedTiming", "description"],
    material: ["materialId", "materialRequestKind", "polymerName", "grade", "brand", "materialCondition", "approximateQuantity", "quantityUnit", "application", "specifications", "color", "deliveryCity", "requestedTiming", "description"],
    contact: ["description"],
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
      if (error.status === 400) {
        const hasPersian = Boolean(error.detail && /[\u0600-\u06FF]/.test(error.detail));
        return { error: hasPersian ? error.detail : "اطلاعات فرم کامل یا معتبر نیست. لطفاً فیلدهای ضروری را بررسی کنید." };
      }
      return { error: "ثبت درخواست فعلاً ممکن نیست. کمی بعد دوباره تلاش کنید." };
    }
    throw error;
  }
}

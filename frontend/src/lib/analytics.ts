"use client";

declare global {
  interface Window {
    umami?: {
      track?: (eventName: string, eventData?: Record<string, string | number | boolean>) => void;
    };
  }
}

export type ArticleCtaEventName =
  | "article_cta_inquiry_click"
  | "article_cta_phone_click"
  | "article_cta_whatsapp_click";

export type CatalogCtaEventName =
  | "catalog_cta_inquiry_click"
  | "catalog_cta_phone_click"
  | "catalog_cta_whatsapp_click"
  | "catalog_pdf_download";

export type CatalogCtaPage = "injection-molding" | "materials" | "products";
export type PhoneClickPlacement = "footer" | "contact";
export type PhoneClickChannel = "sales" | "support";
export type InquirySubmitKind = "product" | "injection" | "material" | "contact";

function emitUmamiEvent(
  eventName: string,
  eventData: Record<string, string | number | boolean>,
) {
  try {
    if (typeof window !== "undefined" && typeof window.umami?.track === "function") {
      window.umami.track(eventName, eventData);
    }
  } catch {
    // Analytics must never interrupt user navigation or UI interactions.
  }
}

/**
 * Sends a privacy-conscious Umami event without any PII.
 * Safe no-op when analytics is disabled or blocked.
 */
export function trackUmamiEvent(
  eventName: ArticleCtaEventName,
  data: { placement: "mid" | "end"; slug: string },
) {
  emitUmamiEvent(eventName, {
    placement: data.placement,
    slug: data.slug,
  });
}

/**
 * Sends a privacy-conscious Umami event for commercial catalog landing CTAs.
 * Contains only static non-PII page and placement identifiers.
 */
export function trackCatalogCtaEvent(
  eventName: CatalogCtaEventName,
  data: { page: CatalogCtaPage; placement: "hero" | "bottom" },
) {
  emitUmamiEvent(eventName, {
    page: data.page,
    placement: data.placement,
  });
}

/**
 * Sends a privacy-conscious Umami event when a visitor clicks a direct phone link.
 * Never includes the phone number or any personal data.
 */
export function trackPhoneClickEvent(data: {
  placement: PhoneClickPlacement;
  channel: PhoneClickChannel;
}) {
  emitUmamiEvent("phone_cta_click", {
    placement: data.placement,
    channel: data.channel,
  });
}

/**
 * Sends a privacy-conscious Umami event when a visitor submits an inquiry form.
 * Never includes form inputs, contact info, or inquiry identifiers.
 */
export function trackInquirySubmitEvent(data: { kind: InquirySubmitKind }) {
  emitUmamiEvent("inquiry_form_submit", {
    kind: data.kind,
  });
}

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

/**
 * Sends a privacy-conscious Umami event without any PII.
 * Safe no-op when analytics is disabled or blocked.
 */
export function trackUmamiEvent(
  eventName: ArticleCtaEventName,
  data: { placement: "mid" | "end"; slug: string },
) {
  try {
    if (typeof window !== "undefined" && typeof window.umami?.track === "function") {
      window.umami.track(eventName, {
        placement: data.placement,
        slug: data.slug,
      });
    }
  } catch {
    // Analytics must never interrupt user navigation or UI interactions.
  }
}

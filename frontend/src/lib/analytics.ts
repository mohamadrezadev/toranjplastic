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
  | "catalog_cta_whatsapp_click";

export type CatalogCtaPage = "injection-molding" | "materials" | "products";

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

/**
 * Sends a privacy-conscious Umami event for commercial catalog landing CTAs.
 * Contains only static non-PII page and placement identifiers.
 */
export function trackCatalogCtaEvent(
  eventName: CatalogCtaEventName,
  data: { page: CatalogCtaPage; placement: "hero" | "bottom" },
) {
  try {
    if (typeof window !== "undefined" && typeof window.umami?.track === "function") {
      window.umami.track(eventName, {
        page: data.page,
        placement: data.placement,
      });
    }
  } catch {
    // Analytics must never interrupt user navigation or UI interactions.
  }
}

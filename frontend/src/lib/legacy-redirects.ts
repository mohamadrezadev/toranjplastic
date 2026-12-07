export type LegacyRedirectRule = {
  source: string;
  destination: string;
  statusCode: 301;
};

const MOVED_PRODUCT_SLUGS = [
  "broom-head",
  "toilet-brush",
  "car-wash-hose-connector",
  "broom-bushing",
  "broom-head-base",
  "pedal-bin",
] as const;

export const LEGACY_PRODUCT_TO_INJECTION_REDIRECTS: LegacyRedirectRule[] = MOVED_PRODUCT_SLUGS.map((slug) => ({
  source: `/products/${slug}`,
  destination: `/injection-molding/${slug}`,
  statusCode: 301,
}));

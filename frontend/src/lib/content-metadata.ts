import type { Metadata } from "next";
import type { PublicImage } from "./public-content";
import { absoluteUrl, siteName } from "./site";

type PublicMetadataInput = {
  title: string;
  path: string;
  summary?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  images?: PublicImage[];
  noindex?: boolean;
};

export function publicContentMetadata({ title, path, summary, metaTitle, metaDescription, images = [], noindex = false }: PublicMetadataInput): Metadata {
  const resolvedTitle = metaTitle?.trim() || title;
  const description = metaDescription?.trim() || summary?.trim() || undefined;
  const socialImages = images.map((image) => ({ url: absoluteUrl(image.url), alt: image.alt, width: image.width, height: image.height }));
  const defaultSocialImages = [{ url: absoluteUrl("/branding/banners/og-default.webp"), width: 1200, height: 630, alt: siteName }];
  const effectiveImages = socialImages.length ? socialImages : defaultSocialImages;
  const pageTitle = resolvedTitle === siteName ? `${siteName} | تولید و خدمات تزریق پلاستیک` : `${resolvedTitle} | ${siteName}`;

  return {
    title: pageTitle,
    description,
    alternates: { canonical: path },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: "website",
      locale: "fa_IR",
      siteName,
      title: resolvedTitle,
      description,
      url: path,
      images: effectiveImages,
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description,
      images: effectiveImages,
    },
  };
}

export const publicCollectionMetadata = (title: string, description: string, path: string, noindex = false): Metadata =>
  publicContentMetadata({ title, path, summary: description, noindex });

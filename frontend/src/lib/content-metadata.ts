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
  openGraphType?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
};

export function publicContentMetadata({
  title,
  path,
  summary,
  metaTitle,
  metaDescription,
  images = [],
  noindex = false,
  openGraphType = "website",
  publishedTime,
  modifiedTime,
  section,
}: PublicMetadataInput): Metadata {
  const rawTitle = metaTitle?.trim() || title;
  const suffix = `| ${siteName}`;
  const resolvedTitle = rawTitle.endsWith(suffix) ? rawTitle.slice(0, -suffix.length).trim() : rawTitle;
  const description = metaDescription?.trim() || summary?.trim() || undefined;
  const socialImages = images.map((image) => ({ url: absoluteUrl(image.url), alt: image.alt, width: image.width, height: image.height }));
  const defaultSocialImages = [{ url: absoluteUrl("/branding/banners/og-default.webp"), width: 1200, height: 630, alt: siteName }];
  const effectiveImages = socialImages.length ? socialImages : defaultSocialImages;
  const pageTitle: Metadata["title"] =
    resolvedTitle === siteName ? { absolute: `${siteName} | تولید و خدمات تزریق پلاستیک` } : resolvedTitle;

  const openGraph: Metadata["openGraph"] =
    openGraphType === "article"
      ? {
          type: "article",
          locale: "fa_IR",
          siteName,
          title: resolvedTitle,
          description,
          url: path,
          images: effectiveImages,
          ...(publishedTime ? { publishedTime } : {}),
          ...(modifiedTime ? { modifiedTime } : {}),
          ...(section ? { section } : {}),
        }
      : {
          type: "website",
          locale: "fa_IR",
          siteName,
          title: resolvedTitle,
          description,
          url: path,
          images: effectiveImages,
        };

  return {
    title: pageTitle,
    description,
    ...(noindex ? {} : { alternates: { canonical: path } }),
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph,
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

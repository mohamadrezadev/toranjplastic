import type { PublicInjectionService, PublicManagedPage, PublicMaterial } from "./public-content";
import type { StrapiArticle, StrapiFaqItem } from "./strapi";
import { absoluteUrl, siteName } from "./site";

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    "@id": `${absoluteUrl("/")}#organization`,
    name: siteName,
    alternateName: "صنایع پلاستیک ترنج",
    url: absoluteUrl("/"),
    email: "info@toranjplastic.com",
    logo: absoluteUrl("/icon-192.png"),
    sameAs: ["https://www.instagram.com/toranjplasticir"],
    description: "تولید محصولات کاتالوگ اختصاصی، خدمات تزریق کارمزدی در کهریزک (با قالب مشتری) و تأمین مواد اولیه پلیمری.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "کهریزک",
      addressRegion: "تهران",
      addressCountry: "IR",
      streetAddress: "تهران، کهریزک، احمدآباد، خیابان باغ، خیابان جهان‌آرا، خیابان سرو، کوچه اقاقیا، پلاک ۲۲",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+98-9132075925",
        contactType: "sales",
        areaServed: "IR",
        availableLanguage: ["Persian", "fa"],
      },
      {
        "@type": "ContactPoint",
        telephone: "+98-9122009515",
        contactType: "sales",
        areaServed: "IR",
        availableLanguage: ["Persian", "fa"],
      },
      {
        "@type": "ContactPoint",
        telephone: "+98-9104500086",
        contactType: "technical support",
        areaServed: "IR",
        availableLanguage: ["Persian", "fa"],
      },
    ],
  };
}

export function serviceJsonLd(service: PublicInjectionService) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.summary || service.metaDescription || undefined,
    url: absoluteUrl(`/injection-molding/${service.slug}`),
    ...(service.images.length ? { image: service.images.map((image) => absoluteUrl(image.url)) } : {}),
    serviceType: "خدمات تزریق پلاستیک اجرتی و کارمزدی",
    areaServed: "IR",
    provider: organizationJsonLd(),
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path?: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: absoluteUrl(item.path) } : {}),
    })),
  };
}

export function articleJsonLd(article: StrapiArticle) {
  const articleUrl = absoluteUrl(`/articles/${article.slug}`);
  const authorName = article.author?.name || "تیم فنی ترنج پلاستیک";
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.summary || article.metaDescription || undefined,
    url: articleUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    datePublished: article.publishedAt,
    dateModified: article.reviewedAt || article.updatedAt || article.publishedAt,
    ...(article.featuredImage ? { image: [article.featuredImage.url] } : {}),
    author: {
      "@type": article.author && !article.author.isOrganizational ? "Person" : "Organization",
      name: authorName,
      url: absoluteUrl("/"),
    },
    publisher: {
      "@type": "Organization",
      name: siteName,
      url: absoluteUrl("/"),
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/icon-192.png"),
        width: 192,
        height: 192,
      },
    },
  };
}

export function faqPageJsonLd(items: StrapiFaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function aboutPageJsonLd(page: PublicManagedPage) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: page.title,
    description: page.summary || page.metaDescription || undefined,
    url: absoluteUrl("/about"),
    mainEntity: organizationJsonLd(),
  };
}

export function contactPageJsonLd(page: PublicManagedPage) {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: page.title,
    description: page.summary || page.metaDescription || undefined,
    url: absoluteUrl("/contact"),
    mainEntity: {
      ...organizationJsonLd(),
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"],
          opens: "08:00",
          closes: "17:00",
        },
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Thursday"],
          opens: "08:00",
          closes: "13:00",
        },
      ],
    },
  };
}

export function collectionPageJsonLd(input: { name: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    isPartOf: {
      "@type": "WebSite",
      name: siteName,
      url: absoluteUrl("/"),
    },
  };
}

export function materialProductJsonLd(material: PublicMaterial) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemPage",
    name: material.name,
    description: material.summary || material.metaDescription || undefined,
    url: absoluteUrl(`/materials/${material.slug}`),
    ...(material.images.length ? { primaryImageOfPage: absoluteUrl(material.images[0].url) } : {}),
    mainEntity: {
      "@type": "Thing",
      name: material.name,
      description: material.summary || material.metaDescription || undefined,
      url: absoluteUrl(`/materials/${material.slug}`),
      ...(material.images.length ? { image: material.images.map((image) => absoluteUrl(image.url)) } : {}),
      ...(material.grade ? { identifier: material.grade } : {}),
      ...(material.manufacturer ? { alternateName: material.manufacturer } : {}),
    },
    publisher: organizationJsonLd(),
  };
}

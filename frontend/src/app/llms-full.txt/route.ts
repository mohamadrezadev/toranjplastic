import { NextResponse } from "next/server";
import { MATERIAL_FAMILIES } from "@/lib/material-families";
import { listMaterials, listProducts, listServices, type PageResult } from "@/lib/public-content";
import { absoluteUrl } from "@/lib/site";
import { getAllStrapiArticlesForSitemap, getAllStrapiCategoriesForSitemap } from "@/lib/strapi";

export const revalidate = 3600;

async function collectAllPages<T>(
  fetcher: (page: number) => Promise<PageResult<T>>,
  maxPages = 10,
): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; page <= maxPages; page += 1) {
    const result = await fetcher(page);
    items.push(...result.items);
    if (page >= result.pageInfo.totalPages) break;
  }
  return items;
}

export async function GET() {
  const [productsRes, servicesRes, materialsRes, articlesRes, categoriesRes] =
    await Promise.allSettled([
      collectAllPages((page) => listProducts(page)),
      collectAllPages((page) => listServices(page)),
      collectAllPages((page) => listMaterials(page)),
      getAllStrapiArticlesForSitemap(),
      getAllStrapiCategoriesForSitemap(),
    ]);

  const products = productsRes.status === "fulfilled" ? productsRes.value : [];
  const services = servicesRes.status === "fulfilled" ? servicesRes.value : [];
  const materials = materialsRes.status === "fulfilled" ? materialsRes.value : [];
  const articles = articlesRes.status === "fulfilled" ? articlesRes.value : [];
  const categories = categoriesRes.status === "fulfilled" ? categoriesRes.value : [];

  const lines: string[] = [
    "# ترنج پلاستیک (Toranj Plastic) — Full AI & Agent Index",
    "",
    "> تولید و فروش عمده محصولات پلاستیکی آشپزخانه (پلاسکو) مستقیم از کارخانه، خدمات تزریق پلاستیک کارمزدی با قالب مشتری (۸۰ تا ۴۵۰ تن، ۵ تا ۱۵۰۰ گرم) در کهریزک تهران، و تأمین مواد اولیه پلیمری. قیمت‌گذاری و صدور پیش‌فاکتور صرفاً از طریق ثبت استعلام انجام می‌شود.",
    "",
    "## صفحات اصلی",
    `- [صفحه اصلی](${absoluteUrl("/")})`,
    `- [محصولات پلاسکو (فروش عمده)](${absoluteUrl("/products")})`,
    `- [کاتالوگ PDF محصولات پلاسکو (بدون قیمت)](${absoluteUrl("/api/products/catalog.pdf")})`,
    `- [خدمات تزریق پلاستیک کارمزدی (۸۰ تا ۴۵۰ تن)](${absoluteUrl("/injection-molding")})`,
    `- [تأمین مواد اولیه پلیمری](${absoluteUrl("/materials")})`,
    `- [دانشنامه و مقالات تخصصی](${absoluteUrl("/articles")})`,
    `- [درباره ما](${absoluteUrl("/about")})`,
    `- [تماس با ما](${absoluteUrl("/contact")})`,
    "",
    "## خانواده‌های مواد اولیه پلیمری",
    ...MATERIAL_FAMILIES.map(
      (family) => `- [${family.name} (${family.nameEn})](${absoluteUrl(`/materials/family/${family.slug}`)}): ${family.summary}`,
    ),
  ];

  if (materials.length > 0) {
    lines.push("", "## گریدهای منتشرشده مواد اولیه");
    for (const material of materials) {
      const summary = material.summary ? `: ${material.summary}` : "";
      lines.push(`- [${material.name}](${absoluteUrl(`/materials/${material.slug}`)})${summary}`);
    }
  }

  if (products.length > 0) {
    lines.push("", "## محصولات پلاسکو (فروش عمده)");
    for (const product of products) {
      const summary = product.summary ? `: ${product.summary}` : "";
      lines.push(`- [${product.name}](${absoluteUrl(`/products/${product.slug}`)})${summary}`);
    }
  }

  if (services.length > 0) {
    lines.push("", "## خدمات تزریق پلاستیک");
    for (const service of services) {
      const summary = service.summary ? `: ${service.summary}` : "";
      lines.push(`- [${service.name}](${absoluteUrl(`/injection-molding/${service.slug}`)})${summary}`);
    }
  }

  if (categories.length > 0) {
    lines.push("", "## دسته‌بندی‌های دانشنامه");
    for (const cat of categories) {
      lines.push(`- [${cat.slug}](${absoluteUrl(`/articles/category/${cat.slug}`)})`);
    }
  }

  if (articles.length > 0) {
    lines.push("", `## مقالات تخصصی منتشرشده (${articles.length} مقاله)`);
    for (const article of articles) {
      lines.push(`- [${article.slug}](${absoluteUrl(`/articles/${article.slug}`)})`);
    }
  }

  lines.push(
    "",
    "## اطلاعات تماس تأییدشده",
    "- نشانی: تهران، کهریزک",
    "- تلفن فروش: 09132075925 · 09122009515",
    "- پشتیبانی فنی: 09104500086",
    "- ایمیل: info@toranjplastic.com · toranjplastic@gmail.com",
    "",
  );

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "public, max-age=3600, stale-while-revalidate=7200",
      "x-content-type-options": "nosniff",
    },
  });
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card } from "@astryxdesign/core/Card";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { Button } from "@/components/ui";
import { getMaterialFamilyBySlug } from "@/lib/material-families";
import {
  getMaterial,
  getProduct,
  getService,
  listMaterials,
  listProducts,
  listPublicCategories,
  listServices,
  type PageResult,
} from "@/lib/public-content";
import { InquiryForm, type InquiryCategoryOption, type InquiryOption } from "../InquiryForm";
import { InquiryHeader } from "../InquiryHeader";
import { requireInquiryAccount } from "../require-account";
import styles from "../Inquiry.module.css";

const titles = {
  product: "استعلام محصول",
  injection: "درخواست خدمات تزریق",
  material: "درخواست مواد اولیه",
  contact: "تماس عمومی",
} as const;
type Kind = keyof typeof titles;
export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }): Promise<Metadata> {
  const { type } = await params;
  if (!(type in titles)) {
    return { title: "درخواست پیدا نشد", robots: { index: false, follow: false } };
  }
  return {
    title: titles[type as Kind],
    robots: { index: false, follow: false },
  };
}

async function listAllOptions<T extends { id: string; name: string }>(
  fetcher: (page: number) => Promise<PageResult<T>>,
  mapItem: (item: T) => InquiryOption = ({ id, name }) => ({ id, name }),
): Promise<InquiryOption[]> {
  const collected: InquiryOption[] = [];
  for (let page = 1; page <= 20; page += 1) {
    const result = await fetcher(page);
    collected.push(...result.items.map(mapItem));
    if (page >= result.pageInfo.totalPages) break;
  }
  return collected;
}

function buildReturnTo(kind: Kind, query: { slug?: string; category?: string; family?: string }) {
  const params = new URLSearchParams();
  if (query.slug) params.set("slug", query.slug);
  if (query.category) params.set("category", query.category);
  if (query.family) params.set("family", query.family);
  const qs = params.toString();
  return qs ? `/inquiry/${kind}?${qs}` : `/inquiry/${kind}`;
}

export default async function InquiryTypePage({
  params,
  searchParams,
}: {
  params: Promise<{ type: string }>;
  searchParams: Promise<{ slug?: string; category?: string; family?: string }>;
}) {
  const { type } = await params;
  if (!(type in titles)) notFound();
  const kind = type as Kind;
  const query = await searchParams;
  const returnTo = buildReturnTo(kind, query);
  await requireInquiryAccount(returnTo);

  let options: InquiryOption[] = [];
  let categories: InquiryCategoryOption[] = [];
  if (kind === "product") {
    const [productOptions, publicCategories] = await Promise.all([
      listAllOptions(listProducts, (item) => ({
        id: item.id,
        name: item.name,
        categoryId: item.category?.id ?? null,
        categoryName: item.category?.name ?? null,
      })),
      listPublicCategories().catch(() => []),
    ]);
    options = productOptions;
    categories = publicCategories.map(({ id, name, slug }) => ({ id, name, slug }));
  }
  if (kind === "injection") options = await listAllOptions(listServices);
  if (kind === "material") options = await listAllOptions(listMaterials);

  let selectedId: string | undefined;
  let selectedCategoryId: string | undefined;
  let initialPolymerName: string | undefined;
  let contextLabel: string | undefined;

  if (query.category && kind === "product") {
    const matchedCategory = categories.find(
      (cat) => cat.slug === query.category || cat.id === query.category,
    );
    if (matchedCategory) {
      selectedCategoryId = matchedCategory.id;
      contextLabel = `دسته ${matchedCategory.name}`;
    }
  }

  if (query.slug) {
    try {
      if (kind === "product") {
        const product = await getProduct(query.slug);
        selectedId = product.id;
        selectedCategoryId = product.category?.id ?? selectedCategoryId;
        contextLabel = product.category?.name ? `${product.category.name} — ${product.name}` : product.name;
      }
      if (kind === "injection") {
        const service = await getService(query.slug);
        selectedId = service.id;
        contextLabel = service.name;
      }
      if (kind === "material") {
        const material = await getMaterial(query.slug);
        selectedId = material.id;
        initialPolymerName = material.name;
        contextLabel = material.name;
      }
    } catch {
      selectedId = undefined;
    }
  }

  if (kind === "material" && query.family && !initialPolymerName) {
    const family = getMaterialFamilyBySlug(query.family);
    if (family) {
      initialPolymerName = family.name;
      contextLabel = family.name;
    }
  }

  return (
    <VStack as="section" gap={5} className={styles.page}>
      <div><Button href="/inquiry" variant="secondary">بازگشت به انتخاب نوع درخواست</Button></div>
      <InquiryHeader
        eyebrow="پنل مشتری / فرم درخواست"
        title={titles[kind]}
        lead="فقط موارد اصلی را وارد کنید؛ جزئیات فنی یا زمان تحویل را در صورت اطلاع از بخش اختیاری اضافه کنید."
      />
      <Card variant="muted" className={styles.formIntro}>
        <VStack gap={2} hAlign="start">
          <Text as="span" weight="bold" color="inherit">پیش از ثبت درخواست</Text>
          <Text as="p" color="secondary">
            پس از ثبت، کد پیگیری به شما نمایش داده می‌شود و درخواست در وضعیت «ثبت‌شده» از بخش درخواست‌های من قابل پیگیری است.
          </Text>
        </VStack>
      </Card>
      <InquiryForm
        kind={kind}
        options={options}
        categories={categories}
        selectedId={selectedId}
        selectedCategoryId={selectedCategoryId}
        initialPolymerName={initialPolymerName}
        contextLabel={contextLabel}
        returnTo={returnTo}
      />
    </VStack>
  );
}

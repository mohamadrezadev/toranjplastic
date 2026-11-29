import { Input, Textarea } from "@/components/ui";
import type { AdminManagedPage } from "@/features/admin-content/managed-page";
import { ProductGalleryEditor, type AdminMediaAsset } from "@/features/admin-media";
import { AdminFormRow } from "@/components/admin/AdminContent";

export function ManagedPageFields({ page, mediaAssets = [] }: { page?: AdminManagedPage; mediaAssets?: AdminMediaAsset[] }) {
  const images = page?.images ?? [];

  return (
    <>
      <AdminFormRow>
        <Input label="عنوان" name="title" defaultValue={page?.title} required maxLength={200} />
        <Input label="اسلاگ" name="slug" dir="ltr" defaultValue={page?.slug} required maxLength={160} helpText="فقط حروف کوچک لاتین، عدد و خط تیره" />
      </AdminFormRow>
      <Textarea label="خلاصه (اختیاری)" name="summary" defaultValue={page?.summary ?? ""} maxLength={500} rows={2} />
      <Textarea label="متن صفحه" name="body" defaultValue={page?.body} required rows={12} />

      <ProductGalleryEditor initialImages={images} mediaAssets={mediaAssets} />

      <AdminFormRow>
        <Input label="عنوان متا (اختیاری)" name="metaTitle" defaultValue={page?.metaTitle ?? ""} maxLength={160} />
        <Input label="توضیح متا (اختیاری)" name="metaDescription" defaultValue={page?.metaDescription ?? ""} maxLength={320} />
      </AdminFormRow>
    </>
  );
}

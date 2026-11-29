import { Checkbox, Input, Textarea } from "@/components/ui";
import type { AdminMaterial } from "@/features/admin-content/material";
import { ProductGalleryEditor, type AdminMediaAsset } from "@/features/admin-media";
import { AdminFieldset, AdminFormRow } from "@/components/admin/AdminContent";

const SPECIFICATION_ROWS = 10;

export function MaterialFields({ material, mediaAssets = [] }: { material?: AdminMaterial; mediaAssets?: AdminMediaAsset[] }) {
  const images = material?.images ?? [];
  const specifications = material?.specifications ?? [];

  return (
    <>
      <AdminFormRow>
        <Input label="نام" name="name" defaultValue={material?.name} required maxLength={160} />
        <Input label="اسلاگ" name="slug" dir="ltr" defaultValue={material?.slug} required maxLength={160} helpText="فقط حروف کوچک لاتین، عدد و خط تیره" />
      </AdminFormRow>
      <AdminFormRow>
        <Input label="خانواده ماده (اختیاری)" name="family" defaultValue={material?.family ?? ""} maxLength={160} />
        <Input label="گرید (اختیاری)" name="grade" defaultValue={material?.grade ?? ""} maxLength={160} />
        <Input label="سازنده (اختیاری)" name="manufacturer" defaultValue={material?.manufacturer ?? ""} maxLength={160} />
      </AdminFormRow>
      <Textarea label="خلاصه (اختیاری)" name="summary" defaultValue={material?.summary ?? ""} maxLength={500} rows={2} />
      <Textarea label="توضیحات (اختیاری)" name="description" defaultValue={material?.description ?? ""} maxLength={4000} rows={5} />
      <Checkbox label="امکان استعلام برای این ماده فعال باشد" name="inquiryAvailable" defaultChecked={material?.inquiryAvailable ?? true} />

      <ProductGalleryEditor initialImages={images} mediaAssets={mediaAssets} />

      <AdminFieldset legend={<>مشخصات فنی (حداکثر {SPECIFICATION_ROWS} مورد، ردیف‌های خالی نادیده گرفته می‌شوند)</>}>
        {Array.from({ length: SPECIFICATION_ROWS }, (_, index) => {
          const specification = specifications[index];
          return (
            <AdminFormRow key={`spec-${index}`}>
              <Input label={`عنوان مشخصه ${index + 1}`} name={`spec${index + 1}Label`} defaultValue={specification?.label ?? ""} maxLength={120} />
              <Input label={`مقدار مشخصه ${index + 1}`} name={`spec${index + 1}Value`} defaultValue={specification?.value ?? ""} maxLength={240} />
            </AdminFormRow>
          );
        })}
      </AdminFieldset>

      <AdminFormRow>
        <Input label="عنوان متا (اختیاری)" name="metaTitle" defaultValue={material?.metaTitle ?? ""} maxLength={160} />
        <Input label="توضیح متا (اختیاری)" name="metaDescription" defaultValue={material?.metaDescription ?? ""} maxLength={320} />
      </AdminFormRow>
    </>
  );
}

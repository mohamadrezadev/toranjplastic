"use client";

import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useActionState, useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { Alert } from "@/components/feedback";
import { Button, DirectionalData, Input, Select, Textarea, type SelectProps } from "@/components/ui";
import { trackInquirySubmitEvent } from "@/lib/analytics";
import { createInquiryAction, type InquiryFormState } from "./actions";
import styles from "./Inquiry.module.css";

function formatAttachmentSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

type Kind = "product" | "injection" | "material" | "contact";

export interface InquiryOption {
  id: string;
  name: string;
  categoryId?: string | null;
  categoryName?: string | null;
}

export interface InquiryCategoryOption {
  id: string;
  name: string;
  slug: string;
}

/*
 * Holds uncontrolled Select value in React state so validation or server errors
 * never reset the customer's choice.
 */
function RememberedSelect({ defaultValue, onChange, ...props }: SelectProps) {
  const [value, setValue] = useState(String(defaultValue ?? ""));
  return (
    <Select
      {...props}
      value={value}
      onChange={(event) => {
        setValue(event.currentTarget.value);
        onChange?.(event);
      }}
    />
  );
}

const formLabels: Record<Kind, string> = {
  product: "فرم استعلام محصول",
  injection: "فرم درخواست خدمات تزریق پلاستیک",
  material: "فرم درخواست مواد اولیه",
  contact: "فرم تماس عمومی",
};

const sectionTitles: Record<Kind, { title: string; description: string }> = {
  product: {
    title: "مشخصات استعلام محصول",
    description: "محصول موردنظر و مقدار تقریبی را مشخص کنید؛ اطلاعات تحویل اختیاری است.",
  },
  injection: {
    title: "مشخصات سفارش تزریق پلاستیک",
    description: "توضیح ساده قطعه کافی است؛ اگر درباره قالب یا ماده مطمئن نیستید گزینه «اطلاع ندارم» را انتخاب کنید.",
  },
  material: {
    title: "مشخصات درخواست مواد اولیه",
    description: "نوع درخواست، نام ماده و مقدار تقریبی را وارد کنید؛ جزئیات فنی تخصصی اختیاری است.",
  },
  contact: {
    title: "شرح درخواست",
    description: "موضوع و نیاز خود را کوتاه و روشن بنویسید تا کارشناسان ترنج با شما تماس بگیرند.",
  },
};

export interface InquiryFormProps {
  kind: Kind;
  options?: InquiryOption[];
  categories?: InquiryCategoryOption[];
  selectedId?: string;
  selectedCategoryId?: string;
  initialPolymerName?: string;
  contextLabel?: string;
  returnTo?: string;
}

export function InquiryForm({
  kind,
  options = [],
  categories = [],
  selectedId,
  selectedCategoryId,
  initialPolymerName,
  contextLabel,
  returnTo,
}: InquiryFormProps) {
  const [state, action, pending] = useActionState<InquiryFormState, FormData>(createInquiryAction, {});
  const reactId = useId();
  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `inq-${reactId}-${Date.now()}`,
  );
  const initialOption = useMemo(
    () => options.find((item) => item.id === selectedId),
    [options, selectedId],
  );
  const [categoryId, setCategoryId] = useState(
    selectedCategoryId ?? initialOption?.categoryId ?? "",
  );
  const [productId, setProductId] = useState(selectedId ?? "");
  const [polymerName, setPolymerName] = useState(
    kind === "material" ? (initialOption?.name ?? initialPolymerName ?? "") : "",
  );
  const [selectedAttachment, setSelectedAttachment] = useState<{
    name: string;
    sizeBytes: number;
  } | null>(null);
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const attachmentInputId = `${reactId}-attachment`;
  const submittingRef = useRef(false);

  const filteredProducts = useMemo(() => {
    if (kind !== "product" || !categoryId) return options;
    return options.filter((item) => item.categoryId === categoryId);
  }, [kind, categoryId, options]);
  const isCategoryEmpty =
    kind === "product" && Boolean(categoryId) && filteredProducts.length === 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (pending || submittingRef.current || isCategoryEmpty) {
      event.preventDefault();
      return;
    }
    submittingRef.current = true;
    trackInquirySubmitEvent({ kind });
  };

  useEffect(() => {
    if (!pending) submittingRef.current = false;
  }, [pending]);

  useEffect(() => {
    const file = attachmentInputRef.current?.files?.[0];
    if (file) {
      setSelectedAttachment({ name: file.name, sizeBytes: file.size });
    }
  }, []);

  const primary = sectionTitles[kind];
  const selectedContextText = contextLabel ?? initialOption?.name;

  return (
    <form
      action={action}
      onSubmit={handleSubmit}
      className={styles.form}
      aria-label={formLabels[kind]}
      aria-busy={pending || undefined}
    >
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      <input type="hidden" name="returnTo" value={returnTo ?? `/inquiry/${kind}`} />
      <div className={styles.hpField} aria-hidden="true">
        <label htmlFor={`${reactId}-website`}>وب‌سایت</label>
        <input id={`${reactId}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {selectedContextText ? (
        <Alert variant="info" title={`انتخاب فعلی: ${selectedContextText}`}>
          در صورت نیاز می‌توانید مورد انتخاب‌شده را در فیلدهای زیر تغییر دهید.
        </Alert>
      ) : null}

      <fieldset className={styles.section}>
        <legend>
          <span className={styles.legendInner}>
            <span className={styles.sectionIndex} aria-hidden="true">01</span>
            <span>{primary.title}</span>
          </span>
        </legend>
        <p className={styles.sectionDescription}>{primary.description}</p>

        <Grid columns={2} gap={4} className={styles.fieldGrid}>
          {kind === "product" ? (
            <>
              {categories.length > 0 ? (
                <Select
                  label="دسته‌بندی محصول (اختیاری)"
                  name="categoryId"
                  value={categoryId}
                  onChange={(event) => {
                    const nextCat = event.currentTarget.value;
                    setCategoryId(nextCat);
                    const currentProduct = options.find((item) => item.id === productId);
                    if (
                      nextCat &&
                      (!currentProduct || currentProduct.categoryId !== nextCat)
                    ) {
                      setProductId("");
                    }
                  }}
                >
                  <option value="">همه دسته‌بندی‌ها</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </Select>
              ) : null}
              <Select
                label="محصول"
                name="productId"
                required
                disabled={isCategoryEmpty}
                value={isCategoryEmpty ? "" : productId}
                onChange={(event) => {
                  const nextId = event.currentTarget.value;
                  setProductId(nextId);
                  const chosen = options.find((item) => item.id === nextId);
                  if (chosen?.categoryId) setCategoryId(chosen.categoryId);
                }}
              >
                <option value="">
                  {isCategoryEmpty ? "— محصولی منتشر نشده —" : "انتخاب محصول"}
                </option>
                {filteredProducts.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </Select>
              {isCategoryEmpty ? (
                <div className={styles.emptyCategoryNote}>
                  <Alert
                    variant="info"
                    title="در این دسته‌بندی هنوز محصول منتشرشده‌ای وجود ندارد — لطفاً دسته‌بندی دیگری را انتخاب کنید یا در بخش «تماس عمومی» پیام بگذارید."
                  />
                </div>
              ) : null}
              <Input
                label="تعداد یا مقدار تقریبی (اختیاری)"
                name="approximateQuantity"
                placeholder="مثال: ۵۰۰ عدد یا ۱۰ کارتن"
                maxLength={120}
              />
              <Textarea
                label="توضیحات (اختیاری)"
                name="description"
                placeholder="مثال: رنگ موردنظر یا نکات بسته‌بندی"
                maxLength={4000}
              />
            </>
          ) : null}

          {kind === "injection" ? (
            <>
              <RememberedSelect
                label="خدمت مرتبط (اختیاری)"
                name="injectionServiceId"
                defaultValue={selectedId ?? ""}
              >
                <option value="">بدون انتخاب / مشاوره عمومی</option>
                {options.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </RememberedSelect>
              <RememberedSelect
                label="وضعیت قالب"
                name="moldStatus"
                defaultValue=""
                helpText="اگر مطمئن نیستید گزینه «اطلاع ندارم» را انتخاب کنید."
              >
                <option value="">اطلاع ندارم / نیاز به مشاوره</option>
                <option value="قالب آماده دارم">قالب آماده دارم</option>
                <option value="نیاز به ساخت قالب دارم">نیاز به ساخت قالب دارم</option>
                <option value="قالب نیاز به اصلاح دارد">قالب نیاز به اصلاح دارد</option>
              </RememberedSelect>
              <Textarea
                label="شرح قطعه"
                name="partDescription"
                required
                minLength={5}
                maxLength={4000}
                placeholder="مثال: قطعه درپوش پلاستیکی با قطر تقریبی ۱۰ سانتی‌متر"
                helpText="کوتاه توضیح دهید قطعه چیست یا چه کاربردی دارد (حداقل ۵ نویسه)."
              />
              <Input
                label="تیراژ تقریبی (اختیاری)"
                name="approximateQuantity"
                placeholder="مثال: ۵٬۰۰۰ عدد"
                maxLength={120}
              />
              <div className={styles.attachmentField}>
                <div className={styles.attachmentControls}>
                  <div className={styles.attachmentCopy}>
                    <span id={`${attachmentInputId}-label`} className={styles.attachmentLabel}>
                      پیوست عکس یا نقشه قطعه (اختیاری)
                    </span>
                    <span id={`${attachmentInputId}-hint`} className={styles.attachmentHint}>
                      فرمت‌های مجاز: JPG، PNG، WebP یا PDF — حداکثر ۱۰ مگابایت
                    </span>
                  </div>
                  <div className={styles.attachmentActions}>
                    {selectedAttachment ? (
                      <span className={styles.fileChip}>
                        <DirectionalData className={styles.fileChipName}>
                          {selectedAttachment.name}
                        </DirectionalData>
                        <Text
                          as="span"
                          type="supporting"
                          color="secondary"
                          dir="ltr"
                          className={styles.fileChipSize}
                        >
                          ({formatAttachmentSize(selectedAttachment.sizeBytes)})
                        </Text>
                        <button
                          type="button"
                          className={styles.fileRemoveButton}
                          aria-label="حذف فایل پیوست"
                          title="حذف فایل"
                          onClick={() => {
                            if (attachmentInputRef.current) {
                              attachmentInputRef.current.value = "";
                            }
                            setSelectedAttachment(null);
                          }}
                        >
                          ×
                        </button>
                      </span>
                    ) : null}
                    <label className={styles.attachmentPicker}>
                      <span>{selectedAttachment ? "تغییر فایل" : "انتخاب فایل"}</span>
                      <input
                        ref={attachmentInputRef}
                        id={attachmentInputId}
                        type="file"
                        name="attachment"
                        accept=".jpg,.jpeg,.png,.webp,.pdf"
                        aria-labelledby={`${attachmentInputId}-label`}
                        aria-describedby={`${attachmentInputId}-hint`}
                        className={styles.attachmentInput}
                        onChange={(event) => {
                          const file = event.currentTarget.files?.[0];
                          setSelectedAttachment(
                            file ? { name: file.name, sizeBytes: file.size } : null,
                          );
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </>
          ) : null}

          {kind === "material" ? (
            <>
              <RememberedSelect
                label="ماده مرتبط از کاتالوگ (اختیاری)"
                name="materialId"
                defaultValue={selectedId ?? ""}
                onChange={(event) => {
                  const nextName = options.find((item) => item.id === event.currentTarget.value)?.name ?? "";
                  if (nextName) setPolymerName(nextName);
                }}
              >
                <option value="">بدون انتخاب / نام ماده را می‌نویسم</option>
                {options.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </RememberedSelect>
              <RememberedSelect label="نوع درخواست" name="materialRequestKind" required defaultValue="">
                <option value="">انتخاب کنید</option>
                <option value="PRICE_QUOTE">استعلام قیمت</option>
                <option value="SUPPLY_REQUEST">درخواست تأمین</option>
                <option value="AVAILABILITY_REVIEW">بررسی امکان تأمین</option>
              </RememberedSelect>
              <Input
                label="نام ماده یا نوع پلیمر"
                name="polymerName"
                required
                minLength={2}
                maxLength={240}
                placeholder="مثال: پلی‌آمید ۶ یا PP"
                value={polymerName}
                onChange={(event) => setPolymerName(event.currentTarget.value)}
              />
              <Input
                label="مقدار تقریبی (اختیاری)"
                name="approximateQuantity"
                placeholder="مثال: ۵۰۰ کیلوگرم یا ۲ تن"
                maxLength={120}
              />
            </>
          ) : null}

          {kind === "contact" ? (
            <Textarea
              label="متن درخواست"
              name="description"
              required
              minLength={10}
              maxLength={4000}
              placeholder="موضوع و جزئیات درخواست خود را بنویسید (حداقل ۱۰ نویسه)…"
            />
          ) : null}
        </Grid>
      </fieldset>

      {kind !== "contact" ? (
        <details className={styles.optionalDetails}>
          <summary className={styles.optionalSummary}>
            <span>اطلاعات تکمیلی (اختیاری)</span>
            <Text as="span" type="supporting" color="secondary">
              در صورت اطلاع می‌توانید مشخصات فنی یا محل و زمان تحویل را اضافه کنید
            </Text>
          </summary>
          <div className={styles.optionalBody}>
            <Grid columns={2} gap={4} className={styles.fieldGrid}>
              {kind === "injection" ? (
                <>
                  <Input label="ماده در صورت اطلاع" name="materialName" placeholder="مثال: PP یا ABS یا اطلاع ندارم" maxLength={240} />
                  <Input label="رنگ در صورت اطلاع" name="color" placeholder="مثال: مشکی یا بی‌رنگ" maxLength={160} />
                </>
              ) : null}
              {kind === "material" ? (
                <>
                  <Input label="واحد مقدار" name="quantityUnit" placeholder="مثال: کیلوگرم / کیسه / تن" maxLength={80} />
                  <Input label="گرید (اختیاری)" name="grade" maxLength={160} />
                  <Input label="برند (اختیاری)" name="brand" maxLength={160} />
                  <RememberedSelect label="نوع ماده در صورت اطلاع" name="materialCondition" defaultValue="">
                    <option value="">اطلاع ندارم</option>
                    <option value="NEW">نو</option>
                    <option value="RECYCLED">بازیافتی</option>
                  </RememberedSelect>
                  <Input label="رنگ" name="color" maxLength={160} />
                  <Textarea label="کاربرد" name="application" maxLength={1000} />
                  <Textarea label="مشخصات فنی" name="specifications" maxLength={2000} />
                </>
              ) : null}
              <Input label="شهر یا محل تحویل" name="deliveryCity" placeholder="مثال: تهران، کرج" maxLength={120} />
              <Input
                label="زمان موردنیاز"
                name="requestedTiming"
                placeholder="مثال: هفته آینده"
                helpText="مقادیر تقریبی هستند و تعهد قطعی تحویل ایجاد نمی‌کنند."
                maxLength={160}
              />
              {kind !== "product" ? (
                <Textarea label="توضیحات تکمیلی" name="description" maxLength={4000} />
              ) : null}
            </Grid>
          </div>
        </details>
      ) : null}

      <div className={styles.formFooter}>
        {state.error ? (
          <Alert variant="danger" title={state.error}>
            {state.existingInquiryId ? (
              <VStack gap={2}>
                {state.trackingCode ? (
                  <Text as="span" type="supporting" color="inherit">
                    کد پیگیری درخواست قبلی: <span dir="ltr">{state.trackingCode}</span>
                  </Text>
                ) : null}
                <Button
                  href={`/account/inquiries/${state.existingInquiryId}`}
                  variant="secondary"
                  className={styles.duplicateAction}
                >
                  مشاهده درخواست ثبت‌شده
                </Button>
              </VStack>
            ) : null}
          </Alert>
        ) : null}
        <HStack gap={3} hAlign="end" className={styles.wizardActions}>
          <Button type="submit" isLoading={pending} disabled={pending || isCategoryEmpty} loadingText="در حال ثبت…">
            ثبت درخواست
          </Button>
        </HStack>
      </div>
    </form>
  );
}

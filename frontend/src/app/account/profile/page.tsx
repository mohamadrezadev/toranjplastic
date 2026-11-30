import type { Metadata } from "next";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { VStack } from "@astryxdesign/core/VStack";
import { redirect } from "next/navigation";
import { PortalHeader } from "@/components/account/PortalHeader";
import { Alert } from "@/components/feedback";
import { Button, Input } from "@/components/ui";
import { getAccountAccess } from "@/lib/auth";
import { changePasswordAction, updateProfileAction } from "./actions";

export const metadata: Metadata = {
  title: "پروفایل و امنیت حساب",
  robots: { index: false, follow: false },
};
export const instant = false;

const errorMessages: Record<string, string> = {
  EMAIL_CONFLICT: "این ایمیل قبلاً برای حساب دیگری ثبت شده است.",
  INVALID_CURRENT_PASSWORD: "رمز عبور فعلی صحیح نیست.",
  PASSWORD_MISMATCH: "رمز عبور جدید و تکرار آن یکسان نیستند.",
  failed: "ثبت تغییرات انجام نشد. لطفاً ورودی‌ها را بررسی کنید.",
};

const successMessages: Record<string, string> = {
  profile: "اطلاعات پروفایل با موفقیت به‌روزرسانی شد.",
  password: "رمز عبور شما تغییر کرد و نشست‌های قبلی باطل شدند.",
};

export default async function AccountProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string }>;
}) {
  const { account } = await getAccountAccess();
  if (!account) redirect("/auth/login");

  const params = await searchParams;
  const errorText = params.error ? (errorMessages[params.error] ?? errorMessages.failed) : null;
  const successText = params.success ? (successMessages[params.success] ?? null) : null;

  return (
    <VStack gap={4}>
      <PortalHeader
        eyebrow="تنظیمات حساب"
        title="پروفایل و امنیت"
        lead="اطلاعات هویتی حساب خود را مشاهده و ویرایش کنید یا رمز عبور خود را تغییر دهید."
      />

      {errorText ? <Alert variant="danger" title={errorText} /> : null}
      {successText ? <Alert variant="success" title={successText} /> : null}

      <Card>
        <VStack gap={3}>
          <MetadataList>
            <MetadataListItem label="شماره موبایل">
              <span dir="ltr">{account.mobile}</span>
            </MetadataListItem>
            <MetadataListItem label="ایمیل ثبت‌شده">
              <span dir="ltr">{account.email ?? "ثبت نشده"}</span>
            </MetadataListItem>
            <MetadataListItem label="نام شرکت">
              {account.companyName ?? "ثبت نشده"}
            </MetadataListItem>
          </MetadataList>
        </VStack>
      </Card>

      <Grid columns={{ minWidth: 280, max: 2 }} gap={4} align="start">
        <Card>
          <form action={updateProfileAction}>
            <VStack gap={3}>
              <h2>ویرایش اطلاعات پروفایل</h2>
              <Input
                label="نام و نام خانوادگی"
                name="displayName"
                defaultValue={account.displayName}
                required
                minLength={2}
                maxLength={80}
              />
              <Input
                label="ایمیل (اختیاری)"
                name="email"
                type="email"
                dir="ltr"
                defaultValue={account.email ?? ""}
                maxLength={160}
              />
              <Input
                label="نام شرکت (اختیاری)"
                name="companyName"
                defaultValue={account.companyName ?? ""}
                maxLength={120}
              />
              <div>
                <Button type="submit">ذخیره پروفایل</Button>
              </div>
            </VStack>
          </form>
        </Card>

        <Card>
          <form action={changePasswordAction}>
            <VStack gap={3}>
              <h2>تغییر رمز عبور</h2>
              <Input
                label="رمز عبور فعلی"
                name="currentPassword"
                type="password"
                required
                autoComplete="current-password"
                maxLength={128}
              />
              <Input
                label="رمز عبور جدید"
                name="newPassword"
                type="password"
                required
                minLength={10}
                maxLength={128}
                autoComplete="new-password"
                helpText="حداقل ۱۰ نویسه"
              />
              <Input
                label="تکرار رمز عبور جدید"
                name="confirmPassword"
                type="password"
                required
                minLength={10}
                maxLength={128}
                autoComplete="new-password"
              />
              <div>
                <Button type="submit" variant="secondary">تغییر رمز عبور</Button>
              </div>
            </VStack>
          </form>
        </Card>
      </Grid>
    </VStack>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { Alert } from "@/components/feedback";
import { Button, Input } from "@/components/ui";
import { requestLoginOtpAction, verifyLoginOtpAction } from "../actions";
import styles from "../Auth.module.css";

const otpErrors: Record<string, string> = {
  mobile: "لطفاً شماره موبایل معتبر وارد کنید.",
  otp_request_failed: "ارسال کد تأیید فعلاً ممکن نیست. کمی بعد دوباره تلاش کنید.",
  invalid_otp: "کد تأیید یا شماره موبایل معتبر نیست یا منقضی شده است.",
  rate_limit: "تعداد درخواست‌ها بیش از حد مجاز است. لطفاً کمی بعد دوباره تلاش کنید.",
};

export function OtpLoginForm({
  sent,
  initialMobile,
  initialError,
  next,
}: {
  sent: boolean;
  initialMobile?: string;
  initialError?: string;
  next?: string;
}) {
  const [pending, setPending] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (pending || !event.currentTarget.checkValidity()) return;
    setPending(true);
  }

  const errorMessage = initialError ? otpErrors[initialError] : undefined;

  if (sent && initialMobile) {
    return (
      <form action={verifyLoginOtpAction} onSubmit={handleSubmit} className={styles.form}>
        <input type="hidden" name="mobile" value={initialMobile} />
        <input type="hidden" name="next" value={next ?? ""} />
        <Alert variant="info" title={`کد ۶ رقمی برای ${initialMobile} ارسال شد.`} />
        {errorMessage ? <Alert variant="danger" title={errorMessage} /> : null}
        <Input
          label="کد تأیید پیامکی"
          name="otp"
          inputMode="numeric"
          autoComplete="one-time-code"
          dir="ltr"
          required
          minLength={6}
          maxLength={6}
          pattern="[0-9]{6}"
          placeholder="123456"
        />
        <Button type="submit" isLoading={pending} disabled={pending} loadingText="در حال بررسی…" className={styles.submit}>
          تأیید و ورود
        </Button>
      </form>
    );
  }

  return (
    <form action={requestLoginOtpAction} onSubmit={handleSubmit} className={styles.form}>
      <input type="hidden" name="next" value={next ?? ""} />
      {errorMessage ? <Alert variant="danger" title={errorMessage} /> : null}
      <Input
        label="شماره موبایل"
        name="mobile"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        dir="ltr"
        defaultValue={initialMobile ?? ""}
        placeholder="09123456789"
        required
      />
      <Button type="submit" isLoading={pending} disabled={pending} loadingText="در حال ارسال کد…" className={styles.submit}>
        دریافت کد تأیید
      </Button>
    </form>
  );
}

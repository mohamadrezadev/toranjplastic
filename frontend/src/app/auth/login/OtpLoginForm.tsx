"use client";

import { useActionState, useRef, type FormEvent } from "react";
import { Alert } from "@/components/feedback";
import { Button, Input } from "@/components/ui";
import { requestLoginOtpAction, verifyLoginOtpAction } from "../actions";
import { dispatchAuthPulse } from "../AuthForm";
import styles from "../Auth.module.css";

const otpErrors: Record<string, string> = {
  mobile: "لطفاً شماره موبایل معتبر وارد کنید.",
  otp_request_failed: "ارسال کد تأیید فعلاً ممکن نیست. کمی بعد دوباره تلاش کنید.",
  invalid_otp: "کد تأیید یا شماره موبایل معتبر نیست یا منقضی شده است.",
  rate_limit: "تعداد درخواست‌ها بیش از حد مجاز است. لطفاً کمی بعد دوباره تلاش کنید.",
  network: "خطا در برقراری ارتباط. لطفاً دوباره تلاش کنید.",
};

interface OtpFormState {
  error?: string;
}

function isNextRedirectError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.startsWith("NEXT_REDIRECT")
  );
}

function useOtpFormAction(
  submitAction: (formData: FormData) => Promise<void>,
  initialError?: string,
) {
  const submittingRef = useRef(false);
  const [state, formAction, pending] = useActionState<OtpFormState, FormData>(
    async (_previousState, formData) => {
      try {
        await submitAction(formData);
        return {};
      } catch (error) {
        if (isNextRedirectError(error)) throw error;
        return { error: "network" };
      } finally {
        submittingRef.current = false;
      }
    },
    { error: initialError },
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (pending || submittingRef.current) {
      event.preventDefault();
      return;
    }
    if (!event.currentTarget.checkValidity()) return;
    submittingRef.current = true;
    dispatchAuthPulse();
  };

  const activeError = state.error ?? initialError;
  const errorMessage = activeError ? otpErrors[activeError] : undefined;

  return { formAction, pending, handleSubmit, errorMessage };
}

function OtpVerifyForm({
  initialMobile,
  initialError,
  next,
}: {
  initialMobile: string;
  initialError?: string;
  next?: string;
}) {
  const { formAction, pending, handleSubmit, errorMessage } = useOtpFormAction(
    verifyLoginOtpAction,
    initialError,
  );

  return (
    <form action={formAction} onSubmit={handleSubmit} className={styles.form} aria-busy={pending || undefined}>
      <input type="hidden" name="mobile" value={initialMobile} />
      <input type="hidden" name="next" value={next ?? ""} />
      <Alert variant="info" title={`کد ۶ رقمی برای ${initialMobile} ارسال شد.`} />
      {!pending && errorMessage ? <Alert variant="danger" title={errorMessage} /> : null}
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

function OtpRequestForm({
  initialMobile,
  initialError,
  next,
}: {
  initialMobile?: string;
  initialError?: string;
  next?: string;
}) {
  const { formAction, pending, handleSubmit, errorMessage } = useOtpFormAction(
    requestLoginOtpAction,
    initialError,
  );

  return (
    <form action={formAction} onSubmit={handleSubmit} className={styles.form} aria-busy={pending || undefined}>
      <input type="hidden" name="next" value={next ?? ""} />
      {!pending && errorMessage ? <Alert variant="danger" title={errorMessage} /> : null}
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
  if (sent && initialMobile) {
    return (
      <OtpVerifyForm
        key={`verify:${initialMobile}`}
        initialMobile={initialMobile}
        initialError={initialError}
        next={next}
      />
    );
  }

  return (
    <OtpRequestForm
      key={`request:${initialMobile ?? ""}`}
      initialMobile={initialMobile}
      initialError={initialError}
      next={next}
    />
  );
}

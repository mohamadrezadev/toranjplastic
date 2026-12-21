"use client";

import { useState, type FormEvent } from "react";
import { Alert } from "@/components/feedback";
import { Button, Input } from "@/components/ui";
import { completeProfileAction } from "../actions";
import { dispatchAuthPulse } from "../AuthForm";
import styles from "../Auth.module.css";

const messages: Record<string, string> = {
  name: "لطفاً نام و نام خانوادگی خود را وارد کنید (حداقل ۲ نویسه).",
  failed: "ذخیره اطلاعات فعلاً ممکن نیست. لطفاً دوباره تلاش کنید.",
};

export function CompleteProfileForm({
  initialDisplayName,
  initialCompanyName,
  initialEmail,
  initialError,
  next,
}: {
  initialDisplayName: string;
  initialCompanyName: string;
  initialEmail: string;
  initialError?: string;
  next?: string;
}) {
  const [pending, setPending] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (pending || !event.currentTarget.checkValidity()) return;
    setPending(true);
    dispatchAuthPulse();
  }

  return (
    <form action={completeProfileAction} onSubmit={handleSubmit} className={styles.form}>
      <input type="hidden" name="next" value={next ?? ""} />
      {initialError && messages[initialError] ? (
        <Alert variant="danger" title={messages[initialError]} />
      ) : null}
      <Input
        label="نام و نام خانوادگی"
        name="displayName"
        defaultValue={initialDisplayName === "کاربر ترنج" ? "" : initialDisplayName}
        required
        minLength={2}
        maxLength={80}
        placeholder="مثال: علی رضایی"
      />
      <Input
        label="نام شرکت یا مجموعه (اختیاری)"
        name="companyName"
        defaultValue={initialCompanyName}
        maxLength={120}
        placeholder="مثال: شرکت پلاستیک نمونه"
      />
      <Input
        label="ایمیل (اختیاری)"
        name="email"
        type="email"
        dir="ltr"
        defaultValue={initialEmail}
        maxLength={160}
        placeholder="name@example.com"
      />
      <Button type="submit" isLoading={pending} disabled={pending} loadingText="در حال ذخیره…" className={styles.submit}>
        ذخیره و ادامه
      </Button>
    </form>
  );
}

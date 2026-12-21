"use client";

import { useActionState, useRef, type FormEvent } from "react";
import { Alert } from "@/components/feedback";
import { Button, Input } from "@/components/ui";
import { loginAction } from "../actions";
import { dispatchAuthPulse } from "../AuthForm";
import styles from "../Auth.module.css";

interface LoginFormState {
  error?: "invalid" | "network";
}

export interface LoginFormProps {
  next?: string;
  initialError?: string;
  submitAction?: (formData: FormData) => Promise<void>;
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

/** Client login form with immediate pending feedback and double-submit protection. */
export function LoginForm({ next, initialError, submitAction = loginAction }: LoginFormProps) {
  const submittingRef = useRef(false);
  const [state, formAction, pending] = useActionState<LoginFormState, FormData>(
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
    { error: initialError ? "invalid" : undefined },
  );

  const activeError = state.error ?? (initialError ? "invalid" : undefined);
  const errorMessage =
    activeError === "network"
      ? "خطا در برقراری ارتباط. لطفاً دوباره تلاش کنید."
      : activeError
        ? "شماره موبایل یا رمز عبور صحیح نیست."
        : null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (pending || submittingRef.current) {
      event.preventDefault();
      return;
    }
    submittingRef.current = true;
    dispatchAuthPulse();
  };

  return (
    <>
      {!pending && errorMessage ? <Alert variant="danger" title={errorMessage} /> : null}
      <form action={formAction} onSubmit={handleSubmit} className={styles.form} aria-busy={pending || undefined}>
        <input type="hidden" name="next" value={next ?? ""} />
        <Input label="شماره موبایل" name="mobile" inputMode="tel" autoComplete="tel" dir="ltr" required maxLength={32} />
        <Input label="رمز عبور" name="password" type="password" autoComplete="current-password" required minLength={10} maxLength={128} />
        <Button type="submit" isLoading={pending} disabled={pending} loadingText="در حال ورود…" className={styles.submit}>ورود</Button>
      </form>
    </>
  );
}

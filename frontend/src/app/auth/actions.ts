"use server";

import { redirect } from "next/navigation";
import {
  completeAccountProfile,
  loginAccount,
  logoutAccount,
  registerAccount,
  requestLoginOtp,
  requestSmsPasswordReset,
  resetPasswordWithSms,
  resetPasswordWithToken,
  verifyLoginOtp,
} from "@/lib/auth";

const value = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

function safeCustomerNext(next: string) {
  if (!next.startsWith("/") || next.startsWith("//")) return "";
  return next === "/account" || next.startsWith("/account/") || next === "/inquiry" || next.startsWith("/inquiry/")
    ? next
    : "";
}

function loginDestination(next: string, isStaff: boolean) {
  const fallback = isStaff ? "/admin" : "/account";
  if (!next.startsWith("/") || next.startsWith("//")) return fallback;
  if (isStaff) return next === "/admin" || next.startsWith("/admin/") ? next : fallback;
  return safeCustomerNext(next) || fallback;
}

export async function loginAction(form: FormData) {
  const safeNext = safeCustomerNext(value(form, "next"));
  let response: Response;
  try {
    response = await loginAccount({ mobile: value(form, "mobile"), password: value(form, "password") });
  } catch {
    redirect(`/auth/login?error=invalid${safeNext ? `&next=${encodeURIComponent(safeNext)}` : ""}`);
  }
  if (!response.ok) redirect(`/auth/login?error=invalid${safeNext ? `&next=${encodeURIComponent(safeNext)}` : ""}`);
  const next = value(form, "next");
  const account: unknown = await response.clone().json().catch(() => null);
  const isStaff = typeof account === "object" && account !== null && "role" in account && ["ADMIN", "SALES", "OPERATOR"].includes(String(account.role));
  redirect(loginDestination(next, isStaff));
}

export async function registerAction(form: FormData) {
  const safeNext = safeCustomerNext(value(form, "next"));
  const email = value(form, "email");
  const companyName = value(form, "companyName");
  const payload = {
    mobile: value(form, "mobile"),
    displayName: value(form, "displayName"),
    password: value(form, "password"),
    ...(email ? { email } : {}),
    ...(companyName ? { companyName } : {}),
  };
  const response = await registerAccount(payload);
  if (!response.ok) redirect(`/auth/register?error=invalid${safeNext ? `&next=${encodeURIComponent(safeNext)}` : ""}`);
  redirect(`/auth/login?registered=1${safeNext ? `&next=${encodeURIComponent(safeNext)}` : ""}`);
}

function logOtpActionFailure(action: string, detail: { status?: number; error?: unknown }) {
  if (typeof detail.status === "number") {
    console.error(`[auth:${action}] backend responded with HTTP ${detail.status}`);
    return;
  }
  const err = detail.error as { name?: string; cause?: { code?: string } } | undefined;
  const code = err?.cause?.code ?? err?.name ?? "unknown";
  console.error(`[auth:${action}] backend request failed (${code})`);
}

export async function requestLoginOtpAction(form: FormData) {
  const safeNext = safeCustomerNext(value(form, "next"));
  const mobile = value(form, "mobile");
  const nextQuery = safeNext ? `&next=${encodeURIComponent(safeNext)}` : "";
  if (!mobile) redirect(`/auth/login?mode=otp&error=mobile${nextQuery}`);
  let response: Response;
  try {
    response = await requestLoginOtp(mobile);
  } catch (error) {
    logOtpActionFailure("otp_request", { error });
    redirect(`/auth/login?mode=otp&error=otp_request_failed&mobile=${encodeURIComponent(mobile)}${nextQuery}`);
  }
  if (response.status === 429) {
    logOtpActionFailure("otp_request", { status: response.status });
    redirect(`/auth/login?mode=otp&error=rate_limit&mobile=${encodeURIComponent(mobile)}${nextQuery}`);
  }
  if (!response.ok) {
    logOtpActionFailure("otp_request", { status: response.status });
    redirect(`/auth/login?mode=otp&error=otp_request_failed&mobile=${encodeURIComponent(mobile)}${nextQuery}`);
  }
  redirect(`/auth/login?mode=otp&sent=1&mobile=${encodeURIComponent(mobile)}${nextQuery}`);
}

export async function verifyLoginOtpAction(form: FormData) {
  const safeNext = safeCustomerNext(value(form, "next"));
  const mobile = value(form, "mobile");
  const otp = value(form, "otp");
  const nextQuery = safeNext ? `&next=${encodeURIComponent(safeNext)}` : "";
  if (!mobile || !otp) {
    redirect(`/auth/login?mode=otp&sent=1&mobile=${encodeURIComponent(mobile)}&error=invalid_otp${nextQuery}`);
  }
  let response: Response;
  try {
    response = await verifyLoginOtp({ mobile, otp });
  } catch (error) {
    logOtpActionFailure("otp_verify", { error });
    redirect(`/auth/login?mode=otp&sent=1&mobile=${encodeURIComponent(mobile)}&error=invalid_otp${nextQuery}`);
  }
  if (!response.ok) {
    logOtpActionFailure("otp_verify", { status: response.status });
    const code = response.status === 429 ? "rate_limit" : "invalid_otp";
    redirect(`/auth/login?mode=otp&sent=1&mobile=${encodeURIComponent(mobile)}&error=${code}${nextQuery}`);
  }
  const data = (await response.clone().json().catch(() => null)) as {
    requiresProfileCompletion?: boolean;
  } | null;
  if (data?.requiresProfileCompletion) {
    redirect(`/auth/complete-profile${safeNext ? `?next=${encodeURIComponent(safeNext)}` : ""}`);
  }
  redirect(safeNext || "/account");
}

export async function completeProfileAction(form: FormData) {
  const safeNext = safeCustomerNext(value(form, "next"));
  const displayName = value(form, "displayName");
  const companyName = value(form, "companyName");
  const email = value(form, "email");
  const nextQuery = safeNext ? `&next=${encodeURIComponent(safeNext)}` : "";
  if (displayName.length < 2) {
    redirect(`/auth/complete-profile?error=name${nextQuery}`);
  }
  let response: Response;
  try {
    response = await completeAccountProfile({
      displayName,
      ...(companyName ? { companyName } : {}),
      ...(email ? { email } : {}),
    });
  } catch {
    redirect(`/auth/complete-profile?error=failed${nextQuery}`);
  }
  if (response.status === 401) {
    redirect(`/auth/login?mode=otp${nextQuery}`);
  }
  if (!response.ok) {
    redirect(`/auth/complete-profile?error=failed${nextQuery}`);
  }
  redirect(safeNext || "/account");
}

export async function logoutAction() {
  await logoutAccount();
  redirect("/auth/login");
}

export async function forgotPasswordSmsAction(form: FormData) {
  const mobile = value(form, "mobile");
  if (!mobile) redirect("/auth/forgot-password?error=mobile");
  const response = await requestSmsPasswordReset(mobile);
  if (response.status === 429) redirect(`/auth/forgot-password?error=rate_limit&mobile=${encodeURIComponent(mobile)}`);
  if (!response.ok) redirect(`/auth/forgot-password?error=request_failed&mobile=${encodeURIComponent(mobile)}`);
  redirect(`/auth/forgot-password?sent=1&mobile=${encodeURIComponent(mobile)}`);
}

export async function resetPasswordSmsAction(form: FormData) {
  const mobile = value(form, "mobile");
  const otp = value(form, "otp");
  const newPassword = value(form, "newPassword");
  const response = await resetPasswordWithSms({ mobile, otp, newPassword });
  if (!response.ok) {
    const code = response.status === 429 ? "rate_limit" : "invalid_otp";
    redirect(`/auth/forgot-password?sent=1&mobile=${encodeURIComponent(mobile)}&error=${code}`);
  }
  redirect("/auth/login?reset=1");
}

export async function resetPasswordTokenAction(form: FormData) {
  const token = value(form, "token");
  const newPassword = value(form, "newPassword");
  if (!token) redirect("/auth/reset-password?error=missing_token");
  const response = await resetPasswordWithToken({ token, newPassword });
  if (!response.ok) {
    const code = response.status === 429 ? "rate_limit" : "invalid_token";
    redirect(`/auth/reset-password?token=${encodeURIComponent(token)}&error=${code}`);
  }
  redirect("/auth/login?reset=1");
}

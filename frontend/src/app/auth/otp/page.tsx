import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { redirectIfAuthenticated } from "../session-redirect";

export const metadata: Metadata = { title: "ورود با کد پیامکی", robots: { index: false, follow: false } };
export const instant = false;

export default async function OtpRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; sent?: string; mobile?: string; error?: string }>;
}) {
  const state = await searchParams;
  await redirectIfAuthenticated(state.next);

  const params = new URLSearchParams({ mode: "otp" });
  if (state.sent) params.set("sent", state.sent);
  if (state.mobile) params.set("mobile", state.mobile);
  if (state.error) params.set("error", state.error);
  if (state.next) params.set("next", state.next);
  redirect(`/auth/login?${params.toString()}`);
}

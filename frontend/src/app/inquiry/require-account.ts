import "server-only";
import { redirect } from "next/navigation";
import { getAccountAccess } from "@/lib/auth";

/** Ensures an active, profile-completed account exists and preserves the exact return path across OTP login. */
export async function requireInquiryAccount(returnTo: string) {
  const access = await getAccountAccess();
  if (access.status === 401 || !access.account) {
    redirect(`/auth/login?next=${encodeURIComponent(returnTo)}`);
  }
  if (access.account.profileCompleted === false) {
    redirect(`/auth/complete-profile?next=${encodeURIComponent(returnTo)}`);
  }
  return access.account;
}

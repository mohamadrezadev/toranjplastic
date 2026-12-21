import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAccountAccess } from "@/lib/auth";
import { loginDestination, safeCustomerNext } from "./auth-routing";

const staffRoles = new Set(["ADMIN", "SALES", "OPERATOR"]);

export async function redirectIfAuthenticated(next?: string): Promise<void> {
  let hasSessionCookie = false;
  try {
    const jar = await cookies();
    hasSessionCookie = Boolean(jar.get("toranj_session")?.value);
  } catch {
    return;
  }
  if (!hasSessionCookie) return;

  let access: Awaited<ReturnType<typeof getAccountAccess>>;
  try {
    access = await getAccountAccess();
  } catch {
    return;
  }
  if (access.status !== 200 || !access.account) return;

  if (access.account.profileCompleted === false) {
    const safeNext = safeCustomerNext(next);
    redirect(
      safeNext
        ? `/auth/complete-profile?next=${encodeURIComponent(safeNext)}`
        : "/auth/complete-profile",
    );
  }

  const isStaff = staffRoles.has(access.account.role);
  redirect(loginDestination(next ?? "", isStaff));
}

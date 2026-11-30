"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { changeMyPassword, updateMyProfile } from "@/lib/auth";

export async function updateProfileAction(formData: FormData) {
  const displayName = String(formData.get("displayName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const companyName = String(formData.get("companyName") ?? "").trim();

  const response = await updateMyProfile({
    displayName,
    email: email || null,
    companyName: companyName || null,
  });

  if (!response.ok) {
    let code = "failed";
    try {
      const data = (await response.json()) as { code?: string };
      if (data?.code) code = data.code;
    } catch {
      /* generic */
    }
    redirect(`/account/profile?error=${encodeURIComponent(code)}`);
  }

  revalidatePath("/account");
  revalidatePath("/account/profile");
  redirect("/account/profile?success=profile");
}

export async function changePasswordAction(formData: FormData) {
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (newPassword !== confirmPassword) {
    redirect("/account/profile?error=PASSWORD_MISMATCH");
  }

  const response = await changeMyPassword({ currentPassword, newPassword });

  if (!response.ok) {
    let code = "failed";
    try {
      const data = (await response.json()) as { code?: string };
      if (data?.code) code = data.code;
    } catch {
      /* generic */
    }
    redirect(`/account/profile?error=${encodeURIComponent(code)}`);
  }

  redirect("/account/profile?success=password");
}

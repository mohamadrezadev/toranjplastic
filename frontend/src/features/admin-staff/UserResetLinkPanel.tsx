"use client";

import { useActionState, useState } from "react";
import { Card } from "@astryxdesign/core/Card";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { Alert } from "@/components/feedback";
import { Button, Input, StatusBadge } from "@/components/ui";
import type { AuthAccount } from "@/lib/auth";
import { issuePasswordResetLinkAction, type IssueResetLinkActionState } from "./actions";

const roleNames: Record<AuthAccount["role"], string> = {
  CUSTOMER: "مشتری",
  ADMIN: "مدیر",
  SALES: "فروش",
  OPERATOR: "اپراتور محتوا",
};

const initialState: IssueResetLinkActionState = { status: "idle" };

export function UserResetLinkPanel({
  users,
  searchQuery,
}: {
  users: AuthAccount[];
  searchQuery: string;
}) {
  const [state, formAction, isPending] = useActionState(issuePasswordResetLinkAction, initialState);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!state.resetUrl || typeof navigator === "undefined" || !navigator.clipboard) return;
    await navigator.clipboard.writeText(state.resetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <Card padding={4}>
      <VStack gap={4}>
        <VStack gap={1}>
          <Text as="h2" size="lg" weight="semibold">
            بازیابی رمز عبور کاربران (لینک یک‌بارمصرف)
          </Text>
          <Text as="p" type="supporting" color="secondary">
            برای مشتری یا کاربری که رمز خود را فراموش کرده، لینک بازیابی یک‌بارمصرف با اعتبار ۳۰ دقیقه صادر کنید تا خودش رمز جدید تعیین کند.
          </Text>
        </VStack>

        <form method="GET" action="/admin/staff">
          <HStack gap={2} vAlign="end" wrap="wrap">
            <Input
              label="جست‌وجوی کاربر (نام، موبایل، شرکت یا ایمیل)"
              name="uq"
              defaultValue={searchQuery}
              placeholder="مثال: 0912 یا نام شرکت"
            />
            <Button type="submit" variant="secondary">
              جست‌وجو
            </Button>
          </HStack>
        </form>

        {state.status === "error" && state.error ? (
          <Alert variant="danger" title={state.error} />
        ) : null}

        {state.status === "success" && state.resetUrl ? (
          <Alert
            variant="success"
            title={`لینک بازیابی یک‌بارمصرف برای ${state.targetName || "کاربر"} صادر شد (اعتبار ${state.expiresInMinutes ?? 30} دقیقه)`}
          >
            <VStack gap={2}>
              <Text as="p" dir="ltr" type="supporting">
                {state.resetUrl}
              </Text>
              <HStack gap={2}>
                <Button type="button" variant="secondary" onClick={handleCopy}>
                  {copied ? "کپی شد" : "کپی لینک بازیابی"}
                </Button>
              </HStack>
            </VStack>
          </Alert>
        ) : null}

        <VStack gap={2}>
          {users.length === 0 ? (
            <Text as="p" type="supporting" color="secondary">
              کاربری با این عبارت پیدا نشد.
            </Text>
          ) : (
            users.slice(0, 10).map((account) => (
              <Card key={account.id} padding={3}>
                <HStack gap={3} hAlign="between" vAlign="center" wrap="wrap">
                  <VStack gap={1}>
                    <HStack gap={2} vAlign="center" wrap="wrap">
                      <Text as="span" weight="medium">
                        {account.displayName}
                      </Text>
                      <StatusBadge
                        label={roleNames[account.role]}
                        tone={account.role === "CUSTOMER" ? "info" : "neutral"}
                      />
                    </HStack>
                    <Text as="span" type="supporting" color="secondary" dir="ltr">
                      {account.mobile}
                      {account.companyName ? ` · ${account.companyName}` : ""}
                    </Text>
                  </VStack>

                  <form action={formAction}>
                    <input type="hidden" name="userId" value={account.id} />
                    <input type="hidden" name="targetName" value={account.displayName} />
                    <Button
                      type="submit"
                      variant="secondary"
                      disabled={isPending || account.status !== "ACTIVE"}
                    >
                      صدور لینک بازیابی
                    </Button>
                  </form>
                </HStack>
              </Card>
            ))
          )}
        </VStack>
      </VStack>
    </Card>
  );
}

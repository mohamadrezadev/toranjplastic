"use client";

import type { FormEvent, ReactNode } from "react";

export function dispatchAuthPulse() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("toranj-auth-pulse"));
  }
}

export function AuthForm({
  action,
  className,
  children,
}: {
  action: (formData: FormData) => void | Promise<void>;
  className?: string;
  children: ReactNode;
}) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!event.currentTarget.checkValidity()) return;
    dispatchAuthPulse();
  };

  return (
    <form action={action} onSubmit={handleSubmit} className={className}>
      {children}
    </form>
  );
}

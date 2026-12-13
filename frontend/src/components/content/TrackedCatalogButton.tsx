"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui";
import { trackCatalogCtaEvent, type CatalogCtaEventName, type CatalogCtaPage } from "@/lib/analytics";

interface TrackedCatalogButtonProps {
  href: string;
  variant: "primary" | "secondary";
  rel?: string;
  wrapLabel?: boolean;
  eventName: CatalogCtaEventName;
  page: CatalogCtaPage;
  placement: "hero" | "bottom";
  children: ReactNode;
}

export function TrackedCatalogButton({
  href,
  variant,
  rel,
  wrapLabel,
  eventName,
  page,
  placement,
  children,
}: TrackedCatalogButtonProps) {
  return (
    <Button
      href={href}
      variant={variant}
      rel={rel}
      wrapLabel={wrapLabel}
      onClick={() => trackCatalogCtaEvent(eventName, { page, placement })}
    >
      {children}
    </Button>
  );
}

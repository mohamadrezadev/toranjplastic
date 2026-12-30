import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { astryxPersianOverrides } from "@/design-system/astryx-i18n";
import { ArticleLeadCta } from "./ArticleLeadCta";

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <InternationalizationProvider locale="fa-IR" dir="rtl" overrides={astryxPersianOverrides}>
      {children}
    </InternationalizationProvider>
  );
}

describe("ArticleLeadCta", () => {
  it("routes polymer-materials articles to /inquiry/material", () => {
    render(<ArticleLeadCta slug="hdpe-guide" placement="end" categorySlug="polymer-materials" />, { wrapper: Wrapper });
    expect(screen.getByRole("link", { name: "ثبت استعلام مواد اولیه" })).toHaveAttribute("href", "/inquiry/material");
  });

  it("routes tech-production and mold-design articles to /inquiry/injection", () => {
    render(<ArticleLeadCta slug="cycle-guide" placement="end" categorySlug="tech-production" />, { wrapper: Wrapper });
    expect(screen.getByRole("link", { name: "ثبت استعلام تزریق پلاستیک" })).toHaveAttribute("href", "/inquiry/injection");
  });

  it("falls back to /inquiry for general categories", () => {
    render(<ArticleLeadCta slug="general" placement="end" categorySlug="ordering-guide" />, { wrapper: Wrapper });
    expect(screen.getByRole("link", { name: "ثبت استعلام آنلاین" })).toHaveAttribute("href", "/inquiry");
  });
});

// @vitest-environment jsdom
import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { astryxPersianOverrides } from "@/design-system/astryx-i18n";
import { JalaliDateInput } from "./JalaliDateInput";

function PersianWrapper({ children }: { children: ReactNode }) {
  return (
    <InternationalizationProvider locale="fa-IR" dir="rtl" overrides={astryxPersianOverrides}>
      <div dir="rtl" style={{ overflow: "hidden", width: 240 }}>
        {children}
      </div>
    </InternationalizationProvider>
  );
}

describe("JalaliDateInput popover positioning and selection", () => {
  it("portals the calendar dialog to document.body, clamps position in viewport, and allows day selection", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <JalaliDateInput label="از تاریخ" name="from" defaultValue="2026-11-29" />,
      { wrapper: PersianWrapper },
    );

    const trigger = screen.getByRole("button", { name: "انتخاب تاریخ شمسی برای از تاریخ" });
    const wrapperEl = container.querySelector('[class*="wrapper"]') as HTMLElement | null;
    if (wrapperEl) {
      vi.spyOn(wrapperEl, "getBoundingClientRect").mockReturnValue({
        top: 120,
        bottom: 164,
        left: 10,
        right: 220,
        width: 210,
        height: 44,
        x: 10,
        y: 120,
        toJSON: () => ({}),
      });
    }

    await user.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "تقویم شمسی از تاریخ" });
    expect(dialog.parentElement).toBe(document.body);
    expect(dialog.getAttribute("dir")).toBe("rtl");
    expect(parseFloat(dialog.style.left)).toBeGreaterThanOrEqual(8);
    expect(parseFloat(dialog.style.top)).toBeGreaterThanOrEqual(8);

    // Navigating month keeps dialog open
    await user.click(screen.getByRole("button", { name: "ماه قبل" }));
    expect(screen.getByRole("dialog", { name: "تقویم شمسی از تاریخ" })).toBeInTheDocument();

    // Selecting a day sets hidden ISO input and closes dialog
    await user.click(screen.getByRole("button", { name: "۱" }));
    expect(screen.queryByRole("dialog", { name: "تقویم شمسی از تاریخ" })).toBeNull();

    const hidden = container.querySelector('input[type="hidden"][name="from"]') as HTMLInputElement;
    expect(hidden.value).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { CompleteProfileForm } from "./complete-profile/CompleteProfileForm";
import { OtpLoginForm } from "./login/OtpLoginForm";

vi.mock("./actions", () => ({
  requestLoginOtpAction: vi.fn(),
  verifyLoginOtpAction: vi.fn(),
  completeProfileAction: vi.fn(),
}));

describe("OTP login and Option A profile completion forms", () => {
  it("renders mobile request step with preserved next and passes axe", async () => {
    const { container } = render(
      <OtpLoginForm sent={false} next="/inquiry/product?slug=industrial-basket" />,
    );
    expect(screen.getByLabelText(/شماره موبایل/)).toBeRequired();
    expect(screen.getByRole("button", { name: "دریافت کد تأیید" })).toBeEnabled();
    expect(container.querySelector('input[name="next"]')).toHaveValue(
      "/inquiry/product?slug=industrial-basket",
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("renders 6-digit OTP verification step after SMS is sent", async () => {
    const { container } = render(
      <OtpLoginForm sent initialMobile="09123456789" next="/inquiry/product" />,
    );
    expect(screen.getByLabelText(/کد تأیید پیامکی/)).toBeRequired();
    expect(screen.getByRole("button", { name: "تأیید و ورود" })).toBeEnabled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("clears placeholder display name in profile completion form and passes axe", async () => {
    const { container } = render(
      <CompleteProfileForm
        initialDisplayName="کاربر ترنج"
        initialCompanyName=""
        initialEmail=""
        next="/inquiry/product?slug=industrial-basket"
      />,
    );
    expect(screen.getByLabelText(/نام و نام خانوادگی/)).toHaveValue("");
    expect(screen.getByRole("button", { name: "ذخیره و ادامه" })).toBeEnabled();
    expect(await axe(container)).toHaveNoViolations();
  });
});

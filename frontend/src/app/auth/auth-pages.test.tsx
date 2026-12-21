// @vitest-environment jsdom
import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { astryxPersianOverrides } from "@/design-system/astryx-i18n";

const { redirectIfAuthenticatedMock, redirectMock } = vi.hoisted(() => ({
  redirectIfAuthenticatedMock: vi.fn(),
  redirectMock: vi.fn((destination: string) => {
    throw new Error(`REDIRECT:${destination}`);
  }),
}));

vi.mock("./session-redirect", () => ({
  redirectIfAuthenticated: redirectIfAuthenticatedMock,
}));
vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

import { AuthStatus } from "./AuthFrame";
import { LoginForm } from "./login/LoginForm";
import LoginPage from "./login/page";
import OtpRedirectPage from "./otp/page";
import RegisterPage from "./register/page";
import ForgotPasswordPage from "./forgot-password/page";
import ResetPasswordPage from "./reset-password/page";

function PersianAstryx({ children }: { children: ReactNode }) {
  return (
    <InternationalizationProvider locale="fa-IR" dir="rtl" overrides={astryxPersianOverrides}>
      {children}
    </InternationalizationProvider>
  );
}

const renderPage = (ui: ReactNode) => render(ui, { wrapper: PersianAstryx });

describe("authentication pages", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    redirectIfAuthenticatedMock.mockResolvedValue(undefined);
  });

  it("renders an accessible Persian login form, Hybrid #4 showcase without location badge, and generic error", async () => {
    const { container } = renderPage(await LoginPage({ searchParams: Promise.resolve({ error: "invalid", next: "/account" }) }));
    expect(redirectIfAuthenticatedMock).toHaveBeenCalledWith("/account");
    expect(container.querySelectorAll("main")).toHaveLength(1);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "ورود به حساب" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "ورود به حساب" })).toBeInTheDocument();
    expect(screen.getByLabelText(/شماره موبایل/)).toHaveAttribute("dir", "ltr");
    expect(screen.getByLabelText(/رمز عبور/)).toHaveAttribute("type", "password");
    expect(screen.getByRole("alert")).toHaveTextContent("شماره موبایل یا رمز عبور صحیح نیست.");
    expect(screen.getByRole("alert")).not.toHaveTextContent(/وجود ندارد|غیرفعال|ادمین/);
    expect(screen.getByRole("link", { name: "ثبت‌نام کنید" })).toHaveAttribute("href", "/auth/register?next=%2Faccount");
    expect(container.querySelector('aside[data-toranj-surface="inverse"]')).toBeNull();
    expect(container.textContent).not.toContain("کهریزک");
    expect(container.textContent).not.toContain("پورتال B2B");
    expect(screen.getByText("از آشنایی تا پیگیری، همراه مسیر شما.")).toBeInTheDocument();
    expect(screen.getByText("ثبت استعلام مشتری")).toBeInTheDocument();
    expect(container.querySelector('a[href="/"]')).not.toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("renders OTP mode copy and passes axe", async () => {
    const { container } = renderPage(await LoginPage({ searchParams: Promise.resolve({ mode: "otp" }) }));
    expect(screen.getByRole("heading", { level: 1, name: "ورود با کد پیامکی" })).toBeInTheDocument();
    expect(screen.getByText("ورود سریع و امن بدون نیاز به رمز.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ورود با رمز عبور" })).toHaveAttribute("href", "/auth/login");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("routes /auth/otp through redirectIfAuthenticated and forwards query parameters", async () => {
    await expect(
      OtpRedirectPage({
        searchParams: Promise.resolve({
          next: "/inquiry/product",
          sent: "1",
          mobile: "09123456789",
          error: "invalid_otp",
        }),
      }),
    ).rejects.toThrow("REDIRECT:/auth/login?mode=otp&sent=1&mobile=09123456789&error=invalid_otp&next=%2Finquiry%2Fproduct");
    expect(redirectIfAuthenticatedMock).toHaveBeenCalledWith("/inquiry/product");
  });

  it("announces a created account politely and preserves next across login and register links", async () => {
    const { container } = renderPage(await LoginPage({ searchParams: Promise.resolve({ registered: "1", next: "/inquiry/product?slug=s1" }) }));
    expect(screen.getByRole("status", { name: "موفق" })).toHaveTextContent("حساب شما ساخته شد. اکنون وارد شوید.");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(container.querySelector('input[type="hidden"][name="next"]')).toHaveValue("/inquiry/product?slug=s1");
    expect(screen.getByRole("link", { name: "ثبت‌نام کنید" })).toHaveAttribute("href", "/auth/register?next=%2Finquiry%2Fproduct%3Fslug%3Ds1");
  });

  it("renders registration without a role selector and with registration showcase copy", async () => {
    const { container } = renderPage(await RegisterPage({ searchParams: Promise.resolve({ next: "/account" }) }));
    expect(redirectIfAuthenticatedMock).toHaveBeenCalledWith("/account");
    expect(screen.getByRole("heading", { level: 1, name: "ایجاد حساب مشتری" })).toBeInTheDocument();
    expect(screen.getByText("شروع همکاری سریع با ترنج پلاستیک.")).toBeInTheDocument();
    expect(screen.queryByLabelText(/نقش/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ایجاد حساب" })).toBeEnabled();
    expect(screen.getByLabelText(/ایمیل/)).toHaveAttribute("dir", "ltr");
    expect(screen.getByRole("link", { name: "وارد شوید" })).toHaveAttribute("href", "/auth/login?next=%2Faccount");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("states a registration failure without revealing why", async () => {
    renderPage(await RegisterPage({ searchParams: Promise.resolve({ error: "invalid" }) }));
    expect(screen.getByRole("alert")).toHaveTextContent("امکان ایجاد حساب با اطلاعات واردشده وجود ندارد.");
  });

  it("renders forgot-password and reset-password with Hybrid #4 mode copy and passes axe", async () => {
    const forgot = renderPage(await ForgotPasswordPage({ searchParams: Promise.resolve({}) }));
    expect(redirectIfAuthenticatedMock).toHaveBeenCalled();
    expect(screen.getByText("دسترسی دوباره در چند ثانیه.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "بازگشت به صفحه ورود" })).toHaveAttribute("href", "/auth/login");
    expect(await axe(forgot.container)).toHaveNoViolations();
    forgot.unmount();

    const reset = renderPage(await ResetPasswordPage({ searchParams: Promise.resolve({ token: "valid-token" }) }));
    expect(screen.getByText("تنظیم رمز عبور تازه و بازگشت امن.")).toBeInTheDocument();
    expect(await axe(reset.container)).toHaveNoViolations();
  });
});

describe("authorization status screen", () => {
  it("names the failure as the page heading and offers the logout action", async () => {
    const { container } = renderPage(
      <AuthStatus title="دسترسی مجاز نیست" actions={<form action="/auth/logout"><button type="submit">خروج</button></form>}>
        این حساب مجوز ورود به پنل مدیریت را ندارد.
      </AuthStatus>,
    );
    expect(container.querySelectorAll("main")).toHaveLength(1);
    const region = screen.getByRole("region", { name: "دسترسی مجاز نیست" });
    expect(within(region).getByRole("heading", { level: 1 })).toHaveTextContent("دسترسی مجاز نیست");
    expect(within(region).getByText("این حساب مجوز ورود به پنل مدیریت را ندارد.")).toBeInTheDocument();
    expect(within(region).getByRole("button", { name: "خروج" })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("LoginForm loading and retry behavior", () => {
  it("shows loading state, disables button, and blocks duplicate submits while pending", async () => {
    const user = userEvent.setup();
    let resolveSubmit!: () => void;
    const submitAction = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveSubmit = resolve;
        }),
    );

    const { container } = renderPage(<LoginForm submitAction={submitAction} />);
    expect(await axe(container)).toHaveNoViolations();

    await user.type(screen.getByLabelText(/شماره موبایل/), "09123456789");
    await user.type(screen.getByLabelText(/رمز عبور/), "strong-password");

    const submitButton = screen.getByRole("button", { name: "ورود" });
    await user.click(submitButton);

    await waitFor(() => {
      const loadingButton = screen.getByRole("button", { name: "در حال ورود…" });
      expect(loadingButton).toBeDisabled();
      expect(loadingButton).toHaveAttribute("aria-busy", "true");
    });

    const form = container.querySelector("form")!;
    expect(form).toHaveAttribute("aria-busy", "true");
    expect(submitAction).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "در حال ورود…" }));
    await user.keyboard("{Enter}");
    expect(submitAction).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveSubmit();
    });
  });

  it("respects native HTML validation and does not enter loading state on invalid inputs", async () => {
    const user = userEvent.setup();
    const submitAction = vi.fn(async () => {});

    renderPage(<LoginForm submitAction={submitAction} />);
    await user.click(screen.getByRole("button", { name: "ورود" }));

    expect(submitAction).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "ورود" })).toBeEnabled();
    expect(screen.queryByRole("button", { name: "در حال ورود…" })).not.toBeInTheDocument();
  });

  it("recovers from network rejection, shows error alert, and allows retry", async () => {
    const user = userEvent.setup();
    const submitAction = vi
      .fn<(_formData: FormData) => Promise<void>>()
      .mockRejectedValueOnce(new Error("network failure"))
      .mockResolvedValueOnce(undefined);

    const { container } = renderPage(<LoginForm submitAction={submitAction} />);

    await user.type(screen.getByLabelText(/شماره موبایل/), "09123456789");
    await user.type(screen.getByLabelText(/رمز عبور/), "strong-password");
    await user.click(screen.getByRole("button", { name: "ورود" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("خطا در برقراری ارتباط. لطفاً دوباره تلاش کنید.");
    });

    const retryButton = screen.getByRole("button", { name: "ورود" });
    expect(retryButton).toBeEnabled();
    expect(container.querySelector("form")).not.toHaveAttribute("aria-busy");
    expect(await axe(container)).toHaveNoViolations();

    await user.click(retryButton);
    await waitFor(() => {
      expect(submitAction).toHaveBeenCalledTimes(2);
    });
  });
});

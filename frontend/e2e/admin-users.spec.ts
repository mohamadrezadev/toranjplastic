import { expect, test } from "@playwright/test";
import { expectNoHorizontalOverflow, openThemed, seriousAxeViolations, themes } from "./support/public-content-helpers";

const sessionCookies = (value: string) => [
  {
    name: "toranj_session",
    value,
    domain: "127.0.0.1",
    path: "/",
    httpOnly: true,
    sameSite: "Lax" as const,
  },
  {
    name: "toranj_csrf",
    value: "fixture-csrf",
    domain: "127.0.0.1",
    path: "/",
    sameSite: "Lax" as const,
  },
];

for (const theme of themes) {
  test(`admin user directory and detail are private, RTL, accessible, and overflow-free in ${theme}`, async ({ page }) => {
    await page.context().addCookies(sessionCookies("fixture-session"));

    await openThemed(page, "/admin/users", theme);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.getByRole("heading", { level: 1, name: "مدیریت کاربران" })).toBeVisible();
    await expect(page.getByRole("link", { name: "مشتری نمونه" }).and(page.locator(":visible")).first()).toBeVisible();
    await expectNoHorizontalOverflow(page, `/admin/users (${theme})`);
    expect(await seriousAxeViolations(page), `/admin/users axe (${theme})`).toEqual([]);

    await openThemed(page, "/admin/users/user-customer-1", theme);
    await expect(page.getByRole("heading", { level: 1, name: "مشتری نمونه" })).toBeVisible();
    await expectNoHorizontalOverflow(page, `/admin/users/[id] (${theme})`);
    expect(await seriousAxeViolations(page), `/admin/users/[id] axe (${theme})`).toEqual([]);
  });
}

test("Administrator promotes customer to staff, revokes role back to customer, and sees role history", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1280", "mutation journey runs once; responsive coverage is separate");
  await page.context().addCookies(sessionCookies(`admin-users-${testInfo.project.name}`));

  await page.goto("/admin/users");
  await page.getByLabel("جست‌وجو (نام، موبایل، شرکت یا ایمیل)").fill("0914");
  await page.getByRole("button", { name: "جست‌وجو و اعمال" }).click();
  await expect(page.getByRole("link", { name: "مشتری نمونه" }).first()).toBeVisible();

  await page.getByRole("link", { name: "مشتری نمونه" }).first().click();
  await expect(page).toHaveURL(/\/admin\/users\/user-customer-1$/);

  await page.getByRole("combobox", { name: "نقش کاربر" }).selectOption("SALES");
  await page.getByRole("button", { name: "ذخیره نقش" }).click();
  await expect(page).toHaveURL(/success=role/);
  await expect(page.getByRole("status", { name: "موفق" })).toContainText("نشست‌های فعال قبلی");

  const history = page.getByRole("list", { name: "تاریخچه تغییر نقش کاربر" });
  await expect(history).toContainText("مشتری ← کارشناس فروش");

  await page.getByRole("combobox", { name: "نقش کاربر" }).selectOption("CUSTOMER");
  await page.getByRole("button", { name: "ذخیره نقش" }).click();
  await expect(page).toHaveURL(/success=role/);
  await expect(history).toContainText("کارشناس فروش ← مشتری");
});

test("revoking a role invalidates the affected user's active session immediately", async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1280", "session-revocation journey runs once");
  const suffix = testInfo.project.name;
  const adminContext = await browser.newContext();
  const targetContext = await browser.newContext();
  try {
    await adminContext.addCookies(sessionCookies(`admin-user-revoke-${suffix}`));
    await targetContext.addCookies(sessionCookies(`target-user-revoke-${suffix}`));
    const adminPage = await adminContext.newPage();
    const targetPage = await targetContext.newPage();

    await targetPage.goto("/admin/inquiries");
    await expect(targetPage.getByRole("heading", { name: "کارتابل استعلام‌ها" })).toBeVisible();

    await adminPage.goto("/admin/users/user-sales-1");
    await adminPage.getByRole("combobox", { name: "نقش کاربر" }).selectOption("CUSTOMER");
    await adminPage.getByRole("button", { name: "ذخیره نقش" }).click();
    await expect(adminPage.getByRole("status", { name: "موفق" })).toContainText("نشست‌های فعال قبلی");

    await targetPage.goto("/admin/inquiries");
    await expect(targetPage).toHaveURL(/\/auth\/login/);
  } finally {
    await adminContext.close();
    await targetContext.close();
  }
});

test("Sales and Operator are denied access to /admin/users without exposing directory data", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1280", "authorization check runs once");

  await page.context().addCookies(sessionCookies(`sales-${testInfo.project.name}`));
  await page.goto("/admin/users");
  await expect(page.getByText("شما اجازه مشاهده و مدیریت کاربران را ندارید.", { exact: true })).toBeVisible();
  await expect(page.getByText("مشتری نمونه")).toHaveCount(0);

  await page.context().clearCookies();
  await page.context().addCookies(sessionCookies(`operator-${testInfo.project.name}`));
  await page.goto("/admin/users");
  await expect(page.getByText("شما اجازه مشاهده و مدیریت کاربران را ندارید.", { exact: true })).toBeVisible();
});

test("last-admin and version conflicts render safe Persian recovery alerts", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1280", "conflict journey runs once");
  await page.context().addCookies(sessionCookies(`admin-user-conflict-${testInfo.project.name}`));

  await page.goto("/admin/users/last-admin");
  await page.getByRole("combobox", { name: "نقش کاربر" }).selectOption("CUSTOMER");
  await page.getByRole("button", { name: "ذخیره نقش" }).click();
  await expect(page.locator('main [role="alert"]')).toContainText("آخرین مدیر فعال");

  await page.goto("/admin/users/version-conflict");
  await page.getByRole("combobox", { name: "نقش کاربر" }).selectOption("SALES");
  await page.getByRole("button", { name: "ذخیره نقش" }).click();
  await expect(page.locator('main [role="alert"]')).toContainText("صفحه را تازه‌سازی کنید");
  await expect(page.getByRole("link", { name: "تازه‌سازی اطلاعات" })).toBeVisible();
});

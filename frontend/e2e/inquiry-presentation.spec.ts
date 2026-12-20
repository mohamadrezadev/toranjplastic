import { expect, test, type Page } from "@playwright/test";
import { expectNoHorizontalOverflow, openThemed, seriousAxeViolations, themes, watchRuntime } from "./support/public-content-helpers";

/*
 * Inquiry presentation (#17 simplify-inquiry-form-and-validation): the type
 * chooser and single-page categorized forms in both themes at the four required
 * widths, keyboard-only completion, field validation, preserved values,
 * pending state, duplicate/rate-limit handling, and failed-submission paths.
 */

const mockOrigin = "http://127.0.0.1:3199";

async function signInCustomer(page: Page) {
  await page.context().addCookies([
    { name: "toranj_session", value: "customer-presentation", domain: "127.0.0.1", path: "/", httpOnly: true, sameSite: "Lax" },
    { name: "toranj_csrf", value: "fixture-csrf", domain: "127.0.0.1", path: "/", sameSite: "Lax" },
  ]);
}

const marker = (page: Page, name: string) => `${name}-${page.viewportSize()?.width ?? 0}`;

async function attempts(page: Page, description: string) {
  const response = await page.request.get(`${mockOrigin}/__fixtures/inquiry-attempts?description=${encodeURIComponent(description)}`);
  return ((await response.json()) as { attempts: number }).attempts;
}

const choices = [
  { type: "product", title: "استعلام محصول", hasOptional: true },
  { type: "injection", title: "خدمات تزریق پلاستیک", hasOptional: true },
  { type: "material", title: "تأمین مواد اولیه", hasOptional: true },
  { type: "contact", title: "تماس عمومی", hasOptional: false },
] as const;

for (const theme of themes) {
  test(`the chooser offers four named links, one heading and no overflow in ${theme}`, async ({ page }) => {
    const problems = watchRuntime(page);
    await signInCustomer(page);
    await openThemed(page, "/inquiry", theme);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1, name: "چه نوع درخواستی دارید؟", exact: true })).toBeVisible();
    for (const choice of choices) {
      const link = page.getByRole("link", { name: choice.title, exact: true });
      await expect(link).toHaveAttribute("href", `/inquiry/${choice.type}`);
      const card = link.locator("xpath=ancestor::*[contains(@class,'astryx-card')][1]");
      const box = (await card.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
    }
    await expectNoHorizontalOverflow(page, `/inquiry (${theme})`);
    expect(await seriousAxeViolations(page), `/inquiry axe (${theme})`).toEqual([]);
    expect(problems()).toEqual([]);
  });
}

test("the chooser is reachable by keyboard in order and a card click opens its form", async ({ page }) => {
  await signInCustomer(page);
  await openThemed(page, "/inquiry", "light");
  const reached: string[] = [];
  for (let press = 0; press < 40 && reached.length < 4; press += 1) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const element = document.activeElement as HTMLAnchorElement | null;
      if (!element || element.tagName !== "A" || !element.closest("main section")) return null;
      const outline = getComputedStyle(element.closest("[class*='astryx-card']") ?? element);
      return { href: element.getAttribute("href"), ring: outline.outlineStyle !== "none" && parseFloat(outline.outlineWidth) > 0 };
    });
    if (info?.href?.startsWith("/inquiry/")) {
      expect(info.ring, "the focused card shows a visible ring").toBe(true);
      reached.push(info.href);
    }
  }
  expect(reached).toEqual(choices.map((choice) => `/inquiry/${choice.type}`));
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/inquiry\/contact$/);
  await page.goBack();
  const card = page.getByRole("link", { name: "خدمات تزریق پلاستیک", exact: true }).locator("xpath=ancestor::*[contains(@class,'astryx-card')][1]");
  await card.click({ position: { x: 24, y: 24 } });
  await expect(page).toHaveURL(/\/inquiry\/injection$/);
});

// The material form lists materials through the public API, whose first page the mock answers with the
// designed 503 of the /materials error fixture, so the browser covers the other three forms; the material
// form is covered by unit/component tests.
for (const choice of choices.filter((entry) => entry.type !== "material")) {
  test(`${choice.type}: the single-page form renders essential fields, back link, and immediate submit in both themes`, async ({ page }) => {
    const problems = watchRuntime(page);
    await signInCustomer(page);
    for (const theme of themes) {
      await openThemed(page, `/inquiry/${choice.type}`, theme);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.getByRole("link", { name: "بازگشت به انتخاب نوع درخواست" }).or(page.getByRole("button", { name: "بازگشت به انتخاب نوع درخواست" }))).toHaveAttribute("href", "/inquiry");
      await expect(page.getByRole("list", { name: "مراحل فرم درخواست" })).toHaveCount(0);
      await expect(page.getByRole("button", { name: "مرحله بعد" })).toHaveCount(0);
      await expect(page.getByRole("button", { name: "ثبت درخواست" })).toBeEnabled();
      if (choice.hasOptional) {
        await expect(page.locator("details").filter({ hasText: "اطلاعات تکمیلی (اختیاری)" })).toHaveCount(1);
      } else {
        await expect(page.locator("details").filter({ hasText: "اطلاعات تکمیلی (اختیاری)" })).toHaveCount(0);
      }
      await expectNoHorizontalOverflow(page, `/inquiry/${choice.type} (${theme})`);
      expect(await seriousAxeViolations(page), `/inquiry/${choice.type} axe (${theme})`).toEqual([]);
    }
    expect(problems()).toEqual([]);
  });
}

test("required injection fields focus when missing, moldStatus offers plain-language default, and optional details expand cleanly", async ({ page }) => {
  await signInCustomer(page);
  await openThemed(page, "/inquiry/injection", "light");
  const moldSelect = page.getByLabel("وضعیت قالب");
  await expect(moldSelect).toHaveValue("");
  await moldSelect.selectOption("قالب آماده دارم");
  await page.getByRole("button", { name: "ثبت درخواست" }).click();
  await expect(page.getByLabel("شرح قطعه")).toBeFocused();
  await expect(moldSelect).toHaveValue("قالب آماده دارم");
  await page.getByLabel("شرح قطعه").fill("قطعه آزمون با توضیحات کافی");
  const details = page.locator("details").filter({ hasText: "اطلاعات تکمیلی (اختیاری)" });
  await details.locator("summary").click();
  await expect(page.getByLabel("ماده در صورت اطلاع")).toBeVisible();
  await expect(page.getByLabel("شهر یا محل تحویل")).toBeVisible();
});

test("the single-page product form can be completed and submitted with the keyboard alone", async ({ page }) => {
  await signInCustomer(page);
  await openThemed(page, "/inquiry/product", "light");
  await page.getByLabel("دسته‌بندی محصول (اختیاری)").focus();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("محصول *", { exact: true })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByLabel("محصول *", { exact: true })).toHaveValue("product-1");
  await page.keyboard.press("Tab");
  await page.keyboard.type("100");
  await page.keyboard.press("Tab");
  await page.keyboard.type("درخواست آزمون با کیبورد");
  await page.getByRole("button", { name: "ثبت درخواست" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/account\/inquiries\/inquiry-1\?created=1$/);
  await expect(page.getByText("TRJ-AB23CD").first()).toBeVisible();
});

test("selecting an empty product category shows neutral guidance without falling back to all products", async ({ page }) => {
  await signInCustomer(page);
  for (const theme of themes) {
    await openThemed(page, "/inquiry/product", theme);
    await page.getByLabel("دسته‌بندی محصول (اختیاری)").selectOption("category-empty");
    const productSelect = page.getByLabel("محصول *", { exact: true });
    await expect(productSelect).toBeDisabled();
    await expect(productSelect).toHaveValue("");
    await expect(productSelect.locator("option")).toHaveText(["— محصولی منتشر نشده —"]);
    await expect(page.getByText(/در این دسته‌بندی هنوز محصول منتشرشده‌ای وجود ندارد/)).toBeVisible();
    await expect(page.getByRole("button", { name: "ثبت درخواست" })).toBeDisabled();
    await expectNoHorizontalOverflow(page, `/inquiry/product empty category (${theme})`);
    expect(await seriousAxeViolations(page), `/inquiry/product empty category axe (${theme})`).toEqual([]);
  }
});

test("a submission in progress disables the action and is sent once", async ({ page }) => {
  test.setTimeout(60_000);
  await signInCustomer(page);
  await openThemed(page, "/inquiry/product", "light");
  const description = marker(page, "FIXTURE_SLOW");
  await page.getByLabel("محصول *", { exact: true }).selectOption("product-1");
  await page.getByLabel("تعداد یا مقدار تقریبی (اختیاری)").fill("100");
  await page.getByLabel("توضیحات (اختیاری)").fill(description);
  const submit = page.getByRole("button", { name: /ثبت درخواست|در حال ثبت/ });
  await submit.click();
  await expect(submit).toBeDisabled();
  await expect(submit).toContainText("در حال ثبت");
  await submit.click({ force: true, trial: false }).catch(() => undefined);
  await expect(page).toHaveURL(/\/account\/inquiries\/inquiry-1\?created=1$/);
  expect(await attempts(page, description)).toBe(1);
});

for (const [code, message, label] of [
  ["FIXTURE_INVALID", "اطلاعات فرم کامل یا معتبر نیست. لطفاً فیلدهای ضروری را بررسی کنید.", "validation failure (400)"],
  ["FIXTURE_UNAVAILABLE", "ثبت درخواست فعلاً ممکن نیست. کمی بعد دوباره تلاش کنید.", "unavailable service (503)"],
  ["FIXTURE_DUPLICATE", "درخواست مشابهی اخیراً ثبت شده است.", "recent duplicate (409)"],
  ["FIXTURE_RATE_LIMIT", "تعداد درخواست‌ها بیش از حد مجاز است.", "rate limit (429)"],
] as const) {
  test(`a ${label} shows one accessible message, preserves inputs, re-enables submit and is not retried`, async ({ page }) => {
    test.setTimeout(60_000);
    await signInCustomer(page);
    await openThemed(page, "/inquiry/product", "dark");
    const description = marker(page, code);
    await page.getByLabel("محصول *", { exact: true }).selectOption("product-1");
    await page.getByLabel("تعداد یا مقدار تقریبی (اختیاری)").fill("100");
    await page.getByLabel("توضیحات (اختیاری)").fill(description);
    await page.getByRole("button", { name: "ثبت درخواست" }).click();
    const alert = page.locator("main").getByRole("alert", { name: "خطا" });
    await expect(alert).toContainText(message);
    await expect(alert).not.toContainText(/503|400|409|429|سرور|stack|Bad request|Service unavailable/i);
    if (code === "FIXTURE_DUPLICATE") {
      await expect(alert).toContainText("TRJ-AB23CD");
      await expect(alert.getByRole("link", { name: "مشاهده درخواست ثبت‌شده" })).toHaveAttribute(
        "href",
        "/account/inquiries/inquiry-1",
      );
    }
    await expect(page.getByRole("button", { name: "ثبت درخواست" })).toBeEnabled();
    await expect(page).toHaveURL(/\/inquiry\/product$/);
    expect(await attempts(page, description)).toBe(1);
    await page.waitForTimeout(1500);
    expect(await attempts(page, description)).toBe(1);
    expect(await seriousAxeViolations(page)).toEqual([]);
    await expectNoHorizontalOverflow(page, `inquiry ${label}`);
    await expect(page.getByLabel("توضیحات (اختیاری)")).toHaveValue(description);
    await expect(page.getByLabel("تعداد یا مقدار تقریبی (اختیاری)")).toHaveValue("100");
    await expect(page.getByLabel("محصول *", { exact: true })).toHaveValue("product-1");
  });
}

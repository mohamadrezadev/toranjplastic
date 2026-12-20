import { expect, test, type Page } from "@playwright/test";

async function expectVisibleActionsNotToOverlap(page: Page) {
  const overlaps = await page.locator("a:visible, button:visible, [role='button']:visible").evaluateAll((elements) => {
    const visible = elements.map((element) => ({
      element,
      label: element.getAttribute("aria-label") || element.textContent?.trim() || element.tagName,
      rect: element.getBoundingClientRect(),
    })).filter(({ rect }) => rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth);

    const collisions: Array<{ first: string; second: string; horizontal: number; vertical: number }> = [];
    for (let firstIndex = 0; firstIndex < visible.length; firstIndex += 1) {
      for (let secondIndex = firstIndex + 1; secondIndex < visible.length; secondIndex += 1) {
        const first = visible[firstIndex];
        const second = visible[secondIndex];
        if (first.element.contains(second.element) || second.element.contains(first.element)) continue;
        const horizontal = Math.min(first.rect.right, second.rect.right) - Math.max(first.rect.left, second.rect.left);
        const vertical = Math.min(first.rect.bottom, second.rect.bottom) - Math.max(first.rect.top, second.rect.top);
        if (horizontal > 1 && vertical > 1) collisions.push({ first: first.label, second: second.label, horizontal: Math.round(horizontal), vertical: Math.round(vertical) });
      }
    }
    return collisions;
  });
  expect(overlaps).toEqual([]);
}

test("unauthenticated customer opening product inquiry preserves next query across login redirect", async ({ page }) => {
  await page.goto("/inquiry/product?slug=industrial-basket&category=industrial");
  await expect(page).toHaveURL(/\/auth\/login\?next=%2Finquiry%2Fproduct%3Fslug%3Dindustrial-basket%26category%3Dindustrial$/);
});

test("authenticated customer can submit and view a private single-page product inquiry", async ({ page }, testInfo) => {
  await page.context().addCookies([
    { name: "toranj_session", value: "customer-presentation", domain: "127.0.0.1", path: "/", httpOnly: true, sameSite: "Lax" },
    { name: "toranj_csrf", value: "fixture-csrf", domain: "127.0.0.1", path: "/", sameSite: "Lax" },
  ]);
  for (const theme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto("/inquiry/product");
    await expect(page).toHaveURL(/\/inquiry\/product$/);
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.getByRole("region", { name: "پیشرفت فرم درخواست" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "مرحله بعد" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "ثبت درخواست" })).toBeVisible();
    await expect(page.getByLabel("دسته‌بندی محصول (اختیاری)")).toBeVisible();
    await expect(page.getByLabel("محصول *", { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
    if (testInfo.project.name === "mobile-360" || testInfo.project.name === "mobile-390") {
      const undersizedTargets = await page.locator("a:visible, button:visible, input:visible, select:visible, textarea:visible").evaluateAll((elements) => elements
        .map((element) => {
          const rect = element.getBoundingClientRect();
          const boxHeight = element.tagName === "INPUT" && element.parentElement
            ? Math.max(rect.height, element.parentElement.getBoundingClientRect().height)
            : rect.height;
          return {
            label: element.getAttribute("aria-label") || element.textContent?.trim() || element.tagName,
            width: rect.width,
            height: boxHeight,
          };
        })
        .filter(({ width, height }) => width < 44 || height < 44)
        .map(({ label, width, height }) => ({ label, width: Math.round(width), height: Math.round(height) })));
      expect(undersizedTargets).toEqual([]);
      await expectVisibleActionsNotToOverlap(page);
      await page.screenshot({ path: testInfo.outputPath(`inquiry-form-${theme}.png`), fullPage: false });
      await page.evaluate(() => window.scrollTo(0, 0));
    }

    await page.getByLabel("دسته‌بندی محصول (اختیاری)").selectOption("category-1");
    await page.getByLabel("محصول *", { exact: true }).selectOption("product-1");
    await page.getByLabel("تعداد یا مقدار تقریبی (اختیاری)").fill("100");
    await page.getByLabel("توضیحات (اختیاری)").fill("درخواست آزمون");
    await page.locator("details").filter({ hasText: "اطلاعات تکمیلی (اختیاری)" }).locator("summary").click();
    await page.getByLabel("شهر یا محل تحویل").fill("تهران");
    if (testInfo.project.name === "mobile-360" || testInfo.project.name === "mobile-390") {
      await expectVisibleActionsNotToOverlap(page);
      await page.screenshot({ path: testInfo.outputPath(`inquiry-form-final-${theme}.png`), fullPage: false });
    }

    await page.getByRole("button", { name: "ثبت درخواست" }).click();
    await expect(page).toHaveURL(/\/account\/inquiries\/inquiry-1\?created=1$/, { timeout: 15_000 });
    await expect(page.getByRole("status", { name: "موفق" })).toContainText(/درخواست شما.*ثبت شد/);
    await expect(page.getByText("TRJ-AB23CD").first()).toBeVisible();
    await expect(page.getByText("ثبت‌شده", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "اطلاعات ثبت‌شده" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "گفتگو با کارشناس" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "تاریخچه وضعیت" })).toBeVisible();
    await page.getByLabel("پیام شما").fill("پاسخ آزمایشی مشتری");
    await page.getByRole("button", { name: "ارسال پیام" }).click();
    await expect(page).toHaveURL(/success=message/);
    await expect(page.getByRole("status", { name: "موفق" })).toContainText("پیام شما برای کارشناس ثبت شد");
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
    if (testInfo.project.name === "mobile-360" || testInfo.project.name === "mobile-390") await expectVisibleActionsNotToOverlap(page);
    if (testInfo.project.name === "desktop-1280") {
      const sidebar = page.getByRole("complementary", { name: "ناوبری پنل مشتری" }).last();
      const topBeforeScroll = await sidebar.evaluate((element) => element.getBoundingClientRect().top);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      const topAfterScroll = await sidebar.evaluate((element) => element.getBoundingClientRect().top);
      expect(topBeforeScroll).toBe(0);
      expect(topAfterScroll).toBe(0);
      await page.evaluate(() => window.scrollTo(0, 0));
    }
    await page.screenshot({ path: testInfo.outputPath(`inquiry-detail-${theme}.png`), fullPage: true });
  }
});

test("injection inquiry attachment previews filename/size, clears on ×, and keeps >=44px mobile touch targets", async ({ page }, testInfo) => {
  await page.context().addCookies([
    { name: "toranj_session", value: "customer-presentation", domain: "127.0.0.1", path: "/", httpOnly: true, sameSite: "Lax" },
    { name: "toranj_csrf", value: "fixture-csrf", domain: "127.0.0.1", path: "/", sameSite: "Lax" },
  ]);
  for (const theme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto("/inquiry/injection");
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await expect(page.locator('div[data-astryx-theme="neutral"]')).toHaveAttribute("data-theme", theme);
    const fileInput = page.locator('input[type="file"][name="attachment"]');
    await fileInput.setInputFiles({
      name: "mold-sample-drawing.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4\n% sample attachment\n%%EOF\n"),
    });
    await expect(page.getByText("mold-sample-drawing.pdf")).toBeVisible();
    await expect(page.getByText("(1 KB)")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
    if (testInfo.project.name === "mobile-360" || testInfo.project.name === "mobile-390") {
      const removeBox = (await page.getByRole("button", { name: "حذف فایل پیوست" }).boundingBox())!;
      expect(removeBox.width).toBeGreaterThanOrEqual(44);
      expect(removeBox.height).toBeGreaterThanOrEqual(44);
      const pickerBox = (await page.locator('label:has(input[name="attachment"])').boundingBox())!;
      expect(pickerBox.width).toBeGreaterThanOrEqual(44);
      expect(pickerBox.height).toBeGreaterThanOrEqual(44);
    }
    await page.getByRole("button", { name: "حذف فایل پیوست" }).click();
    await expect(page.getByText("mold-sample-drawing.pdf")).toHaveCount(0);
    expect(await fileInput.evaluate((el) => (el as HTMLInputElement).files?.length ?? 0)).toBe(0);
  }
});

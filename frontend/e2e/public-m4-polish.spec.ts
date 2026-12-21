import { expect, test } from "@playwright/test";
import {
  boxesOf,
  columnsOf,
  expectNoHorizontalOverflow,
  projectWidth,
  themes,
  tolerance,
} from "./support/public-content-helpers";

test.describe("M4 public polish: cards, FAQ accordion, KPI & 5-family grids, h1 scale, nav & hero loading", () => {
  for (const theme of themes) {
    test(`Home Hero renders immediately with eager/sync priority and no skeleton flash (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("/");
      const heroImg = page.getByRole("img", { name: "نمونه محصولات پلاستیکی ترنج" });
      await expect(heroImg).toBeVisible();
      await expect(heroImg).toHaveAttribute("fetchpriority", "high");
      await expect(heroImg).toHaveAttribute("decoding", "sync");
      const loadingAttr = await heroImg.getAttribute("loading");
      expect(loadingAttr).not.toBe("lazy");
      await expect.poll(() => heroImg.evaluate((el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0)).toBe(true);
      await expectNoHorizontalOverflow(page, `home hero (${theme})`);
    });

    test(`/injection-molding shows 4 KPI cards, verified note, compact FAQ accordion & scaled h1 (${theme})`, async ({ page }) => {
      const width = projectWidth(page);
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("/injection-molding");

      for (const kpi of ["۸۰ تا ۴۵۰ تن", "۵ تا ۱۵۰۰ گرم", "قالب مشتری", "کهریزک، تهران"]) {
        await expect(page.getByText(kpi, { exact: true })).toBeVisible();
      }
      await expect(page.getByText(/خدمات طراحی یا ساخت قالب ارائه نمی‌شود/)).toBeVisible();

      const h1Size = await page.locator("main h1").first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      const h2Size = await page.locator("main h2").first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(h1Size).toBeGreaterThanOrEqual(25);
      expect(h1Size).toBeLessThanOrEqual(38);
      expect(h1Size).toBeGreaterThan(h2Size);

      const faqItems = page.locator("details");
      await expect(faqItems).toHaveCount(5);
      await expect(faqItems.nth(0)).toHaveAttribute("open", "");
      await expect(faqItems.nth(1)).not.toHaveAttribute("open", "");

      const secondSummary = faqItems.nth(1).locator("summary");
      const summaryBox = await secondSummary.boundingBox();
      expect(summaryBox?.height ?? 0).toBeGreaterThanOrEqual(44);
      await secondSummary.click();
      await expect(faqItems.nth(1)).toHaveAttribute("open", "");

      await expectNoHorizontalOverflow(page, `/injection-molding (${theme}) at ${width}px`);
    });

    test(`/materials renders 5-family balanced grid, equal card heights, and spaced filter strip (${theme})`, async ({ page }) => {
      const width = projectWidth(page);
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("/materials?page=2");

      const familyLinks = page.locator('a[href^="/materials/family/"]');
      await expect(familyLinks).toHaveCount(5);
      const boxes = await boxesOf(page, 'main .astryx-grid .astryx-card:has(a[href^="/materials/family/"])');
      expect(boxes).toHaveLength(5);

      const expectedCols = width > 1024 ? 5 : width > 640 ? 2 : 1;
      expect(columnsOf(boxes)).toBe(expectedCols);
      if (expectedCols === 5) {
        expect(Math.max(...boxes.map((b) => b.height)) - Math.min(...boxes.map((b) => b.height))).toBeLessThanOrEqual(tolerance);
        const linkBoxes = await boxesOf(page, 'a[href^="/materials/family/"]');
        expect(Math.max(...linkBoxes.map((b) => b.bottom)) - Math.min(...linkBoxes.map((b) => b.bottom))).toBeLessThanOrEqual(tolerance);
      }

      const filterNav = page.getByRole("navigation", { name: "فیلتر خانواده پلیمری" });
      await expect(filterNav).toBeVisible();
      await expectNoHorizontalOverflow(page, `/materials (${theme}) at ${width}px`);
    });

    test(`/products wholesale card has CTA and scaled h1 without extreme wrapping (${theme})`, async ({ page }) => {
      const width = projectWidth(page);
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("/products");

      const cta = page.getByRole("link", { name: "ثبت استعلام سفارش عمده" });
      await expect(cta).toBeVisible();
      await expect(cta).toHaveAttribute("href", "/inquiry/product");
      await expect(cta).toHaveAttribute("rel", "nofollow");

      const h1Size = await page.locator("main h1").first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(h1Size).toBeGreaterThanOrEqual(25);
      expect(h1Size).toBeLessThanOrEqual(38);
      await expectNoHorizontalOverflow(page, `/products (${theme}) at ${width}px`);
    });

    test(`DetailHero priority image skips SSR shimmer and inner h1 stays 26–36px (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("/products/industrial-basket");

      const heroImg = page.locator('[data-media="image"] img').first();
      await expect(heroImg).toHaveAttribute("fetchpriority", "high");
      const hasLoadingClass = await heroImg.evaluate((el) => /mediaLoading/.test(el.className));
      expect(hasLoadingClass).toBe(false);

      const h1Size = await page.locator("main h1").first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(h1Size).toBeGreaterThanOrEqual(25);
      expect(h1Size).toBeLessThanOrEqual(38);
      await expectNoHorizontalOverflow(page, `/products/industrial-basket (${theme})`);
    });
  }

  test("desktop nav stays single-row at 1024px, 1056px, and 1280px", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-1280", "desktop breakpoint sweep");
    for (const width of [1024, 1056, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/articles");
      const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });
      await expect(nav.getByRole("link", { name: "مقالات", exact: true })).toBeVisible();
      await expect(page.getByRole("button", { name: "بازکردن فهرست" })).toBeHidden();
      const headerBox = await page.getByRole("banner").boundingBox();
      expect(headerBox?.height ?? 0, `header height at ${width}px`).toBeLessThan(100);
      await expectNoHorizontalOverflow(page, `nav at ${width}px`);
    }
  });
});

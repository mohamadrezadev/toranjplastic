import { expect, test, type Page } from "@playwright/test";
import { expectNoHorizontalOverflow, openThemed, seriousAxeViolations, themes, watchRuntime } from "./support/public-content-helpers";

/*
 * Issue #31 regression & proportionality verification across all 11 admin
 * table screens (7 AdminListPage routes + 4 standalone tables) at 1056px,
 * 1280px, 768px, 390px, and 360px in Light & Dark themes.
 */

async function signIn(page: Page) {
  await page.context().addCookies([
    { name: "toranj_session", value: "fixture-session", domain: "127.0.0.1", path: "/", httpOnly: true, sameSite: "Lax" },
    { name: "toranj_csrf", value: "fixture-csrf", domain: "127.0.0.1", path: "/", sameSite: "Lax" },
  ]);
}

const contentRoutes = [
  { path: "/admin/materials", tableName: "مواد اولیه", cols: 5 },
  { path: "/admin/products", tableName: "محصولات", cols: 6 },
  { path: "/admin/media", tableName: "کتابخانه رسانه", cols: 6 },
  { path: "/admin/services", tableName: "خدمات تزریق", cols: 5 },
  { path: "/admin/categories", tableName: "دسته‌بندی‌ها", cols: 5 },
  { path: "/admin/articles", tableName: "مقالات", cols: 5 },
  { path: "/admin/pages", tableName: "صفحات ثابت", cols: 5 },
] as const;

const standaloneRoutes = [
  {
    path: "/admin/inquiries",
    tableName: "فهرست استعلام‌ها",
    cardListLabel: "فهرست استعلام‌ها (کارت)",
    tableVisibleAt768: true,
    wideCol: 0,
    narrowCol: 2,
    expectedCols: 6,
  },
  {
    path: "/admin/users",
    tableName: "فهرست کاربران ثبت‌نام‌شده",
    cardListLabel: "فهرست کاربران (کارت)",
    tableVisibleAt768: false,
    wideCol: 2,
    narrowCol: 4,
    expectedCols: 7,
  },
  {
    path: "/admin/staff",
    tableName: "فهرست کاربران سازمانی",
    cardListLabel: "فهرست کاربران سازمانی (کارت)",
    tableVisibleAt768: false,
    wideCol: 0,
    narrowCol: 3,
    expectedCols: 6,
  },
  {
    path: "/admin/notifications",
    tableName: "تاریخچه ارسال پیامک",
    cardListLabel: "فهرست اعلان‌ها",
    tableVisibleAt768: false,
    wideCol: 0,
    narrowCol: 4,
    expectedCols: 7,
  },
] as const;

async function measureTableGeometry(page: Page, tableName: string) {
  return page.getByRole("table", { name: tableName }).evaluate((table) => {
    const scrollWrapper = table.closest(".astryx-table-scroll-wrapper") as HTMLElement | null;
    const parentWrap = scrollWrapper?.parentElement as HTMLElement | null;
    const headers = [...table.querySelectorAll("thead th")].map((th) => th.getBoundingClientRect().width);
    const headerOverflows = [...table.querySelectorAll("thead th")].map((th) => ({
      text: (th.textContent ?? "").trim(),
      scrollWidth: th.scrollWidth,
      clientWidth: th.clientWidth,
    }));
    const firstRowHeight = table.querySelector("tbody tr")?.getBoundingClientRect().height ?? 0;
    const parentRect = parentWrap?.getBoundingClientRect();
    const firstThRect = table.querySelector("thead th")?.getBoundingClientRect();
    const lastCellRect = table.querySelector("tbody tr:last-child td")?.getBoundingClientRect();
    const scrollWrapperStyle = scrollWrapper ? getComputedStyle(scrollWrapper) : null;
    return {
      tableScrollWidth: Math.round(table.scrollWidth),
      scrollWrapperClientWidth: scrollWrapper ? Math.round(scrollWrapper.clientWidth) : Math.round(table.clientWidth),
      scrollWrapperScrollWidth: scrollWrapper ? Math.round(scrollWrapper.scrollWidth) : Math.round(table.scrollWidth),
      scrollWrapperMarginTop: scrollWrapperStyle?.marginTop ?? "0px",
      scrollWrapperMarginBottom: scrollWrapperStyle?.marginBottom ?? "0px",
      parentClientWidth: parentWrap ? Math.round(parentWrap.clientWidth) : Math.round(table.clientWidth),
      parentScrollWidth: parentWrap ? Math.round(parentWrap.scrollWidth) : Math.round(table.scrollWidth),
      parentClientHeight: parentWrap ? Math.round(parentWrap.clientHeight) : 0,
      parentScrollHeight: parentWrap ? Math.round(parentWrap.scrollHeight) : 0,
      parentTop: parentRect ? Math.round(parentRect.top) : 0,
      parentBottom: parentRect ? Math.round(parentRect.bottom) : 0,
      firstThTop: firstThRect ? Math.round(firstThRect.top) : 0,
      lastCellBottom: lastCellRect ? Math.round(lastCellRect.bottom) : 0,
      parentOverflowX: parentWrap ? getComputedStyle(parentWrap).overflowX : "",
      parentOverflowY: parentWrap ? getComputedStyle(parentWrap).overflowY : "",
      headers: headers.map((w) => Math.round(w)),
      headerOverflows,
      firstRowHeight: Math.round(firstRowHeight),
    };
  });
}

for (const theme of themes) {
  test(`all 7 AdminListPage tables have zero container overflow at 1056px and 1280px (${theme})`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-1280", "desktop 1056px/1280px table geometry runs on desktop project");
    test.setTimeout(120_000);
    const problems = watchRuntime(page);
    await signIn(page);

    for (const width of [1056, 1280] as const) {
      await page.setViewportSize({ width, height: 800 });
      for (const route of contentRoutes) {
        await openThemed(page, route.path, theme);
        const geo = await measureTableGeometry(page, route.tableName);
        expect(geo.headers, `${route.path} @${width} col count`).toHaveLength(route.cols);
        expect(
          geo.tableScrollWidth,
          `${route.path} @${width} table scrollWidth (${geo.tableScrollWidth}) <= parent clientWidth (${geo.parentClientWidth})`,
        ).toBeLessThanOrEqual(geo.parentClientWidth + 1);
        expect(geo.scrollWrapperMarginTop, `${route.path} @${width} zero block-start bleed`).toBe("0px");
        expect(geo.scrollWrapperMarginBottom, `${route.path} @${width} zero block-end bleed`).toBe("0px");
        expect(
          geo.parentScrollHeight,
          `${route.path} @${width} no vertical clipping/bleed (${geo.parentScrollHeight} <= ${geo.parentClientHeight})`,
        ).toBeLessThanOrEqual(geo.parentClientHeight + 1);
        expect(
          geo.firstThTop,
          `${route.path} @${width} thead top (${geo.firstThTop}) inside container top (${geo.parentTop})`,
        ).toBeGreaterThanOrEqual(geo.parentTop - 1);
        expect(
          geo.lastCellBottom,
          `${route.path} @${width} last row bottom (${geo.lastCellBottom}) inside container bottom (${geo.parentBottom})`,
        ).toBeLessThanOrEqual(geo.parentBottom + 1);
        expect(
          geo.parentScrollWidth,
          `${route.path} @${width} wrapper scrollWidth (${geo.parentScrollWidth}) <= clientWidth (${geo.parentClientWidth})`,
        ).toBeLessThanOrEqual(geo.parentClientWidth + 1);
        expect(Math.max(...geo.headers) - Math.min(...geo.headers), `${route.path} @${width} proportional widths`).toBeGreaterThan(20);
        for (const h of geo.headerOverflows) {
          expect(h.scrollWidth, `${route.path} @${width} header "${h.text}" must not clip`).toBeLessThanOrEqual(h.clientWidth + 1);
        }
        await expectNoHorizontalOverflow(page, `${route.path} @${width} (${theme})`);
      }
    }
    expect(problems()).toEqual([]);
  });

  test(`all 4 standalone admin tables have proportional widths and zero overflow at 1056px and 1280px (${theme})`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-1280", "desktop 1056px/1280px table geometry runs on desktop project");
    test.setTimeout(120_000);
    const problems = watchRuntime(page);
    await signIn(page);

    for (const width of [1056, 1280] as const) {
      await page.setViewportSize({ width, height: 800 });
      for (const route of standaloneRoutes) {
        await openThemed(page, route.path, theme);
        const geo = await measureTableGeometry(page, route.tableName);
        expect(geo.headers, `${route.path} @${width} col count`).toHaveLength(route.expectedCols);
        expect(
          geo.headers[route.wideCol],
          `${route.path} @${width} wide col (${geo.headers[route.wideCol]}) > narrow col (${geo.headers[route.narrowCol]})`,
        ).toBeGreaterThan(geo.headers[route.narrowCol] + 25);
        expect(
          geo.tableScrollWidth,
          `${route.path} @${width} table scrollWidth (${geo.tableScrollWidth}) <= parent clientWidth (${geo.parentClientWidth})`,
        ).toBeLessThanOrEqual(geo.parentClientWidth + 1);
        expect(geo.scrollWrapperMarginTop, `${route.path} @${width} zero block-start bleed`).toBe("0px");
        expect(geo.scrollWrapperMarginBottom, `${route.path} @${width} zero block-end bleed`).toBe("0px");
        expect(
          geo.parentScrollHeight,
          `${route.path} @${width} no vertical clipping/bleed (${geo.parentScrollHeight} <= ${geo.parentClientHeight})`,
        ).toBeLessThanOrEqual(geo.parentClientHeight + 1);
        expect(
          geo.firstThTop,
          `${route.path} @${width} thead top (${geo.firstThTop}) inside container top (${geo.parentTop})`,
        ).toBeGreaterThanOrEqual(geo.parentTop - 1);
        expect(
          geo.lastCellBottom,
          `${route.path} @${width} last row bottom (${geo.lastCellBottom}) inside container bottom (${geo.parentBottom})`,
        ).toBeLessThanOrEqual(geo.parentBottom + 1);
        for (const h of geo.headerOverflows) {
          expect(h.scrollWidth, `${route.path} @${width} header "${h.text}" must not clip`).toBeLessThanOrEqual(h.clientWidth + 1);
        }
        if (route.path === "/admin/inquiries") {
          expect(geo.firstRowHeight, `inquiries @${width} compact row height (${geo.firstRowHeight}px)`).toBeLessThanOrEqual(95);
        }
        await expectNoHorizontalOverflow(page, `${route.path} @${width} (${theme})`);
        expect(await seriousAxeViolations(page), `${route.path} @${width} axe (${theme})`).toEqual([]);
      }
    }
    expect(problems()).toEqual([]);
  });
}

test("all 7 AdminListPage tables keep clean scroll or fit at mobile/tablet without nested vertical scrollbars", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "desktop-1280", "mobile/tablet coverage runs on 360/390/768 projects");
  test.setTimeout(120_000);
  const width = page.viewportSize()?.width ?? 360;
  await signIn(page);

  for (const route of contentRoutes) {
    await openThemed(page, route.path, "light");
    const geo = await measureTableGeometry(page, route.tableName);
    await expectNoHorizontalOverflow(page, `${route.path} @${width}`);
    if (width <= 640) {
      expect(geo.parentOverflowX, `${route.path} @${width} overflowX`).toBe("auto");
      expect(geo.parentOverflowY, `${route.path} @${width} overflowY`).toBe("hidden");
      expect(geo.parentScrollHeight, `${route.path} @${width} no vertical scroll inside .tableWrap`).toBeLessThanOrEqual(geo.parentClientHeight + 2);
    } else {
      expect(geo.tableScrollWidth, `${route.path} @${width} tablet zero overflow`).toBeLessThanOrEqual(geo.parentClientWidth + 1);
    }
  }
});

test("all 4 standalone tables render clean cards or proportional table on mobile/tablet without overflow", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "desktop-1280", "mobile/tablet coverage runs on 360/390/768 projects");
  test.setTimeout(90_000);
  const width = page.viewportSize()?.width ?? 360;
  await signIn(page);

  for (const route of standaloneRoutes) {
    await openThemed(page, route.path, "dark");
    if (width === 768 && route.tableVisibleAt768) {
      const geo = await measureTableGeometry(page, route.tableName);
      expect(geo.headers[route.wideCol]).toBeGreaterThan(geo.headers[route.narrowCol] + 25);
      expect(geo.tableScrollWidth).toBeLessThanOrEqual(geo.parentClientWidth + 1);
    } else {
      await expect(page.getByRole("table", { name: route.tableName })).toBeHidden();
      if (route.cardListLabel) {
        await expect(page.getByRole("list", { name: route.cardListLabel })).toBeVisible();
      }
    }
    await expectNoHorizontalOverflow(page, `${route.path} @${width} (dark)`);
  }
});

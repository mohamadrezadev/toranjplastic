import { describe, expect, it, vi } from "vitest";
import { INDEXNOW_DEFAULT_KEY, filterIndexNowUrls, submitIndexNow } from "./indexnow";
import { absoluteUrl, siteOrigin } from "./site";

describe("indexnow", () => {
  it("filters out sitemap and private paths", () => {
    const urls = filterIndexNowUrls([
      "/articles",
      "/sitemap.xml",
      "/articles/hdpe-injection-blow-molding-grades-guide",
      "/admin/articles",
      "/inquiry/injection",
      "/account",
      "/api/revalidate",
    ]);

    expect(urls).toEqual([
      absoluteUrl("/articles"),
      absoluteUrl("/articles/hdpe-injection-blow-molding-grades-guide"),
    ]);
  });

  it("posts filtered URLs to api.indexnow.org and never throws on failure", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
    const res = await submitIndexNow(
      ["/articles", "/sitemap.xml", "/articles/test-slug"],
      fetchMock as unknown as typeof fetch,
    );

    const host = new URL(siteOrigin).host;
    expect(res).toEqual({ submitted: 2, ok: true });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.indexnow.org/indexnow",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          host,
          key: INDEXNOW_DEFAULT_KEY,
          keyLocation: absoluteUrl(`/${INDEXNOW_DEFAULT_KEY}.txt`),
          urlList: [
            absoluteUrl("/articles"),
            absoluteUrl("/articles/test-slug"),
          ],
        }),
      }),
    );

    const failingFetch = vi.fn().mockRejectedValue(new Error("network down"));
    const failRes = await submitIndexNow(["/articles"], failingFetch as unknown as typeof fetch);
    expect(failRes).toEqual({ submitted: 1, ok: false });
  });
});

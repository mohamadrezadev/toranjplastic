import { describe, expect, it } from "vitest";
import { gregorianToJalaliString, jalaliStringToGregorianIso, toGregorian, toJalali } from "./jalali";

describe("jalali date conversion", () => {
  it("converts known Gregorian and Jalali dates accurately in both directions", () => {
    expect(toJalali(2026, 3, 21)).toEqual({ jy: 1405, jm: 1, jd: 1 });
    expect(toGregorian(1405, 1, 1)).toEqual({ gy: 2026, gm: 3, gd: 21 });

    expect(gregorianToJalaliString("2026-11-29")).toBe("1405/09/08");
    expect(jalaliStringToGregorianIso("1405/09/08")).toBe("2026-11-29");
    expect(jalaliStringToGregorianIso("۱۴۰۵/۰۹/۰۸")).toBe("2026-11-29");
  });

  it("rejects out-of-range Jalali dates including non-leap Esfand 30", () => {
    expect(jalaliStringToGregorianIso("1405/12/30")).toBeNull();
    expect(jalaliStringToGregorianIso("1403/12/30")).toBe("2025-03-20");
    expect(jalaliStringToGregorianIso("1405/13/01")).toBeNull();
  });
});

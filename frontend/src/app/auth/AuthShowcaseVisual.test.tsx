// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthShowcaseVisual } from "./AuthShowcaseVisual";

function createCanvasContextMock() {
  return {
    clearRect: vi.fn(),
    setTransform: vi.fn(),
    createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
  } as unknown as CanvasRenderingContext2D;
}

describe("AuthShowcaseVisual", () => {
  const originalMatchMedia = window.matchMedia;
  const originalGetContext = HTMLCanvasElement.prototype.getContext;
  const originalRaf = window.requestAnimationFrame;
  const originalCancelRaf = window.cancelAnimationFrame;

  beforeEach(() => {
    document.documentElement.dataset.theme = "light";
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    window.requestAnimationFrame = originalRaf;
    window.cancelAnimationFrame = originalCancelRaf;
    vi.restoreAllMocks();
  });

  it("renders the 3-step frosted glass workflow card and draws 1 static frame without RAF when prefers-reduced-motion is active", () => {
    const ctx = createCanvasContextMock();
    HTMLCanvasElement.prototype.getContext = vi.fn(() => ctx) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    window.matchMedia = vi.fn().mockReturnValue({
      matches: true,
      media: "(prefers-reduced-motion: reduce)",
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
    const rafSpy = vi.fn(() => 1);
    window.requestAnimationFrame = rafSpy;

    render(
      <aside>
        <AuthShowcaseVisual />
      </aside>,
    );

    expect(screen.getByText("ثبت استعلام مشتری")).toBeInTheDocument();
    expect(screen.getByText("بررسی فنی و قیمت‌گذاری")).toBeInTheDocument();
    expect(screen.getByText("دریافت پیش‌فاکتور PDF اختصاصی")).toBeInTheDocument();
    expect(screen.getByText("TP-TRJ-LA7536")).toBeInTheDocument();
    expect(screen.getByText("A4 · PDF")).toBeInTheDocument();
    expect(rafSpy).not.toHaveBeenCalled();
    expect(ctx.arc).toHaveBeenCalled();
    expect(ctx.fill).toHaveBeenCalled();
  });

  it("runs and cleans up requestAnimationFrame when reduced motion is off", () => {
    const ctx = createCanvasContextMock();
    HTMLCanvasElement.prototype.getContext = vi.fn(() => ctx) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    window.matchMedia = vi.fn().mockReturnValue({
      matches: false,
      media: "(prefers-reduced-motion: reduce)",
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
    const rafSpy = vi.fn(() => 42);
    const cancelSpy = vi.fn();
    window.requestAnimationFrame = rafSpy;
    window.cancelAnimationFrame = cancelSpy;

    const { unmount } = render(
      <aside>
        <AuthShowcaseVisual />
      </aside>,
    );

    expect(rafSpy).toHaveBeenCalledTimes(1);
    unmount();
    expect(cancelSpy).toHaveBeenCalledWith(42);
  });
});

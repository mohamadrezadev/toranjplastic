import { afterEach, describe, expect, it, vi } from "vitest";
import { trackInquirySubmitEvent, trackPhoneClickEvent } from "./analytics";

describe("Umami conversion analytics", () => {
  afterEach(() => {
    delete window.umami;
  });

  it("emits PII-free phone_cta_click events with placement and channel only", () => {
    const track = vi.fn();
    window.umami = { track };

    trackPhoneClickEvent({ placement: "footer", channel: "sales" });
    expect(track).toHaveBeenCalledWith("phone_cta_click", {
      placement: "footer",
      channel: "sales",
    });

    trackPhoneClickEvent({ placement: "contact", channel: "support" });
    expect(track).toHaveBeenCalledWith("phone_cta_click", {
      placement: "contact",
      channel: "support",
    });
  });

  it("emits PII-free inquiry_form_submit events with kind only", () => {
    const track = vi.fn();
    window.umami = { track };

    trackInquirySubmitEvent({ kind: "injection" });
    expect(track).toHaveBeenCalledWith("inquiry_form_submit", { kind: "injection" });
  });

  it("remains a safe no-op when window.umami is missing or throws", () => {
    expect(() => trackPhoneClickEvent({ placement: "footer", channel: "sales" })).not.toThrow();
    window.umami = {
      track: () => {
        throw new Error("blocked");
      },
    };
    expect(() => trackInquirySubmitEvent({ kind: "material" })).not.toThrow();
  });
});

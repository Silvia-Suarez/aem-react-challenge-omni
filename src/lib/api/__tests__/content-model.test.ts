/**
 * @jest-environment node
 */

import {
  asString,
  normalizeContentModel,
} from "@/lib/api/content-model";

describe("asString", () => {
  it("trims and rejects empty or non-string values", () => {
    expect(asString("  hello  ")).toBe("hello");
    expect(asString("   ")).toBeNull();
    expect(asString("")).toBeNull();
    expect(asString(null)).toBeNull();
    expect(asString(42)).toBeNull();
  });
});

describe("normalizeContentModel", () => {
  it("unwraps a happy-path AEM payload into banner + labels", () => {
    const result = normalizeContentModel({
      contentFragment: {
        elements: {
          title: { value: "Rack up rewards on every order" },
          body: { value: "Reorder your favorites." },
          ctaLabel: { value: "See rewards" },
          ctaUrl: { value: "/rewards" },
        },
      },
      labels: {
        recentOrdersTitle: "Recent Orders",
        reorderButtonLabel: "Reorder",
        emptyStateMessage: "You haven't placed an order yet.",
        errorStateMessage: "We couldn't load your orders. Please try again.",
      },
    });

    expect(result).toEqual({
      banner: {
        title: "Rack up rewards on every order",
        body: "Reorder your favorites.",
        ctaLabel: "See rewards",
        ctaUrl: "/rewards",
      },
      labels: {
        recentOrdersTitle: "Recent Orders",
        reorderButtonLabel: "Reorder",
        emptyStateMessage: "You haven't placed an order yet.",
        errorStateMessage: "We couldn't load your orders. Please try again.",
      },
    });
  });

  it("maps missing or null fields to null banner values and default labels", () => {
    const result = normalizeContentModel({
      contentFragment: {
        elements: {
          title: { value: null },
          body: {},
        },
      },
    });

    expect(result.banner).toEqual({
      title: null,
      body: null,
      ctaLabel: null,
      ctaUrl: null,
    });
    expect(result.labels.recentOrdersTitle).toBe("Recent Orders");
    expect(result.labels.reorderButtonLabel).toBe("Reorder");
    expect(result.labels.emptyStateMessage).toBe(
      "You haven't placed an order yet.",
    );
    expect(result.labels.errorStateMessage).toBe(
      "We couldn't load your orders. Please try again.",
    );
  });

  it("treats whitespace-only or partial CTA fields as null", () => {
    const result = normalizeContentModel({
      contentFragment: {
        elements: {
          title: { value: "Promo" },
          body: { value: "Body" },
          ctaLabel: { value: "   " },
          ctaUrl: { value: "/rewards" },
        },
      },
    });

    expect(result.banner.ctaLabel).toBeNull();
    expect(result.banner.ctaUrl).toBe("/rewards");

    const labelOnly = normalizeContentModel({
      contentFragment: {
        elements: {
          ctaLabel: { value: "See rewards" },
        },
      },
    });
    expect(labelOnly.banner.ctaLabel).toBe("See rewards");
    expect(labelOnly.banner.ctaUrl).toBeNull();
  });

  it("throws on a completely invalid payload", () => {
    expect(() => normalizeContentModel(null)).toThrow("content_model_invalid");
    expect(() => normalizeContentModel("nope")).toThrow("content_model_invalid");
    expect(() => normalizeContentModel([])).toThrow("content_model_invalid");
  });
});

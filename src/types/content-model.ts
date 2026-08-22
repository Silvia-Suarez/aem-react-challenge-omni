/**
 * External AEM wire shape. Fields are `unknown` because we do not blindly
 * trust the API — validation happens in normalizeContentModel.
 */
export type RawContentModel = {
  contentFragment?: {
    elements?: {
      title?: { value?: unknown };
      body?: { value?: unknown };
      ctaLabel?: { value?: unknown };
      ctaUrl?: { value?: unknown };
    };
  };
  labels?: {
    recentOrdersTitle?: unknown;
    reorderButtonLabel?: unknown;
    emptyStateMessage?: unknown;
    errorStateMessage?: unknown;
  };
};

/** Internal promo banner contract for UI. */
export type PromoBannerContent = {
  title: string | null;
  body: string | null;
  ctaLabel: string | null;
  ctaUrl: string | null;
};

/** Internal UI labels (orders feature will reuse these). */
export type UiLabels = {
  recentOrdersTitle: string;
  reorderButtonLabel: string;
  emptyStateMessage: string;
  errorStateMessage: string;
};

export type NormalizedContentModel = {
  banner: PromoBannerContent;
  labels: UiLabels;
};

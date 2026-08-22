import type {
  NormalizedContentModel,
  PromoBannerContent,
  RawContentModel,
  UiLabels,
} from "@/types/content-model";

const DEFAULT_LABELS: UiLabels = {
  recentOrdersTitle: "Recent Orders",
  reorderButtonLabel: "Reorder",
  emptyStateMessage: "You haven't placed an order yet.",
  errorStateMessage: "We couldn't load your orders. Please try again.",
};

/** Accept only non-empty trimmed strings; everything else → null. */
export function asString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeBanner(raw: RawContentModel): PromoBannerContent {
  const elements = raw.contentFragment?.elements;
  return {
    title: asString(elements?.title?.value),
    body: asString(elements?.body?.value),
    ctaLabel: asString(elements?.ctaLabel?.value),
    ctaUrl: asString(elements?.ctaUrl?.value),
  };
}

function normalizeLabels(raw: RawContentModel): UiLabels {
  return {
    recentOrdersTitle:
      asString(raw.labels?.recentOrdersTitle) ?? DEFAULT_LABELS.recentOrdersTitle,
    reorderButtonLabel:
      asString(raw.labels?.reorderButtonLabel) ?? DEFAULT_LABELS.reorderButtonLabel,
    emptyStateMessage:
      asString(raw.labels?.emptyStateMessage) ?? DEFAULT_LABELS.emptyStateMessage,
    errorStateMessage:
      asString(raw.labels?.errorStateMessage) ?? DEFAULT_LABELS.errorStateMessage,
  };
}

/**
 * Boundary: Raw AEM JSON → NormalizedContentModel.
 * UI must never read contentFragment.elements.*.value.
 */
export function normalizeContentModel(raw: unknown): NormalizedContentModel {
  if (!isPlainObject(raw)) {
    throw new Error("content_model_invalid");
  }

  const typed = raw as RawContentModel;

  return {
    banner: normalizeBanner(typed),
    labels: normalizeLabels(typed),
  };
}

export async function fetchContentModel(): Promise<NormalizedContentModel> {
  const res = await fetch("/api/aem/content-model", { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`content_model_failed:${res.status}`);
  }
  const raw: unknown = await res.json();
  return normalizeContentModel(raw);
}

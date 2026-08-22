"use client";

import { useContentModel } from "./hooks/useContentModel";

export function PromoBanner() {
  const { data, isPending, isError } = useContentModel();

  if (isPending) {
    return (
      <div aria-busy="true" aria-live="polite" role="status">
        Loading promotion…
      </div>
    );
  }

  if (isError) {
    return (
      <div role="status">
        We couldn&apos;t load this promotion right now.
      </div>
    );
  }

  const banner = data?.banner;
  if (!banner || (banner.title === null && banner.body === null)) {
    return null;
  }

  const { ctaLabel, ctaUrl } = banner;
  const showCta = ctaLabel !== null && ctaUrl !== null;

  return (
    <aside
      aria-label="Promotion"
      style={{
        marginBottom: 24,
        padding: 16,
        border: "1px solid #ccc",
        borderRadius: 4,
      }}
    >
      {banner.title ? <h2 style={{ marginTop: 0 }}>{banner.title}</h2> : null}
      {banner.body ? <p>{banner.body}</p> : null}
      {showCta ? (
        <p style={{ marginBottom: 0 }}>
          <a href={ctaUrl}>{ctaLabel}</a>
        </p>
      ) : null}
    </aside>
  );
}

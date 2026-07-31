// Shape modeled loosely after an AEM Content Fragment exported via the
// headless GraphQL/JSON delivery API. Field names intentionally mirror
// what you'd see coming out of AEM (elements / value wrappers).

export const MOCK_CONTENT_MODEL = {
  contentFragment: {
    name: "guest-account-promo-banner",
    elements: {
      title: { value: "Rack up rewards on every order" },
      body: {
        value:
          "Reorder your favorites in one tap and earn points toward your next free footlong.",
      },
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
};

# Task: "Recent Orders & Reorder" widget

**Time box:** 4 hours. This is intentionally scoped to be tight — we care more
about the decisions you make than whether every checkbox is ticked. Use
whatever tools you normally use, including AI assistants. Document your
reasoning, not just your code.

## Context

You're adding a feature to the guest account area (`/account`): a widget
showing recent orders with a "Reorder" action, plus a promo banner whose copy
comes from AEM headless content.

## Requirements

1. Fetch and render the promo banner content from `GET /api/aem/content-model`.
2. Fetch the guest's order history from `GET /api/orders?page=N` and display
   it, most recent first.
3. Handle whatever you find in the data — including anything that looks
   malformed or undocumented. Use your judgment on how to degrade gracefully.
4. Implement "Reorder": clicking it should stage the order's items into an
   app-wide cart state, ready for checkout (checkout itself is out of scope).
5. Decide where each piece of state lives (server state vs. client/app
   state) and be ready to explain why.
6. Handle authentication: call `POST /api/auth/token` to get a session, and
   note that the access token expires quickly. Your data layer should survive
   that without breaking the UI (`POST /api/auth/refresh` is available).
7. Add tests for the parts you consider highest-risk — not for everything.
   Tell us what you chose not to test and why.
8. Keep an eye on accessibility and loading/error states — treat this like
   production code, not a prototype.

## Deliverables

- Your code, in this repo (a pull request or a zip of your working copy is fine)
- A short `ARCHITECTURE.md` (10–15 lines) covering:
  - Your state-management boundary (what's Redux Toolkit vs. React Query,
    and why)
  - How you handled the messy/unexpected data you found
  - One thing you'd do differently with more time

## Not evaluated

- Pixel-perfect visual design
- Full test coverage
- The checkout flow itself

## Endpoints available

| Method | Path | Notes |
|---|---|---|
| POST | `/api/auth/token` | Issues `{ accessToken, refreshToken, expiresIn }` |
| POST | `/api/auth/refresh` | Issues a fresh token pair |
| GET | `/api/aem/content-model` | Promo banner + UI labels |
| GET | `/api/orders?page=N` | Requires `Authorization: Bearer <accessToken>` |

Good luck — build it the way you'd want to hand it off to a teammate.

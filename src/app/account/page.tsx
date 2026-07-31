/**
 * TODO (candidate): build the "Recent Orders & Reorder" widget here.
 *
 * Available endpoints:
 *   POST /api/auth/token       -> { accessToken, refreshToken, expiresIn }
 *   POST /api/auth/refresh     -> { accessToken, refreshToken, expiresIn }
 *   GET  /api/aem/content-model -> promo banner + labels
 *   GET  /api/orders?page=N    -> { orders, page, pageSize, totalPages }
 *                                  (requires "Authorization: Bearer <token>")
 *
 * See TASK.md at the repo root for the full brief and constraints.
 * Restructure this file/folder however you'd structure it in production —
 * this is intentionally left minimal.
 */
export default function AccountPage() {
  return (
    <main style={{ padding: 24, fontFamily: "sans-serif" }}>
      <h1>Account</h1>
      <p>Build the widget here.</p>
    </main>
  );
}

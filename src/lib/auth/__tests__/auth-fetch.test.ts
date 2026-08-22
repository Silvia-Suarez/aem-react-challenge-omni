/**
 * @jest-environment node
 */
import { authFetch } from "../auth-fetch";
import {
  clearSession,
  __setSessionForTests,
  __getSessionForTests,
} from "../session";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("authFetch", () => {
  const fetchMock = jest.fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>();

  beforeEach(() => {
    clearSession();
    fetchMock.mockReset();
    global.fetch = fetchMock as typeof fetch;
    __setSessionForTests({
      accessToken: "access_valid",
      refreshToken: "refresh_valid",
      expiresAt: Date.now() + 60_000,
    });
  });

  afterEach(() => {
    clearSession();
  });

  it("attaches a Bearer access token to the request", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ ok: true }));

    const response = await authFetch("/api/orders?page=1");
    const body = await response.json();

    expect(body).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const init = fetchMock.mock.calls[0]?.[1];
    const headers = new Headers(init?.headers);
    expect(headers.get("Authorization")).toBe("Bearer access_valid");
  });

  it("refreshes and retries once after a 401", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ error: "token_expired" }, 401))
      .mockResolvedValueOnce(
        jsonResponse({
          accessToken: "access_refreshed",
          refreshToken: "refresh_refreshed",
          expiresIn: 90,
        }),
      )
      .mockResolvedValueOnce(jsonResponse({ orders: [] }));

    const response = await authFetch("/api/orders?page=1");
    const body = await response.json();

    expect(body).toEqual({ orders: [] });
    expect(fetchMock).toHaveBeenCalledTimes(3);

    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/orders?page=1");
    expect(fetchMock.mock.calls[1]?.[0]).toBe("/api/auth/refresh");
    expect(fetchMock.mock.calls[2]?.[0]).toBe("/api/orders?page=1");

    const retryHeaders = new Headers(fetchMock.mock.calls[2]?.[1]?.headers);
    expect(retryHeaders.get("Authorization")).toBe("Bearer access_refreshed");
  });

  it("clears the session and throws AuthError when refresh fails after 401", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ error: "token_expired" }, 401))
      .mockResolvedValueOnce(jsonResponse({ error: "refresh_failed" }, 500));

    await expect(authFetch("/api/orders?page=1")).rejects.toMatchObject({
      code: "refresh_failed",
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(__getSessionForTests()).toBeNull();
  });

  it("does not loop when the retried request is still 401", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ error: "token_expired" }, 401))
      .mockResolvedValueOnce(
        jsonResponse({
          accessToken: "access_refreshed",
          refreshToken: "refresh_refreshed",
          expiresIn: 90,
        }),
      )
      .mockResolvedValueOnce(jsonResponse({ error: "token_expired" }, 401));

    await expect(authFetch("/api/orders?page=1")).rejects.toMatchObject({
      code: "unauthorized",
    });

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(__getSessionForTests()).toBeNull();
  });
});

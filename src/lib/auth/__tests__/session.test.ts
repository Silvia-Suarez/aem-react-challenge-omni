/**
 * @jest-environment node
 */
import {
  clearSession,
  ensureSession,
  getAccessToken,
  refreshSession,
  __getSessionForTests,
  __setSessionForTests,
} from "../session";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function tokenPair(overrides?: Partial<{ accessToken: string; refreshToken: string; expiresIn: number }>) {
  return {
    accessToken: overrides?.accessToken ?? "access_1",
    refreshToken: overrides?.refreshToken ?? "refresh_1",
    expiresIn: overrides?.expiresIn ?? 90,
  };
}

describe("auth session", () => {
  const fetchMock = jest.fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>();

  beforeEach(() => {
    clearSession();
    fetchMock.mockReset();
    global.fetch = fetchMock as typeof fetch;
  });

  afterEach(() => {
    clearSession();
  });

  it("issues a token when the session is empty", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(tokenPair()));

    const token = await ensureSession();

    expect(token).toBe("access_1");
    expect(getAccessToken()).toBe("access_1");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith("/api/auth/token", { method: "POST" });
  });

  it("reuses a valid token without calling the network", async () => {
    __setSessionForTests({
      accessToken: "cached",
      refreshToken: "refresh_cached",
      expiresAt: Date.now() + 60_000,
    });

    const token = await ensureSession();

    expect(token).toBe("cached");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refreshes when the token is near expiry", async () => {
    __setSessionForTests({
      accessToken: "old",
      refreshToken: "refresh_old",
      expiresAt: Date.now() + 5_000,
    });
    fetchMock.mockResolvedValueOnce(
      jsonResponse(tokenPair({ accessToken: "new", refreshToken: "refresh_new" })),
    );

    const token = await ensureSession();

    expect(token).toBe("new");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith("/api/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: "refresh_old" }),
    });
  });

  it("shares one in-flight refresh across parallel callers", async () => {
    __setSessionForTests({
      accessToken: "old",
      refreshToken: "refresh_old",
      expiresAt: Date.now() + 5_000,
    });

    let resolveRefresh!: (value: Response) => void;
    const refreshPromise = new Promise<Response>((resolve) => {
      resolveRefresh = resolve;
    });
    fetchMock.mockReturnValueOnce(refreshPromise);

    const first = refreshSession();
    const second = refreshSession();

    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolveRefresh(
      jsonResponse(tokenPair({ accessToken: "shared", refreshToken: "refresh_shared" })),
    );

    await expect(Promise.all([first, second])).resolves.toEqual(["shared", "shared"]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("clears the session and throws AuthError when refresh fails", async () => {
    __setSessionForTests({
      accessToken: "old",
      refreshToken: "refresh_old",
      expiresAt: Date.now() + 5_000,
    });
    fetchMock.mockResolvedValueOnce(jsonResponse({ error: "boom" }, 500));

    await expect(refreshSession()).rejects.toMatchObject({ code: "refresh_failed" });
    expect(__getSessionForTests()).toBeNull();
    expect(getAccessToken()).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

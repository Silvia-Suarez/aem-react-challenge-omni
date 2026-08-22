import { AuthError, type Session, type TokenPair } from "./types";

const TOKEN_URL = "/api/auth/token";
const REFRESH_URL = "/api/auth/refresh";

/** Refresh when fewer than this many ms remain before expiry. */
const EXPIRY_SKEW_MS = 10_000;

let session: Session | null = null;
let refreshInFlight: Promise<string> | null = null;
let bootstrapInFlight: Promise<string> | null = null;

function applyTokenPair(pair: TokenPair): Session {
  const next: Session = {
    accessToken: pair.accessToken,
    refreshToken: pair.refreshToken,
    expiresAt: Date.now() + pair.expiresIn * 1000,
  };
  session = next;
  return next;
}

function isNearExpiry(current: Session): boolean {
  return current.expiresAt - Date.now() <= EXPIRY_SKEW_MS;
}

async function parseTokenPair(
  response: Response,
  failureCode: "token_failed" | "refresh_failed",
): Promise<TokenPair> {
  if (!response.ok) {
    throw new AuthError(
      failureCode,
      `Auth request failed with status ${response.status}`,
    );
  }

  const body = (await response.json()) as Partial<TokenPair>;
  if (
    typeof body.accessToken !== "string" ||
    typeof body.refreshToken !== "string" ||
    typeof body.expiresIn !== "number" ||
    !Number.isFinite(body.expiresIn) ||
    body.expiresIn <= 0
  ) {
    throw new AuthError(failureCode, "Invalid token response shape");
  }

  return {
    accessToken: body.accessToken,
    refreshToken: body.refreshToken,
    expiresIn: body.expiresIn,
  };
}

async function requestInitialToken(): Promise<string> {
  try {
    const response = await fetch(TOKEN_URL, { method: "POST" });
    const pair = await parseTokenPair(response, "token_failed");
    return applyTokenPair(pair).accessToken;
  } catch (error) {
    clearSession();
    if (error instanceof AuthError) throw error;
    throw new AuthError("token_failed", "Failed to obtain access token");
  }
}

async function requestRefresh(): Promise<string> {
  const current = session;
  if (!current?.refreshToken) {
    clearSession();
    throw new AuthError("refresh_failed", "No refresh token available");
  }

  try {
    const response = await fetch(REFRESH_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: current.refreshToken }),
    });
    const pair = await parseTokenPair(response, "refresh_failed");
    return applyTokenPair(pair).accessToken;
  } catch (error) {
    clearSession();
    if (error instanceof AuthError) throw error;
    throw new AuthError("refresh_failed", "Failed to refresh access token");
  }
}

/** Wipe in-memory tokens so the next ensureSession bootstraps via /token. */
export function clearSession(): void {
  session = null;
}

/** Current access token if a session exists; does not refresh or bootstrap. */
export function getAccessToken(): string | null {
  return session?.accessToken ?? null;
}

/**
 * Refresh the access token. Concurrent callers share one in-flight request.
 * On failure, clears the session and throws AuthError.
 */
export function refreshSession(): Promise<string> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = requestRefresh().finally(() => {
    refreshInFlight = null;
  });

  return refreshInFlight;
}

/**
 * Ensure a usable access token: bootstrap if missing, refresh if near expiry.
 */
export async function ensureSession(): Promise<string> {
  if (session && !isNearExpiry(session)) {
    return session.accessToken;
  }

  if (session && isNearExpiry(session)) {
    return refreshSession();
  }

  if (bootstrapInFlight) return bootstrapInFlight;

  bootstrapInFlight = requestInitialToken().finally(() => {
    bootstrapInFlight = null;
  });

  return bootstrapInFlight;
}

/** Test-only: seed or inspect session without going through the network. */
export function __setSessionForTests(next: Session | null): void {
  session = next;
  refreshInFlight = null;
  bootstrapInFlight = null;
}

export function __getSessionForTests(): Session | null {
  return session;
}

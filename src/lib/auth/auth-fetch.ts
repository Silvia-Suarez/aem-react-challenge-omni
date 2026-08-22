import { ensureSession, refreshSession, clearSession } from "./session";
import { AuthError } from "./types";

function withAuthorization(
  init: RequestInit | undefined,
  accessToken: string,
): RequestInit {
  const headers = new Headers(init?.headers);
  headers.set("Authorization", `Bearer ${accessToken}`);
  return { ...init, headers };
}

/**
 * Authenticated fetch: ensures a session, attaches Bearer, and on 401
 * refreshes once then retries the original request once.
 */
export async function authFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const accessToken = await ensureSession();
  const response = await fetch(input, withAuthorization(init, accessToken));

  if (response.status !== 401) {
    return response;
  }

  try {
    const refreshedToken = await refreshSession();
    const retry = await fetch(input, withAuthorization(init, refreshedToken));

    if (retry.status === 401) {
      clearSession();
      throw new AuthError(
        "unauthorized",
        "Request unauthorized after token refresh",
      );
    }

    return retry;
  } catch (error) {
    if (error instanceof AuthError) throw error;
    clearSession();
    throw new AuthError("refresh_failed", "Failed to refresh after 401");
  }
}

// Minimal mock of a Cognito-style access token. Not a real JWT — just enough
// structure (base64-encoded payload with an expiry) to force real expiry /
// refresh handling on the client without needing a real auth provider.

const TOKEN_TTL_SECONDS = 90;

export interface MockTokenPayload {
  sub: string;
  exp: number; // unix seconds
}

export function issueAccessToken(): { accessToken: string; refreshToken: string; expiresIn: number } {
  const payload: MockTokenPayload = {
    sub: "guest_001",
    exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
  };
  const accessToken = `mock.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.sig`;
  const refreshToken = `refresh_${Math.random().toString(36).slice(2)}`;
  return { accessToken, refreshToken, expiresIn: TOKEN_TTL_SECONDS };
}

export function decodeAccessToken(token: string | null): MockTokenPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "mock") return null;
  const payloadSegment = parts[1];
  if (!payloadSegment) return null;
  try {
    const json = Buffer.from(payloadSegment, "base64url").toString("utf-8");
    return JSON.parse(json) as MockTokenPayload;
  } catch {
    return null;
  }
}

export function isTokenValid(token: string | null): boolean {
  const payload = decodeAccessToken(token);
  if (!payload) return false;
  return payload.exp > Math.floor(Date.now() / 1000);
}

export function extractBearerToken(authHeader: string | null): string | null {
  if (!authHeader) return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match?.[1] ?? null;
}

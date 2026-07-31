import { NextResponse } from "next/server";
import { issueAccessToken } from "@/mocks/token";

// Accepts { refreshToken: string } and issues a new access token. The mock
// doesn't validate the refresh token's authenticity — that's not the point
// of this exercise. What matters is whether your client actually calls
// this before the 90s access token expiry, and handles the race condition
// where a request is in flight when the token expires.
export async function POST() {
  const { accessToken, refreshToken, expiresIn } = issueAccessToken();
  return NextResponse.json({ accessToken, refreshToken, expiresIn });
}

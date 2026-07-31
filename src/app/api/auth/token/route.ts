import { NextResponse } from "next/server";
import { issueAccessToken } from "@/mocks/token";

// Mocks a Cognito-style token issuance. No real credentials required —
// this is a test fixture, not a real auth flow.
export async function POST() {
  const { accessToken, refreshToken, expiresIn } = issueAccessToken();
  return NextResponse.json({ accessToken, refreshToken, expiresIn });
}

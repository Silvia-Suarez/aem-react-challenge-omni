export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
};

export type AuthErrorCode = "token_failed" | "refresh_failed" | "unauthorized";

export class AuthError extends Error {
  readonly code: AuthErrorCode;

  constructor(code: AuthErrorCode, message?: string) {
    super(message ?? code);
    this.name = "AuthError";
    this.code = code;
  }
}

export type Session = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
};

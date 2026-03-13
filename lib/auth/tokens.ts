import crypto from "crypto";

/**
 * Generates a secure random token and its expiry date.
 * @param expiresInHours - How many hours until the token expires (default: 24)
 */
export function generateVerificationToken(expiresInHours = 24): {
  token: string;
  expires: Date;
} {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + expiresInHours * 60 * 60 * 1000);
  return { token, expires };
}
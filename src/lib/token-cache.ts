// lib/token-cache.ts
import { authClient } from "./auth-client";

let cachedToken: string | null = null;
let expiresAt = 0;

export async function getAccessToken(): Promise<string> {
  const now = Date.now();
  if (cachedToken && now < expiresAt - 60_000) return cachedToken;

  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    cachedToken = null;
    throw new Error("Could not obtain access token — please sign in again");
  }

  cachedToken = data.token;
  expiresAt = now + 15 * 60 * 1000;
  return cachedToken;
}

export function clearAccessToken() {
  cachedToken = null;
  expiresAt = 0;
}

const SESSION_KEY = "admin_session_v1";
const SESSION_VALUE = "authenticated";

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** SHA-256 hex digest via Web Crypto — the plaintext password never appears in code. */
export async function hashPassword(password: string): Promise<string> {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return toHex(digest);
}

/**
 * Compare the SHA-256 hash of the entered password against
 * VITE_ADMIN_PASSWORD_HASH from .env. Returns false when the env var is unset.
 */
export async function verifyPassword(password: string): Promise<boolean> {
  const expected = (import.meta.env.VITE_ADMIN_PASSWORD_HASH ?? "").trim().toLowerCase();
  if (!expected) return false;
  const actual = await hashPassword(password);
  return actual === expected;
}

export function isAuthenticated(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === SESSION_VALUE;
  } catch {
    return false;
  }
}

export function login(): void {
  sessionStorage.setItem(SESSION_KEY, SESSION_VALUE);
}

export function logout(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

import { AFTER_LOGIN_PATH } from "@/lib/constants";

export function safeRedirect(
  raw: string | null | undefined,
  fallback: string = AFTER_LOGIN_PATH,
): string {
  if (
    !raw ||
    !raw.startsWith("/") ||
    raw.startsWith("//") ||
    raw.startsWith("/\\") ||
    raw.startsWith("/login") ||
    raw.startsWith("/register")
  ) {
    return fallback;
  }
  return raw;
}

// Adds query parameters to a path: withParams("/explore", { social: "google" })
export function withParams(path: string, params: Record<string, string>) {
  const url = new URL(path, "http://local");
  Object.entries(params).forEach(([key, value]) =>
    url.searchParams.set(key, value),
  );
  return url.pathname + url.search;
}

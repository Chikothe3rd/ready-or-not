/** Only paths inside this site. "@evil.com" or "//evil.com" would otherwise send people elsewhere. */
export function safeNextPath(next: string | null, fallback = "/dashboard"): string {
  if (!next) return fallback;
  try {
    const base = "https://inside.invalid";
    const url = new URL(next, base);
    return next.startsWith("/") && url.origin === base ? url.pathname + url.search : fallback;
  } catch {
    return fallback;
  }
}

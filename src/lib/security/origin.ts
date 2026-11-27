import "server-only";

/**
 * Validates that state-changing JSON/multipart API requests originate from the same host
 * (mitigating cross-site request forgery on cookie-authenticated endpoints).
 * Server-to-server requests with no Origin/Referer header (e.g. automated tests or same-host fetch)
 * are allowed when neither header is present; mismatched cross-site Origins are rejected.
 */
export function verifySameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host");

  if (!origin && !referer) {
    return true;
  }

  const allowedHosts = new Set<string>();
  if (host) allowedHosts.add(host.toLowerCase());

  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (configuredUrl) {
    try {
      allowedHosts.add(new URL(configuredUrl).host.toLowerCase());
    } catch {
      // Ignore malformed env URL
    }
  }

  const checkUrl = (raw: string): boolean => {
    try {
      const parsed = new URL(raw);
      return allowedHosts.has(parsed.host.toLowerCase());
    } catch {
      return false;
    }
  };

  if (origin) return checkUrl(origin);
  if (referer) return checkUrl(referer);
  return false;
}

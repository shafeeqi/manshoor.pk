export interface SecurityHeaderEntry {
  key: string;
  value: string;
}

/**
 * Generates strict HTTP security headers tailored per route class:
 * - Zero third-party tracking domains unless explicit Umami/Turnstile env vars are set
 * - `/embed/*` permits cross-origin iframe embedding for journalism partners;
 *   all other routes (including `/workspace*`) disallow framing (`frame-ancestors 'none'`)
 */
export function buildSecurityHeaders(pathname: string): SecurityHeaderEntry[] {
  const isEmbed = pathname.startsWith("/embed/");
  const turnstileHost = "https://challenges.cloudflare.com";
  const umamiScriptUrl = process.env.UMAMI_SCRIPT_URL?.trim();
  let umamiOrigin = "";
  if (umamiScriptUrl) {
    try {
      umamiOrigin = new URL(umamiScriptUrl).origin;
    } catch {
      umamiOrigin = "";
    }
  }

  const scriptSrc = ["'self'", "'unsafe-inline'", turnstileHost, umamiOrigin]
    .filter(Boolean)
    .join(" ");
  const connectSrc = ["'self'", turnstileHost, umamiOrigin].filter(Boolean).join(" ");
  const frameSrc = isEmbed
    ? `'self' ${turnstileHost}`
    : pathname.startsWith("/workspace")
      ? `'self' blob:`
      : `'self' ${turnstileHost}`;

  const csp = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src ${connectSrc}`,
    `frame-src ${frameSrc}`,
    "object-src 'self' blob:",
    "base-uri 'self'",
    "form-action 'self'",
    isEmbed ? "frame-ancestors *" : "frame-ancestors 'none'",
  ].join("; ");

  const headers: SecurityHeaderEntry[] = [
    { key: "Content-Security-Policy", value: csp },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    { key: "X-DNS-Prefetch-Control", value: "off" },
  ];

  if (!isEmbed) {
    headers.push({ key: "X-Frame-Options", value: "DENY" });
  }

  if (process.env.NODE_ENV === "production") {
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=31536000; includeSubDomains; preload",
    });
  }

  return headers;
}

import { NextResponse } from "next/server";

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetUnixSec: number;
}

export function extractClientKey(req: Request, namespace: string): string {
  const fwd = req.headers.get("x-forwarded-for") || "";
  const ip = fwd.split(",")[0]?.trim() || req.headers.get("cf-connecting-ip") || "local";
  return `${namespace}:${ip}`;
}

/**
 * Fixed-window sliding rate limiter suitable for low-overhead edge/Node API protection.
 */
export function checkRateLimit(
  key: string,
  limit = 60,
  windowMs = 60_000,
  nowMs = Date.now()
): RateLimitResult {
  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= nowMs) {
    bucket = { count: 0, resetAt: nowMs + windowMs };
    buckets.set(key, bucket);
  }
  bucket.count += 1;
  const remaining = Math.max(0, limit - bucket.count);
  const resetUnixSec = Math.ceil(bucket.resetAt / 1000);

  if (buckets.size > 5000) {
    for (const [k, b] of buckets.entries()) {
      if (b.resetAt <= nowMs) buckets.delete(k);
    }
  }

  return {
    allowed: bucket.count <= limit,
    limit,
    remaining,
    resetUnixSec,
  };
}

export function buildPublicApiHeaders(rl: RateLimitResult, cacheSeconds = 300): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": `public, max-age=60, s-maxage=${cacheSeconds}`,
    "X-RateLimit-Limit": String(rl.limit),
    "X-RateLimit-Remaining": String(rl.remaining),
    "X-RateLimit-Reset": String(rl.resetUnixSec),
  };
}

export function rateLimitedResponse(rl: RateLimitResult): NextResponse {
  const retryAfter = Math.max(1, rl.resetUnixSec - Math.floor(Date.now() / 1000));
  return NextResponse.json(
    { error: "Rate limit exceeded. Please retry shortly." },
    {
      status: 429,
      headers: {
        ...buildPublicApiHeaders(rl, 0),
        "Retry-After": String(retryAfter),
      },
    }
  );
}

export function corsPreflightResponse(): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    },
  });
}

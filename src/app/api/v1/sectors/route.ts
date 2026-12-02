import { NextResponse } from "next/server";
import { getSectorBreakdown } from "@/lib/ledger";
import {
  buildPublicApiHeaders,
  checkRateLimit,
  corsPreflightResponse,
  extractClientKey,
  rateLimitedResponse,
} from "@/lib/api/rate-limit";

export async function OPTIONS() {
  return corsPreflightResponse();
}

export async function GET(request: Request) {
  const rl = checkRateLimit(extractClientKey(request, "v1-sectors"), 90, 60_000);
  if (!rl.allowed) return rateLimitedResponse(rl);

  return NextResponse.json(
    {
      license: "CC BY 4.0 (placeholder)",
      sectors: getSectorBreakdown(),
    },
    { headers: buildPublicApiHeaders(rl, 300) }
  );
}

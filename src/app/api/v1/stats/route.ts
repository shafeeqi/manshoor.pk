import { NextResponse } from "next/server";
import { getAllLedgerPledges, getLedgerSummary, getSectorBreakdown } from "@/lib/ledger";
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
  const rl = checkRateLimit(extractClientKey(request, "v1-stats"), 90, 60_000);
  if (!rl.allowed) return rateLimitedResponse(rl);

  const all = getAllLedgerPledges();
  return NextResponse.json(
    {
      license: "CC BY 4.0 (placeholder)",
      generatedAt: new Date().toISOString(),
      overall: getLedgerSummary("all"),
      byGovernment: {
        federal: getLedgerSummary("federal"),
        kp: getLedgerSummary("kp"),
      },
      realCount: all.filter((p) => !p.isDemo).length,
      demoCount: all.filter((p) => p.isDemo).length,
      sectors: getSectorBreakdown(),
    },
    { headers: buildPublicApiHeaders(rl, 300) }
  );
}

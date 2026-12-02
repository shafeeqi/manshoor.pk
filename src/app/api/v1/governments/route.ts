import { NextResponse } from "next/server";
import { SEED_GOVERNMENTS, SEED_PARTIES } from "@/db/seed-data";
import { getLedgerSummary } from "@/lib/ledger";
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
  const rl = checkRateLimit(extractClientKey(request, "v1-governments"), 90, 60_000);
  if (!rl.allowed) return rateLimitedResponse(rl);

  const governments = SEED_GOVERNMENTS.map((g) => ({
    ...g,
    rulingParties: SEED_PARTIES.filter((p) =>
      (g.rulingPartyIds as readonly string[]).includes(p.id)
    ),
    summary:
      g.id === "federal" || g.id === "kp" ? getLedgerSummary(g.id) : null,
  }));

  return NextResponse.json(
    {
      license: "CC BY 4.0 (placeholder)",
      governments,
    },
    { headers: buildPublicApiHeaders(rl, 300) }
  );
}

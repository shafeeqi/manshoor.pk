import { NextResponse } from "next/server";
import { getGovernmentInfo, getPartyInfo, getPledgeByCode, getSectorInfo } from "@/lib/ledger";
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

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const rl = checkRateLimit(extractClientKey(request, "v1-pledge-detail"), 120, 60_000);
  if (!rl.allowed) return rateLimitedResponse(rl);

  const { code } = await context.params;
  const pledge = getPledgeByCode(code);
  const headers = buildPublicApiHeaders(rl, 300);

  if (!pledge) {
    return NextResponse.json({ error: "Pledge not found." }, { status: 404, headers });
  }

  return NextResponse.json(
    {
      license: "CC BY 4.0 (placeholder)",
      pledge,
      party: getPartyInfo(pledge.partyId),
      government: getGovernmentInfo(pledge.governmentId),
      sector: getSectorInfo(pledge.sectorId),
    },
    { headers }
  );
}

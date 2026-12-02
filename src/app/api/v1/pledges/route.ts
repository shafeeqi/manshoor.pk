import { NextResponse } from "next/server";
import { stringify } from "csv-stringify/sync";
import { filterAndSortPledges, getAllLedgerPledges } from "@/lib/ledger";
import {
  buildPublicApiHeaders,
  checkRateLimit,
  corsPreflightResponse,
  extractClientKey,
  rateLimitedResponse,
} from "@/lib/api/rate-limit";
import type { PublicStatus } from "@/lib/workflow";

export async function OPTIONS() {
  return corsPreflightResponse();
}

export async function GET(request: Request) {
  const rl = checkRateLimit(extractClientKey(request, "v1-pledges"), 90, 60_000);
  if (!rl.allowed) return rateLimitedResponse(rl);

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") === "csv" ? "csv" : "json";
  const gov = searchParams.get("government") ?? "all";
  const status = (searchParams.get("status") ?? "all") as PublicStatus | "all";
  const sector = searchParams.get("sector") ?? "all";
  const q = searchParams.get("q") ?? undefined;
  const limitParam = searchParams.get("limit");
  const offsetParam = searchParams.get("offset");

  const filtered = filterAndSortPledges(getAllLedgerPledges(), {
    government: gov as "all" | "federal" | "kp",
    status,
    sector,
    q,
  });

  const offset = Math.max(0, Number(offsetParam || 0) || 0);
  const limit = limitParam ? Math.min(500, Math.max(1, Number(limitParam) || 100)) : filtered.length;
  const pageItems = filtered.slice(offset, offset + limit);
  const headers = buildPublicApiHeaders(rl, 300);

  if (format === "csv") {
    const rows = pageItems.map((p) => ({
      code: p.code,
      manifesto_id: p.manifestoId,
      party_id: p.partyId,
      government_id: p.governmentId,
      sector_id: p.sectorId,
      page: p.page,
      public_status: p.publicStatus,
      measurable: p.measurable,
      deadline: p.deadlineText,
      quote_original: p.quoteOriginal,
      summary_en: p.summaryEn,
      summary_ur: p.summaryUr,
      evidence_count: p.evidence.length,
      last_reviewed_at: p.lastReviewedAt ?? "",
      is_demo: p.isDemo,
    }));
    const csv = "\uFEFF" + stringify(rows, { header: true });
    return new NextResponse(csv, {
      headers: {
        ...headers,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="manshoor-pledges.csv"',
      },
    });
  }

  return NextResponse.json(
    {
      license: "CC BY 4.0 (placeholder)",
      attribution: "The Enlight Lab — manshoor.pk",
      total: filtered.length,
      offset,
      limit,
      count: pageItems.length,
      pledges: pageItems,
    },
    { headers }
  );
}

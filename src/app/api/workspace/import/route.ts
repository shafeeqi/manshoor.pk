import { NextResponse, type NextRequest } from "next/server";
import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";
import { z } from "zod";
import { bulkImportWorkspacePledges, listWorkspacePledges } from "@/db/workspace-store";
import { handleServiceError, requireApiWorkspaceUser } from "@/lib/auth/api-guard";

const ItemSchema = z.object({
  code: z.string().optional(),
  manifestoId: z.string().default("pmln-2024"),
  page: z.string().min(1),
  quoteOriginal: z.string().min(5),
  quoteLanguage: z.enum(["en", "ur"]).default("en"),
  summaryEn: z.string().min(3),
  summaryUr: z.string().min(1),
  governmentId: z.string().default("federal"),
  sectorId: z.string().default("other"),
  trackingScope: z.enum(["in_scope", "out_of_scope_not_in_power", "future_phase"]).optional(),
  measurable: z.boolean().optional(),
  deadlineText: z.string().nullable().optional(),
});

export async function GET(req: NextRequest) {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;

  const format = req.nextUrl.searchParams.get("format") || "json";
  const pledges = await listWorkspacePledges();

  if (format === "csv") {
    const csv = stringify(
      pledges.map((p) => ({
        code: p.code,
        manifesto_id: p.manifestoId,
        page: p.page,
        quote_original: p.quoteOriginal,
        quote_language: p.quoteLanguage,
        summary_en: p.summaryEn,
        summary_ur: p.summaryUr,
        government_id: p.governmentId,
        sector_id: p.sectorId,
        tracking_scope: p.trackingScope,
        public_status: p.publicStatus,
        workflow_stage: p.workflowStage,
        measurable: p.measurable,
        deadline_text: p.deadlineText ?? "",
      })),
      { header: true }
    );
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="manshoor-workspace-pledges.csv"',
      },
    });
  }

  return NextResponse.json({ pledges });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as { format: "json" | "csv"; raw: string };
    let rawItems: unknown[];

    if (body.format === "csv") {
      rawItems = parse(body.raw, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      }) as Record<string, string>[];
      rawItems = rawItems.map((r) => {
        const row = r as Record<string, string>;
        return {
          code: row.code || undefined,
          manifestoId: row.manifesto_id || row.manifestoId || "pmln-2024",
          page: row.page || "1",
          quoteOriginal: row.quote_original || row.quoteOriginal || "",
          quoteLanguage: row.quote_language === "ur" ? "ur" : "en",
          summaryEn: row.summary_en || row.summaryEn || row.quote_original || "",
          summaryUr: row.summary_ur || row.summaryUr || row.summary_en || "زیرِ جائزہ",
          governmentId: row.government_id || row.governmentId || "federal",
          sectorId: row.sector_id || row.sectorId || "other",
          trackingScope:
            row.tracking_scope === "future_phase" || row.tracking_scope === "out_of_scope_not_in_power"
              ? row.tracking_scope
              : "in_scope",
          measurable: row.measurable !== "false",
          deadlineText: row.deadline_text || null,
        };
      });
    } else {
      const parsed = JSON.parse(body.raw) as unknown;
      rawItems = Array.isArray(parsed) ? parsed : [];
    }

    const items = z.array(ItemSchema).parse(rawItems);
    const result = await bulkImportWorkspacePledges({
      actorId: auth.ctx.session.userId,
      actorRoles: auth.ctx.session.roles,
      items,
    });
    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (err) {
    return handleServiceError(err);
  }
}

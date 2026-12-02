import { NextResponse, type NextRequest } from "next/server";
import { stringify } from "csv-stringify/sync";
import { getMonthlyThroughputReport } from "@/db/workspace-store";
import { requireApiWorkspaceUser } from "@/lib/auth/api-guard";

export async function GET(req: NextRequest) {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;

  const report = await getMonthlyThroughputReport();
  const format = req.nextUrl.searchParams.get("format");

  if (format === "csv") {
    const rows = [
      { metric: "extracted_current", value: report.phase1Targets.extractedCurrent },
      { metric: "extracted_target_min", value: report.phase1Targets.extractedTargetMin },
      { metric: "verified_current", value: report.phase1Targets.verifiedCurrent },
      { metric: "verified_target_min", value: report.phase1Targets.verifiedTargetMin },
      { metric: "cohort_women_count_aggregated", value: report.genderCohorts.woman },
      { metric: "cohort_men_count_aggregated", value: report.genderCohorts.man },
      { metric: "cohort_other_or_undisclosed_aggregated", value: report.genderCohorts.otherOrUndisclosed },
      { metric: "women_share_percent", value: report.genderCohorts.womenSharePercent },
      { metric: "approved_total", value: report.approvedTotal },
      { metric: "corrections_total", value: report.correctionsTotal },
    ];
    const csv = stringify(rows, { header: true });
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="manshoor-monthly-throughput.csv"',
      },
    });
  }

  return NextResponse.json(report);
}

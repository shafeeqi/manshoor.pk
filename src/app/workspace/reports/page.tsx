import React from "react";
import { getMonthlyThroughputReport, getWorkspaceOverview } from "@/db/workspace-store";
import { requireVerifiedWorkspaceSession } from "@/lib/auth/session";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";

export const dynamic = "force-dynamic";

export default async function WorkspaceReportsPage() {
  const session = await requireVerifiedWorkspaceSession();
  const [overview, report] = await Promise.all([
    getWorkspaceOverview(),
    getMonthlyThroughputReport(),
  ]);

  return (
    <WorkspaceShell
      user={session}
      currentPath="/workspace/reports"
      launchEnabled={overview.launchEnabled}
    >
      <div className="space-y-6">
        <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold">Monthly Grant & Verification Throughput Report</h1>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Privacy-preserving aggregate cohorts only — no individual contributor gender or personal records appear in exports.
              </p>
            </div>
            <a
              href="/api/workspace/reports?format=csv"
              download="manshoor-monthly-throughput.csv"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--md-primary)] px-5 text-xs font-semibold text-[var(--md-on-primary)]"
            >
              Download Monthly CSV ⬇
            </a>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5">
            <h2 className="text-sm font-bold">Contributor Gender Participation (Aggregated)</h2>
            <p className="mt-2 text-3xl font-bold tabular-nums">
              {report.genderCohorts.womenSharePercent}%
            </p>
            <p className="text-xs text-[var(--ink-secondary)]">
              Women share of active team (Phase 1 commitment: &ge;40%)
            </p>
            <ul className="mt-3 space-y-1 text-xs">
              <li>Women: <strong>{report.genderCohorts.woman}</strong></li>
              <li>Men: <strong>{report.genderCohorts.man}</strong></li>
              <li>Other / Undisclosed: <strong>{report.genderCohorts.otherOrUndisclosed}</strong></li>
            </ul>
          </div>

          <div className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5">
            <h2 className="text-sm font-bold">Pipeline Stage Breakdown</h2>
            <ul className="mt-3 space-y-1.5 text-xs">
              {Object.entries(report.stageCounts).map(([stage, count]) => (
                <li key={stage} className="flex justify-between">
                  <span className="uppercase text-[var(--ink-secondary)]">{stage}</span>
                  <strong className="tabular-nums">{count}</strong>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5">
            <h2 className="text-sm font-bold">Two-Tier Decisions & Corrections</h2>
            <p className="mt-2 text-3xl font-bold tabular-nums">{report.approvedTotal}</p>
            <p className="text-xs text-[var(--ink-secondary)]">
              Independently approved status changes
            </p>
            <p className="mt-3 text-xs">
              Public corrections logged: <strong>{report.correctionsTotal}</strong>
            </p>
          </div>
        </section>
      </div>
    </WorkspaceShell>
  );
}

import React from "react";
import Link from "next/link";
import {
  getWorkspaceOverview,
  listPendingProposals,
  listWorkspacePledges,
} from "@/db/workspace-store";
import { requireVerifiedWorkspaceSession } from "@/lib/auth/session";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";
import { StatusSeal } from "@/components/ornaments";
import { PUBLIC_STRINGS } from "@/lib/i18n/public-strings";

export const dynamic = "force-dynamic";

export default async function WorkspaceDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; stage?: string }>;
}) {
  const session = await requireVerifiedWorkspaceSession();
  const sp = await searchParams;
  const [overview, pending, pledges] = await Promise.all([
    getWorkspaceOverview(),
    listPendingProposals(),
    listWorkspacePledges({ q: sp.q, stage: sp.stage }),
  ]);

  const myClaimed = pledges.filter((p) => p.claimedBy === session.userId);
  const extractProgress = Math.min(100, Math.round((overview.totalPledges / 350) * 100));
  const verifiedProgress = Math.min(100, Math.round((overview.verifiedCount / 150) * 100));

  return (
    <WorkspaceShell
      user={session}
      currentPath="/workspace"
      launchEnabled={overview.launchEnabled}
    >
      <div className="space-y-6">
        {/* Launch Target & Role Summary */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 shadow-[var(--md-elevation-1)]">
            <p className="text-xs font-semibold text-[var(--ink-muted)]">Phase 1 Extracted Pledges</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{overview.totalPledges}</p>
            <p className="text-xs text-[var(--ink-secondary)]">Target: 300–400 ({overview.realPledges} real)</p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--md-surface-container-high)]">
              <div className="h-full rounded-full bg-[var(--md-primary)]" style={{ width: `${extractProgress}%` }} />
            </div>
          </div>

          <div className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 shadow-[var(--md-elevation-1)]">
            <p className="text-xs font-semibold text-[var(--ink-muted)]">Independently Verified</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{overview.verifiedCount}</p>
            <p className="text-xs text-[var(--ink-secondary)]">Launch gate: &ge; 150</p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--md-surface-container-high)]">
              <div className="h-full rounded-full bg-[var(--status-fulfilled)]" style={{ width: `${verifiedProgress}%` }} />
            </div>
          </div>

          <div className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 shadow-[var(--md-elevation-1)]">
            <p className="text-xs font-semibold text-[var(--ink-muted)]">Pending Journalist Reviews</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{pending.length}</p>
            <p className="text-xs text-[var(--ink-secondary)]">Two-tier approval required</p>
          </div>

          <div className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 shadow-[var(--md-elevation-1)]">
            <p className="text-xs font-semibold text-[var(--ink-muted)]">Open Citizen Tips</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{overview.newSubmissions}</p>
            <Link
              href="/workspace/submissions"
              className="mt-2 inline-block text-xs font-semibold text-[var(--md-primary)] hover:underline"
            >
              Open Triage Queue →
            </Link>
          </div>
        </section>

        {/* Journalist Pending Review Queue */}
        {pending.length > 0 && (
          <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 shadow-[var(--md-elevation-1)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold">Pending Journalist Verification Queue</h2>
              <span className="rounded-full bg-[var(--md-secondary-container)] px-3 py-1 text-xs font-bold text-[var(--md-on-secondary-container)]">
                Proposer &ne; Reviewer Enforced
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {pending.map((item) => {
                const isSelf = item.proposal.proposedBy === session.userId;
                const isRecused = item.recusedUserIds.includes(session.userId);
                return (
                  <div
                    key={item.proposal.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-lg bg-[var(--md-primary-container)] px-2.5 py-0.5 text-xs font-bold text-[var(--md-on-primary-container)]">
                          {item.pledgeCode}
                        </span>
                        <StatusSeal
                          status={item.proposal.toStatus}
                          label={`Proposed: ${PUBLIC_STRINGS.en.statuses[item.proposal.toStatus]}`}
                          size="sm"
                        />
                      </div>
                      <p className="text-sm font-bold">{item.pledgeSummaryEn}</p>
                      <p className="text-xs text-[var(--ink-muted)]">
                        Proposed by {item.proposerName} • {item.proposal.evidenceIds.length} source(s)
                        {item.proposal.isCorrection ? " • PUBLIC CORRECTION" : ""}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[var(--ink-secondary)]">
                        {isSelf
                          ? "Locked: You proposed this status"
                          : isRecused
                            ? "Locked: You declared a recusal"
                            : session.roles.includes("journalist")
                              ? "Eligible to review"
                              : "Journalist role required"}
                      </span>
                      <Link
                        href={`/workspace/review/${item.proposal.pledgeId}`}
                        className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--md-primary)] px-4 text-xs font-semibold text-[var(--md-on-primary)]"
                      >
                        Inspect & Review →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* My Claimed Pledges */}
        {myClaimed.length > 0 && (
          <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5">
            <h2 className="text-lg font-bold">My Claimed Verification Queue ({myClaimed.length})</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {myClaimed.map((p) => (
                <Link
                  key={p.id}
                  href={`/workspace/verify/${p.id}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-4 text-xs font-semibold hover:bg-[var(--md-surface-container-high)]"
                >
                  <span className="font-bold text-[var(--md-primary)]">{p.code}</span>
                  <span className="line-clamp-1 max-w-xs">{p.summaryEn}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Full Ledger Queue */}
        <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">All Pledges in Ledger ({pledges.length})</h2>
            <form method="GET" action="/workspace" className="flex flex-wrap gap-2">
              <input
                type="search"
                name="q"
                defaultValue={sp.q ?? ""}
                placeholder="Search code or text…"
                className="min-h-[44px] rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-4 text-xs"
              />
              <select
                name="stage"
                defaultValue={sp.stage ?? "all"}
                className="min-h-[44px] rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3 text-xs font-semibold"
              >
                <option value="all">Stage: All</option>
                <option value="extracted">Extracted</option>
                <option value="checked">Checked</option>
                <option value="claimed">Claimed</option>
                <option value="proposed">Proposed</option>
                <option value="approved">Approved</option>
              </select>
              <button
                type="submit"
                className="min-h-[44px] rounded-full bg-[var(--md-primary)] px-4 text-xs font-semibold text-[var(--md-on-primary)]"
              >
                Filter
              </button>
            </form>
          </div>

          <div className="mt-4 overflow-x-auto rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)]">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--md-outline-variant)] bg-[var(--md-surface-container)]">
                  <th className="px-3 py-2.5 font-bold">Code</th>
                  <th className="px-3 py-2.5 font-bold">Summary</th>
                  <th className="px-3 py-2.5 font-bold">Stage</th>
                  <th className="px-3 py-2.5 font-bold">Public Status</th>
                  <th className="px-3 py-2.5 font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pledges.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-[var(--md-outline-variant)]/50 last:border-0"
                  >
                    <td className="px-3 py-2.5 font-mono font-bold">
                      {p.code}
                      {p.isDemo ? " (DEMO)" : ""}
                    </td>
                    <td className="max-w-md px-3 py-2.5">
                      <p className="line-clamp-2 font-semibold">{p.summaryEn}</p>
                      <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                        {p.governmentId.toUpperCase()} • {p.sectorId} • p. {p.page}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 font-semibold uppercase">{p.workflowStage}</td>
                    <td className="px-3 py-2.5">
                      <StatusSeal
                        status={p.publicStatus}
                        label={PUBLIC_STRINGS.en.statuses[p.publicStatus]}
                        size="sm"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        <Link
                          href={`/workspace/pledges/${p.id}/edit`}
                          className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--md-outline-variant)] px-3.5 font-semibold hover:bg-[var(--md-surface-container-high)]"
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/workspace/verify/${p.id}`}
                          className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--md-secondary-container)] px-3.5 font-semibold text-[var(--md-on-secondary-container)]"
                        >
                          Verify
                        </Link>
                        <Link
                          href={`/workspace/review/${p.id}`}
                          className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--md-primary-container)] px-3.5 font-semibold text-[var(--md-on-primary-container)]"
                        >
                          Review
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </WorkspaceShell>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { StatusSeal } from "@/components/ornaments";
import { PUBLIC_STRINGS } from "@/lib/i18n/public-strings";
import type {
  WorkspaceEvidenceRecord,
  WorkspacePledgeRecord,
  WorkspaceProposalRecord,
  WorkspaceStatusChangeRecord,
} from "@/db/workspace-store";
import { canReviewProposal, type Role } from "@/lib/workflow";

export function ReviewPledgeClient({
  pledge,
  evidence,
  proposals,
  statusChanges,
  recusedUserIds,
  currentUserId,
  currentUserRoles,
  proposerNames,
}: {
  pledge: WorkspacePledgeRecord;
  evidence: WorkspaceEvidenceRecord[];
  proposals: WorkspaceProposalRecord[];
  statusChanges: WorkspaceStatusChangeRecord[];
  recusedUserIds: string[];
  currentUserId: string;
  currentUserRoles: Role[];
  proposerNames: Record<string, string>;
}) {
  const router = useRouter();
  const [reviewNotes, setReviewNotes] = React.useState("");
  const [recusalReason, setRecusalReason] = React.useState("");
  const [checklist, setChecklist] = React.useState({
    quoteMatched: false,
    sourcesDated: false,
    neutralCopy: false,
  });
  const [msg, setMsg] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const pendingProposal = proposals.find((p) => p.state === "pending") ?? null;

  const gate = pendingProposal
    ? canReviewProposal({
        reviewerId: currentUserId,
        reviewerRoles: currentUserRoles,
        reviewerActive: true,
        proposerId: pendingProposal.proposedBy,
        recusedUserIds,
      })
    : { ok: false, errors: ["No pending status proposal on this pledge."] };

  async function handleReview(decision: "approved" | "rejected" | "changes_requested") {
    if (!pendingProposal) return;
    setBusy(true);
    setMsg(null);
    setErr(null);

    const res = await fetch(`/api/workspace/proposals/${pendingProposal.id}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision, reviewNotes }),
    });
    const data = await res.json();
    setBusy(false);

    if (!res.ok) {
      setErr(data.error || "Review failed.");
      return;
    }

    setMsg(`Decision "${decision}" recorded permanently in append-only status history.`);
    router.refresh();
  }

  async function handleRecuse(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    setErr(null);

    const res = await fetch(`/api/workspace/pledges/${pledge.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "recuse", reason: recusalReason }),
    });
    const data = await res.json();
    setBusy(false);

    if (!res.ok) {
      setErr(data.error || "Recusal failed.");
      return;
    }

    setMsg("Conflict-of-interest recusal recorded. Review buttons are now locked for your account.");
    setRecusalReason("");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[var(--md-primary-container)] px-2.5 py-0.5 font-mono text-xs font-bold text-[var(--md-on-primary-container)]">
                {pledge.code}
              </span>
              <StatusSeal
                status={pledge.publicStatus}
                label={`Current: ${PUBLIC_STRINGS.en.statuses[pledge.publicStatus]}`}
                size="sm"
              />
            </div>
            <h1 className="mt-1.5 text-xl font-bold">Journalist Two-Tier Review (Tier 2)</h1>
            <p className="text-sm text-[var(--ink-secondary)]">{pledge.summaryEn}</p>
          </div>
          <Link
            href={`/workspace/verify/${pledge.id}`}
            className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-4 text-xs font-semibold"
          >
            ← Back to Evidence Screen
          </Link>
        </div>
      </section>

      {msg && (
        <div className="rounded-2xl bg-[var(--status-fulfilled-bg)] px-4 py-3 text-xs font-semibold text-[var(--status-fulfilled)]">
          {msg}
        </div>
      )}
      {err && (
        <div className="rounded-2xl bg-[var(--status-unfulfilled-bg)] px-4 py-3 text-xs font-semibold text-[var(--status-unfulfilled)]">
          {err}
        </div>
      )}

      {pendingProposal ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="space-y-4 rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">Pending Status Diff</h2>
              <div className="flex items-center gap-2">
                <StatusSeal
                  status={pendingProposal.fromStatus}
                  label={PUBLIC_STRINGS.en.statuses[pendingProposal.fromStatus]}
                  size="sm"
                />
                <span aria-hidden="true">→</span>
                <StatusSeal
                  status={pendingProposal.toStatus}
                  label={PUBLIC_STRINGS.en.statuses[pendingProposal.toStatus]}
                  size="sm"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-4 text-xs space-y-2">
              <p>
                <strong>Proposed by:</strong> {proposerNames[pendingProposal.proposedBy] ?? "Verifier"}
              </p>
              <p>
                <strong>EN Rationale:</strong> {pendingProposal.rationaleEn}
              </p>
              <p dir="rtl">
                <strong>اردو خلاصہ:</strong> {pendingProposal.rationaleUr}
              </p>
              {pendingProposal.isCorrection && pendingProposal.correctionNotePublic && (
                <p className="rounded-xl bg-[var(--status-partial-bg)] p-2 font-semibold text-[var(--status-partial)]">
                  Public Correction Note: {pendingProposal.correctionNotePublic}
                </p>
              )}
            </div>

            <div>
              <h3 className="text-sm font-bold">Cited Evidence ({pendingProposal.evidenceIds.length})</h3>
              <ul className="mt-2 space-y-2 text-xs">
                {evidence
                  .filter((e) => pendingProposal.evidenceIds.includes(e.id))
                  .map((ev) => (
                    <li
                      key={ev.id}
                      className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3.5"
                    >
                      <p className="font-bold">
                        {ev.title} {ev.isPrimaryOfficialSource ? "• Primary Official ✓" : ""}
                      </p>
                      <p className="mt-0.5 text-[var(--ink-muted)]">
                        {ev.publisher} • {ev.publishedDate ?? ev.accessedDate}
                      </p>
                      <p className="mt-1.5 text-[var(--ink-secondary)]">&ldquo;{ev.excerpt}&rdquo;</p>
                      {(ev.url || ev.archivedUrl) && (
                        <div className="mt-1.5 flex flex-wrap gap-3 text-[11px] font-semibold text-[var(--md-primary)]">
                          {ev.url && (
                            <a href={ev.url} target="_blank" rel="noreferrer">
                              Original URL ↗
                            </a>
                          )}
                          {ev.archivedUrl && (
                            <a href={ev.archivedUrl} target="_blank" rel="noreferrer">
                              Wayback Archive ↗
                            </a>
                          )}
                        </div>
                      )}
                    </li>
                  ))}
              </ul>
            </div>
          </section>

          <section className="space-y-4 rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 lg:col-span-5">
            <h2 className="text-base font-bold">Independent Verification Decision</h2>

            {!gate.ok && (
              <div className="rounded-2xl border border-[var(--status-unfulfilled)]/40 bg-[var(--status-unfulfilled-bg)] p-3.5 text-xs font-semibold text-[var(--status-unfulfilled)]">
                {gate.errors.join(" ")}
              </div>
            )}

            <div className="space-y-2 rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3.5 text-xs">
              <p className="font-bold">Journalist Verification Checklist</p>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={checklist.quoteMatched}
                  onChange={(e) => setChecklist((c) => ({ ...c, quoteMatched: e.target.checked }))}
                />
                <span>Verbatim quote matches manifesto page citation.</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={checklist.sourcesDated}
                  onChange={(e) => setChecklist((c) => ({ ...c, sourcesDated: e.target.checked }))}
                />
                <span>Cited sources are dated, authentic, and establish the proposed status.</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={checklist.neutralCopy}
                  onChange={(e) => setChecklist((c) => ({ ...c, neutralCopy: e.target.checked }))}
                />
                <span>EN/UR rationales are strictly factual and non-partisan.</span>
              </label>
            </div>

            <div className="text-xs">
              <label className="font-semibold">Reviewer Notes</label>
              <textarea
                rows={3}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="Notes for the permanent audit trail…"
                className="mt-1 w-full rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={
                  !gate.ok ||
                  busy ||
                  !checklist.quoteMatched ||
                  !checklist.sourcesDated ||
                  !checklist.neutralCopy
                }
                onClick={() => handleReview("approved")}
                className="min-h-[46px] flex-1 rounded-full bg-[var(--status-fulfilled)] px-5 text-xs font-semibold text-white disabled:opacity-45"
              >
                Approve & Publish Status ✓
              </button>
              <button
                type="button"
                disabled={!gate.ok || busy}
                onClick={() => handleReview("changes_requested")}
                className="min-h-[46px] rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-4 text-xs font-semibold disabled:opacity-45"
              >
                Request Changes
              </button>
              <button
                type="button"
                disabled={!gate.ok || busy}
                onClick={() => handleReview("rejected")}
                className="min-h-[46px] rounded-full bg-[var(--status-unfulfilled-bg)] px-4 text-xs font-semibold text-[var(--status-unfulfilled)] disabled:opacity-45"
              >
                Reject
              </button>
            </div>

            {currentUserRoles.includes("journalist") && (
              <form
                onSubmit={handleRecuse}
                className="mt-4 space-y-2 border-t border-[var(--md-outline-variant)] pt-4 text-xs"
              >
                <p className="font-bold">Conflict-of-Interest Recusal</p>
                <input
                  required
                  value={recusalReason}
                  onChange={(e) => setRecusalReason(e.target.value)}
                  placeholder="Declare conflict reason to lock yourself out of this pledge…"
                  className="min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="min-h-[44px] rounded-full border border-[var(--md-outline-variant)] px-4 font-semibold hover:bg-[var(--md-surface-container-high)]"
                >
                  Declare Recusal
                </button>
              </form>
            )}
          </section>
        </div>
      ) : (
        <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-6 text-sm">
          No pending status proposal awaits review on this pledge. Use{" "}
          <Link href={`/workspace/verify/${pledge.id}`} className="font-bold text-[var(--md-primary)] underline">
            Evidence Verification
          </Link>{" "}
          to submit one.
        </section>
      )}

      {statusChanges.length > 0 && (
        <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5">
          <h2 className="text-base font-bold">Immutable Decision History ({statusChanges.length})</h2>
          <ul className="mt-3 space-y-2 text-xs">
            {statusChanges.map((sc) => (
              <li
                key={sc.id}
                className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3"
              >
                <strong>{sc.decision.toUpperCase()}</strong> ({sc.fromStatus} → {sc.toStatus}) on{" "}
                {sc.reviewedAt.slice(0, 10)} • Reviewer: {proposerNames[sc.reviewedBy] ?? "Journalist"}
                {sc.reviewNotes ? ` • Notes: ${sc.reviewNotes}` : ""}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

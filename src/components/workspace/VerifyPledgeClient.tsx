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
} from "@/db/workspace-store";
import { validateStatusProposal, type PublicStatus, type StatusRuleConfig } from "@/lib/workflow";

export function VerifyPledgeClient({
  pledge,
  evidence,
  proposals,
  currentUserId,
  canVerify,
  statusRules,
}: {
  pledge: WorkspacePledgeRecord;
  evidence: WorkspaceEvidenceRecord[];
  proposals: WorkspaceProposalRecord[];
  currentUserId: string;
  canVerify: boolean;
  statusRules: StatusRuleConfig;
}) {
  const router = useRouter();
  const [msg, setMsg] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  // Evidence form state
  const [sourceType, setSourceType] = React.useState("budget_document");
  const [title, setTitle] = React.useState("");
  const [publisher, setPublisher] = React.useState("");
  const [url, setUrl] = React.useState("");
  const [publishedDate, setPublishedDate] = React.useState("2026-09-15");
  const [accessedDate, setAccessedDate] = React.useState("2026-10-05");
  const [excerpt, setExcerpt] = React.useState("");
  const [relation, setRelation] = React.useState<"supports" | "partially_supports" | "contradicts" | "context">("supports");
  const [isPrimaryOfficialSource, setIsPrimaryOfficialSource] = React.useState(true);
  const [autoArchiveWayback, setAutoArchiveWayback] = React.useState(true);

  // Proposal form state
  const [toStatus, setToStatus] = React.useState<Exclude<PublicStatus, "unverified">>("partially_fulfilled");
  const [rationaleEn, setRationaleEn] = React.useState("");
  const [rationaleUr, setRationaleUr] = React.useState("");
  const [selectedEvIds, setSelectedEvIds] = React.useState<string[]>(() =>
    evidence.map((e) => e.id)
  );

  const liveValidation = React.useMemo(() => {
    const cited = evidence.filter((e) => selectedEvIds.includes(e.id));
    return validateStatusProposal(
      toStatus,
      cited.map((e) => ({
        id: e.id,
        isPrimaryOfficialSource: e.isPrimaryOfficialSource,
        publishedDate: e.publishedDate,
      })),
      statusRules,
      false
    );
  }, [evidence, selectedEvIds, toStatus, statusRules]);

  async function postAction(payload: object, successText: string) {
    setBusy(true);
    setMsg(null);
    setErr(null);
    const res = await fetch(`/api/workspace/pledges/${pledge.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setErr(data.error || "Action failed.");
      return null;
    }
    setMsg(data.archiveNote ? `${successText} (${data.archiveNote})` : successText);
    router.refresh();
    return data;
  }

  async function handleAddEvidence(e: React.FormEvent) {
    e.preventDefault();
    const res = await postAction(
      {
        kind: "add_evidence",
        sourceType,
        title,
        url: url.trim() || null,
        autoArchiveWayback,
        publisher,
        publishedDate: publishedDate.trim() || null,
        accessedDate,
        excerpt,
        page: null,
        language: "en",
        relation,
        isPrimaryOfficialSource,
      },
      "Append-only evidence source saved."
    );
    if (res?.evidence?.id) {
      setSelectedEvIds((prev) => [...prev, res.evidence.id]);
      setTitle("");
      setPublisher("");
      setUrl("");
      setExcerpt("");
    }
  }

  async function handlePropose(e: React.FormEvent) {
    e.preventDefault();
    await postAction(
      {
        kind: "propose_status",
        toStatus,
        rationaleEn,
        rationaleUr,
        evidenceIds: selectedEvIds,
      },
      "Status proposal submitted to the independent Journalist Review queue."
    );
  }

  const claimedByMe = pledge.claimedBy === currentUserId;

  return (
    <div className="space-y-6">
      {/* Header & Claim Control */}
      <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[var(--md-primary-container)] px-2.5 py-0.5 font-mono text-xs font-bold text-[var(--md-on-primary-container)]">
                {pledge.code}
              </span>
              <span className="text-xs font-semibold uppercase text-[var(--ink-muted)]">
                Stage: {pledge.workflowStage}
              </span>
              <StatusSeal
                status={pledge.publicStatus}
                label={PUBLIC_STRINGS.en.statuses[pledge.publicStatus]}
                size="sm"
              />
            </div>
            <h1 className="text-xl font-bold">{pledge.summaryEn}</h1>
            <p dir="rtl" className="text-sm text-[var(--ink-secondary)]">
              {pledge.summaryUr}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {canVerify && (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  postAction(
                    { kind: claimedByMe ? "release" : "claim" },
                    claimedByMe ? "Pledge released back to pool." : "Pledge claimed for evidence verification."
                  )
                }
                className="min-h-[44px] rounded-full bg-[var(--md-secondary-container)] px-5 text-xs font-semibold text-[var(--md-on-secondary-container)]"
              >
                {claimedByMe ? "Release Claim" : "Claim Pledge"}
              </button>
            )}
            <Link
              href={`/workspace/review/${pledge.id}`}
              className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-4 text-xs font-semibold"
            >
              View Review Screen →
            </Link>
          </div>
        </div>

        <blockquote className="mt-4 rounded-2xl border-s-4 border-[var(--md-primary)] bg-[var(--md-surface-container)] p-3.5 text-xs">
          <strong>Manifesto quote (p. {pledge.page}):</strong> {pledge.quoteOriginal}
        </blockquote>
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Add Append-Only Evidence */}
        <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 lg:col-span-6">
          <h2 className="text-base font-bold">1. Gather Dated Evidence (Append-Only)</h2>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Evidence records are immutable once added. Citations with a URL are queued to the Wayback Machine automatically.
          </p>

          <form onSubmit={handleAddEvidence} className="mt-4 space-y-3 text-xs">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label className="font-semibold">Source Type</label>
                <select
                  value={sourceType}
                  onChange={(e) => setSourceType(e.target.value)}
                  disabled={!canVerify}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
                >
                  <option value="budget_document">Budget Document</option>
                  <option value="assembly_proceedings">Assembly Proceedings</option>
                  <option value="gazette_notification">Gazette Notification</option>
                  <option value="official_website">Official Website</option>
                  <option value="rti_response">RTI Response</option>
                  <option value="credible_news">Credible News</option>
                  <option value="ngo_report">NGO / Audit Report</option>
                  <option value="field_observation">Field Observation</option>
                </select>
              </div>
              <div>
                <label className="font-semibold">Relation</label>
                <select
                  value={relation}
                  onChange={(e) => setRelation(e.target.value as typeof relation)}
                  disabled={!canVerify}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
                >
                  <option value="supports">Supports</option>
                  <option value="partially_supports">Partially Supports</option>
                  <option value="contradicts">Contradicts</option>
                  <option value="context">Context</option>
                </select>
              </div>
            </div>

            <div>
              <label className="font-semibold">Document / Source Title</label>
              <input
                required
                value={title}
                disabled={!canVerify}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. KP Annual Development Programme FY2025-26"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
              />
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label className="font-semibold">Publisher / Institution</label>
                <input
                  required
                  value={publisher}
                  disabled={!canVerify}
                  onChange={(e) => setPublisher(e.target.value)}
                  placeholder="Finance Department"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
                />
              </div>
              <div>
                <label className="font-semibold">Citation URL</label>
                <input
                  type="url"
                  value={url}
                  disabled={!canVerify}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold">Published Date</label>
                <input
                  type="date"
                  value={publishedDate}
                  disabled={!canVerify}
                  onChange={(e) => setPublishedDate(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
                />
              </div>
              <div>
                <label className="font-semibold">Accessed Date</label>
                <input
                  type="date"
                  required
                  value={accessedDate}
                  disabled={!canVerify}
                  onChange={(e) => setAccessedDate(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold">Key Verbatim Excerpt / Verification Fact</label>
              <textarea
                rows={3}
                required
                value={excerpt}
                disabled={!canVerify}
                onChange={(e) => setExcerpt(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="flex min-h-[38px] items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={isPrimaryOfficialSource}
                  disabled={!canVerify}
                  onChange={(e) => setIsPrimaryOfficialSource(e.target.checked)}
                />
                <span>Primary Official Government / Gazette / Budget Source</span>
              </label>
              <label className="flex min-h-[38px] items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={autoArchiveWayback}
                  disabled={!canVerify}
                  onChange={(e) => setAutoArchiveWayback(e.target.checked)}
                />
                <span>Auto-archive URL to Wayback Machine on submit</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={!canVerify || busy}
              className="min-h-[46px] rounded-full bg-[var(--md-primary)] px-6 font-semibold text-[var(--md-on-primary)] disabled:opacity-50"
            >
              {busy ? "Saving Evidence…" : "Add Immutable Evidence Record"}
            </button>
          </form>
        </section>

        {/* Propose Status (Two-Tier) */}
        <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 lg:col-span-6">
          <h2 className="text-base font-bold">2. Propose Status Change (Tier 1)</h2>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Two-tier verification: you propose the rating here; a distinct Journalist must independently approve it before publication.
          </p>

          <form onSubmit={handlePropose} className="mt-4 space-y-3 text-xs">
            <div>
              <label className="font-semibold">Proposed Status</label>
              <select
                value={toStatus}
                disabled={!canVerify}
                onChange={(e) => setToStatus(e.target.value as typeof toStatus)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3 font-semibold"
              >
                <option value="fulfilled">Fulfilled (requires {statusRules.fulfilled.min_total_sources} sources, {statusRules.fulfilled.min_primary_official_sources} primary official)</option>
                <option value="partially_fulfilled">Partially Fulfilled (min {statusRules.partially_fulfilled.min_total_sources} source)</option>
                <option value="unfulfilled">Unfulfilled (min {statusRules.unfulfilled.min_total_sources} source)</option>
              </select>
            </div>

            <div>
              <p className="font-semibold">Cite Evidence Records ({selectedEvIds.length} selected)</p>
              {evidence.length === 0 ? (
                <p className="mt-1 rounded-xl bg-[var(--status-partial-bg)] p-3 font-semibold text-[var(--status-partial)]">
                  No evidence added yet. Add at least one dated source on the left before proposing a status.
                </p>
              ) : (
                <div className="mt-1.5 space-y-1.5">
                  {evidence.map((ev) => {
                    const checked = selectedEvIds.includes(ev.id);
                    return (
                      <label
                        key={ev.id}
                        className="flex cursor-pointer items-start gap-2 rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-2.5"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setSelectedEvIds((prev) =>
                              e.target.checked ? [...prev, ev.id] : prev.filter((id) => id !== ev.id)
                            )
                          }
                        />
                        <div>
                          <p className="font-bold">
                            {ev.title} {ev.isPrimaryOfficialSource ? "• Primary Official" : ""}
                          </p>
                          <p className="text-[11px] text-[var(--ink-muted)]">
                            {ev.publisher} • {ev.publishedDate ?? ev.accessedDate}
                            {ev.archivedUrl ? " • Wayback Archived ✓" : ""}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {!liveValidation.ok && (
              <div className="rounded-xl border border-[var(--status-unfulfilled)]/30 bg-[var(--status-unfulfilled-bg)] p-3 text-[var(--status-unfulfilled)]">
                <strong>Evidence Gate:</strong> {liveValidation.errors.join(" ")}
              </div>
            )}

            <div>
              <label className="font-semibold">Neutral Rationale (English)</label>
              <textarea
                rows={2}
                required
                value={rationaleEn}
                disabled={!canVerify}
                onChange={(e) => setRationaleEn(e.target.value)}
                placeholder="State strictly what documents establish or fail to establish…"
                className="mt-1 w-full rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3"
              />
            </div>

            <div>
              <label className="font-semibold">Neutral Rationale (Urdu)</label>
              <textarea
                rows={2}
                dir="rtl"
                required
                value={rationaleUr}
                disabled={!canVerify}
                onChange={(e) => setRationaleUr(e.target.value)}
                placeholder="دستاویزات اور شواہد کی بنیاد پر غیر جانبدارانہ خلاصہ لکھیں…"
                className="mt-1 w-full rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3"
              />
            </div>

            <button
              type="submit"
              disabled={!canVerify || !liveValidation.ok || busy}
              className="min-h-[46px] rounded-full bg-[var(--md-primary)] px-6 font-semibold text-[var(--md-on-primary)] disabled:opacity-50"
            >
              Submit Proposal for Journalist Review
            </button>
          </form>

          {proposals.length > 0 && (
            <div className="mt-5 border-t border-[var(--md-outline-variant)] pt-4">
              <h3 className="text-xs font-bold uppercase text-[var(--ink-muted)]">Proposal History</h3>
              <ul className="mt-2 space-y-2 text-xs">
                {proposals.map((pr) => (
                  <li
                    key={pr.id}
                    className="rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-2.5"
                  >
                    <strong>{pr.fromStatus} → {pr.toStatus}</strong> • State: <strong>{pr.state}</strong>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

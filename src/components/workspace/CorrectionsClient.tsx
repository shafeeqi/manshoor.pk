"use client";

import React from "react";
import { useRouter } from "next/navigation";
import type { WorkspacePledgeRecord, WorkspaceStatusChangeRecord } from "@/db/workspace-store";

export function CorrectionsClient({
  pledges,
  pastCorrections,
  canCreate,
}: {
  pledges: WorkspacePledgeRecord[];
  pastCorrections: Array<WorkspaceStatusChangeRecord & { pledgeCode: string }>;
  canCreate: boolean;
}) {
  const router = useRouter();
  const [pledgeId, setPledgeId] = React.useState(pledges[0]?.id ?? "");
  const [toStatus, setToStatus] = React.useState<"unverified" | "fulfilled" | "partially_fulfilled" | "unfulfilled">("unverified");
  const [correctionNotePublic, setCorrectionNotePublic] = React.useState("");
  const [rationaleEn, setRationaleEn] = React.useState("");
  const [rationaleUr, setRationaleUr] = React.useState("");
  const [msg, setMsg] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    setErr(null);

    const res = await fetch("/api/workspace/corrections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pledgeId,
        toStatus,
        correctionNotePublic,
        rationaleEn,
        rationaleUr,
        evidenceIds: [],
      }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setErr(data.error || "Correction submission failed.");
      return;
    }
    setMsg("Correction proposal created. A distinct Journalist must approve it in Review Queue.");
    setCorrectionNotePublic("");
    setRationaleEn("");
    setRationaleUr("");
    router.refresh();
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 lg:col-span-6">
        <h1 className="text-xl font-bold">Propose Append-Only Correction</h1>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          Published status records are never edited or deleted. Corrections create a new status revision with a visible public correction note.
        </p>

        {msg && (
          <p className="mt-3 rounded-xl bg-[var(--status-fulfilled-bg)] px-3 py-2 text-xs font-semibold text-[var(--status-fulfilled)]">
            {msg}
          </p>
        )}
        {err && (
          <p className="mt-3 rounded-xl bg-[var(--status-unfulfilled-bg)] px-3 py-2 text-xs font-semibold text-[var(--status-unfulfilled)]">
            {err}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
          <div>
            <label className="font-semibold">Select Pledge</label>
            <select
              value={pledgeId}
              disabled={!canCreate}
              onChange={(e) => setPledgeId(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
            >
              {pledges.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} ({p.publicStatus}) — {p.summaryEn.slice(0, 60)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-semibold">Revised Status</label>
            <select
              value={toStatus}
              disabled={!canCreate}
              onChange={(e) => setToStatus(e.target.value as typeof toStatus)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
            >
              <option value="unverified">Revert to Unverified (e.g. Disputed Source)</option>
              <option value="partially_fulfilled">Partially Fulfilled</option>
              <option value="unfulfilled">Unfulfilled</option>
              <option value="fulfilled">Fulfilled</option>
            </select>
          </div>
          <div>
            <label className="font-semibold">Public Correction Note (shown on ledger)</label>
            <textarea
              rows={2}
              required
              disabled={!canCreate}
              value={correctionNotePublic}
              onChange={(e) => setCorrectionNotePublic(e.target.value)}
              placeholder="Explain transparently what changed and why…"
              className="mt-1 w-full rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3"
            />
          </div>
          <div>
            <label className="font-semibold">Rationale (EN)</label>
            <input
              required
              disabled={!canCreate}
              value={rationaleEn}
              onChange={(e) => setRationaleEn(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
            />
          </div>
          <div>
            <label className="font-semibold">Rationale (UR)</label>
            <input
              required
              dir="rtl"
              disabled={!canCreate}
              value={rationaleUr}
              onChange={(e) => setRationaleUr(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
            />
          </div>
          <button
            type="submit"
            disabled={!canCreate || busy}
            className="min-h-[46px] rounded-full bg-[var(--md-primary)] px-6 font-semibold text-[var(--md-on-primary)] disabled:opacity-50"
          >
            Submit Correction Proposal
          </button>
        </form>
      </section>

      <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 lg:col-span-6">
        <h2 className="text-base font-bold">Published Correction Log ({pastCorrections.length})</h2>
        <ul className="mt-3 space-y-2.5 text-xs">
          {pastCorrections.length === 0 ? (
            <li className="text-[var(--ink-muted)]">No finalized corrections yet.</li>
          ) : (
            pastCorrections.map((c) => (
              <li
                key={c.id}
                className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3.5"
              >
                <p className="font-bold">
                  {c.pledgeCode}: {c.fromStatus} → {c.toStatus}
                </p>
                <p className="mt-1 text-[var(--ink-secondary)]">{c.correctionNotePublic}</p>
                <p className="mt-1 text-[11px] text-[var(--ink-muted)]">{c.reviewedAt.slice(0, 10)}</p>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { WorkspacePledgeRecord } from "@/db/workspace-store";
import { SEED_SECTORS } from "@/db/seed-data";

export function EditPledgeClient({
  pledge,
  manifestoFileKey,
  canEdit,
  canMarkChecked,
  otherPledges,
}: {
  pledge: WorkspacePledgeRecord;
  manifestoFileKey: string;
  canEdit: boolean;
  canMarkChecked: boolean;
  otherPledges: Array<{ id: string; code: string; summaryEn: string; summaryUr: string }>;
}) {
  const router = useRouter();
  const [page, setPage] = React.useState(pledge.page);
  const [quoteOriginal, setQuoteOriginal] = React.useState(pledge.quoteOriginal);
  const [summaryEn, setSummaryEn] = React.useState(pledge.summaryEn);
  const [summaryUr, setSummaryUr] = React.useState(pledge.summaryUr);
  const [sectorId, setSectorId] = React.useState(pledge.sectorId);
  const [trackingScope, setTrackingScope] = React.useState(pledge.trackingScope);
  const [measurable, setMeasurable] = React.useState(pledge.measurable);
  const [vaguenessNoteEn, setVaguenessNoteEn] = React.useState(pledge.vaguenessNoteEn ?? "");
  const [vaguenessNoteUr, setVaguenessNoteUr] = React.useState(pledge.vaguenessNoteUr ?? "");
  const [deadlineText, setDeadlineText] = React.useState(pledge.deadlineText ?? "");
  const [msg, setMsg] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  // Live lightweight word-overlap duplicate check
  const duplicateCandidates = React.useMemo(() => {
    const words = new Set(
      summaryEn
        .toLowerCase()
        .split(/\W+/)
        .filter((w) => w.length >= 4)
    );
    if (words.size < 2) return [];
    return otherPledges
      .filter((other) => other.id !== pledge.id)
      .map((other) => {
        const otherWords = other.summaryEn.toLowerCase().split(/\W+/).filter((w) => w.length >= 4);
        const hits = otherWords.filter((w) => words.has(w)).length;
        const score = otherWords.length > 0 ? hits / Math.max(words.size, otherWords.length) : 0;
        return { ...other, score };
      })
      .filter((c) => c.score >= 0.35)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [summaryEn, otherPledges, pledge.id]);

  async function submitEdit(markChecked: boolean) {
    setBusy(true);
    setMsg(null);
    setErr(null);

    const res = await fetch(`/api/workspace/pledges/${pledge.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        page,
        quoteOriginal,
        summaryEn,
        summaryUr,
        sectorId,
        trackingScope,
        measurable,
        vaguenessNoteEn: vaguenessNoteEn.trim() || null,
        vaguenessNoteUr: vaguenessNoteUr.trim() || null,
        deadlineText: deadlineText.trim() || null,
        markChecked,
      }),
    });
    const data = await res.json();
    setBusy(false);

    if (!res.ok) {
      setErr(data.error || "Save failed.");
      return;
    }

    setMsg(
      markChecked
        ? "Extraction saved and marked Checked for Civic Innovators."
        : "Extraction changes saved (public status unchanged)."
    );
    router.refresh();
  }

  const pageNumMatch = /\d+/.exec(page);
  const pdfSrc = `/api/workspace/manifestos/${encodeURIComponent(manifestoFileKey)}${
    pageNumMatch ? `#page=${pageNumMatch[0]}` : ""
  }`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="rounded-lg bg-[var(--md-primary-container)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--md-on-primary-container)]">
            {pledge.code}
          </span>
          <h1 className="mt-1 text-xl font-bold">Research Extraction Editor</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/workspace/verify/${pledge.id}`}
            className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--md-secondary-container)] px-4 text-xs font-semibold text-[var(--md-on-secondary-container)]"
          >
            Go to Verification →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Side-by-side PDF Source Reference */}
        <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-4 lg:col-span-5">
          <h2 className="text-sm font-bold">
            Manifesto Source Reference ({manifestoFileKey}, p. {page})
          </h2>
          <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
            Every edited summary must preserve the verbatim quote and page number below.
          </p>
          <div className="mt-3 overflow-hidden rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)]">
            <iframe
              title={`Manifesto ${manifestoFileKey}`}
              src={pdfSrc}
              className="h-[560px] w-full"
            />
          </div>
        </section>

        {/* Form & Duplicate Detection */}
        <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 lg:col-span-7">
          {msg && (
            <div className="mb-4 rounded-2xl bg-[var(--status-fulfilled-bg)] px-4 py-3 text-xs font-semibold text-[var(--status-fulfilled)]">
              {msg}
            </div>
          )}
          {err && (
            <div className="mb-4 rounded-2xl bg-[var(--status-unfulfilled-bg)] px-4 py-3 text-xs font-semibold text-[var(--status-unfulfilled)]">
              {err}
            </div>
          )}

          {duplicateCandidates.length > 0 && (
            <div className="mb-4 rounded-2xl border border-[var(--status-partial)]/40 bg-[var(--status-partial-bg)] p-3 text-xs">
              <p className="font-bold text-[var(--status-partial)]">
                Possible duplicate pledges detected:
              </p>
              <ul className="mt-1 space-y-1">
                {duplicateCandidates.map((d) => (
                  <li key={d.id}>
                    <strong>{d.code}</strong> ({Math.round(d.score * 100)}% overlap): {d.summaryEn}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="font-semibold">Manifesto Page / Spread</label>
                <input
                  value={page}
                  disabled={!canEdit}
                  onChange={(e) => setPage(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
                />
              </div>
              <div>
                <label className="font-semibold">Sector</label>
                <select
                  value={sectorId}
                  disabled={!canEdit}
                  onChange={(e) => setSectorId(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
                >
                  {SEED_SECTORS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold">Tracking Scope</label>
                <select
                  value={trackingScope}
                  disabled={!canEdit}
                  onChange={(e) => setTrackingScope(e.target.value as typeof trackingScope)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
                >
                  <option value="in_scope">In Scope (Federal/KP Governing)</option>
                  <option value="out_of_scope_not_in_power">Out of Scope (Not in Power)</option>
                  <option value="future_phase">Future Phase (e.g. Punjab)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="font-semibold">Verbatim Quote (Original Language — Never Paraphrased)</label>
              <textarea
                rows={3}
                dir={pledge.quoteLanguage === "ur" ? "rtl" : "ltr"}
                disabled={!canEdit}
                value={quoteOriginal}
                onChange={(e) => setQuoteOriginal(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3 text-sm"
              />
            </div>

            <div>
              <label className="font-semibold">Plain-Language Summary (English)</label>
              <textarea
                rows={2}
                disabled={!canEdit}
                value={summaryEn}
                onChange={(e) => setSummaryEn(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3 text-sm"
              />
            </div>

            <div>
              <label className="font-semibold">Plain-Language Summary (Urdu)</label>
              <textarea
                rows={2}
                dir="rtl"
                disabled={!canEdit}
                value={summaryUr}
                onChange={(e) => setSummaryUr(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="font-semibold">Deadline Label</label>
                <input
                  value={deadlineText}
                  disabled={!canEdit}
                  onChange={(e) => setDeadlineText(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
                />
              </div>
              <label className="flex min-h-[44px] items-center gap-2 self-end rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3 font-semibold">
                <input
                  type="checkbox"
                  disabled={!canEdit}
                  checked={measurable}
                  onChange={(e) => setMeasurable(e.target.checked)}
                />
                <span>Measurable commitment (uncheck if vague)</span>
              </label>
            </div>

            {!measurable && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-semibold">Vagueness Note (EN)</label>
                  <input
                    value={vaguenessNoteEn}
                    disabled={!canEdit}
                    onChange={(e) => setVaguenessNoteEn(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
                  />
                </div>
                <div>
                  <label className="font-semibold">Vagueness Note (UR)</label>
                  <input
                    dir="rtl"
                    value={vaguenessNoteUr}
                    disabled={!canEdit}
                    onChange={(e) => setVaguenessNoteUr(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                disabled={!canEdit || busy}
                onClick={() => submitEdit(false)}
                className="min-h-[46px] rounded-full bg-[var(--md-primary)] px-6 text-xs font-semibold text-[var(--md-on-primary)] disabled:opacity-50"
              >
                {busy ? "Saving…" : "Save Extraction Edits"}
              </button>
              {canMarkChecked && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => submitEdit(true)}
                  className="min-h-[46px] rounded-full bg-[var(--md-secondary-container)] px-6 text-xs font-semibold text-[var(--md-on-secondary-container)] disabled:opacity-50"
                >
                  Save & Mark Checked ✓
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

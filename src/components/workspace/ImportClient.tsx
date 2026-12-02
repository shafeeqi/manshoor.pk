"use client";

import React from "react";
import { useRouter } from "next/navigation";

const SAMPLE_CSV = `manifesto_id,page,quote_original,quote_language,summary_en,summary_ur,government_id,sector_id,deadline_text
pmln-2024,18,"Expand solar irrigation feeders for 50,000 smallholders by 2027.",en,"Expand solar irrigation feeders for 50,000 smallholders by 2027.","2027 تک 50,000 چھوٹے کسانوں کے لیے سولر آبپاشی فیڈرز کی توسیع۔",federal,agriculture,2027`;

export function ImportClient({ canImport }: { canImport: boolean }) {
  const router = useRouter();
  const [format, setFormat] = React.useState<"csv" | "json">("csv");
  const [raw, setRaw] = React.useState(SAMPLE_CSV);
  const [msg, setMsg] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function handleImport(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    setErr(null);

    const res = await fetch("/api/workspace/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ format, raw }),
    });
    const data = await res.json();
    setBusy(false);

    if (!res.ok) {
      setErr(data.error || "Import failed.");
      return;
    }

    setMsg(
      `Imported ${data.imported} pledge(s) strictly as Unverified (${data.skippedDuplicates} duplicate(s) skipped).`
    );
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">Bulk Import & Export</h1>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Every imported pledge requires a verbatim quote + page number and is forced to{" "}
              <strong>Unverified</strong> at import time.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="/api/workspace/import?format=csv"
              download="manshoor-workspace-pledges.csv"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-4 text-xs font-semibold"
            >
              Export Workspace CSV ⬇
            </a>
            <a
              href="/api/workspace/import?format=json"
              download="manshoor-workspace-pledges.json"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-4 text-xs font-semibold"
            >
              Export JSON ⬇
            </a>
          </div>
        </div>
      </section>

      <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5">
        <h2 className="text-base font-bold">Import Extracted Pledges</h2>
        {msg && (
          <p className="mt-2 rounded-xl bg-[var(--status-fulfilled-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--status-fulfilled)]">
            {msg}
          </p>
        )}
        {err && (
          <p className="mt-2 rounded-xl bg-[var(--status-unfulfilled-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--status-unfulfilled)]">
            {err}
          </p>
        )}

        <form onSubmit={handleImport} className="mt-4 space-y-3 text-xs">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFormat("csv")}
              className={`min-h-[44px] rounded-full px-4 font-semibold ${
                format === "csv"
                  ? "bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]"
                  : "border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)]"
              }`}
            >
              CSV Batch
            </button>
            <button
              type="button"
              onClick={() => setFormat("json")}
              className={`min-h-[44px] rounded-full px-4 font-semibold ${
                format === "json"
                  ? "bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]"
                  : "border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)]"
              }`}
            >
              JSON Array
            </button>
          </div>

          <textarea
            rows={9}
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            disabled={!canImport}
            className="w-full rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3.5 font-mono text-xs"
          />

          <button
            type="submit"
            disabled={!canImport || busy}
            className="min-h-[46px] rounded-full bg-[var(--md-primary)] px-6 font-semibold text-[var(--md-on-primary)] disabled:opacity-50"
          >
            {busy ? "Importing…" : "Run Verified Bulk Import"}
          </button>
        </form>
      </section>
    </div>
  );
}

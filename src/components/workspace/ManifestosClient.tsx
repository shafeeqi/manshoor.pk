"use client";

import React from "react";
import { useRouter } from "next/navigation";
import type { WorkspaceManifestoRecord } from "@/db/workspace-store";

export function ManifestosClient({
  manifestos,
  canUpload,
}: {
  manifestos: WorkspaceManifestoRecord[];
  canUpload: boolean;
}) {
  const router = useRouter();
  const [selectedPdf, setSelectedPdf] = React.useState<string | null>(
    manifestos[0]?.fileKey ?? null
  );
  const [msg, setMsg] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    setErr(null);
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/workspace/manifestos", {
      method: "POST",
      body: fd,
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setErr(data.error || "Upload failed.");
      return;
    }
    setMsg(`Saved manifesto "${data.id}" cleanly.`);
    if (data.fileKey) setSelectedPdf(data.fileKey);
    router.refresh();
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-5">
        <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5">
          <h1 className="text-xl font-bold">Manifesto Repository</h1>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Every pledge must trace back to an archived manifesto PDF stored in <code>/data/manifestos/</code>.
          </p>

          <ul className="mt-4 space-y-2.5">
            {manifestos.map((m) => (
              <li
                key={m.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3.5 text-xs"
              >
                <div>
                  <p className="font-bold">{m.titleEn}</p>
                  <p className="text-[var(--ink-muted)]">
                    Party: {m.partyId.toUpperCase()} • {m.electionYear} • {m.language.toUpperCase()}
                    {m.pageCount ? ` • ${m.pageCount} pages` : ""}
                  </p>
                </div>
                {m.fileKey && (
                  <button
                    type="button"
                    onClick={() => setSelectedPdf(m.fileKey)}
                    className="min-h-[44px] shrink-0 rounded-full bg-[var(--md-secondary-container)] px-4 font-semibold text-[var(--md-on-secondary-container)]"
                  >
                    View PDF
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>

        {canUpload && (
          <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5">
            <h2 className="text-base font-bold">Upload Manifesto PDF</h2>
            {msg && (
              <p className="mt-2 rounded-xl bg-[var(--status-fulfilled-bg)] px-3 py-2 text-xs font-semibold text-[var(--status-fulfilled)]">
                {msg}
              </p>
            )}
            {err && (
              <p className="mt-2 rounded-xl bg-[var(--status-unfulfilled-bg)] px-3 py-2 text-xs font-semibold text-[var(--status-unfulfilled)]">
                {err}
              </p>
            )}
            <form onSubmit={handleUpload} className="mt-3 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold">Party ID</label>
                  <select
                    name="partyId"
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
                  >
                    <option value="pmln">PML-N</option>
                    <option value="pti">PTI</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold">Election Year</label>
                  <input
                    name="electionYear"
                    type="number"
                    defaultValue={2024}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold">Title (English)</label>
                <input
                  name="titleEn"
                  required
                  placeholder="PTI Election Manifesto 2024"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
                />
              </div>
              <div>
                <label className="font-semibold">Title (Urdu)</label>
                <input
                  name="titleUr"
                  dir="rtl"
                  required
                  placeholder="پاکستان تحریکِ انصاف منشور 2024"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
                />
              </div>
              <div>
                <label className="font-semibold">Manifesto PDF File (max 40 MB)</label>
                <input
                  name="file"
                  type="file"
                  accept="application/pdf,.pdf"
                  className="mt-1 block w-full text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] w-full rounded-full bg-[var(--md-primary)] px-5 font-semibold text-[var(--md-on-primary)]"
              >
                {busy ? "Uploading…" : "Save Manifesto"}
              </button>
            </form>
          </section>
        )}
      </div>

      <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 lg:col-span-7">
        <h2 className="text-base font-bold">
          PDF Document Viewer {selectedPdf ? `— ${selectedPdf}` : ""}
        </h2>
        {selectedPdf ? (
          <div className="mt-3 overflow-hidden rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)]">
            <iframe
              title={`Manifesto PDF ${selectedPdf}`}
              src={`/api/workspace/manifestos/${encodeURIComponent(selectedPdf)}`}
              className="h-[640px] w-full"
            />
          </div>
        ) : (
          <p className="mt-3 text-xs text-[var(--ink-muted)]">Select a manifesto to preview.</p>
        )}
      </section>
    </div>
  );
}

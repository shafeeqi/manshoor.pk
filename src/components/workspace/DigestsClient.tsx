"use client";

import React from "react";
import { useRouter } from "next/navigation";
import type { WorkspaceDigestRecord, WorkspaceStatusChangeRecord } from "@/db/workspace-store";

type EnrichedChange = WorkspaceStatusChangeRecord & {
  pledgeCode: string;
  summaryEn: string;
  summaryUr: string;
};

export function DigestsClient({
  digests,
  recentChanges,
  canPublish,
}: {
  digests: WorkspaceDigestRecord[];
  recentChanges: EnrichedChange[];
  canPublish: boolean;
}) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = React.useState<string[]>(() =>
    recentChanges.slice(0, 3).map((c) => c.id)
  );
  const [titleEn, setTitleEn] = React.useState("Manshoor Weekly Ledger Update");
  const [titleUr, setTitleUr] = React.useState("منشور ہفتہ وار تصدیقی خلاصہ");
  const [bodyEn, setBodyEn] = React.useState(() =>
    recentChanges
      .slice(0, 3)
      .map((c) => `• ${c.pledgeCode} → ${c.toStatus.toUpperCase()}: ${c.summaryEn}`)
      .join("\n")
  );
  const [bodyUr, setBodyUr] = React.useState(() =>
    recentChanges
      .slice(0, 3)
      .map((c) => `• ${c.pledgeCode} (${c.toStatus}): ${c.summaryUr}`)
      .join("\n")
  );
  const [copied, setCopied] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);

  async function saveDigest(e: React.FormEvent) {
    e.preventDefault();
    const today = new Date().toISOString().slice(0, 10);
    const res = await fetch("/api/workspace/digests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        periodStart: today,
        periodEnd: today,
        titleEn,
        titleUr,
        bodyEn,
        bodyUr,
        statusChangeIds: selectedIds,
      }),
    });
    if (res.ok) {
      setMsg("Bilingual digest saved.");
      router.refresh();
    }
  }

  async function copyWhatsApp() {
    const text = `*${titleEn}*\n${bodyEn}\n\n*${titleUr}*\n${bodyUr}\n\nhttps://manshoor.pk`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">Bilingual WhatsApp Digest Composer</h1>
          <button
            type="button"
            onClick={copyWhatsApp}
            className="min-h-[44px] rounded-full bg-[var(--status-fulfilled)] px-4 text-xs font-semibold text-white"
          >
            {copied ? "Copied for WhatsApp ✓" : "Copy WhatsApp Broadcast Text"}
          </button>
        </div>

        {msg && (
          <p className="mt-3 rounded-xl bg-[var(--status-fulfilled-bg)] px-3 py-2 text-xs font-semibold text-[var(--status-fulfilled)]">
            {msg}
          </p>
        )}

        <form onSubmit={saveDigest} className="mt-4 space-y-3 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="font-semibold">Title (EN)</label>
              <input
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
              />
            </div>
            <div>
              <label className="font-semibold">Title (UR)</label>
              <input
                dir="rtl"
                value={titleUr}
                onChange={(e) => setTitleUr(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold">English WhatsApp Digest</label>
            <textarea
              rows={5}
              value={bodyEn}
              onChange={(e) => setBodyEn(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3"
            />
          </div>

          <div>
            <label className="font-semibold">Urdu WhatsApp Digest</label>
            <textarea
              rows={5}
              dir="rtl"
              value={bodyUr}
              onChange={(e) => setBodyUr(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3"
            />
          </div>

          {canPublish && (
            <button
              type="submit"
              className="min-h-[46px] rounded-full bg-[var(--md-primary)] px-6 font-semibold text-[var(--md-on-primary)]"
            >
              Save Digest Record
            </button>
          )}
        </form>
      </section>

      <section className="space-y-4 rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 lg:col-span-5">
        <h2 className="text-base font-bold">Recent Verified Status Changes</h2>
        <div className="space-y-2 text-xs">
          {recentChanges.map((ch) => (
            <label
              key={ch.id}
              className="flex cursor-pointer items-start gap-2 rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-2.5"
            >
              <input
                type="checkbox"
                checked={selectedIds.includes(ch.id)}
                onChange={(e) =>
                  setSelectedIds((prev) =>
                    e.target.checked ? [...prev, ch.id] : prev.filter((id) => id !== ch.id)
                  )
                }
              />
              <div>
                <p className="font-bold">
                  {ch.pledgeCode} → {ch.toStatus}
                </p>
                <p className="text-[var(--ink-muted)]">{ch.summaryEn}</p>
              </div>
            </label>
          ))}
        </div>

        <h3 className="pt-2 text-sm font-bold">Saved Digests ({digests.length})</h3>
        <ul className="space-y-2 text-xs">
          {digests.map((d) => (
            <li
              key={d.id}
              className="rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-2.5"
            >
              <strong>{d.titleEn}</strong> ({d.createdAt.slice(0, 10)})
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

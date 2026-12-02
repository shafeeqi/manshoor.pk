"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { WorkspaceSubmissionRecord } from "@/db/workspace-store";

export function SubmissionsClient({
  submissions,
  canTriage,
}: {
  submissions: WorkspaceSubmissionRecord[];
  canTriage: boolean;
}) {
  const router = useRouter();
  const [msg, setMsg] = React.useState<string | null>(null);

  async function updateStatus(
    submissionId: string,
    triageStatus: WorkspaceSubmissionRecord["triageStatus"]
  ) {
    const res = await fetch("/api/workspace/submissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submissionId, triageStatus }),
    });
    if (res.ok) {
      setMsg(`Submission marked as "${triageStatus}".`);
      router.refresh();
    }
  }

  return (
    <div className="space-y-4">
      <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5">
        <h1 className="text-xl font-bold">Public Tips & Evidence Submissions ({submissions.length})</h1>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          Citizen-submitted documents and links never publish directly; Civic Innovators must verify and cite them as primary/credible evidence.
        </p>
        {msg && (
          <p className="mt-3 rounded-xl bg-[var(--status-fulfilled-bg)] px-3 py-2 text-xs font-semibold text-[var(--status-fulfilled)]">
            {msg}
          </p>
        )}
      </section>

      <div className="space-y-3">
        {submissions.map((sub) => (
          <article
            key={sub.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-4 text-xs"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[var(--md-primary-container)] px-2 py-0.5 font-mono font-bold text-[var(--md-on-primary-container)]">
                  {sub.pledgeCode ?? "General Tip"}
                </span>
                <span className="rounded-full bg-[var(--md-surface-container-high)] px-2.5 py-0.5 font-semibold uppercase">
                  {sub.triageStatus}
                </span>
                <span className="text-[var(--ink-muted)]">{sub.createdAt.slice(0, 10)}</span>
              </div>
              <p className="text-sm font-semibold">{sub.message}</p>
              {sub.url && (
                <a
                  href={sub.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block font-semibold text-[var(--md-primary)] underline"
                >
                  {sub.url} ↗
                </a>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {sub.pledgeId && (
                <Link
                  href={`/workspace/verify/${sub.pledgeId}`}
                  className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--md-secondary-container)] px-4 font-semibold text-[var(--md-on-secondary-container)]"
                >
                  Verify Pledge →
                </Link>
              )}
              {canTriage && (
                <>
                  <button
                    type="button"
                    onClick={() => updateStatus(sub.id, "reviewing")}
                    className="min-h-[44px] rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3.5 font-semibold"
                  >
                    Reviewing
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(sub.id, "promoted_to_evidence")}
                    className="min-h-[44px] rounded-full bg-[var(--status-fulfilled-bg)] px-3.5 font-semibold text-[var(--status-fulfilled)]"
                  >
                    Promoted ✓
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(sub.id, "dismissed")}
                    className="min-h-[44px] rounded-full bg-[var(--status-unfulfilled-bg)] px-3.5 font-semibold text-[var(--status-unfulfilled)]"
                  >
                    Dismiss
                  </button>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

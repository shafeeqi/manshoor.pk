import React from "react";
import { getWorkspaceOverview, listAuditLogs } from "@/db/workspace-store";
import { requireVerifiedWorkspaceSession } from "@/lib/auth/session";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";

export const dynamic = "force-dynamic";

export default async function WorkspaceAuditPage({
  searchParams,
}: {
  searchParams: Promise<{ action?: string; entityType?: string }>;
}) {
  const session = await requireVerifiedWorkspaceSession();
  const sp = await searchParams;
  const [overview, logs] = await Promise.all([
    getWorkspaceOverview(),
    listAuditLogs({ action: sp.action, entityType: sp.entityType }),
  ]);

  return (
    <WorkspaceShell
      user={session}
      currentPath="/workspace/audit"
      launchEnabled={overview.launchEnabled}
    >
      <div className="space-y-5">
        <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold">Append-Only Audit Log ({logs.length})</h1>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Protected by PostgreSQL <code>prevent_append_only_mutation()</code> trigger — records cannot be edited or deleted.
              </p>
            </div>
            <form method="GET" action="/workspace/audit" className="flex flex-wrap gap-2 text-xs">
              <input
                type="search"
                name="action"
                defaultValue={sp.action ?? ""}
                placeholder="Filter action…"
                className="min-h-[44px] rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-4"
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-full bg-[var(--md-primary)] px-4 font-semibold text-[var(--md-on-primary)]"
              >
                Filter
              </button>
            </form>
          </div>
        </section>

        <div className="overflow-x-auto rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)]">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--md-outline-variant)] bg-[var(--md-surface-container)]">
                <th className="px-4 py-3 font-bold">Timestamp</th>
                <th className="px-4 py-3 font-bold">Role</th>
                <th className="px-4 py-3 font-bold">Action</th>
                <th className="px-4 py-3 font-bold">Entity</th>
                <th className="px-4 py-3 font-bold">Reason / Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-[var(--md-outline-variant)]/50 last:border-0"
                >
                  <td className="px-4 py-2.5 font-mono text-[11px] text-[var(--ink-muted)]">
                    {row.createdAt.slice(0, 19).replace("T", " ")}
                  </td>
                  <td className="px-4 py-2.5 font-semibold">{row.actorRole}</td>
                  <td className="px-4 py-2.5 font-mono font-bold text-[var(--md-primary)]">
                    {row.action}
                  </td>
                  <td className="px-4 py-2.5">
                    {row.entityType} ({row.entityId.slice(0, 18)})
                  </td>
                  <td className="px-4 py-2.5">{row.reason ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </WorkspaceShell>
  );
}

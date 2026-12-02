"use client";

import React from "react";
import { useRouter } from "next/navigation";
import type { AttributionPreference, Role } from "@/lib/workflow";

interface SafeUserRow {
  id: string;
  email: string;
  roles: Role[];
  fullName: string;
  displayName: string;
  attributionPreference: AttributionPreference;
  hideIdentityOverride: boolean;
  publicAttributionPreview: string;
  affiliation: string | null;
  totpEnabled: boolean;
  active: boolean;
}

const ALL_ROLES: Role[] = [
  "admin",
  "editor",
  "research_consultant",
  "civic_innovator",
  "journalist",
  "cso_partner",
];

export function UsersClient({ users }: { users: SafeUserRow[] }) {
  const router = useRouter();
  const [msg, setMsg] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  async function patchUser(userId: string, patch: Record<string, unknown>, label: string) {
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/workspace/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, ...patch }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErr(data.error || "Update failed.");
      return;
    }
    setMsg(label);
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5">
        <h1 className="text-xl font-bold">Contributor Roles & Safety Identity Protection</h1>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          Contributors choose their public attribution. Enabling{" "}
          <strong>Hide Identity Override</strong> immediately anonymizes any contributor (such as young women civic innovators) to{" "}
          <code>Manshoor Verification Team</code> across public citations. Individual gender is never displayed here.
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
      </section>

      <div className="space-y-3">
        {users.map((u) => (
          <article
            key={u.id}
            className="rounded-[20px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-4 text-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold">{u.fullName}</span>
                  <span className="font-mono text-[var(--ink-muted)]">{u.email}</span>
                  <span className="rounded-full bg-[var(--md-surface-container-high)] px-2.5 py-0.5 font-semibold">
                    2FA: {u.totpEnabled ? "Enrolled ✓" : "Pending setup"}
                  </span>
                </div>
                <p className="text-[var(--ink-secondary)]">
                  Public Attribution Preview:{" "}
                  <strong>{u.publicAttributionPreview}</strong> (Preference:{" "}
                  <code>{u.attributionPreference}</code>)
                </p>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {ALL_ROLES.map((role) => {
                    const has = u.roles.includes(role);
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => {
                          const nextRoles = has
                            ? u.roles.filter((r) => r !== role)
                            : [...u.roles, role];
                          if (nextRoles.length === 0) return;
                          patchUser(u.id, { roles: nextRoles }, `Updated roles for ${u.email}.`);
                        }}
                        className={`min-h-[44px] rounded-full px-3.5 font-semibold ${
                          has
                            ? "bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]"
                            : "border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] text-[var(--ink-muted)]"
                        }`}
                      >
                        {has ? "✓ " : "+ "}
                        {role}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={`Attribution for ${u.email}`}
                  value={u.attributionPreference}
                  onChange={(e) =>
                    patchUser(
                      u.id,
                      { attributionPreference: e.target.value },
                      `Attribution updated for ${u.email}.`
                    )
                  }
                  className="min-h-[44px] rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3 font-semibold"
                >
                  <option value="team_only">Team Only</option>
                  <option value="initials">Initials</option>
                  <option value="first_name">First Name</option>
                  <option value="full_name">Full Name</option>
                </select>

                <button
                  type="button"
                  onClick={() =>
                    patchUser(
                      u.id,
                      { hideIdentityOverride: !u.hideIdentityOverride },
                      u.hideIdentityOverride
                        ? `Removed emergency identity hide for ${u.email}.`
                        : `Emergency Hide Identity enabled for ${u.email} — anonymized immediately.`
                    )
                  }
                  className={`min-h-[44px] rounded-full px-4 font-semibold ${
                    u.hideIdentityOverride
                      ? "bg-[var(--status-partial-bg)] text-[var(--status-partial)] ring-1 ring-[var(--status-partial)]/30"
                      : "border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)]"
                  }`}
                >
                  {u.hideIdentityOverride ? "Identity Hidden ✓" : "One-Click Hide Identity"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    patchUser(
                      u.id,
                      { active: !u.active },
                      `${u.email} ${u.active ? "deactivated" : "reactivated"}.`
                    )
                  }
                  className={`min-h-[44px] rounded-full px-4 font-semibold ${
                    u.active
                      ? "bg-[var(--status-fulfilled-bg)] text-[var(--status-fulfilled)]"
                      : "bg-[var(--status-unfulfilled-bg)] text-[var(--status-unfulfilled)]"
                  }`}
                >
                  {u.active ? "Active" : "Suspended"}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

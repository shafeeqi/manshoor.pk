"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChamakPatti, ManshoorLogo } from "@/components/ornaments";
import type { Role } from "@/lib/workflow";

interface WorkspaceShellProps {
  user: {
    email: string;
    roles: Role[];
    twoFactorVerified: boolean;
  };
  currentPath: string;
  launchEnabled: boolean;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  href: string;
  label: string;
  roles?: Role[];
}> = [
  { href: "/workspace", label: "Dashboard" },
  { href: "/workspace/manifestos", label: "Manifestos" },
  { href: "/workspace/import", label: "Import / Export" },
  { href: "/workspace/corrections", label: "Corrections" },
  { href: "/workspace/submissions", label: "Submissions" },
  { href: "/workspace/digests", label: "Digests" },
  { href: "/workspace/users", label: "Users & Safety", roles: ["admin"] },
  { href: "/workspace/settings", label: "Settings", roles: ["editor", "admin"] },
  { href: "/workspace/audit", label: "Audit Log" },
  { href: "/workspace/reports", label: "Reports" },
];

export function WorkspaceShell({
  user,
  currentPath,
  launchEnabled,
  children,
}: WorkspaceShellProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = React.useState(false);

  async function handleLogout() {
    setSigningOut(true);
    await fetch("/api/workspace/auth/logout", { method: "POST" });
    router.push("/workspace/login");
    router.refresh();
  }

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.some((r) => user.roles.includes(r))
  );

  return (
    <div className="min-h-screen bg-[var(--md-surface)] text-[var(--ink-primary)]">
      <header className="sticky top-0 z-30 border-b border-[var(--md-outline-variant)] bg-[var(--md-surface-container)]/95 backdrop-blur-md">
        <ChamakPatti heightClass="h-1" />
        <div className="mx-auto max-w-7xl px-4 py-2.5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <Link href="/workspace" className="shrink-0">
                <ManshoorLogo compact showPlaceholderBadge={false} />
              </Link>
              <span className="rounded-full bg-[var(--md-primary-container)] px-3 py-1 text-xs font-bold text-[var(--md-on-primary-container)]">
                Verification Workspace
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  launchEnabled
                    ? "bg-[var(--status-fulfilled-bg)] text-[var(--status-fulfilled)]"
                    : "bg-[var(--status-partial-bg)] text-[var(--status-partial)]"
                }`}
              >
                {launchEnabled ? "Public Site: LIVE" : "Pre-Launch Staff Mode"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Link
                href="/en?preview=staff"
                className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3.5 font-semibold hover:bg-[var(--md-surface-container-high)]"
              >
                Preview Public Site ↗
              </Link>
              <span className="hidden rounded-full bg-[var(--md-surface-container-high)] px-3 py-1.5 font-medium sm:inline-flex">
                {user.email} • {user.roles.join(", ")}
                {user.twoFactorVerified ? " • 2FA ✓" : ""}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-4 font-semibold hover:bg-[var(--md-surface-container-high)] disabled:opacity-60"
              >
                {signingOut ? "Signing out…" : "Sign Out"}
              </button>
            </div>
          </div>

          <nav
            aria-label="Workspace Navigation"
            className="mt-2 flex items-center gap-1 overflow-x-auto pb-1"
          >
            {visibleNav.map((item) => {
              const active =
                item.href === "/workspace"
                  ? currentPath === "/workspace"
                  : currentPath.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex min-h-[44px] shrink-0 items-center rounded-full px-3.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]"
                      : "text-[var(--ink-secondary)] hover:bg-[var(--md-surface-container-high)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}

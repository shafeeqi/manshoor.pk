"use client";

import React from "react";
import { useRouter } from "next/navigation";
import type { WorkspaceSettingsMap } from "@/db/workspace-store";

export function SettingsClient({ initial }: { initial: WorkspaceSettingsMap }) {
  const router = useRouter();
  const [launchEnabled, setLaunchEnabled] = React.useState(initial.launch_enabled.enabled);
  const [funderEnabled, setFunderEnabled] = React.useState(initial.funder_ack_enabled.enabled);
  const [funderEn, setFunderEn] = React.useState(initial.funder_ack_enabled.text_en);
  const [funderUr, setFunderUr] = React.useState(initial.funder_ack_enabled.text_ur);
  const [numeralStyle, setNumeralStyle] = React.useState(initial.numeral_style.style);
  const [whatsappUrl, setWhatsappUrl] = React.useState(initial.whatsapp_channel_url.url);
  const [rules, setRules] = React.useState(initial.status_rules);
  const [msg, setMsg] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  async function saveKey(key: keyof WorkspaceSettingsMap, value: unknown, label: string) {
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/workspace/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErr(data.error || "Failed to update settings.");
      return;
    }
    setMsg(label);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5">
        <h1 className="text-xl font-bold">Platform Configuration & Launch Controls</h1>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          Manage the public launch gate, funder acknowledgment placeholder, bilingual numerals, WhatsApp Channel URL, and verification thresholds.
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="space-y-4 rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 text-xs">
          <h2 className="text-base font-bold">Public Launch & Branding Controls</h2>
          <label className="flex min-h-[44px] items-center justify-between rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-4 font-semibold">
            <span>Public Launch Enabled (when OFF, staff preview via ?preview=staff)</span>
            <input
              type="checkbox"
              checked={launchEnabled}
              onChange={(e) => {
                setLaunchEnabled(e.target.checked);
                saveKey("launch_enabled", { enabled: e.target.checked }, "Updated public launch switch.");
              }}
            />
          </label>

          <div>
            <label className="font-semibold">WhatsApp Channel URL</label>
            <div className="mt-1 flex gap-2">
              <input
                value={whatsappUrl}
                onChange={(e) => setWhatsappUrl(e.target.value)}
                className="min-h-[44px] flex-1 rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3"
              />
              <button
                type="button"
                onClick={() =>
                  saveKey("whatsapp_channel_url", { url: whatsappUrl }, "Saved WhatsApp Channel URL.")
                }
                className="min-h-[44px] rounded-full bg-[var(--md-primary)] px-4 font-semibold text-[var(--md-on-primary)]"
              >
                Save
              </button>
            </div>
          </div>

          <div>
            <label className="font-semibold">Urdu Page Numeral Format</label>
            <div className="mt-1 flex gap-2">
              <select
                value={numeralStyle}
                onChange={(e) => {
                  const val = e.target.value as typeof numeralStyle;
                  setNumeralStyle(val);
                  saveKey("numeral_style", { style: val }, "Saved numeral preference.");
                }}
                className="min-h-[44px] rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3 font-semibold"
              >
                <option value="western">Western Digits (0–9)</option>
                <option value="urdu_eastern">Eastern Arabic / Urdu (۰–۹)</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3.5">
            <label className="flex items-center gap-2 font-bold">
              <input
                type="checkbox"
                checked={funderEnabled}
                onChange={(e) => setFunderEnabled(e.target.checked)}
              />
              <span>Show Funder Acknowledgement Block on /about</span>
            </label>
            <input
              value={funderEn}
              onChange={(e) => setFunderEn(e.target.value)}
              placeholder="Funder acknowledgment (English)"
              className="min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] px-3"
            />
            <input
              dir="rtl"
              value={funderUr}
              onChange={(e) => setFunderUr(e.target.value)}
              placeholder="مالی معاونت کا اعتراف (اردو)"
              className="min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] px-3"
            />
            <button
              type="button"
              onClick={() =>
                saveKey(
                  "funder_ack_enabled",
                  { enabled: funderEnabled, text_en: funderEn, text_ur: funderUr },
                  "Saved funder acknowledgment settings."
                )
              }
              className="min-h-[44px] rounded-full bg-[var(--md-secondary-container)] px-4 font-semibold text-[var(--md-on-secondary-container)]"
            >
              Save Funder Settings
            </button>
          </div>
        </section>

        <section className="space-y-4 rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 text-xs">
          <h2 className="text-base font-bold">Verification Evidence Thresholds</h2>
          <p className="text-[var(--ink-muted)]">
            These rules are enforced both by the workspace verifier and PostgreSQL commit triggers.
          </p>

          {(["fulfilled", "partially_fulfilled", "unfulfilled"] as const).map((statusKey) => (
            <div
              key={statusKey}
              className="grid grid-cols-2 gap-3 rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3.5"
            >
              <div>
                <p className="font-bold uppercase">{statusKey}</p>
                <label className="mt-1 block">Min Total Sources</label>
                <input
                  type="number"
                  min={1}
                  value={rules[statusKey].min_total_sources}
                  onChange={(e) =>
                    setRules((prev) => ({
                      ...prev,
                      [statusKey]: {
                        ...prev[statusKey],
                        min_total_sources: Math.max(1, Number(e.target.value)),
                      },
                    }))
                  }
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] px-3"
                />
              </div>
              <div>
                <p className="font-bold opacity-0">Primary</p>
                <label className="mt-1 block">Min Primary Official Sources</label>
                <input
                  type="number"
                  min={0}
                  value={rules[statusKey].min_primary_official_sources}
                  onChange={(e) =>
                    setRules((prev) => ({
                      ...prev,
                      [statusKey]: {
                        ...prev[statusKey],
                        min_primary_official_sources: Math.max(0, Number(e.target.value)),
                      },
                    }))
                  }
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--md-outline-variant)] px-3"
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() => saveKey("status_rules", rules, "Updated verification evidence rules.")}
            className="min-h-[46px] rounded-full bg-[var(--md-primary)] px-6 font-semibold text-[var(--md-on-primary)]"
          >
            Save Evidence Thresholds
          </button>
        </section>
      </div>
    </div>
  );
}

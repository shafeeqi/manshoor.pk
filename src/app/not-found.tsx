import React from "react";
import Link from "next/link";
import { ChamakPatti, PhoolBorder } from "@/components/ornaments";

/**
 * Signature Moment #9 (Material 3): 404 — "آگے راستہ بند ہے — Road closed ahead"
 */
export default function GlobalNotFound() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[var(--md-surface)] text-[var(--ink-primary)]">
      <PhoolBorder />
      <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-12 text-center">
        <div className="w-full overflow-hidden rounded-[28px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] shadow-[var(--md-elevation-2)]">
          <ChamakPatti heightClass="h-1.5" />
          <div className="p-8">
            <svg
              aria-hidden="true"
              viewBox="0 0 180 120"
              className="mx-auto h-28 w-44"
              fill="none"
            >
              <rect x="84" y="65" width="12" height="50" rx="4" fill="#15110F" />
              <polygon
                points="90,8 168,72 12,72"
                fill="var(--truck-yellow)"
                stroke="#15110F"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <rect x="44" y="46" width="92" height="14" rx="4" fill="var(--truck-vermilion)" />
            </svg>

            <h1
              lang="ur"
              dir="rtl"
              className="font-ur-display mt-4 text-3xl font-bold text-[var(--status-unfulfilled)]"
            >
              آگے راستہ بند ہے
            </h1>
            <p className="font-en-display mt-1 text-lg text-[var(--ink-primary)]">
              ROAD CLOSED AHEAD • 404
            </p>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              The pledge or milestone you looked for does not exist at this route.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/en/pledges"
                className="chamak-shimmer inline-flex min-h-[44px] items-center rounded-full bg-[var(--md-primary)] px-6 text-sm font-semibold text-[var(--md-on-primary)] shadow-sm"
              >
                Explore Pledges (EN)
              </Link>
              <Link
                href="/ur/pledges"
                className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--md-outline)] bg-[var(--md-surface-container-lowest)] px-6 text-sm font-semibold text-[var(--ink-primary)]"
              >
                وعدے دیکھیں (اردو)
              </Link>
            </div>
          </div>
        </div>
      </main>
      <PhoolBorder />
    </div>
  );
}

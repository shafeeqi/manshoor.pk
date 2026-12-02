import React from "react";

interface ManshoorLogoProps {
  compact?: boolean;
  showPlaceholderBadge?: boolean;
}

/**
 * Placeholder wordmark SVG inside a clean Material 3 tonal pill frame.
 */
export function ManshoorLogo({
  compact = false,
  showPlaceholderBadge = true,
}: ManshoorLogoProps) {
  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <div
        className={`ornament-frame inline-flex items-center rounded-2xl bg-[var(--truck-blue)] text-[#FFFDF7] shadow-sm ring-1 ring-white/20 ${
          compact ? "gap-2 px-2.5 py-1.5" : "gap-3 px-3.5 py-2"
        }`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 40 40"
          className={compact ? "h-7 w-7 shrink-0" : "h-9 w-9 shrink-0"}
          fill="none"
        >
          <circle cx="20" cy="20" r="18" fill="var(--truck-yellow)" />
          <circle cx="20" cy="20" r="12" fill="var(--truck-vermilion)" />
          <polygon points="20,9 23,17 31,20 23,23 20,31 17,23 9,20 17,17" fill="#FFFDF7" />
          <circle cx="20" cy="20" r="3" fill="var(--truck-emerald)" />
        </svg>

        <div className="flex flex-col leading-none">
          <span
            lang="ur"
            dir="rtl"
            className={`font-ur-display text-[var(--truck-yellow)] ${
              compact ? "text-lg" : "text-2xl"
            }`}
            style={{ lineHeight: 1.35 }}
          >
            منشور
          </span>
          <span
            dir="ltr"
            className={`font-en-display text-[#FFFDF7] ${
              compact ? "text-[11px]" : "text-sm"
            }`}
          >
            MANSHOOR.PK
          </span>
        </div>
      </div>

      {showPlaceholderBadge && (
        <span className="rounded-full border border-dashed border-[var(--md-outline)] bg-[var(--md-surface-container)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          Placeholder Wordmark
        </span>
      )}
    </div>
  );
}

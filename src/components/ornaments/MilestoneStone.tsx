import React from "react";

interface MilestoneStoneProps {
  title: string;
  date: string;
  note: string;
  badgeText?: string;
  highlight?: "official" | "checkpoint" | "default";
}

/**
 * MilestoneStone: Pakistani highway kilometer marker paired with a clean Material 3 tonal card.
 */
export function MilestoneStone({
  title,
  date,
  note,
  badgeText,
  highlight = "default",
}: MilestoneStoneProps) {
  const capColor =
    highlight === "checkpoint"
      ? "var(--truck-emerald)"
      : highlight === "official"
      ? "var(--truck-yellow)"
      : "var(--truck-turquoise)";

  return (
    <div className="flex items-start gap-3">
      <svg
        aria-hidden="true"
        viewBox="0 0 56 72"
        className="h-14 w-11 shrink-0"
        fill="none"
      >
        <path
          d="M6 68V26C6 12 15 4 28 4C41 4 50 12 50 26V68H6Z"
          fill="var(--md-surface-container-lowest)"
          stroke="var(--md-outline)"
          strokeWidth="2.5"
        />
        <path
          d="M7.5 26C7.5 13 16 5.5 28 5.5C40 5.5 48.5 13 48.5 26H7.5Z"
          fill={capColor}
        />
        <line
          x1="15"
          y1="38"
          x2="41"
          y2="38"
          stroke="var(--ink-primary)"
          strokeWidth="2.2"
        />
        <line
          x1="18"
          y1="47"
          x2="38"
          y2="47"
          stroke="var(--ink-muted)"
          strokeWidth="2"
        />
      </svg>

      <div className="min-w-0 flex-1 rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[var(--ink-primary)]">
            {title}
          </h4>
          {badgeText && (
            <span className="rounded-lg bg-[var(--md-secondary-container)] px-2.5 py-0.5 text-xs font-semibold text-[var(--md-on-secondary-container)]">
              <bdi>{badgeText}</bdi>
            </span>
          )}
        </div>
        <p className="mt-1 text-xs font-medium text-[var(--ink-muted)]">
          <bdi>{date}</bdi>
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">{note}</p>
      </div>
    </div>
  );
}

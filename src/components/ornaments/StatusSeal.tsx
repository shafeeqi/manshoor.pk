import React from "react";

export type PledgeStatusKey =
  | "fulfilled"
  | "partially_fulfilled"
  | "unfulfilled"
  | "unverified";

interface StatusSealProps {
  status: PledgeStatusKey;
  label: string;
  animateStamp?: boolean;
  size?: "sm" | "md";
}

function StatusMotif({ status }: { status: PledgeStatusKey }) {
  switch (status) {
    case "fulfilled":
      return (
        <svg aria-hidden="true" viewBox="0 0 28 28" className="h-5 w-5 shrink-0" fill="none">
          <circle cx="14" cy="5" r="3" fill="currentColor" opacity="0.25" />
          <circle cx="20.4" cy="7.6" r="3" fill="currentColor" opacity="0.25" />
          <circle cx="23" cy="14" r="3" fill="currentColor" opacity="0.25" />
          <circle cx="20.4" cy="20.4" r="3" fill="currentColor" opacity="0.25" />
          <circle cx="14" cy="23" r="3" fill="currentColor" opacity="0.25" />
          <circle cx="7.6" cy="20.4" r="3" fill="currentColor" opacity="0.25" />
          <circle cx="5" cy="14" r="3" fill="currentColor" opacity="0.25" />
          <circle cx="7.6" cy="7.6" r="3" fill="currentColor" opacity="0.25" />
          <circle cx="14" cy="14" r="8" fill="currentColor" />
          <path
            d="M10.2 14.2L12.8 16.8L18 11.2"
            stroke="#FFFDF7"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "partially_fulfilled":
      return (
        <svg aria-hidden="true" viewBox="0 0 28 28" className="h-5 w-5 shrink-0" fill="none">
          <circle cx="14" cy="14" r="9.5" stroke="currentColor" strokeWidth="2.4" />
          <path d="M14 4.5A9.5 9.5 0 0 0 14 23.5Z" fill="currentColor" />
          <path d="M5 10C7 7 10 6 13 6" stroke="var(--status-partial-accent)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case "unfulfilled":
      return (
        <svg aria-hidden="true" viewBox="0 0 28 28" className="h-5 w-5 shrink-0" fill="none">
          <path
            d="M11 10L8.5 12.5C6.8 14.2 6.8 16.8 8.5 18.5C10.2 20.2 12.8 20.2 14.5 18.5L15.5 17.5"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M17 18L19.5 15.5C21.2 13.8 21.2 11.2 19.5 9.5C17.8 7.8 15.2 7.8 13.5 9.5L12.5 10.5"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path d="M11.5 6.5L12.5 8.5M16.5 21.5L15.5 19.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case "unverified":
      return (
        <svg aria-hidden="true" viewBox="0 0 28 28" className="h-5 w-5 shrink-0" fill="none">
          <polygon
            points="14,3 25,14 14,25 3,14"
            stroke="currentColor"
            strokeWidth="2.3"
            fill="none"
          />
          <text
            x="14"
            y="18"
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill="currentColor"
          >
            ?
          </text>
        </svg>
      );
  }
}

const STYLE_MAP: Record<
  PledgeStatusKey,
  { colorClass: string; bgClass: string; ringClass: string }
> = {
  fulfilled: {
    colorClass: "text-[var(--status-fulfilled)]",
    bgClass: "bg-[var(--status-fulfilled-bg)]",
    ringClass: "ring-[var(--status-fulfilled)]/30",
  },
  partially_fulfilled: {
    colorClass: "text-[var(--status-partial)]",
    bgClass: "bg-[var(--status-partial-bg)]",
    ringClass: "ring-[var(--status-partial)]/30",
  },
  unfulfilled: {
    colorClass: "text-[var(--status-unfulfilled)]",
    bgClass: "bg-[var(--status-unfulfilled-bg)]",
    ringClass: "ring-[var(--status-unfulfilled)]/30",
  },
  unverified: {
    colorClass: "text-[var(--status-unverified)]",
    bgClass: "bg-[var(--status-unverified-bg)]",
    ringClass: "ring-[var(--status-unverified)]/30",
  },
};

/**
 * StatusSeal: Material 3 Assist/Status Chip — colour + unique motif + text label.
 */
export function StatusSeal({
  status,
  label,
  animateStamp = false,
  size = "md",
}: StatusSealProps) {
  const styles = STYLE_MAP[status];
  const pad =
    size === "sm"
      ? "max-w-full px-3 py-1.5 text-[11px] sm:text-xs"
      : "max-w-full px-4 py-1.5 text-sm";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold leading-[1.6] ring-1 ${pad} ${styles.colorClass} ${styles.bgClass} ${styles.ringClass} ${
        animateStamp ? "stamp-reveal-anim" : ""
      }`}
    >
      <StatusMotif status={status} />
      <span>{label}</span>
    </span>
  );
}

import React from "react";

/**
 * PeacockCorner: Stylized decorative corner flourish with peacock-feather motif & lotus petal.
 * Mirrors cleanly in RTL.
 */
export function PeacockCorner({
  className = "",
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 80 80"
      className={`ornament-heavy ornament-frame h-14 w-14 rtl:-scale-x-100 ${
        flip ? "-scale-x-100" : ""
      } ${className}`}
      fill="none"
    >
      {/* Corner frame bracket */}
      <path
        d="M4 72 V14 C4 8.5, 8.5 4, 14 4 H72"
        stroke="var(--truck-yellow)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Stylized feather fan */}
      <ellipse
        cx="26"
        cy="26"
        rx="16"
        ry="11"
        transform="rotate(-45 26 26)"
        fill="var(--truck-emerald)"
      />
      <ellipse
        cx="26"
        cy="26"
        rx="10"
        ry="7"
        transform="rotate(-45 26 26)"
        fill="var(--truck-turquoise)"
      />
      <circle cx="25" cy="25" r="4.5" fill="var(--truck-blue)" />
      <circle cx="25" cy="25" r="2" fill="var(--truck-yellow)" />
      {/* Secondary petal */}
      <circle cx="48" cy="15" r="5" fill="var(--truck-magenta)" />
      <circle cx="48" cy="15" r="2" fill="var(--truck-yellow)" />
      <circle cx="15" cy="48" r="5" fill="var(--truck-marigold)" />
      <circle cx="15" cy="48" r="2" fill="var(--truck-yellow)" />
    </svg>
  );
}

import React from "react";

/**
 * MirrorDots: Shisha / mirror-work diamond & dot cluster motif.
 */
export function MirrorDots({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 24"
      className={`h-5 w-24 ${className}`}
      fill="none"
    >
      {[12, 36, 60, 84].map((cx, i) => (
        <g key={cx} transform={`translate(${cx}, 12)`}>
          <polygon
            points="0,-9 9,0 0,9 -9,0"
            fill={i % 2 === 0 ? "var(--truck-turquoise)" : "var(--truck-magenta)"}
            stroke="var(--truck-chrome)"
            strokeWidth="1.5"
          />
          <polygon points="0,-5 5,0 0,5 -5,0" fill="#FFFDF7" />
          <circle cx="0" cy="0" r="1.8" fill="var(--truck-yellow)" />
        </g>
      ))}
    </svg>
  );
}

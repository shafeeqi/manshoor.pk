import React from "react";

interface OrnamentProps {
  className?: string;
}

/**
 * PhoolBorder: Repeating floral & vine border strip inspired by Pakistani truck panels.
 */
export function PhoolBorder({ className = "" }: OrnamentProps) {
  return (
    <div
      aria-hidden="true"
      className={`ornament-frame w-full overflow-hidden select-none ${className}`}
    >
      <svg
        viewBox="0 0 720 36"
        preserveAspectRatio="none"
        className="h-4 w-full sm:h-5"
        fill="none"
      >
        <rect x="0" y="0" width="720" height="36" fill="var(--truck-blue)" />
        <line
          x1="0"
          y1="4"
          x2="720"
          y2="4"
          stroke="var(--truck-yellow)"
          strokeWidth="2.5"
        />
        <line
          x1="0"
          y1="32"
          x2="720"
          y2="32"
          stroke="var(--truck-yellow)"
          strokeWidth="2.5"
        />
        {Array.from({ length: 12 }).map((_, idx) => {
          const cx = 30 + idx * 60;
          return (
            <g key={cx} transform={`translate(${cx}, 18)`}>
              {/* Leaf vine links */}
              <path
                d="M-30 0 C-18 -8, -12 -8, -8 0 C-12 8, -18 8, -30 0 Z"
                fill="var(--truck-emerald)"
              />
              <path
                d="M30 0 C18 -8, 12 -8, 8 0 C12 8, 18 8, 30 0 Z"
                fill="var(--truck-emerald)"
              />
              {/* 6-petal phool rosette */}
              <circle cx="0" cy="-7" r="4" fill="var(--truck-magenta)" />
              <circle cx="6.5" cy="-3.5" r="4" fill="var(--truck-marigold)" />
              <circle cx="6.5" cy="3.5" r="4" fill="var(--truck-magenta)" />
              <circle cx="0" cy="7" r="4" fill="var(--truck-marigold)" />
              <circle cx="-6.5" cy="3.5" r="4" fill="var(--truck-magenta)" />
              <circle cx="-6.5" cy="-3.5" r="4" fill="var(--truck-marigold)" />
              <circle cx="0" cy="0" r="4.2" fill="var(--truck-yellow)" />
              <circle cx="0" cy="0" r="1.8" fill="var(--truck-vermilion)" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

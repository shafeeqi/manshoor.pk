import React from "react";

/**
 * TruckLoader: M3 tonal progress card with spinning truck-art wheel.
 */
export function TruckLoader({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 rounded-3xl bg-[var(--md-surface-container-low)] p-6 text-center shadow-sm"
    >
      <svg aria-hidden="true" viewBox="0 0 64 64" className="h-14 w-14" fill="none">
        <g className="truck-wheel-spin">
          <circle cx="32" cy="32" r="28" fill="#15110F" stroke="var(--truck-chrome)" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="19" fill="var(--truck-vermilion)" stroke="var(--truck-yellow)" strokeWidth="2.5" />
          {[0, 45, 90, 135].map((deg) => (
            <line
              key={deg}
              x1="32"
              y1="14"
              x2="32"
              y2="50"
              stroke="var(--truck-yellow)"
              strokeWidth="2.5"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
          <circle cx="32" cy="32" r="6" fill="var(--truck-emerald)" stroke="#FFFDF7" strokeWidth="2" />
        </g>
      </svg>
      <p className="text-sm font-medium text-[var(--ink-secondary)]">{label}</p>
    </div>
  );
}

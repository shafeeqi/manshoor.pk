import React from "react";

interface JhalarProps {
  className?: string;
  bells?: number;
}

/**
 * Jhalar: Hanging metallic chrome chain fringe with swaying bells.
 * Hidden automatically in Lite mode via .ornament-heavy.
 */
export function Jhalar({ className = "", bells = 32 }: JhalarProps) {
  const width = bells * 48;
  return (
    <div
      aria-hidden="true"
      className={`ornament-heavy ornament-frame w-full overflow-hidden select-none ${className}`}
    >
      <svg
        viewBox={`0 0 ${width} 38`}
        className="h-[38px] w-full"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <line
          x1="0"
          y1="3"
          x2={width}
          y2="3"
          stroke="var(--truck-chrome)"
          strokeWidth="3"
        />
        {Array.from({ length: bells }).map((_, i) => {
          const x = 24 + i * 48;
          const delay = `${(i % 4) * 0.25}s`;
          return (
            <g key={x}>
              {/* Swag chain */}
              {i < bells - 1 && (
                <path
                  d={`M ${x} 4 Q ${x + 24} 16 ${x + 48} 4`}
                  stroke="var(--truck-chrome)"
                  strokeWidth="2"
                  fill="none"
                />
              )}
              <g
                className="jhalar-bell"
                style={{
                  transformOrigin: `${x}px 4px`,
                  animationDelay: delay,
                }}
              >
                <line
                  x1={x}
                  y1="4"
                  x2={x}
                  y2="18"
                  stroke="var(--truck-chrome)"
                  strokeWidth="2"
                />
                <path
                  d={`M${x - 6} 27 C${x - 6} 20, ${x + 6} 20, ${x + 6} 27 Z`}
                  fill="var(--truck-yellow)"
                  stroke="#15110F"
                  strokeWidth="1.2"
                />
                <circle
                  cx={x}
                  cy="29.5"
                  r="2.4"
                  fill={i % 2 === 0 ? "var(--truck-vermilion)" : "var(--truck-turquoise)"}
                />
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

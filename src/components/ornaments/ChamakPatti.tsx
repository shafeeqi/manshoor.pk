import React from "react";

interface ChamakPattiProps {
  className?: string;
  heightClass?: string;
}

/**
 * ChamakPatti: Reflective tape diagonal bands (non-directional geometric stripes, never arrows).
 */
export function ChamakPatti({
  className = "",
  heightClass = "h-3",
}: ChamakPattiProps) {
  return (
    <div
      aria-hidden="true"
      className={`chamak-shimmer w-full rounded-sm border border-black/20 ${heightClass} ${className}`}
      style={{
        backgroundImage:
          "repeating-linear-gradient(-45deg, var(--truck-yellow) 0 10px, var(--truck-vermilion) 10px 20px, var(--truck-turquoise) 20px 30px, var(--truck-magenta) 30px 40px)",
      }}
    />
  );
}

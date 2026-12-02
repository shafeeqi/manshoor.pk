import React from "react";

/**
 * ParrotMark: Street fortune-teller parrot ("Tota Fāl") holding a promise card.
 */
export function ParrotMark({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 96"
      className={`h-20 w-20 rtl:-scale-x-100 ${className}`}
      fill="none"
    >
      {/* Perch */}
      <path
        d="M12 78 H84"
        stroke="var(--truck-marigold)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Tail */}
      <path
        d="M28 60 L14 86 L26 84 L35 64 Z"
        fill="var(--truck-blue)"
        stroke="#15110F"
        strokeWidth="1.5"
      />
      {/* Body */}
      <ellipse
        cx="44"
        cy="50"
        rx="16"
        ry="22"
        transform="rotate(-16 44 50)"
        fill="var(--truck-emerald)"
        stroke="#15110F"
        strokeWidth="1.8"
      />
      {/* Wing highlight */}
      <ellipse
        cx="38"
        cy="52"
        rx="9"
        ry="15"
        transform="rotate(-14 38 52)"
        fill="var(--truck-turquoise)"
      />
      {/* Head */}
      <circle
        cx="52"
        cy="26"
        r="12"
        fill="var(--truck-emerald)"
        stroke="#15110F"
        strokeWidth="1.8"
      />
      {/* Neck ring */}
      <path
        d="M42 34 Q52 38 61 33"
        stroke="var(--truck-magenta)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Beak */}
      <path
        d="M62 22 C71 22, 74 29, 68 33 C65 30, 62 28, 60 28 Z"
        fill="var(--truck-vermilion)"
        stroke="#15110F"
        strokeWidth="1.4"
      />
      {/* Eye */}
      <circle cx="55" cy="23" r="2.6" fill="#FFFDF7" />
      <circle cx="55.6" cy="23" r="1.3" fill="#15110F" />
      {/* Drawn Fāl promise card */}
      <rect
        x="67"
        y="27"
        width="20"
        height="26"
        rx="3"
        transform="rotate(8 67 27)"
        fill="var(--surface-panel)"
        stroke="var(--truck-yellow)"
        strokeWidth="2.5"
      />
      <line
        x1="71"
        y1="35"
        x2="82"
        y2="37"
        stroke="var(--truck-blue)"
        strokeWidth="2"
      />
      <line
        x1="70"
        y1="41"
        x2="81"
        y2="43"
        stroke="var(--truck-magenta)"
        strokeWidth="2"
      />
    </svg>
  );
}

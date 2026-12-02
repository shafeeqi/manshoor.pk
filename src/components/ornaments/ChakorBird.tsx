import React from "react";

/**
 * ChakorBird: Stylized Himalayan chakor bird ornament for section dividers.
 */
export function ChakorBird({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 72 64"
      className={`h-12 w-14 rtl:-scale-x-100 ${className}`}
      fill="none"
    >
      {/* Floral sprig */}
      <path
        d="M8 52 Q36 46 64 52"
        stroke="var(--truck-emerald)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Body */}
      <ellipse
        cx="34"
        cy="34"
        rx="14"
        ry="11"
        fill="var(--truck-chrome)"
        stroke="#15110F"
        strokeWidth="1.6"
      />
      {/* Wing */}
      <path
        d="M24 32 Q34 24 44 34 Q34 41 24 32 Z"
        fill="var(--truck-marigold)"
      />
      {/* Tail */}
      <path d="M20 35 L8 28 L14 40 Z" fill="var(--truck-blue)" />
      {/* Head */}
      <circle
        cx="46"
        cy="20"
        r="7.5"
        fill="var(--truck-chrome)"
        stroke="#15110F"
        strokeWidth="1.6"
      />
      {/* Eye band */}
      <path
        d="M42 18 Q48 21 44 26"
        stroke="#15110F"
        strokeWidth="2"
        fill="none"
      />
      {/* Beak & legs */}
      <polygon points="53,19 61,21 53,24" fill="var(--truck-vermilion)" />
      <line x1="31" y1="45" x2="29" y2="51" stroke="var(--truck-vermilion)" strokeWidth="2" />
      <line x1="38" y1="45" x2="40" y2="51" stroke="var(--truck-vermilion)" strokeWidth="2" />
      <circle cx="48" cy="18.5" r="1.4" fill="#15110F" />
    </svg>
  );
}

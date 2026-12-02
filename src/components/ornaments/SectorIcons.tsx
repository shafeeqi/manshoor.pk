import React from "react";

export type SectorIconKey =
  | "education"
  | "health"
  | "energy"
  | "water"
  | "agriculture"
  | "infrastructure"
  | "housing"
  | "digital"
  | "justice"
  | "women"
  | "youth"
  | "merged_districts";

interface SectorIconProps {
  sector: SectorIconKey;
  className?: string;
}

/**
 * Hand-painted truck-art style sector icons.
 * Strictly avoids banned symbols: no book (uses school archway), no lantern (uses sun + pylon),
 * no balance scale (uses fluted pillar + sealed document), no tiger/bat/arrow/kite.
 */
export function SectorIcon({ sector, className = "h-8 w-8" }: SectorIconProps) {
  switch (sector) {
    case "education":
      // School building with Mughal-inspired arch & bell tower (NO book)
      return (
        <svg aria-hidden="true" viewBox="0 0 48 48" className={className} fill="none">
          <path d="M8 40V22L24 12L40 22V40H8Z" fill="var(--surface-panel)" stroke="#15110F" strokeWidth="2.2" />
          <rect x="20" y="6" width="8" height="7" rx="1" fill="var(--truck-yellow)" stroke="#15110F" strokeWidth="2" />
          <circle cx="24" cy="9.5" r="1.5" fill="var(--truck-vermilion)" />
          <path d="M19 40V28C19 25 29 25 29 28V40" fill="var(--truck-blue)" stroke="#15110F" strokeWidth="2" />
          <rect x="11" y="25" width="5" height="5" fill="var(--truck-turquoise)" stroke="#15110F" strokeWidth="1.5" />
          <rect x="32" y="25" width="5" height="5" fill="var(--truck-turquoise)" stroke="#15110F" strokeWidth="1.5" />
        </svg>
      );

    case "health":
      // Clinic facade with medical plus
      return (
        <svg aria-hidden="true" viewBox="0 0 48 48" className={className} fill="none">
          <rect x="7" y="13" width="34" height="27" rx="4" fill="var(--surface-panel)" stroke="#15110F" strokeWidth="2.2" />
          <rect x="15" y="7" width="18" height="6" rx="2" fill="var(--truck-emerald)" stroke="#15110F" strokeWidth="2" />
          <path d="M24 19V34M16.5 26.5H31.5" stroke="var(--truck-vermilion)" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case "energy":
      // Sunburst + transmission pylon (NO lantern)
      return (
        <svg aria-hidden="true" viewBox="0 0 48 48" className={className} fill="none">
          <circle cx="24" cy="15" r="7" fill="var(--truck-yellow)" stroke="#15110F" strokeWidth="2" />
          <path d="M24 3V6M13 7L15 9M35 7L33 9M10 15H13M35 15H38" stroke="var(--truck-marigold)" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16 42L21 22H27L32 42" stroke="#15110F" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M13 28H35M16 35H32" stroke="var(--truck-blue)" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case "water":
      // Flowing waves & water droplet
      return (
        <svg aria-hidden="true" viewBox="0 0 48 48" className={className} fill="none">
          <path d="M24 6C24 6 13 19 13 26C13 32.1 17.9 37 24 37C30.1 37 35 32.1 35 26C35 19 24 6 24 6Z" fill="var(--truck-turquoise)" stroke="#15110F" strokeWidth="2.2" />
          <path d="M9 40Q16.5 36 24 40T39 40" stroke="var(--truck-blue)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="20" cy="25" r="2.2" fill="#FFFDF7" />
        </svg>
      );

    case "agriculture":
      // Golden wheat stalks
      return (
        <svg aria-hidden="true" viewBox="0 0 48 48" className={className} fill="none">
          <path d="M24 41V11" stroke="#15110F" strokeWidth="2.2" strokeLinecap="round" />
          {[14, 21, 28].map((y) => (
            <g key={y}>
              <ellipse cx="18" cy={y} rx="4.5" ry="2.5" transform={`rotate(-30 18 ${y})`} fill="var(--truck-yellow)" stroke="#15110F" strokeWidth="1.5" />
              <ellipse cx="30" cy={y} rx="4.5" ry="2.5" transform={`rotate(30 30 ${y})`} fill="var(--truck-marigold)" stroke="#15110F" strokeWidth="1.5" />
            </g>
          ))}
          <ellipse cx="24" cy="9" rx="3" ry="4.5" fill="var(--truck-yellow)" stroke="#15110F" strokeWidth="1.5" />
        </svg>
      );

    case "infrastructure":
      // Highway arch & winding road
      return (
        <svg aria-hidden="true" viewBox="0 0 48 48" className={className} fill="none">
          <path d="M6 34C10 20 38 20 42 34" stroke="var(--truck-vermilion)" strokeWidth="4" strokeLinecap="round" />
          <path d="M12 41L19 24H29L36 41Z" fill="var(--truck-blue)" stroke="#15110F" strokeWidth="2" />
          <line x1="24" y1="26" x2="24" y2="39" stroke="var(--truck-yellow)" strokeWidth="2.5" strokeDasharray="3 3" />
        </svg>
      );

    case "housing":
      // Painted arched Pakistani home
      return (
        <svg aria-hidden="true" viewBox="0 0 48 48" className={className} fill="none">
          <path d="M7 23L24 9L41 23V41H7V23Z" fill="var(--surface-panel)" stroke="#15110F" strokeWidth="2.2" />
          <path d="M7 23L24 9L41 23" stroke="var(--truck-magenta)" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M19 41V29C19 26.5 29 26.5 29 29V41" fill="var(--truck-emerald)" stroke="#15110F" strokeWidth="2" />
        </svg>
      );

    case "digital":
      // Signal tower & smartphone frame
      return (
        <svg aria-hidden="true" viewBox="0 0 48 48" className={className} fill="none">
          <rect x="14" y="13" width="20" height="30" rx="3" fill="var(--truck-blue)" stroke="#15110F" strokeWidth="2.2" />
          <rect x="17" y="17" width="14" height="19" fill="var(--surface-panel)" />
          <path d="M18 9C21.5 6 26.5 6 30 9M14 6C19.5 1.5 28.5 1.5 34 6" stroke="var(--truck-turquoise)" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="24" cy="39.5" r="1.5" fill="var(--truck-yellow)" />
        </svg>
      );

    case "justice":
      // Fluted pillar & sealed decree (NO balance scale)
      return (
        <svg aria-hidden="true" viewBox="0 0 48 48" className={className} fill="none">
          <rect x="9" y="37" width="30" height="5" rx="1.5" fill="var(--truck-blue)" stroke="#15110F" strokeWidth="2" />
          <rect x="13" y="15" width="22" height="22" fill="var(--surface-panel)" stroke="#15110F" strokeWidth="2" />
          <path d="M19 15V37M24 15V37M29 15V37" stroke="var(--truck-chrome)" strokeWidth="2" />
          <rect x="9" y="9" width="30" height="6" rx="1.5" fill="var(--truck-yellow)" stroke="#15110F" strokeWidth="2" />
          <circle cx="35" cy="30" r="6" fill="var(--truck-vermilion)" stroke="#15110F" strokeWidth="1.8" />
        </svg>
      );

    case "women":
      // Radiant floral medallion
      return (
        <svg aria-hidden="true" viewBox="0 0 48 48" className={className} fill="none">
          <circle cx="24" cy="24" r="17" fill="var(--truck-magenta)" stroke="#15110F" strokeWidth="2" />
          <circle cx="24" cy="24" r="11" fill="var(--surface-panel)" stroke="var(--truck-yellow)" strokeWidth="2.5" />
          <circle cx="24" cy="24" r="5" fill="var(--truck-emerald)" />
        </svg>
      );

    case "youth":
      // Rising sun over mountain crest (NO arrow)
      return (
        <svg aria-hidden="true" viewBox="0 0 48 48" className={className} fill="none">
          <circle cx="24" cy="20" r="9" fill="var(--truck-yellow)" stroke="#15110F" strokeWidth="2" />
          <path d="M6 39L18 24L27 33L34 25L42 39H6Z" fill="var(--truck-emerald)" stroke="#15110F" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );

    case "merged_districts":
      // Mountain pass & stone archway
      return (
        <svg aria-hidden="true" viewBox="0 0 48 48" className={className} fill="none">
          <path d="M5 40L17 16L25 28L33 14L43 40H5Z" fill="var(--truck-marigold)" stroke="#15110F" strokeWidth="2" strokeLinejoin="round" />
          <path d="M18 40V30C18 26.5 30 26.5 30 30V40" fill="var(--truck-blue)" stroke="#15110F" strokeWidth="2" />
        </svg>
      );
  }
}

import * as React from "react";

/**
 * Manually authored vector SVG brand & cultural design system for ঘরোয়া পিঠাঘর.
 * Built with consistent 1.5px geometric stroke weight, disciplined symmetry,
 * and strict adherence to the brand palette (#245C45, #B65F3D, #D6A64F, #FFF8ED, #E9DFD0).
 */

export function BrandEmblem({
  className = "h-10 w-10",
  variant = "green",
}: {
  className?: string;
  variant?: "green" | "cream";
}) {
  const bg = variant === "green" ? "#245C45" : "#FFF8ED";
  const ring = "#D6A64F";
  const fg = variant === "green" ? "#FFF8ED" : "#245C45";
  const accent = "#B65F3D";

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Outer solid architectural circle */}
      <circle cx="24" cy="24" r="23" fill={bg} stroke={ring} strokeWidth="1.5" />
      {/* Inner Alpana dotted stitch ring */}
      <circle
        cx="24"
        cy="24"
        r="19"
        stroke={ring}
        strokeWidth="1"
        strokeDasharray="2 3"
        strokeOpacity="0.85"
      />
      {/* Traditional terracotta steaming pot (Matir Bhapa Hari) silhouette */}
      <path
        d="M14.5 23.5H33.5C34.2 29.8 30.2 34.5 24 34.5C17.8 34.5 13.8 29.8 14.5 23.5Z"
        fill={accent}
        stroke={fg}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Rim & steamed bhapa dome */}
      <path
        d="M16.5 23.5C16.5 19.6 19.9 17 24 17C28.1 17 31.5 19.6 31.5 23.5"
        fill={fg}
        stroke={fg}
        strokeWidth="1.5"
      />
      {/* Subtle geometric rising steam curves */}
      <path
        d="M21 14C20.4 12.6 21.4 11.4 20.8 10"
        stroke={ring}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M24 13.5C23.4 11.8 24.6 10.6 24 9"
        stroke={ring}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M27 14C26.4 12.6 27.4 11.4 26.8 10"
        stroke={ring}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Base Nakshi dot accent on pot */}
      <path
        d="M18.5 28.2H29.5"
        stroke={ring}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeDasharray="1.5 2.5"
      />
    </svg>
  );
}

/**
 * Clean horizontal Bengali Alpana lotus divider for editorial section transitions.
 */
export function AlpanaSectionDivider({
  className = "",
  tone = "terracotta",
}: {
  className?: string;
  tone?: "terracotta" | "gold" | "green";
}) {
  const stroke =
    tone === "gold" ? "#D6A64F" : tone === "green" ? "#245C45" : "#B65F3D";
  const line = tone === "gold" ? "#D6A64F" : "#E9DFD0";

  return (
    <div
      className={`flex items-center justify-center gap-4 ${className}`}
      aria-hidden="true"
    >
      <span
        className="h-px flex-1 max-w-28"
        style={{ backgroundColor: line }}
      />
      <svg
        width="68"
        height="18"
        viewBox="0 0 68 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Left & right traditional alpana leaf curls */}
        <path
          d="M4 9H18M50 9H64"
          stroke={stroke}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <circle cx="11" cy="9" r="1.5" fill={stroke} />
        <circle cx="57" cy="9" r="1.5" fill={stroke} />
        {/* Center symmetrical Bengali Padma (Lotus) geometric bud */}
        <path
          d="M34 2.5C37 5.5 38.5 7.5 38.5 9C38.5 10.5 37 12.5 34 15.5C31 12.5 29.5 10.5 29.5 9C29.5 7.5 31 5.5 34 2.5Z"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M28.5 9C26 6.8 23.2 6.8 21.5 9C23.2 11.2 26 11.2 28.5 9Z"
          stroke={stroke}
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M39.5 9C42 6.8 44.8 6.8 46.5 9C44.8 11.2 42 11.2 39.5 9Z"
          stroke={stroke}
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <circle cx="34" cy="9" r="1.75" fill="#D6A64F" />
      </svg>
      <span
        className="h-px flex-1 max-w-28"
        style={{ backgroundColor: line }}
      />
    </div>
  );
}

/**
 * Repeating Nakshi Kantha running-stitch border strip inspired by rural Bangladeshi embroidery.
 */
export function KanthaStitchRule({
  className = "",
  variant = "light",
}: {
  className?: string;
  variant?: "light" | "dark";
}) {
  const id = React.useId();
  const stitch = variant === "dark" ? "#D6A64F" : "#B65F3D";
  const thread = variant === "dark" ? "#FFF8ED" : "#245C45";

  return (
    <svg
      className={`w-full h-3 block ${className}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={id}
          width="32"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          {/* Running kantha stitch top & bottom */}
          <line
            x1="2"
            y1="3"
            x2="10"
            y2="3"
            stroke={stitch}
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <line
            x1="18"
            y1="3"
            x2="26"
            y2="3"
            stroke={stitch}
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          {/* Subtle woven wave chevron */}
          <path
            d="M0 9L8 6L16 9L24 6L32 9"
            fill="none"
            stroke={thread}
            strokeWidth="1"
            strokeOpacity="0.45"
          />
        </pattern>
      </defs>
      <rect width="100%" height="12" fill={`url(#${id})`} />
    </svg>
  );
}

/**
 * Minimal architectural corner motif inspired by Bengal terracotta temple borders.
 */
export function TerracottaCornerMotif({
  className = "w-7 h-7",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M2 26V6C2 3.8 3.8 2 6 2H26"
        stroke="#B65F3D"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M7 22V9C7 7.9 7.9 7 9 7H22"
        stroke="#D6A64F"
        strokeWidth="1.25"
      />
      <rect x="10.5" y="10.5" width="3" height="3" fill="#B65F3D" />
    </svg>
  );
}

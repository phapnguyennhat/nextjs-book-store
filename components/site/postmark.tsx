import type * as React from "react";

// A circular cancel struck in ink: ring lettering, the verification month, wavy bars
// trailing left across the stamp's top margin. On stamps, below sm only the rings and a tick remain.
// ink "crescent" is for dark stamp faces; "teal" (Teal Means Trust) is for light grounds like the card.
export function Postmark({
  id,
  label,
  date,
  ink: inkTone = "crescent",
  responsive = true,
  className,
  style,
}: {
  id: string;
  label: string;
  date: string;
  ink?: "crescent" | "teal";
  /** false: always full detail, for places with room (the verify-email card). */
  responsive?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ring = `postmark-ring-${id}`;
  const color = inkTone === "teal" ? "var(--teal)" : "var(--crescent)";
  const halo = inkTone === "teal" ? "var(--moon)" : "var(--night-deep)";
  const full = responsive ? "hidden sm:inline" : undefined;
  const tick = responsive ? "sm:hidden" : "hidden";
  // A thin outline in the ground colour under the ink keeps it legible on whatever it lands on.
  const ink = {
    fill: color,
    stroke: halo,
    strokeWidth: 2.4,
    paintOrder: "stroke",
    strokeLinejoin: "round",
  } as const;
  const line = {
    fill: "none",
    stroke: color,
    strokeLinecap: "round",
  } as const;
  return (
    <svg
      viewBox="-64 0 164 100"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <defs>
        <path id={ring} d="M50 50m-33 0a33 33 0 1 1 66 0a33 33 0 1 1-66 0" />
      </defs>
      <g className={full} {...line} strokeWidth="2.2" opacity="0.9">
        <path d="M-60 14q7.5-5 15 0t15 0t15 0t15 0" />
        <path d="M-60 23q7.5-5 15 0t15 0t15 0t15 0" />
        <path d="M-60 32q7.5-5 15 0t15 0t15 0t15 0" />
      </g>
      <circle cx="50" cy="50" r="45" {...line} strokeWidth="3" />
      <circle cx="50" cy="50" r="27" {...line} strokeWidth="1.6" />
      <g className={full}>
        <text {...ink} fontSize="11" fontWeight="800" letterSpacing="1">
          <textPath href={`#${ring}`} textLength="204" lengthAdjust="spacing">
            {label}
          </textPath>
        </text>
        <text
          {...ink}
          x="50"
          y="54"
          textAnchor="middle"
          fontSize="8.5"
          fontWeight="800"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {date}
        </text>
      </g>
      <path
        className={tick}
        d="M38 51l8 8 17-18"
        {...line}
        strokeWidth="6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";

const HIGHLIGHT_CELLS: [number, number][] = [
  [2, 1],
  [5, 3],
  [9, 2],
  [14, 1],
  [18, 4],
  [22, 2],
  [27, 3],
  [31, 1],
  [11, 5],
  [24, 5],
];

export function BenchGridBackdrop() {
  const patternId = useId();
  const shouldReduceMotion = useReducedMotion();

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full text-border"
    >
      <defs>
        <pattern
          id={patternId}
          width={32}
          height={32}
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 32 0 L 0 0 0 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeOpacity="0.65"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />

      {!shouldReduceMotion && (
        <g>
          {HIGHLIGHT_CELLS.map(([col, row], idx) => (
            <motion.rect
              key={`${col}-${row}`}
              width={31}
              height={31}
              x={col * 32 + 0.5}
              y={row * 32 + 0.5}
              fill="var(--primary)"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.08, 0] }}
              transition={{
                duration: 3.4,
                repeat: Infinity,
                repeatDelay: 2.2,
                delay: idx * 0.45,
                ease: "easeInOut",
              }}
            />
          ))}
        </g>
      )}
    </svg>
  );
}

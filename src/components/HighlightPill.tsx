import type { ReactNode } from "react";

export type HighlightTone =
  | "amber"
  | "cyan"
  | "emerald"
  | "blue"
  | "indigo"
  | "violet"
  | "pink"
  | "teal"
  | "rose"
  | "fuchsia";

const TONE_CLASSES: Record<HighlightTone, string> = {
  amber: "bg-[#2b2110] text-[#f5c451]",
  cyan: "bg-[#0e2636] text-[#7dd3fc]",
  emerald: "bg-[#0d281f] text-[#6ee7b7]",
  blue: "bg-[#122042] text-[#93c5fd]",
  indigo: "bg-[#1c1b42] text-[#a5b4fc]",
  violet: "bg-[#241740] text-[#c4b5fd]",
  pink: "bg-[#30142a] text-[#f0abfc]",
  teal: "bg-[#0d2727] text-[#5eead4]",
  rose: "bg-[#331421] text-[#fda4af]",
  fuchsia: "bg-[#2e1033] text-[#f5d0fe]",
};

interface HighlightPillProps {
  tone: HighlightTone;
  children: ReactNode;
}

/**
 * Flat matte marker highlight for inline bio keywords without glass borders or glow.
 */
export function HighlightPill({ tone, children }: HighlightPillProps) {
  return (
    <span
      className={`inline box-decoration-clone rounded-[5px] px-[0.36em] py-[0.06em] font-semibold ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}

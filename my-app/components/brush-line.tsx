"use client";

import { motion } from "motion/react";

import { ease } from "@/components/motion";
import { cn } from "@/lib/utils";

/** A tapering brush stroke under a heading, painted in from the left when it scrolls into view. */
export function BrushLine({ className }: { className?: string }) {
  return (
    // The wrapper is what gets observed: a fully clipped stroke would never count as visible.
    <motion.div
      aria-hidden
      className={cn("w-[min(364px,100%)]", className)}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true }}
    >
      <motion.svg
        data-reveal
        viewBox="0 0 346 10"
        preserveAspectRatio="none"
        className="block h-2.5 w-full fill-accent-blue"
        variants={{ hidden: { clipPath: "inset(0 100% 0 0)" }, shown: { clipPath: "inset(0 0% 0 0)" } }}
        transition={{ duration: 0.9, delay: 0.2, ease }}
      >
        <path d="M4.5 0.6C30 1.6 68 2.8 122 2.3L130 3.2L172 2.9C222 3.9 262 3.9 346 4.7V5.2C272 5.5 232 6.7 182 6.3L174 7.3L132 6.7C92 8.3 52 7.4 20 9.1L9 9.5C3 9.8 0 7.6 0 5C0 2.2 2 0.6 4.5 0.6Z" />
      </motion.svg>
    </motion.div>
  );
}

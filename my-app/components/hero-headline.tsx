"use client";

import { motion, useReducedMotion, type MotionValue } from "motion/react";
import { useEffect, useRef, type CSSProperties } from "react";

import { ease } from "@/components/motion";
import { cn } from "@/lib/utils";

const type = "font-display font-bold uppercase leading-[0.856] tracking-[-0.03em] text-right";
const REACH = 0.55; // how far the cursor's pull spreads, in ems of the headline
const STAGGER = 0.045; // seconds between letters on load

type LineProps = { word: string; line: number; delay: number; outline?: boolean; className?: string };

/**
 * One word split into letters. The outer span of each letter reacts to the cursor
 * (see .headline-letter in globals.css) and the inner one plays the entrance.
 */
function Line({ word, line, delay, outline, className }: LineProps) {
  const letters = Array.from(word);

  return (
    // Clipped only along the bottom: letters rise in from below it, and are free to lift above.
    <span aria-hidden className={cn("block [clip-path:inset(-0.3em_-0.3em_0)]", className)}>
      {letters.map((letter, index) => {
        // Blue at the start of the word through to pink at the end.
        const pink = Math.round((index / Math.max(letters.length - 1, 1)) * 100);
        return (
          <span
            key={index}
            data-letter={`${line}-${index}`}
            className={cn("headline-letter", outline && "headline-letter-outline")}
            style={{ "--tint": `color-mix(in oklab, var(--accent-pink) ${pink}%, var(--accent-blue))` } as CSSProperties}
          >
            <motion.span
              data-reveal
              className="inline-block origin-bottom-left"
              initial={{ y: "105%", rotate: 9 }}
              animate={{ y: 0, rotate: 0 }}
              transition={{ duration: 0.8, delay: delay + index * STAGGER, ease }}
            >
              {letter === " " ? "\u00a0" : letter}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

/** Lifts and tints the letters near the cursor, on both text layers at once. */
export function useLetterGlow(selector = "h1 .headline-letter") {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = ref.current;
    if (!root || reduced) return;

    // The solid letters are measured; their outline twins get the same value.
    const letters = Array.from(root.querySelectorAll<HTMLElement>(selector), (element) => ({
      element,
      twins: root.querySelectorAll<HTMLElement>(`[data-letter="${element.dataset.letter}"]`),
    }));

    const set = (twins: NodeListOf<HTMLElement>, glow: number) =>
      twins.forEach((twin) => twin.style.setProperty("--glow", glow < 0.02 ? "0" : glow.toFixed(3)));

    const move = (event: PointerEvent) => {
      const reach = parseFloat(getComputedStyle(root).fontSize) * REACH;
      for (const { element, twins } of letters) {
        const box = element.getBoundingClientRect();
        // Height comes from the line, which stays put while its letters lift.
        const line = element.parentElement!.getBoundingClientRect();
        const dx = (event.clientX - (box.left + box.width / 2)) / reach;
        const dy = (event.clientY - (line.top + line.height / 2)) / reach;
        set(twins, Math.exp(-(dx * dx + dy * dy)));
      }
    };
    const rest = () => letters.forEach(({ twins }) => set(twins, 0));
    const release = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") rest();
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", rest);
    document.documentElement.addEventListener("pointerleave", rest);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", rest);
      document.documentElement.removeEventListener("pointerleave", rest);
      rest();
    };
  }, [reduced, selector]);

  return ref;
}

/**
 * The two-line headline: solid letters behind the photo, and an outline copy of the
 * second line in front of it.
 */
export function HeroHeadline({ first, second, x }: { first: string; second: string; x: MotionValue<number> }) {
  const ref = useLetterGlow();

  // The drift goes on each text layer, not a shared wrapper: a transformed wrapper
  // would trap the outline's z-index underneath the photo.
  return (
    <div ref={ref} className="relative">
      {/* The shadow is a filter on the whole block: a text-shadow would be cut off by each line's clip. */}
      <motion.h1
        className={cn(
          type,
          "filter-[drop-shadow(0_0.035em_0.03em_rgb(0_0_0/0.7))_drop-shadow(0_0.11em_0.14em_rgb(0_0_0/0.85))]",
        )}
        style={{ x }}
      >
        <span className="sr-only">{`${first} ${second}`}</span>
        <Line word={first} line={0} delay={0.1} />
        <Line word={second} line={1} delay={0.35} />
      </motion.h1>

      {/* No shadow here: it would spill inside the solid letters underneath. */}
      <motion.div aria-hidden className={cn(type, "pointer-events-none absolute inset-0 z-20")} style={{ x }}>
        <Line word={first} line={0} delay={0.1} outline className="invisible" />
        <Line word={second} line={1} delay={0.35} outline className="[-webkit-text-stroke:0.011em_var(--ink-foreground)]" />
      </motion.div>
    </div>
  );
}

"use client";

import { motion } from "motion/react";
import type { CSSProperties } from "react";

import { useLetterGlow } from "@/components/hero-headline";
import { ease } from "@/components/motion";
import { cn } from "@/lib/utils";

/**
 * The name, one word to a line, filling the room it is given: the first word to the left, the
 * next to the right in outline. Its letters rise in and answer the cursor like the hero's.
 */
export function FooterName({ name }: { name: string }) {
  const ref = useLetterGlow(".headline-letter");

  return (
    // The wrapper takes the leftover height, and the type is sized from it and from its width.
    <div className="@container-size flex min-h-0 flex-1 items-center">
      <motion.div
        ref={ref}
        initial="hidden"
        whileInView="shown"
        viewport={{ amount: 0.4 }}
        variants={{ hidden: {}, shown: { transition: { staggerChildren: 0.06 } } }}
        className="flex w-full flex-col font-display text-[length:min(36cqw,58cqh)] max-sm:text-[length:min(39.5cqw,44cqh)] leading-[0.82] font-bold tracking-[-0.03em] uppercase filter-[drop-shadow(0_0.04em_0.09em_rgb(0_0_0/0.7))]"
      >
        <span className="sr-only">{name}</span>
        {name.split(" ").map((word, line) => (
          <span
            key={line}
            aria-hidden
            // Clipped only along the bottom, where the letters come from.
            className={cn(
              "block w-fit whitespace-nowrap [clip-path:inset(-0.3em_-0.3em_0)]",
              line % 2 === 0 && "-ml-[0.05em]",
              // On phones the second word is made larger, so both lines span the screen.
              line % 2 === 1 && "self-end [-webkit-text-stroke:0.011em_var(--ink-foreground)] max-sm:text-[1.385em]",
            )}
          >
            {Array.from(word, (letter, index) => {
              // Blue at the start of the word through to pink at the end.
              const pink = Math.round((index / Math.max(word.length - 1, 1)) * 100);
              return (
                <span
                  key={index}
                  data-letter={`${line}-${index}`}
                  className={cn("headline-letter", line % 2 === 1 && "headline-letter-outline")}
                  style={{ "--tint": `color-mix(in oklab, var(--accent-pink) ${pink}%, var(--accent-blue))` } as CSSProperties}
                >
                  <motion.span
                    data-reveal
                    className="inline-block origin-bottom-left"
                    variants={{
                      hidden: { y: "105%", rotate: 9 },
                      shown: { y: "0%", rotate: 0, transition: { duration: 0.8, ease } },
                    }}
                  >
                    {letter}
                  </motion.span>
                </span>
              );
            })}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

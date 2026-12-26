"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

import { FloatingNav } from "@/components/floating-nav";
import { useGuidedScroll } from "@/components/guided-scroll";
import { HeroScroll } from "@/components/hero-scroll";

/**
 * Pins the hero in place while the next section slides up over it. As it gets covered,
 * the hero is pushed back and fades out.
 */
export function HeroStage({ hero, children }: { hero: React.ReactNode; children: React.ReactNode }) {
  const next = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  // With reduced motion, scrolling is left entirely to the visitor.
  useGuidedScroll(!reduced);
  // 0 when the next section is just below the screen, 1 when it fills it.
  const { scrollYProgress } = useScroll({ target: next, offset: ["start end", "start start"] });

  const scale = useTransform(scrollYProgress, [0, 1], [1, reduced ? 1 : 0.8]);
  // The background lingers a little after the hero's own contents have faded (see hero.tsx).
  const opacity = useTransform(scrollYProgress, [0.35, 0.95], [1, 0]);
  const borderRadius = useTransform(scrollYProgress, [0, 0.3], [0, 56]);
  // Once fully covered, move it off screen so its background simulation pauses.
  const y = useTransform(scrollYProgress, (progress) => (progress > 0.995 ? "-101%" : "0%"));

  return (
    <HeroScroll value={scrollYProgress}>
      <FloatingNav progress={scrollYProgress} />
      <div className="sticky top-0">
        <motion.div style={{ scale, opacity, borderRadius, y }} className="origin-[50%_40%] overflow-hidden">
          {hero}
        </motion.div>
      </div>
      <div ref={next} data-screen="about" className="relative z-10">
        {children}
      </div>
    </HeroScroll>
  );
}

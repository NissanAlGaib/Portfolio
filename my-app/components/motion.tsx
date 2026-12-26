"use client";

import { MotionConfig, motion, useScroll } from "motion/react";
import { Fragment } from "react";

import { cn } from "@/lib/utils";

export const ease = [0.22, 1, 0.36, 1] as const;

/** Turns off movement for visitors who prefer reduced motion. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Fades content up the first time it scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      data-reveal
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.6, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/**
 * A heading whose words rise out of a mask one after another, each time it comes into view.
 * The words from `accentFrom` on take the accent colour.
 */
export function RiseHeading({
  id,
  text,
  accentFrom,
  className,
}: {
  id: string;
  text: string;
  accentFrom: number;
  className?: string;
}) {
  return (
    <motion.h2
      id={id}
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={{ margin: "0px 0px -20% 0px" }}
      variants={{ hidden: {}, shown: { transition: { staggerChildren: 0.1 } } }}
    >
      {text.split(" ").map((word, index) => (
        <Fragment key={index}>
          <span className="-mb-[0.1em] inline-block overflow-hidden pb-[0.1em] align-bottom">
            <motion.span
              data-reveal
              className={cn("inline-block", index >= accentFrom && "text-accent-blue")}
              variants={{ hidden: { y: "115%" }, shown: { y: "0%", transition: { duration: 0.8, ease } } }}
            >
              {word}
            </motion.span>
          </span>{" "}
        </Fragment>
      ))}
    </motion.h2>
  );
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();

  return (
    <motion.div
      aria-hidden
      className="absolute inset-x-0 bottom-0 h-px origin-left bg-brand"
      style={{ scaleX: scrollYProgress }}
    />
  );
}

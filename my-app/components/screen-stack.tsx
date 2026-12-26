"use client";

import { motion, motionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { createContext, useContext, useEffect, useRef } from "react";

// How far the next screen has slid over the pinned one, from 0 to 1.
const Covered = createContext<MotionValue<number>>(motionValue(0));

/**
 * The same move as hero to About, for the screens after it: `first` stays put and is
 * pushed back while `second` slides up over it.
 */
export function ScreenStack({
  first,
  second,
  name,
}: {
  first: React.ReactNode;
  second: React.ReactNode;
  name: string; // what in-page links to `second` use, as in #name
}) {
  const pinned = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: next, offset: ["start end", "start start"] });

  // With reduced motion nothing is pinned: the screen just scrolls away, untouched.
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduced ? 1 : 0.84]);
  const opacity = useTransform(scrollYProgress, [0.35, 0.95], [1, reduced ? 1 : 0]);
  // Once covered, move it off screen so the photo helix stops animating. Never with reduced
  // motion, where in-page links are left to the browser and would aim at the moved position.
  const y = useTransform(scrollYProgress, (progress) => (!reduced && progress > 0.995 ? "-101%" : "0%"));
  // Only while moving, or the shadow would show at the foot of the screen at rest.
  const shadow = useTransform(
    scrollYProgress,
    [0, 0.08],
    ["0 -24px 60px rgb(0 0 0 / 0)", "0 -24px 60px rgb(0 0 0 / 0.65)"],
  );

  useEffect(() => {
    const element = pinned.current;
    if (!element || reduced) return;
    // A screen taller than the window scrolls until its end shows, then holds.
    const pin = () => {
      element.style.top = `${Math.min(0, window.innerHeight - element.offsetHeight)}px`;
    };
    const size = new ResizeObserver(pin);
    size.observe(element);
    window.addEventListener("resize", pin);
    return () => {
      size.disconnect();
      window.removeEventListener("resize", pin);
      element.style.top = "";
    };
  }, [reduced]);

  // Tabbing back into the covered screen brings it into view.
  const reveal = (event: React.FocusEvent) => {
    if (scrollYProgress.get() < 0.5 || !event.target.matches(":focus-visible") || !next.current) return;
    const top = next.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top - (pinned.current?.offsetHeight ?? window.innerHeight) });
  };

  return (
    <Covered value={scrollYProgress}>
      <div ref={pinned} onFocus={reveal} className="motion-safe:sticky motion-safe:top-0">
        {/* It shrinks around the middle of what is on screen, however tall it is. */}
        <motion.div style={{ scale, opacity, y }} className="origin-[50%_calc(100%-50svh)]">
          {first}
        </motion.div>
      </div>
      <div ref={next} data-screen={name} className="relative z-10">
        <motion.div style={{ boxShadow: shadow }} className="rounded-t-(--lap)">
          {second}
        </motion.div>
      </div>
    </Covered>
  );
}

/** Content that lifts and fades between `from` and `to` as the next screen arrives. */
export function Leaving({
  children,
  from = 0,
  to = 0.5,
  lift = 60,
}: {
  children: React.ReactNode;
  from?: number;
  to?: number;
  lift?: number;
}) {
  const covered = useContext(Covered);
  const reduced = useReducedMotion();
  const opacity = useTransform(covered, [from, to], [1, reduced ? 1 : 0]);
  const y = useTransform(covered, [from, to], [0, reduced ? 0 : -lift]);

  return <motion.div style={{ opacity, y }}>{children}</motion.div>;
}

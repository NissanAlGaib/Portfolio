"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect } from "react";

import { HeroHeadline } from "@/components/hero-headline";
import { useHeroScroll } from "@/components/hero-scroll";
import { MixBackground } from "@/components/mix-background";
import { ease } from "@/components/motion";
import { SocialIcon } from "@/components/social-icons";
import { SpinName } from "@/components/spin-name";
import { profile, socials } from "@/lib/content";

const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: 0.8, delay: 0.7, ease },
};

/** Cursor position across the window from -1 to 1, smoothed. Touch and reduced motion stay at 0. */
function usePointerDrift() {
  const x = useMotionValue(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const move = (event: PointerEvent) => {
      if (event.pointerType === "mouse") x.set((event.clientX / window.innerWidth) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [reduced, x]);

  return useSpring(x, { stiffness: 60, damping: 20 });
}

export function Hero() {
  const [first, ...rest] = profile.role.split(" ");
  const second = rest.join(" ");
  const drift = usePointerDrift();
  const photoX = useTransform(drift, [-1, 1], [-14, 14]);
  const textX = useTransform(drift, [-1, 1], [8, -8]);

  // Everything fades as the next section scrolls up. The footer row would be covered at once,
  // so it rides up just ahead of the card while it goes.
  const covered = useHeroScroll();
  const reduced = useReducedMotion();
  const footerOpacity = useTransform(covered, [0, 0.22], [1, 0]);
  const footerY = useTransform(covered, [0, 0.25], [0, reduced ? 0 : -280]);
  const stageOpacity = useTransform(covered, [0, 0.38], [1, 0]);
  const stageY = useTransform(covered, [0, 0.38], [0, reduced ? 0 : -70]);

  return (
    // --f is the headline size; the photo and footer row are laid out from it. On phones the
    // headline spans the screen inside the same 16px margin as the other sections.
    <section className="bg-signal relative h-svh min-h-[560px] overflow-hidden text-ink-foreground [--f:min(calc((100vw_-_32px)/4.88),22svh)] sm:[--f:min(14vw,22svh)]">
      <MixBackground />

      <motion.div
        className="absolute inset-x-0 bottom-0 flex justify-center text-[length:var(--f)]"
        style={{ opacity: stageOpacity, y: stageY }}
      >
        {/* Bottom padding sets how high the headline sits above the photo's base. On phones it is the
            photo's height less half an em, so the head only reaches into the second line. */}
        <div className="relative w-fit pb-[calc(min(5.35em,50svh)*1.228_-_0.5em)] sm:pb-[1.42em]">
          <HeroHeadline first={first} second={second} x={textX} />

          {profile.photo && (
            <div className="pointer-events-none absolute bottom-0 left-[calc(50%+0.05em)] z-10 w-[min(5.35em,50svh)] -translate-x-1/2 sm:w-[2.574em]">
              <motion.div style={{ x: photoX }}>
                <motion.div
                  data-reveal
                  initial={{ opacity: 0, y: 90 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.1, delay: 0.35, ease }}
                  // The shadow sits on the wrapper so it follows the image's faded edge.
                  className="filter-[drop-shadow(0_0_0.07em_rgb(0_0_0/0.65))_drop-shadow(0_0.04em_0.22em_rgb(0_0_0/0.7))]"
                >
                <Image
                  src={profile.photo}
                  alt={`Photo of ${profile.name}`}
                  width={1100}
                  height={1351}
                  sizes="(min-width: 640px) 37vw, 100vw"
                  preload
                  // Fades the cutout's flat right edge. The first gradient keeps the head and shoulder solid.
                  className="block h-auto w-full mask-[linear-gradient(to_bottom,#000_46%,transparent_60%),linear-gradient(to_right,#000_84%,transparent)]"
                />
                </motion.div>
              </motion.div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Keeps the footer row readable where the photo runs behind it on narrow screens. */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 z-20 h-28 bg-linear-to-t from-ink to-transparent lg:hidden" />

      <motion.div
        className="absolute bottom-[26px] left-1/2 z-30 flex w-[calc(4.865*var(--f))] -translate-x-1/2 items-center justify-between"
        style={{ opacity: footerOpacity, y: footerY }}
      >
        <ul className="flex gap-[9px]">
          {socials.map(({ label, href }, index) => (
            <motion.li
              key={label}
              data-reveal
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.8 + index * 0.08, ease }}
              className="first:-ml-2"
            >
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex size-10 items-center justify-center rounded-full outline-none transition hover:-translate-y-0.5 hover:text-accent-pink focus-visible:ring-2 focus-visible:ring-accent-blue motion-reduce:transition-none"
              >
                <SocialIcon name={label} />
              </a>
            </motion.li>
          ))}
        </ul>
        <motion.p data-reveal {...fadeIn} className="font-display text-lg uppercase sm:text-2xl">
          <SpinName name={profile.shortName} />
        </motion.p>
      </motion.div>
    </section>
  );
}

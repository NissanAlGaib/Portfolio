"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

const TURN = 1.2; // seconds for the name to come round once while hovered
// Half way round, as a multiple of the name's width. At this size the cylinder looks as wide as the name.
const SPREAD = 1.9;
// How far letters rise as they pass round the back, in line heights, so they read above the name.
const BACK_LIFT = 1.1;

/**
 * A name that rolls around an upright cylinder while hovered. Two copies sit on opposite
 * sides, so it can stop after any half turn and unroll into exactly the text it started as.
 */
export function SpinName({ name }: { name: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = ref.current;
    if (!root || reduced) return;
    const drum = root.firstElementChild as HTMLElement;
    const letters = Array.from(root.querySelectorAll<HTMLElement>("[data-copy]"));

    let hovered = false;
    let wrap = 0; // 0 is flat text, 1 is fully wrapped
    let spun = 0; // distance travelled around the cylinder, in pixels
    let speed = 0;
    let stopAt = 0;
    let frame = 0;
    let last = 0;

    const flatten = () => {
      wrap = spun = speed = frame = 0;
      for (const letter of letters) letter.style.transform = letter.style.opacity = "";
    };

    // Distance between the two copies, which is half way round.
    const halfTurn = () => drum.offsetWidth * SPREAD;

    const step = (ms: number) => {
      const dt = Math.min(Math.max(ms - last, 0) / 1000, 1 / 30);
      last = ms;
      const half = halfTurn();
      const radius = half / Math.PI;
      const cruise = half / TURN;
      const ease = 1 - Math.exp(-6 * dt);

      // Once the cursor leaves, slow down into the next point where a copy faces front.
      speed += ((hovered ? cruise : Math.min(cruise, (stopAt - spun) * 5 + 8)) - speed) * ease;
      spun += speed * dt;
      if (!hovered) spun = Math.min(spun, stopAt);
      wrap += ((hovered ? 1 : 0) - wrap) * ease;
      if (!hovered && spun === stopAt && wrap < 0.002) return flatten();

      const width = drum.offsetWidth;
      for (const letter of letters) {
        const home = letter.offsetLeft + letter.offsetWidth / 2 - width / 2;
        const along = home + Number(letter.dataset.copy) * half - spun;
        // Keep the position within one lap, centred on the front of the cylinder.
        const arc = ((((along + half) % (2 * half)) + 2 * half) % (2 * half)) - half;
        const angle = arc / radius;
        const bent = angle * wrap;
        const flat = wrap < 0.001;
        const x = flat ? arc : (radius * Math.sin(bent)) / wrap;
        const z = flat ? 0 : (radius * (Math.cos(bent) - 1)) / wrap;
        // Only the far side lifts, so the front stays on the same line as the rest of the footer.
        const facing = Math.cos(angle);
        const rear = Math.min(Math.max(-facing * 1.6, 0), 1);
        const y = -rear * wrap * BACK_LIFT * letter.offsetHeight;
        letter.style.transform = `translate3d(${x - home}px, ${y}px, ${z}px) rotateY(${bent}rad)`;

        // Letters dim as they turn away, showing mirrored round the back; while flat, only the front copy shows.
        const shown = facing > 0 ? 1 : 0;
        const onCylinder = facing > 0 ? 0.25 + 0.75 * facing : 0.3;
        letter.style.opacity = String(shown + (onCylinder - shown) * wrap);
      }
      frame = requestAnimationFrame(step);
    };

    const enter = () => {
      hovered = true;
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };
    const leave = () => {
      hovered = false;
      const half = halfTurn();
      stopAt = Math.ceil(spun / half + 0.35) * half;
    };

    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointerleave", leave);
    return () => {
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
      flatten();
    };
  }, [name, reduced]);

  return (
    // The clip keeps letters inside the name's own width while it wraps, with room above for the far side.
    <span ref={ref} className="relative block cursor-default py-2 [clip-path:inset(-1.5em_-2px_0)] perspective-[320px]">
      <span aria-hidden className="block transform-3d">
        {[0, 1].map((copy) => (
          <span
            key={copy}
            // The second copy lies exactly over the first. Its top is 0 because the 3D parent,
            // not the padded root, is what it is positioned against.
            className={cn("flex transform-3d", copy ? "absolute inset-x-0 top-0" : "relative")}
          >
            {Array.from(name, (letter, index) => (
              <span key={index} data-copy={copy} className={cn("inline-block", copy && "opacity-0")}>
                {letter === " " ? "\u00a0" : letter}
              </span>
            ))}
          </span>
        ))}
      </span>
      <span className="sr-only">{name}</span>
    </span>
  );
}

"use client";

import { useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef } from "react";

const STEP = 60; // degrees between neighbouring photos
// Both are multiples of the card's width, which CSS sets from the screen size.
const RISE = 0.32; // how far each photo sits below the one before it
const RADIUS = 0.94; // keep above 0.87, or neighbouring cards cut through each other
const DWELL = 2800; // ms each matching photo stays in front
const HOLD = 3500; // ms the helix stays where you left it after a drag
const DRAG = 120; // pixels of drag that move the helix by one photo
const MIN_CARDS = 10; // fewer than this and the spiral cannot loop unnoticed

type Photo = { src: string; alt: string; chapter: string };

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/**
 * Photos on an endless spiral. It turns to the ones belonging to `focus`, steps through
 * them while dimming the rest, and can be dragged.
 */
export function PhotoHelix({ photos, focus }: { photos: Photo[]; focus: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  // These carry over when the focus changes, so the helix turns from where it is.
  const position = useRef<number | null>(null); // which card is in front, fractions included
  const light = useRef<number[]>([]); // 1 for a matching card, lower for the others

  // Whole repeats of the set, so the order stays right where the spiral joins up.
  const repeats = Math.ceil(MIN_CARDS / Math.max(photos.length, 1));
  const cards = Array.from({ length: repeats }, () => photos).flat();

  useEffect(() => {
    const stage = ref.current;
    if (!stage) return;
    const elements = Array.from(stage.querySelectorAll<HTMLElement>("[data-card]"));
    const count = elements.length;
    if (!count) return;

    // Shortest way round from the front to a card, positive or negative.
    const around = (steps: number) => (((steps % count) + count * 1.5) % count) - count / 2;

    const tagged = photos.flatMap((photo, index) => (photo.chapter === focus ? [index] : []));
    const matches = tagged.length ? tagged : photos.map((_, index) => index);
    // Turn to whichever repeat of those photos is closest.
    const from = position.current ?? 0;
    const bases = Array.from({ length: count / photos.length }, (_, copy) => copy * photos.length);
    const base = bases.reduce((best, next) =>
      Math.abs(around(next + matches[0] - from)) < Math.abs(around(best + matches[0] - from)) ? next : best,
    );

    let current = 0; // which of the matches is showing
    let direction = 1;
    let target = from + around(base + matches[0] - from);
    let offset = position.current ?? target - 3; // the first time, it spins in
    let velocity = 0; // carries on after a flick
    let dragX: number | null = null;
    let heldUntil = 0;
    let shownAt = performance.now();
    let frame = 0;
    let last = 0;

    const place = (ease: number) => {
      const width = elements[0].offsetWidth;
      const radius = width * RADIUS;
      elements.forEach((card, index) => {
        const k = around(index - offset); // steps from the front
        const angle = k * STEP;
        const facing = Math.cos((angle * Math.PI) / 180);
        // Cards fade out before they wrap from one end to the other.
        const edge = clamp((4.8 - Math.abs(k)) / 1.2, 0, 1);
        const goal = matches.includes(index % photos.length) ? 1 : 0.3;
        const before = light.current[index] ?? goal;
        const glow = before + (goal - before) * ease;
        light.current[index] = glow;
        card.style.transform = `translate(-50%, -50%) translateZ(${-radius}px) translateY(${k * width * RISE}px) rotateY(${angle}deg) translateZ(${radius}px)`;
        card.style.opacity = String(edge);
        // Darken rather than make see-through: the far side, and photos from other chapters.
        card.style.filter = `brightness(${(0.3 + 0.35 * (facing + 1)) * glow}) saturate(${glow})`;
      });
      position.current = offset;
    };

    const step = (ms: number) => {
      const dt = clamp((ms - last) / 1000, 0, 1 / 30);
      last = ms;
      if (dragX === null) {
        if (ms < heldUntil) {
          offset += velocity * dt;
          velocity *= Math.exp(-3 * dt);
          // Once the hold ends, go back to the chapter's photo by the short way.
          target = offset + around(base + matches[current] - offset);
          shownAt = ms;
        } else {
          if (!reduced && matches.length > 1 && ms - shownAt > DWELL) {
            // Forward through the set, then back again.
            if (current + direction < 0 || current + direction >= matches.length) direction = -direction;
            target += matches[current + direction] - matches[current];
            current += direction;
            shownAt = ms;
          }
          offset += (target - offset) * (reduced ? 1 : 1 - Math.exp(-4 * dt));
        }
      }
      place(reduced ? 1 : 1 - Math.exp(-5 * dt));
      frame = requestAnimationFrame(step);
    };

    const down = (event: PointerEvent) => {
      dragX = event.clientX;
      velocity = 0;
      stage.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (dragX === null) return;
      const moved = (event.clientX - dragX) / DRAG;
      dragX = event.clientX;
      offset -= moved;
      velocity = reduced ? 0 : clamp(-moved * 30, -6, 6);
    };
    const up = () => {
      if (dragX === null) return;
      dragX = null;
      heldUntil = performance.now() + HOLD;
    };

    place(0);
    // Only animate while the helix is on screen.
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      last = shownAt = performance.now();
      frame = requestAnimationFrame(step);
    });
    visibility.observe(stage);
    stage.addEventListener("pointerdown", down);
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerup", up);
    stage.addEventListener("pointercancel", up);

    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerup", up);
      stage.removeEventListener("pointercancel", up);
    };
  }, [focus, photos, reduced]);

  return (
    <div
      ref={ref}
      className="relative h-[calc(var(--card)*2.1)] w-full max-w-[calc(var(--card)*2.15)] cursor-grab touch-pan-y select-none perspective-[1300px] mask-[linear-gradient(to_bottom,transparent,#000_17%,#000_83%,transparent)] [--card:clamp(96px,min(16svh,40vw),180px)] active:cursor-grabbing lg:h-[calc(var(--card)*2.45)] lg:[--card:clamp(150px,min(25svh,44vw),230px)]"
    >
      <ul className="absolute inset-0 transform-3d">
        {cards.map(({ src, alt }, index) => (
          <li
            key={index}
            data-card
            // Screen readers hear each photo once, not every repeat.
            aria-hidden={index >= photos.length}
            className="absolute top-1/2 left-1/2 size-(--card) overflow-hidden rounded-xl border border-white/15 bg-ink"
          >
            <Image src={src} alt={alt} fill sizes="230px" draggable={false} className="object-cover" />
          </li>
        ))}
      </ul>
    </div>
  );
}

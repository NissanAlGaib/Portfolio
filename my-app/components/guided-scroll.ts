"use client";

import { animate } from "motion/react";
import { useEffect } from "react";

const DURATION = 1.8; // seconds for the whole transition
const EASE = [0.45, 0, 0.2, 1] as const; // sets off gently, settles slowly
const QUIET = 180; // ms without wheel events that marks the end of a gesture
const TAIL = 900; // longest time leftover trackpad momentum is swallowed, in ms

// How deliberate a scroll has to be. Raise these to make it less sensitive.
const THRESHOLD = 250; // wheel or trackpad distance, about three mouse-wheel notches
const SWIPE = 110; // pixels of finger travel
const PEEK = 0.1; // how far the page gives before committing, as a share of the screen
const PAUSE = 450; // ms without scrolling before an unfinished push springs back
const REST = 160; // ms of stillness before a page left between two screens is moved on

/** The move between two screens: the scroll position where one ends and the next starts. */
type Gap = { from: number; to: number };

// Screens after the hero, in page order, are marked with data-screen.
const gaps = (): Gap[] => {
  let previous = 0;
  return Array.from(document.querySelectorAll("[data-screen]"), (screen) => {
    const to = Math.round(screen.getBoundingClientRect().top + window.scrollY);
    // A screen taller than the window scrolls normally until its end shows.
    const gap = { from: Math.max(previous, to - window.innerHeight), to };
    previous = to;
    return gap;
  });
};

const scrollTo = (top: number) => window.scrollTo({ top, behavior: "instant" });

/**
 * Turns the scroll from each screen to the next into one guided move. The page gives a
 * little while you push; past a threshold, or on an arrow key, it plays the whole
 * transition. It never comes to rest between two screens. Within a screen, and below
 * the last one, scrolling is normal.
 */
export function useGuidedScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    let animation: ReturnType<typeof animate> | null = null;
    let heading = 0; // 1 going down, -1 going up
    let current: Gap | null = null; // the move being played
    let finishedAt = 0;
    let lastWheel = 0;
    let touch: { x: number; y: number; native: boolean; used: boolean; gap: Gap | null; from: number; direction: number } | null = null;
    // A push that has not reached the threshold yet.
    let push: { from: number; direction: number; distance: number; gap: Gap } | null = null;
    let release: number | undefined;
    let settling: number | null = null; // where a spring back is heading
    let rest: number | undefined;
    let lastY = window.scrollY;
    let drift = 1; // the way the page last moved

    // Where the page rests. During a spring back that is its target, not the position mid-way,
    // otherwise each interrupted push would leave the page a little further out.
    const position = () => settling ?? window.scrollY;

    const stop = () => {
      animation?.stop();
      animation = null;
      window.clearTimeout(release);
    };

    // A short move that is not a transition: giving way under a push, or springing back.
    const nudge = (to: number, duration: number) => {
      stop();
      heading = 0;
      animation = animate(window.scrollY, to, {
        duration,
        ease: "easeOut",
        onUpdate: scrollTo,
        onComplete: () => {
          animation = null;
          settling = null;
        },
      });
    };

    const springBack = () => {
      if (!push) return;
      const { from } = push;
      push = null;
      settling = from;
      nudge(from, 0.5);
    };

    /** How far the page has given, for a push of this share of the threshold. */
    const given = (from: number, gap: Gap, direction: number, share: number) =>
      from + direction * PEEK * (gap.to - gap.from) * share;

    const go = (to: number, gap: Gap | null = null) => {
      const from = window.scrollY;
      stop();
      push = null;
      settling = null;
      current = gap;
      heading = Math.sign(to - from);
      if (!heading) return;
      animation = animate(from, to, {
        // A move that starts part-way takes proportionally less time.
        duration: DURATION * Math.max(Math.min(Math.abs(to - from) / window.innerHeight, 1), 0.4),
        ease: EASE,
        // scrollTo uses "instant" to override the smooth scrolling set in CSS, which would fight this.
        onUpdate: scrollTo,
        onComplete: () => {
          animation = null;
          finishedAt = performance.now();
        },
      });
    };

    const follow = (gap: Gap, direction: number) => go(direction > 0 ? gap.to : gap.from, gap);

    /** The move a scroll in this direction should play, or null to scroll normally. */
    const crossing = (direction: number) => {
      const y = position();
      return (
        gaps().find(({ from, to }) =>
          direction > 0 ? y >= from - 1 && y < to - 1 : y > from + 1 && y <= to + 1,
        ) ?? null
      );
    };

    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      // Some browsers report lines rather than pixels.
      const delta = event.deltaY * (event.deltaMode === 1 ? 33 : 1);
      const direction = Math.sign(delta);
      const now = performance.now();
      const sinceLast = now - lastWheel;
      lastWheel = now;

      // Swallow the rest of a gesture that already set off a transition, momentum included.
      const momentum = sinceLast < QUIET && now - finishedAt < TAIL;
      if (direction === heading && (animation || momentum)) {
        event.preventDefault();
        return;
      }
      // Mid-transition, a firm scroll the other way turns it back.
      if (animation && heading && current) {
        event.preventDefault();
        if (Math.abs(delta) >= 40) follow(current, direction);
        return;
      }

      if (!push) {
        const gap = crossing(direction);
        if (!gap) {
          // Stop at the edge of a screen, not part of the way into the next move.
          const y = position();
          const edge = gaps()
            .map(({ from, to }) => (direction > 0 ? from : to))
            .find((edge) => direction * (edge - y) > 1 && direction * (y + delta - edge) >= 0);
          if (edge === undefined) return;
          event.preventDefault();
          stop();
          scrollTo(edge);
          heading = direction;
          finishedAt = now;
          return;
        }
        push = { from: position(), direction, distance: 0, gap };
      }
      event.preventDefault();
      push.distance = Math.max(push.distance + delta * push.direction, 0);
      if (push.distance >= THRESHOLD) {
        follow(push.gap, push.direction);
        return;
      }
      nudge(given(push.from, push.gap, push.direction, push.distance / THRESHOLD), 0.25);
      release = window.setTimeout(springBack, PAUSE);
    };

    const touchStart = (event: TouchEvent) => {
      const finger = event.touches[0];
      touch = { x: finger.clientX, y: finger.clientY, native: false, used: false, gap: null, from: 0, direction: 0 };
    };
    const touchMove = (event: TouchEvent) => {
      if (!touch || touch.native || event.touches.length > 1) return;
      const dx = touch.x - event.touches[0].clientX;
      const dy = touch.y - event.touches[0].clientY; // positive scrolls down
      if (!touch.gap) {
        // Sideways drags belong to the photo helix.
        if (Math.abs(dx) > Math.abs(dy) || !dy) return;
        const direction = Math.sign(dy);
        const gap = animation ? current : crossing(direction);
        if (!gap) {
          touch.native = true; // an ordinary scroll, left to the browser for the whole gesture
          return;
        }
        stop();
        Object.assign(touch, { gap, direction, from: position() });
      }
      if (event.cancelable) event.preventDefault();
      if (touch.used || !touch.gap) return;

      const travel = Math.max(dy * touch.direction, 0);
      if (travel >= SWIPE) {
        touch.used = true;
        follow(touch.gap, touch.direction);
      } else {
        scrollTo(given(touch.from, touch.gap, touch.direction, travel / SWIPE));
      }
    };
    const touchEnd = () => {
      // A swipe that stopped short springs back.
      if (touch?.gap && !touch.used) {
        settling = touch.from;
        nudge(touch.from, 0.5);
      }
      touch = null;
    };

    // Momentum, a fling or a jump can leave the page part of the way between two screens.
    const settle = () => {
      if (animation || push || touch) return;
      const y = window.scrollY;
      const gap = gaps().find(({ from, to }) => y > from + 1 && y < to - 1);
      if (!gap) return;
      // Carry on if it got further than a push would give, otherwise go back.
      const travelled = (drift > 0 ? y - gap.from : gap.to - y) / (gap.to - gap.from);
      follow(gap, travelled > PEEK ? drift : -drift);
    };
    const scroll = () => {
      drift = Math.sign(window.scrollY - lastY) || drift;
      lastY = window.scrollY;
      window.clearTimeout(rest);
      rest = window.setTimeout(settle, REST);
    };

    const key = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select, [contenteditable]")) return;
      if (event.key === " " && target.closest("a, button")) return;

      const down = ["ArrowDown", "PageDown"].includes(event.key) || (event.key === " " && !event.shiftKey);
      const up = ["ArrowUp", "PageUp"].includes(event.key) || (event.key === " " && event.shiftKey);
      if (!down && !up) return;
      const direction = down ? 1 : -1;
      const gap = animation ? current : crossing(direction);
      if (!gap) return;
      event.preventDefault();
      if (!animation || heading !== direction) follow(gap, direction);
    };

    // In-page links play the same transition.
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const href = (event.target as Element).closest("a")?.getAttribute("href");
      if (!href?.startsWith("#")) return;
      const screen = href === "#top" ? null : document.querySelector(`[data-screen="${href.slice(1)}"]`);
      if (href !== "#top" && !screen) return;
      event.preventDefault();
      go(screen ? Math.round(screen.getBoundingClientRect().top + window.scrollY) : 0);
    };

    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("touchstart", touchStart, { passive: true });
    window.addEventListener("touchmove", touchMove, { passive: false });
    window.addEventListener("keydown", key);
    window.addEventListener("click", click);
    window.addEventListener("touchend", touchEnd);
    window.addEventListener("touchcancel", touchEnd);
    window.addEventListener("scroll", scroll, { passive: true });
    // Grabbing the scrollbar takes over from the animation.
    const grab = () => {
      stop();
      push = null;
      settling = null;
    };
    window.addEventListener("mousedown", grab);
    return () => {
      stop();
      window.clearTimeout(rest);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", touchStart);
      window.removeEventListener("touchmove", touchMove);
      window.removeEventListener("touchend", touchEnd);
      window.removeEventListener("touchcancel", touchEnd);
      window.removeEventListener("keydown", key);
      window.removeEventListener("click", click);
      window.removeEventListener("mousedown", grab);
    };
  }, [enabled]);
}

"use client";

import { ArrowUpRight } from "lucide-react";
import { animate, motion, useInView, useReducedMotion, type Variants } from "motion/react";
import Image from "next/image";
import { useEffect, useRef } from "react";

import { ease } from "@/components/motion";
import { SocialIcon } from "@/components/social-icons";
import type { Project } from "@/lib/content";
import { cn } from "@/lib/utils";

const STEP = 14; // pixels of each earlier card left showing above the next
const NAV = 84; // room kept at the bottom for the docked nav
const SHRINK = 0.035; // how much a card shrinks for each card on top of it
const SHADE = 0.25; // and how much it darkens
const TILT = 9; // degrees a card leans while it is still low on the screen
const SETTLED = 0.35; // it lies flat once its top is this far up the screen

export type ProjectWithShots = Project & { shots: string[] };

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

// A card's contents arrive one after another.
const sequence: Variants = { hidden: {}, shown: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } };
const rise: Variants = {
  hidden: { opacity: 0, y: 26 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};
const unmask: Variants = { hidden: { y: "110%" }, shown: { y: "0%", transition: { duration: 0.8, ease } } };
const tags: Variants = { hidden: {}, shown: { transition: { staggerChildren: 0.05 } } };
const pop: Variants = {
  hidden: { opacity: 0, scale: 0.6 },
  shown: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 380, damping: 22 } },
};
const screenshot: Variants = {
  hidden: { opacity: 0, y: 70, rotateX: 22, scale: 0.9, transformPerspective: 900 },
  shown: { opacity: 1, y: 0, rotateX: 0, scale: 1, transformPerspective: 900, transition: { duration: 0.9, ease } },
};
// Phones fan up into place, the outer two straightening as they land.
const handset: Variants = {
  hidden: (index: number) => ({ opacity: 0, y: 110, rotate: (index - 1) * 12 }),
  shown: { opacity: 1, y: 0, rotate: 0, transition: { type: "spring", stiffness: 140, damping: 18 } },
};
const wordmark: Variants = {
  hidden: { opacity: 0, scale: 0.7, y: 30 },
  shown: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.9, ease } },
};

/** Project cards that pin to the screen, each new one sliding up over the last. */
export function ProjectStack({ projects }: { projects: ProjectWithShots[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>(":scope > li[data-project]"));
    const faces = items.map((item) => item.querySelector<HTMLElement>("article")!);
    const shades = items.map((item) => item.querySelector<HTMLElement>("[data-shade]")!);
    let tops: number[] = [];
    let frame = 0;

    // Cards lean in as they arrive, and the ones underneath step back.
    const cover = () => {
      frame = 0;
      const screen = window.innerHeight;
      const places = items.map((item) => item.getBoundingClientRect().top);
      let above = 0;
      for (let index = items.length - 1; index >= 0; index--) {
        const coming = clamp((places[index] - screen * SETTLED) / (screen * (1 - SETTLED)), 0, 1);
        const flat = coming === 0 && above === 0;
        faces[index].style.transform =
          reduced || flat
            ? ""
            : `perspective(1400px) rotateX(${coming * TILT}deg) scale(${1 - above * SHRINK - coming * 0.07})`;
        shades[index].style.opacity = String(Math.min(above * SHADE, 0.7));
        above += clamp((screen - places[index]) / (screen - tops[index]), 0, 1);
      }
    };

    const pin = () => {
      // Same height for every card, so the stack lines up.
      faces.forEach((face) => (face.style.minHeight = ""));
      const tallest = Math.max(...faces.map((face) => face.offsetHeight));
      faces.forEach((face) => (face.style.minHeight = `${tallest}px`));
      // Centre the stack in the screen. A card too tall for it scrolls until its end shows, then pins.
      tops = items.map((item) => {
        const spare = window.innerHeight - NAV - item.offsetHeight;
        const top = spare > 0 ? spare / 2 : spare;
        item.style.top = `${top}px`;
        return top;
      });
      // The last card should pin just as the end of the section reaches the foot of the screen.
      const last = items.length - 1;
      const below = parseFloat(getComputedStyle(list.closest("section")!).paddingBottom);
      list.style.paddingBottom = `${Math.max(0, window.innerHeight - tops[last] - items[last].offsetHeight - below)}px`;
      cover();
    };

    const scroll = () => {
      frame ||= requestAnimationFrame(cover);
    };

    // Tabbing to a link on a covered card brings that card back to the front.
    const focus = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      const index = items.findIndex((item) => item.contains(target));
      if (index < 0 || !target.matches(":focus-visible")) return;
      const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
      const start = list.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: start + index * (items[index].offsetHeight + gap) - tops[index] });
    };

    pin();
    document.fonts.ready.then(pin);
    window.addEventListener("resize", pin);
    window.addEventListener("scroll", scroll, { passive: true });
    list.addEventListener("focusin", focus);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", pin);
      window.removeEventListener("scroll", scroll);
      list.removeEventListener("focusin", focus);
    };
  }, [reduced]);

  return (
    <ol ref={ref} className="flex flex-col gap-[18svh]">
      {projects.map((project, index) => (
        <li
          key={project.id}
          data-project={project.id}
          className="sticky top-0"
          style={{ paddingTop: index * STEP, paddingBottom: (projects.length - 1 - index) * STEP }}
        >
          <ProjectCard project={project} index={index} total={projects.length} />
        </li>
      ))}
    </ol>
  );
}

/** A figure such as "99.29%" that counts up when it first comes into view. */
function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, amount: 1 });
  const reduced = useReducedMotion();

  useEffect(() => {
    const element = ref.current;
    const [, digits, suffix] = value.match(/^([\d.]+)(.*)$/) ?? [];
    if (!element || !seen || reduced || !digits) return;
    const decimals = digits.split(".")[1]?.length ?? 0;
    const counting = animate(0, Number(digits), {
      duration: 1.6,
      delay: 0.3,
      ease,
      onUpdate: (number) => (element.textContent = number.toFixed(decimals) + suffix),
    });
    return () => {
      counting.stop();
      element.textContent = value;
    };
  }, [seen, reduced, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}

function ProjectCard({ project, index, total }: { project: ProjectWithShots; index: number; total: number }) {
  const { title, label, year, summary, description, stats, note, stack, repo, href } = project;
  // The accent alternates down the stack.
  const tint = index % 2 ? "var(--accent-pink)" : "var(--accent-blue)";

  // A soft light in the accent colour follows the cursor.
  const light = (event: React.PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
  };

  return (
    <article
      onPointerMove={light}
      style={{ "--tint": tint } as React.CSSProperties}
      className="group relative flex origin-top flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#0e1020] shadow-[0_-18px_50px_rgb(0_0_0/0.55)] lg:grid lg:h-[clamp(500px,calc(100svh-180px),600px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-[minmax(0,1fr)]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(460px_circle_at_var(--x,50%)_var(--y,50%),color-mix(in_srgb,var(--tint)_18%,transparent),transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      <motion.div
        className="relative flex min-w-0 flex-col justify-center p-5 lg:p-[clamp(28px,4svh,44px)]"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.3 }}
        variants={sequence}
      >
        <motion.p data-reveal variants={rise} className="font-mono text-xs tracking-[0.16em] text-ink-muted uppercase">
          <span className="text-(--tint)">{String(index + 1).padStart(2, "0")}</span>
          <span> / {String(total).padStart(2, "0")}</span>
          <span className="ml-4">
            {label} · {year}
          </span>
        </motion.p>
        <h3 className="mt-3 overflow-hidden font-display text-3xl leading-none font-bold tracking-tight uppercase lg:text-[clamp(1.75rem,5svh,2.75rem)]">
          <motion.span data-reveal variants={unmask} className="block pb-[0.04em]">
            {title}
          </motion.span>
        </h3>
        <motion.p
          data-reveal
          variants={rise}
          className="mt-3 font-display text-base leading-snug lg:text-[clamp(1rem,2.4svh,1.25rem)]"
        >
          {summary}
        </motion.p>
        <motion.p
          data-reveal
          variants={rise}
          className="mt-3 text-sm leading-relaxed text-[#b9bdd9] lg:text-[clamp(14px,1.8svh,16px)]"
        >
          {description}
        </motion.p>

        {stats && (
          <motion.dl data-reveal variants={rise} className="mt-4 grid grid-cols-2 gap-4">
            {stats.map((stat) => (
              <div key={stat.value} className="flex flex-col-reverse justify-end border-l-2 border-(--tint) pl-3">
                <dt className="text-xs leading-snug text-[#9599b8]">{stat.label}</dt>
                <dd className="font-display text-xl leading-tight font-bold lg:text-[clamp(1.25rem,3svh,1.75rem)]">
                  <CountUp value={stat.value} />
                </dd>
              </div>
            ))}
          </motion.dl>
        )}
        {note && (
          <motion.p data-reveal variants={rise} className="mt-4 font-mono text-xs text-ink-muted">
            {note}
          </motion.p>
        )}

        <motion.ul aria-label="Built with" variants={tags} className="mt-4 flex flex-wrap gap-1.5">
          {stack.map((tech) => (
            <motion.li
              data-reveal
              key={tech}
              variants={pop}
              className="rounded-full border border-white/15 px-2.5 py-1 font-mono text-[11px]"
            >
              {tech}
            </motion.li>
          ))}
        </motion.ul>

        {(href || repo) && (
          <motion.div data-reveal variants={rise} className="mt-5 flex flex-wrap gap-3 text-sm font-medium">
            {href && (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-accent-blue px-5 py-2.5 text-white transition hover:-translate-y-0.5 hover:brightness-110 [&>svg]:transition-transform hover:[&>svg]:translate-x-0.5 hover:[&>svg]:-translate-y-0.5"
              >
                Visit site
                <span className="sr-only">: {title}</span>
                <ArrowUpRight aria-hidden className="size-4" />
              </a>
            )}
            {repo && (
              <a
                href={repo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 transition hover:-translate-y-0.5 hover:bg-white/10 [&_svg]:size-4"
              >
                <SocialIcon name="GitHub" />
                Code
                <span className="sr-only">: {title}</span>
              </a>
            )}
          </motion.div>
        )}
      </motion.div>

      <ProjectMedia project={project} />
      <div data-shade aria-hidden className="pointer-events-none absolute inset-0 bg-black opacity-0" />
    </article>
  );
}

// Phone width by how many there are. Under the desktop layout they stand taller than the
// picture area and are cut off at its foot; on desktop the whole phone fits.
const PHONE_WIDTHS = [
  "w-[min(46cqw,200px)] lg:w-[min(60cqw,41cqh)]",
  "w-[min(36cqw,170px)] lg:w-[min(42cqw,41cqh)]",
  "w-[min(28cqw,140px)] lg:w-[min(29cqw,41cqh)]",
];

/** A screenshot held in a phone: bezel, rounded screen and side buttons. */
function Phone({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative rounded-[14%/6.5%] border border-white/25 bg-[#05060a] p-[3.5%] shadow-[0_24px_50px_rgb(0_0_0/0.55)]">
      <span aria-hidden className="absolute top-[17%] -left-[3px] h-[6%] w-0.5 rounded-l bg-white/30" />
      <span aria-hidden className="absolute top-[25%] -left-[3px] h-[10%] w-0.5 rounded-l bg-white/30" />
      <span aria-hidden className="absolute top-[22%] -right-[3px] h-[12%] w-0.5 rounded-r bg-white/30" />
      <div className="relative aspect-[9/19.5] overflow-hidden rounded-[11%/5%] bg-ink">
        <Image src={src} alt={alt} fill sizes="260px" className="object-cover object-top" />
      </div>
    </div>
  );
}

/** Screenshots, or the project's name set large while there are none. */
function ProjectMedia({ project: { title, shots, screens } }: { project: ProjectWithShots }) {
  const phones = screens === "phone";

  return (
    <div className="relative order-first min-h-[clamp(130px,19svh,260px)] min-w-0 flex-1 overflow-hidden bg-[radial-gradient(80%_80%_at_70%_30%,color-mix(in_srgb,var(--tint)_34%,transparent),transparent_75%)] lg:order-none lg:min-h-0">
      <motion.div
        className={cn(
          "absolute inset-0 flex justify-center gap-3 p-4 [container-type:size] lg:items-center lg:p-6",
          phones && shots.length > 0 ? "items-start pb-0" : "items-center",
        )}
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.4 }}
        variants={{ hidden: {}, shown: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } } }}
      >
        {shots.length === 0 ? (
          <>
            <div
              aria-hidden
              className="absolute inset-0 bg-[radial-gradient(rgb(238_240_255/0.14)_1px,transparent_1.6px)] bg-size-[22px_22px] mask-[radial-gradient(closest-side,#000,transparent)]"
            />
            <motion.span
              data-reveal
              aria-hidden
              variants={wordmark}
              className="relative text-center font-display text-[clamp(2.25rem,6vw,4.5rem)] leading-none font-bold text-transparent uppercase transition-[letter-spacing] duration-500 [-webkit-text-stroke:1px_rgb(238_240_255/0.5)] group-hover:tracking-[0.04em]"
            >
              {title}
            </motion.span>
          </>
        ) : phones ? (
          shots.slice(0, 3).map((src, index, shown) => (
            <motion.div
              data-reveal
              key={src}
              custom={shown.length === 1 ? 1 : index} // a lone phone rises straight
              variants={handset}
              className={cn(
                "shrink-0",
                PHONE_WIDTHS[shown.length - 1],
                shown.length === 3 && index === 1 && "lg:-translate-y-3",
              )}
            >
              <Phone src={src} alt={`${title} app, screen ${index + 1}`} />
            </motion.div>
          ))
        ) : (
          // A browser window around the first screenshot.
          <motion.div
            data-reveal
            variants={screenshot}
            className="flex aspect-[16/11] max-h-full w-full flex-col overflow-hidden rounded-xl border border-white/15 bg-ink shadow-[0_20px_40px_rgb(0_0_0/0.45)]"
          >
            <div aria-hidden className="flex gap-1.5 border-b border-white/10 px-3 py-2.5">
              {[0, 1, 2].map((dot) => (
                <span key={dot} className="size-2 rounded-full bg-white/25" />
              ))}
            </div>
            <div className="relative flex-1 overflow-hidden">
              <Image
                src={shots[0]}
                alt={`Screenshot of ${title}`}
                fill
                sizes="(min-width: 1024px) 540px, 100vw"
                className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

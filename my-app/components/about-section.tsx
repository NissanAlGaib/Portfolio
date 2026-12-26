import { AboutChapters } from "@/components/about-chapters";
import { BrushLine } from "@/components/brush-line";
import { Reveal } from "@/components/motion";
import { Leaving } from "@/components/screen-stack";
import { about } from "@/lib/content";

/** A dark, grained card that slides up over the hero. */
export function AboutSection() {
  // The last two words of the heading take the accent colour.
  const words = about.heading.split(" ");

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="bg-grain flex min-h-svh flex-col justify-center rounded-t-(--lap) px-4 pt-8 pb-24 sm:px-6 lg:pt-[clamp(36px,6svh,56px)] text-ink-foreground shadow-[0_-16px_48px_rgb(0_0_0/0.6)]"
    >
      <div className="mx-auto w-full max-w-270">
        {/* As Projects arrives the heading leaves first, then the rest. */}
        <Leaving to={0.45} lift={90}>
          <Reveal>
            <h2
              id="about-heading"
              className="font-display text-[clamp(2.25rem,4.6vw,4.125rem)] leading-none font-bold tracking-tight text-balance uppercase"
            >
              {words.slice(0, -2).join(" ")} <span className="text-accent-blue">{words.slice(-2).join(" ")}</span>
            </h2>
          </Reveal>
          <BrushLine className="mt-2" />
        </Leaving>

        <Leaving from={0.08} to={0.55} lift={50}>
          <AboutChapters />
        </Leaving>
      </div>
    </section>
  );
}

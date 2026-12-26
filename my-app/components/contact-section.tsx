import { ArrowUp, ArrowUpRight, Mail } from "lucide-react";

import { BrushLine } from "@/components/brush-line";
import { FooterName } from "@/components/footer-name";
import { MixBackground } from "@/components/mix-background";
import { Reveal, RiseHeading } from "@/components/motion";
import { SocialIcon } from "@/components/social-icons";
import { contact, profile, socials } from "@/lib/content";

/** The year the page was built or last refreshed. Cached, so the page can still be prerendered. */
async function currentYear() {
  "use cache";
  return new Date().getFullYear();
}

const pill =
  "group flex h-11 items-center gap-2.5 rounded-full border border-white/15 bg-ink/50 px-4 text-sm font-medium transition duration-200 outline-none hover:-translate-y-0.5 hover:border-accent-pink focus-visible:ring-2 focus-visible:ring-accent-blue motion-reduce:transition-none";
const arrow =
  "ml-auto size-4 text-ink-muted transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-pink";

/** The footer: how to get in touch, the name across most of it, and the way back up. */
export async function ContactSection() {
  const year = await currentYear();

  return (
    // Exactly one screen, over the same water as the hero, so the page ends the way it starts.
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-signal relative flex h-svh min-h-[560px] flex-col overflow-hidden rounded-t-(--lap) border-t border-white/10 px-4 pt-[clamp(28px,6svh,64px)] pb-22 text-ink-foreground sm:px-6 lg:pb-6"
    >
      <MixBackground />

      <div className="relative mx-auto flex min-h-0 w-full max-w-270 flex-1 flex-col">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <RiseHeading
              id="contact-heading"
              text={contact.heading}
              accentFrom={1}
              className="font-display text-[clamp(2.25rem,4.6vw,4.125rem)] leading-none font-bold tracking-tight uppercase"
            />
            <BrushLine className="mt-2 mb-3" />
            <p className="max-w-md text-sm leading-relaxed text-[#b9bdd9] sm:text-base">{contact.message}</p>
          </div>

          <Reveal>
            <ul className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:grid">
              {contact.email && (
                <li className="col-span-2">
                  <a href={`mailto:${contact.email}`} className={`${pill} border-accent-blue bg-accent-blue`}>
                    <Mail aria-hidden className="size-5" />
                    {contact.email}
                  </a>
                </li>
              )}
              {socials.map(({ label, href }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noreferrer" className={pill}>
                    <span className="[&>svg]:size-5">
                      <SocialIcon name={label} />
                    </span>
                    {label}
                    <ArrowUpRight aria-hidden className={arrow} />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <FooterName name={profile.shortName} />
      </div>

      {/* On wide screens the two ends sit level with the nav, one on each side of it. */}
      <div className="relative mx-auto flex w-full max-w-270 items-center justify-between gap-4">
        <p className="font-mono text-[11px] tracking-wide text-[#b9bdd9] uppercase sm:text-xs">
          © {year} {profile.name}
        </p>
        <a
          href="#top"
          className="group flex h-11 shrink-0 items-center gap-3 rounded-full border border-white/20 bg-ink/60 pr-1.5 pl-4 font-mono text-[11px] font-bold tracking-wide uppercase transition duration-200 outline-none hover:border-accent-blue focus-visible:ring-2 focus-visible:ring-accent-blue sm:text-xs"
        >
          Back to top
          {/* The arrow leaves through the top and comes back from below. */}
          <span aria-hidden className="relative flex size-8 items-center justify-center overflow-hidden rounded-full bg-accent-blue">
            <ArrowUp className="size-4 transition duration-300 group-hover:-translate-y-8" />
            <ArrowUp className="absolute size-4 translate-y-8 transition duration-300 group-hover:translate-y-0" />
          </span>
        </a>
      </div>
    </footer>
  );
}

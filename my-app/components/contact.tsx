import { ArrowUpRight, Mail } from "lucide-react";

import { Reveal } from "@/components/motion";
import { Section } from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import { contact } from "@/lib/content";
import { cn } from "@/lib/utils";

export function Contact() {
  return (
    <Section id="contact" eyebrow="Contact" title="Let's talk">
      <Reveal>
        <p className="mb-8 max-w-xl text-lg leading-relaxed text-muted-foreground">
          {contact.message}
        </p>
        <div className="flex flex-wrap gap-3">
          <a href={`mailto:${contact.email}`} className={cn(buttonVariants({ size: "lg" }))}>
            <Mail data-icon="inline-start" />
            {contact.email}
          </a>
          {contact.links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              {link.label}
              <ArrowUpRight data-icon="inline-end" />
            </a>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}

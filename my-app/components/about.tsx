import { Reveal } from "@/components/motion";
import { Section } from "@/components/section";
import { Badge } from "@/components/ui/badge";
import { about } from "@/lib/content";

export function About() {
  return (
    <Section id="about" eyebrow="About" title="Who I am">
      <div className="grid gap-12 md:grid-cols-[3fr_2fr]">
        <Reveal className="space-y-4 text-lg leading-relaxed">
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </Reveal>
        <Reveal delay={0.1}>
          <h3 className="mb-4 text-sm font-medium text-muted-foreground">
            What I work with
          </h3>
          <ul className="flex flex-wrap gap-2">
            {about.skills.map((skill) => (
              <li key={skill}>
                <Badge variant="secondary">{skill}</Badge>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}

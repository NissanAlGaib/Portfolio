import { Reveal } from "@/components/motion";
import { Section } from "@/components/section";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { leadership } from "@/lib/content";

export function Leadership() {
  return (
    <Section id="leadership" eyebrow="Leadership" title="My time as GDGC Lead">
      <Reveal>
        <h3 className="text-xl font-medium">{leadership.role}</h3>
        <p className="text-muted-foreground">
          {leadership.organization} · {leadership.term}
        </p>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed">
          {leadership.summary}
        </p>
      </Reveal>

      <Reveal>
        <Separator className="mt-10" />
        <dl className="grid grid-cols-3 gap-4 py-8">
          {leadership.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse">
              <dt className="text-sm text-muted-foreground">{stat.label}</dt>
              <dd className="font-display text-4xl text-brand sm:text-6xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
        <Separator className="mb-10" />
      </Reveal>

      <ul className="grid gap-4 md:grid-cols-3">
        {leadership.highlights.map((highlight, index) => (
          <li key={highlight.title}>
            <Reveal delay={index * 0.1} className="h-full">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>
                    <h4>{highlight.title}</h4>
                  </CardTitle>
                  <CardDescription className="leading-relaxed">
                    {highlight.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}

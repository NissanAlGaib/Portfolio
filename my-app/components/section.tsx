import { Reveal } from "@/components/motion";

export function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-16 border-t py-20 sm:py-28"
    >
      <Reveal className="mb-12">
        <p className="mb-3 font-mono text-xs tracking-widest text-brand uppercase">
          {eyebrow}
        </p>
        <h2
          id={`${id}-title`}
          className="font-display text-4xl tracking-tight text-balance sm:text-5xl"
        >
          {title}
        </h2>
      </Reveal>
      {children}
    </section>
  );
}

import { Reveal } from "./Reveal";

export function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 md:py-24">
      <Reveal className="mb-8 grid gap-4 md:mb-10 lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-12">
        <h2 id={`${id}-title`} className="display text-3xl font-semibold sm:text-4xl">
          {title}
        </h2>
        {intro && <p className="max-w-md text-base leading-relaxed text-mist lg:justify-self-end">{intro}</p>}
      </Reveal>
      {children}
    </section>
  );
}

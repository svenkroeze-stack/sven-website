import { about } from "@/content/site";
import { Reveal } from "../ui/Reveal";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="mx-auto max-w-5xl px-5 py-14 sm:px-8 md:py-24">
      <Reveal>
        <h2 id="about-title" className="display max-w-2xl text-3xl font-semibold sm:text-4xl">
          {about.heading}
        </h2>
      </Reveal>
      <div className="mt-12 grid gap-12 md:mt-16 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <Reveal className="space-y-6 text-base leading-relaxed text-mist">
          {about.paragraphs.map((p, i) => (
            <p key={i} className={i === 0 ? "text-lg leading-relaxed text-snow sm:text-xl" : undefined}>
              {p}
            </p>
          ))}
        </Reveal>
        <ul className="self-start border-t border-line">
          {about.traits.map((t, i) => (
            <li key={t.title} className="group border-b border-line">
              <Reveal delay={i * 0.08} className="flex gap-5 py-6">
                <span aria-hidden className="mt-2 size-3 shrink-0 rotate-45 rounded-[3px] border border-volt transition duration-500 group-hover:rotate-[135deg] group-hover:bg-volt group-hover:shadow-[0_0_18px_var(--color-volt)]" />
                <div>
                  <h3 className="text-xl font-semibold tracking-tight">{t.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-mist">{t.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

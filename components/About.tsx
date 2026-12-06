import { about } from "@/content/site";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="bg-white">
      <div className="mx-auto grid max-w-5xl gap-8 px-6 py-24 md:grid-cols-[1.35fr_1fr] md:items-end md:gap-16 md:py-36">
        <h2 id="about-title" className="border-l-[6px] border-[#f6c445] pl-6 text-[clamp(2.25rem,5.6vw,4.25rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-balance">{about.heading}</h2>
        <p className="max-w-md text-lg leading-relaxed text-soft text-pretty md:text-xl">{about.text}</p>
      </div>
    </section>
  );
}

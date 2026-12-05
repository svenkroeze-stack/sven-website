import { about } from "@/content/site";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="bg-white">
      <div className="mx-auto max-w-3xl px-6 py-28 text-center md:py-40">
        <h2 id="about-title" className="text-[clamp(2.25rem,6vw,4rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-balance">{about.heading}</h2>
        <p className="mx-auto mt-7 max-w-xl text-xl leading-relaxed text-soft text-pretty">{about.text}</p>
      </div>
    </section>
  );
}

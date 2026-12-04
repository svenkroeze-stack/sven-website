import { about } from "@/content/site";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="holes bg-sun">
      <div className="mx-auto max-w-5xl px-5 py-24 md:py-32">
        <h2 id="about-title" className="font-display max-w-3xl text-[clamp(2.25rem,6vw,4.25rem)] leading-[1.02]">{about.heading}</h2>
        <p className="mt-8 max-w-lg text-xl leading-relaxed md:ml-auto">{about.text}</p>
      </div>
    </section>
  );
}

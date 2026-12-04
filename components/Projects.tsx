import Image from "next/image";
import { projects } from "@/content/site";

export function Projects() {
  if (!projects.length) return null;
  return (
    <section id="projects" aria-labelledby="projects-title" className="mx-auto max-w-5xl px-5 py-20">
      <h2 id="projects-title" className="font-display text-4xl">Projects</h2>
      <ul className="mt-8 grid gap-8 sm:grid-cols-2">
        {projects.map((p) => (
          <li key={p.title}>
            <div className="relative aspect-[4/3] overflow-hidden border-2 border-ink">
              <Image src={p.image} alt={p.alt} fill sizes="(min-width: 640px) 480px, 100vw" className="object-cover" />
            </div>
            <h3 className="font-display mt-4 text-xl">{p.href ? <a className="link" href={p.href}>{p.title}</a> : p.title}</h3>
            <p className="mt-1">{p.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

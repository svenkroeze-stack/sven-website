import { archive, showcase } from "@/content/site";
import { AnimatedFolder } from "./work/AnimatedFolder";
import { StackedCarousel } from "./work/StackedCarousel";

/** Featured renders and prints, plus folders that group the rest. Nothing shows until real images are added in content/site.ts. */
export function Work() {
  const folders = archive.filter((f) => f.projects.length > 0);
  if (!showcase.length && !folders.length) return null;
  return (
    <section id="work" aria-labelledby="work-title" className="bg-mist">
      <div className="mx-auto max-w-5xl px-5 py-20 md:py-28">
        <h2 id="work-title" className="text-4xl font-extrabold tracking-tight md:text-5xl">My work</h2>
        {showcase.length > 0 && (
          <div className="mt-10">
            <h3 className="mb-2 text-xl font-bold">Featured</h3>
            <StackedCarousel slides={showcase} />
          </div>
        )}
        {folders.length > 0 && (
          <div className="mt-16">
            <h3 className="mb-6 text-xl font-bold">Archive</h3>
            <div className="grid gap-6 sm:grid-cols-2">
              {folders.map((f) => <AnimatedFolder key={f.title} title={f.title} projects={f.projects} />)}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

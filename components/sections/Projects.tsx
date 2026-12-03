"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { projectCategories, projects, type Project, type ProjectCategory } from "@/content/site";
import { cn } from "@/lib/utils";
import { Section } from "../ui/Section";

type Filter = "All" | ProjectCategory;
const filters: Filter[] = ["All", ...projectCategories];

export function Projects() {
  const [filter, setFilter] = useState<Filter>("All");
  const [selected, setSelected] = useState<Project | null>(null);
  const shown = filter === "All" ? projects : projects.filter((p) => p.category === filter);

  return (
    <Section id="projects" title="Projects and experiments." intro="Builds, designs, prints and code. Open a card to read more about it.">
      <div role="group" aria-label="Filter projects" className="-mx-5 mb-8 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={cn("shrink-0 rounded-full border px-4 py-2 text-sm transition", filter === f ? "border-volt bg-volt text-white" : "border-line text-mist hover:border-ice/40 hover:text-snow")}
          >
            {f}
          </button>
        ))}
      </div>

      <motion.ul layout className="grid gap-x-5 gap-y-10 md:grid-cols-2 lg:grid-cols-6">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((p, i) => {
            const large = filter === "All" && i < 2;
            return (
              <motion.li
                layout
                key={p.title}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35 }}
                className={large ? "lg:col-span-3" : filter === "All" ? "lg:col-span-2" : "lg:col-span-3"}
              >
                <button type="button" onClick={() => setSelected(p)} aria-haspopup="dialog" className="group block w-full text-left">
                  <div className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-line bg-panel transition duration-500 group-hover:border-ice/40 group-hover:shadow-[0_20px_70px_-30px_var(--color-volt)]">
                    <Image src={p.image} alt={p.alt} fill sizes={large ? "(min-width: 768px) 560px, 100vw" : "(min-width: 768px) 370px, 100vw"} className="object-cover transition duration-700 ease-out group-hover:scale-[1.06]" />
                    {p.placeholder && <span className="absolute left-4 top-4 rounded-full border border-dashed border-ice/60 bg-ink/70 px-3 py-1 text-xs text-ice backdrop-blur">Placeholder</span>}
                    <span className="absolute bottom-4 right-4 grid size-11 place-items-center rounded-full bg-snow text-ink transition duration-300 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-visible:translate-y-0 md:group-focus-visible:opacity-100">
                      <ArrowUpRight className="size-5" />
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="text-lg font-semibold tracking-tight">{p.title}</h3>
                    <span className="text-sm text-ice">{p.category}</span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-mist">{p.summary}</p>
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>
      {shown.length === 0 && <p className="text-mist">No projects in this category yet. Add one in content/site.ts.</p>}

      <ProjectDialog project={selected} onClose={() => setSelected(null)} />
    </Section>
  );
}

function ProjectDialog({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (project && !dialog.open) dialog.showModal();
    if (!project && dialog.open) dialog.close();
  }, [project]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-labelledby="project-dialog-title"
      className="m-auto w-[min(40rem,calc(100%-2rem))] overflow-hidden rounded-3xl border border-line bg-panel p-0 text-snow shadow-[0_30px_120px_-30px_var(--color-volt)]"
    >
      {project && (
        <div className="rise max-h-[85dvh] overflow-y-auto">
          <div className="relative aspect-[16/9]">
            <Image src={project.image} alt={project.alt} fill sizes="640px" className="object-cover" />
            <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-ink/75 backdrop-blur transition hover:bg-ink">
              <X className="size-5" />
            </button>
          </div>
          <div className="p-6 sm:p-8">
            <p className="text-sm text-ice">{project.category}</p>
            <h3 id="project-dialog-title" className="display mt-1 text-3xl font-semibold">{project.title}</h3>
            <p className="mt-4 leading-relaxed text-mist">{project.details}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {project.tools.map((t) => (
                <li key={t} className="rounded-full border border-line px-3 py-1 text-xs text-mist">{t}</li>
              ))}
            </ul>
            {project.href ? (
              <a href={project.href} target="_blank" rel="noreferrer" className="mt-7 inline-flex items-center gap-2 rounded-full bg-volt px-6 py-3 text-sm font-medium text-white">
                Open project <ArrowUpRight className="size-4" />
              </a>
            ) : (
              <p className="mt-7 rounded-2xl border border-dashed border-line px-4 py-3 text-sm text-mist">No link added yet.</p>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}

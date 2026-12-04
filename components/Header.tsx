import { projects, site, socials } from "@/content/site";
import { Cheese } from "./Cheese";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink bg-paper">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-5">
        <a href="#top" className="font-display flex items-center gap-2 text-lg">
          <Cheese className="size-8" />
          {site.name}
        </a>
        <nav aria-label="Main" className="flex gap-4 text-sm font-bold sm:gap-6">
          <a className="link" href="#motion-stage">My world</a>
          <a className="link" href="#about">About</a>
          {projects.length > 0 && <a className="link" href="#projects">Projects</a>}
          {socials.some((s) => s.href) && <a className="link" href="#contact">Contact</a>}
        </nav>
      </div>
    </header>
  );
}

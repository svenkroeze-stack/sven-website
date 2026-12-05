"use client";

import { useEffect, useState } from "react";
import { projects, site, socials } from "@/content/site";
import { Cheese } from "./Cheese";

/** Stays out of the way during the story and slides in once you scroll past it. */
export function Header() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const update = () => setShown(window.scrollY > 40);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className={`site-header fixed inset-x-0 top-0 z-50 border-b border-line bg-white/85 backdrop-blur-xl ${shown ? "" : "hidden-header"}`}>
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-5">
        <a href="#motion-stage" className="flex items-center gap-2 text-lg font-bold tracking-tight">
          <Cheese className="size-7" />
          {site.name}
        </a>
        <nav aria-label="Main" className="flex gap-5 text-sm font-medium sm:gap-7">
          <a className="link" href="#motion-stage" onClick={() => window.dispatchEvent(new Event("go-world"))}>My world</a>
          <a className="link" href="#about">About</a>
          {projects.length > 0 && <a className="link" href="#projects">Projects</a>}
          {socials.some((s) => s.href) && <a className="link" href="#contact">Contact</a>}
        </nav>
      </div>
    </header>
  );
}

"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { nav, site } from "@/content/site";
import { cn } from "@/lib/utils";
import { Logo } from "./ui/Logo";

export function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const line = window.innerHeight * 0.4;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = "";
      for (const { id } of nav) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(atEnd ? nav[nav.length - 1].id : current);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300",
        open ? "border-line bg-ink" : scrolled ? "border-line bg-ink/80 backdrop-blur-xl" : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5 sm:px-8">
        <a href="#top" onClick={() => setOpen(false)} className="flex items-center gap-2.5 font-semibold tracking-tight">
          <Logo className="size-7" />
          {site.name}
        </a>

        <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
          {nav.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={active === item.id ? "location" : undefined}
              className={cn("relative rounded-full px-3 py-1.5 text-sm transition-colors", active === item.id ? "text-snow" : "text-mist hover:text-snow")}
            >
              {active === item.id && (
                <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full border border-volt/40 bg-volt/15" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
              )}
              <span className="relative">{item.label}</span>
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="grid size-10 place-items-center rounded-full border border-line lg:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto lg:hidden"
          >
            <ul className="px-5 pb-5">
              {nav.map((item) => (
                <li key={item.id} className="border-t border-line">
                  <a href={`#${item.id}`} onClick={() => setOpen(false)} className="block py-3.5 text-xl font-medium tracking-tight">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>

      <motion.div aria-hidden className="absolute inset-x-0 -bottom-px h-px origin-left bg-volt" style={{ scaleX: progress }} />
    </header>
  );
}

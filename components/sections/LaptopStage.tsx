"use client";

import { useEffect, useRef, useState } from "react";
import { stage } from "@/content/site";
import { Logo } from "../ui/Logo";

/** 0 to 1: how far `value` is between `from` and `to`. */
const range = (value: number, from: number, to: number) => Math.min(1, Math.max(0, (value - from) / (to - from)));
const ease = (t: number) => t * t * (3 - 2 * t);

function Screen({ shown }: { shown: number }) {
  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-line bg-panel shadow-[0_30px_90px_-40px_var(--color-volt)]">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        {[0, 1, 2].map((i) => <span key={i} className="size-2.5 rounded-full bg-white/15" />)}
        <span className="ml-2 text-xs text-mist">{stage.file}</span>
      </div>
      <ol className="space-y-4 p-5 sm:space-y-6 sm:p-8">
        {stage.notes.map((note, i) => (
          <li key={note.title} className="transition duration-500" style={{ opacity: shown > i ? 1 : 0.08, transform: shown > i ? "none" : "translateY(10px)" }}>
            <h3 className="text-base font-semibold tracking-tight text-ice sm:text-lg">{note.title}</h3>
            <p className="mt-1 text-sm leading-relaxed sm:text-base">{note.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * Scroll story: the laptop opens, you move into the screen, read it,
 * then travel through the logo into the rest of the site.
 */
export function LaptopStage() {
  const ref = useRef<HTMLElement>(null);
  const [p, setP] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const measure = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      setP(range(-box.top, 0, box.height - window.innerHeight));
    };
    const queue = () => { frame ||= requestAnimationFrame(measure); };
    const preference = () => setStill(query.matches);
    preference();
    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    query.addEventListener("change", preference);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      query.removeEventListener("change", preference);
    };
  }, []);

  if (still) {
    return (
      <section id="motion-stage" aria-label={stage.label} className="flex justify-center px-5 py-16">
        <Screen shown={stage.notes.length} />
      </section>
    );
  }

  const open = ease(range(p, 0.02, 0.26));
  const dive = ease(range(p, 0.28, 0.42));
  const read = range(p, 0.4, 0.7);
  const leave = ease(range(p, 0.72, 0.8));
  const through = range(p, 0.76, 0.98);
  const shown = p < 0.4 ? 0 : 1 + Math.floor(read * (stage.notes.length - 0.01));

  return (
    <section ref={ref} id="motion-stage" aria-label={stage.label} className="relative h-[420svh] [@media(min-height:640px)]:-mt-[38svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_45%_at_50%_52%,rgb(47_107_255/0.16),transparent)]" />

        {/* 1. The laptop */}
        <div aria-hidden className="absolute inset-0 grid place-items-center" style={{ opacity: 1 - range(p, 0.35, 0.42), transform: `scale(${1 + dive * 2.2})`, visibility: p > 0.43 ? "hidden" : "visible" }}>
          <div className="laptop" style={{ transform: `translateY(${(1 - open) * -12}%)` }}>
            <div className="laptop-body">
              <div className="laptop-lid" style={{ transform: `rotateX(${-86 + open * 86}deg)` }}>
                <div className="laptop-face laptop-screen">
                  <div className="grid h-full place-items-center" style={{ opacity: range(p, 0.14, 0.26) }}>
                    <div className="text-center">
                      <Logo className="mx-auto size-10 sm:size-14" />
                      <p className="mt-3 text-sm font-semibold sm:text-xl">{stage.welcome}</p>
                    </div>
                  </div>
                </div>
                <div className="laptop-face laptop-back"><Logo className="size-12" /></div>
              </div>
              <div className="laptop-base">
                <div className="laptop-keys">{Array.from({ length: 56 }, (_, i) => <span key={i} />)}</div>
                <div className="laptop-pad" />
              </div>
            </div>
          </div>
        </div>

        {/* 2. Inside the screen */}
        <div className="absolute inset-0 flex items-center justify-center px-4 pt-12" style={{ opacity: range(p, 0.36, 0.43) * (1 - leave), transform: `scale(${0.82 + 0.18 * range(p, 0.34, 0.44) - leave * 0.1})`, pointerEvents: "none" }}>
          <Screen shown={shown} />
        </div>

        {/* 3. Through the logo */}
        <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center" style={{ opacity: range(p, 0.74, 0.8) * (1 - range(p, 0.9, 0.98)) }}>
          <div style={{ transform: `scale(${1 + Math.pow(through, 3) * 26})` }}>
            <Logo className="size-24" />
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-5 flex flex-col items-center gap-3 text-xs text-mist">
          <span style={{ opacity: 1 - range(p, 0.02, 0.1) }}>{stage.hint}</span>
          <a href="#about" className="rounded-full border border-line bg-ink/70 px-4 py-2 transition hover:border-ice/50 hover:text-snow">{stage.skip}</a>
        </div>
      </div>
    </section>
  );
}

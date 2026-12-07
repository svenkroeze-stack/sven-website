"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export type Slide = { image: string; alt: string; title: string; description?: string; badge?: string };

/**
 * A draggable fan of cards: the one in front is flat, the others tilt, shrink and slide behind it.
 * Based on the "Stacked Card Carousel" by shadcnspace (21st.dev), rebuilt without the motion
 * library and restyled with this site's colours.
 */
type Feel = { distanceDivisor: number; velocityDivisor: number; sensitivity: number; xMultiplier: number; yMultiplier: number; rotationMultiplier: number; scaleReduction: number };

const feel = (width: number): Feel => {
  if (width < 640) return { distanceDivisor: 120, velocityDivisor: 500, sensitivity: 180, xMultiplier: 90, yMultiplier: 20, rotationMultiplier: 8, scaleReduction: 0.06 };
  if (width < 1024) return { distanceDivisor: 160, velocityDivisor: 650, sensitivity: 220, xMultiplier: 130, yMultiplier: 30, rotationMultiplier: 10, scaleReduction: 0.09 };
  return { distanceDivisor: 200, velocityDivisor: 800, sensitivity: 250, xMultiplier: 170, yMultiplier: 40, rotationMultiplier: 12, scaleReduction: 0.12 };
};

/** Looks `x` up on a line made of points, and stays flat beyond the ends. */
const along = (x: number, from: number[], to: number[]) => {
  if (x <= from[0]) return to[0];
  for (let i = 1; i < from.length; i++) {
    if (x <= from[i]) return from[i] === from[i - 1] ? to[i] : to[i - 1] + ((to[i] - to[i - 1]) * (x - from[i - 1])) / (from[i] - from[i - 1]);
  }
  return to[to.length - 1];
};

export function StackedCarousel({ slides, className }: { slides: Slide[]; className?: string }) {
  const total = slides.length;
  const [progress, setProgress] = useState(0);
  const [width, setWidth] = useState(0);
  const value = useRef(0);
  const start = useRef(0);
  const frame = useRef(0);
  const touch = useRef<{ x: number; at: number; speed: number; moved: number } | null>(null);
  const settings = useMemo(() => feel(width), [width]);

  useEffect(() => {
    const measure = () => setWidth(window.innerWidth);
    measure();
    window.addEventListener("resize", measure);
    return () => { window.removeEventListener("resize", measure); cancelAnimationFrame(frame.current); };
  }, []);

  const show = (v: number) => { value.current = v; setProgress(v); };

  /** A soft spring towards `target`. */
  const glide = useCallback((target: number) => {
    cancelAnimationFrame(frame.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { show(target); return; }
    let speed = 0, last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.032);
      last = now;
      speed += (-200 * (value.current - target) - 30 * speed) * dt;
      show(value.current + speed * dt);
      if (Math.abs(value.current - target) < 0.0005 && Math.abs(speed) < 0.001) { show(target); return; }
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, []);

  if (!total) return null;
  const front = ((Math.round(progress) % total) + total) % total;

  return (
    <div
      className={cn("select-none", className)}
      role="group"
      aria-roledescription="carousel"
      aria-label="Featured work"
      tabIndex={0}
      onKeyDown={(e: { key: string; preventDefault: () => void }) => {
        if (e.key === "ArrowRight") { e.preventDefault(); glide(Math.round(value.current) + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); glide(Math.round(value.current) - 1); }
      }}
    >
      <div className="relative flex h-80 w-full items-center justify-center overflow-hidden sm:h-[28rem] lg:h-[32rem]">
        <div
          className="absolute inset-0 z-50 cursor-grab active:cursor-grabbing"
          style={{ touchAction: "pan-y" }}
          onPointerDown={(e: { clientX: number; timeStamp: number; pointerId: number; currentTarget: { setPointerCapture: (id: number) => void } }) => {
            cancelAnimationFrame(frame.current);
            start.current = value.current;
            touch.current = { x: e.clientX, at: e.timeStamp, speed: 0, moved: 0 };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e: { clientX: number; timeStamp: number }) => {
            const t = touch.current;
            if (!t) return;
            const dx = e.clientX - t.x;
            const dt = Math.max(1, e.timeStamp - t.at);
            t.speed = t.speed * 0.4 + ((dx / dt) * 1000) * 0.6;
            t.moved += dx; t.x = e.clientX; t.at = e.timeStamp;
            show(value.current - dx / settings.sensitivity);
          }}
          onPointerUp={() => {
            const t = touch.current;
            touch.current = null;
            if (!t) return;
            const shift = Math.max(-3, Math.min(3, Math.round(-t.moved / settings.distanceDivisor + -t.speed / settings.velocityDivisor)));
            glide(Math.round(start.current) + shift);
          }}
          onPointerCancel={() => { touch.current = null; glide(Math.round(value.current)); }}
        />
        {slides.map((slide, i) => {
          let o = (i - progress) % total;
          if (o > total / 2) o -= total;
          if (o < -total / 2) o += total;
          const a = Math.abs(o);
          const opacity = total > 1 ? along(o, [-total / 2, -total / 2 + 0.5, 0, total / 2 - 0.5, total / 2], [0, 1, 1, 1, 0]) : 1;
          const label = along(o, [-0.5, 0, 0.5], [0, 1, 0]);
          return (
            <div
              key={i}
              aria-hidden={i !== front}
              className="pointer-events-none absolute h-56 w-44 overflow-hidden rounded-2xl bg-mist shadow-xl sm:h-80 sm:w-56 lg:h-96 lg:w-64"
              style={{
                transform: `translate(${o * settings.xMultiplier}px, ${a < 0.05 ? 0 : a * settings.yMultiplier}px) rotate(${a < 0.05 ? 0 : o * settings.rotationMultiplier}deg) scale(${1 - a * settings.scaleReduction})`,
                opacity,
                zIndex: Math.round(100 - a * 10),
              }}
            >
              <img src={slide.image} alt={slide.alt} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-ink" style={{ opacity: along(o, [-2, -0.5, 0, 0.5, 2], [0.5, 0.2, 0, 0.2, 0.5]) }} />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
              {slide.badge && <span className="absolute right-3 top-3 rounded-full bg-cheese px-2.5 py-0.5 text-xs font-bold text-ink sm:right-5 sm:top-5">{slide.badge}</span>}
              <div className="absolute inset-x-3 bottom-5 text-center text-white sm:inset-x-5 sm:bottom-8 sm:text-left" style={{ opacity: label }}>
                <p className="text-sm font-bold leading-tight sm:text-lg lg:text-xl">{slide.title}</p>
                {slide.description && <p className="mt-1 hidden text-xs font-medium text-white/75 sm:line-clamp-2 sm:block">{slide.description}</p>}
              </div>
            </div>
          );
        })}
      </div>
      {total > 1 && (
        <div className="mt-4 flex items-center justify-center gap-4">
          <button type="button" aria-label="Previous" onClick={() => glide(Math.round(value.current) - 1)} className="grid size-10 place-items-center rounded-full border border-line bg-white transition-colors hover:bg-mist"><ChevronLeft className="size-4" /></button>
          <p className="min-w-16 text-center text-sm font-semibold text-soft" aria-live="polite">{front + 1} of {total}</p>
          <button type="button" aria-label="Next" onClick={() => glide(Math.round(value.current) + 1)} className="grid size-10 place-items-center rounded-full border border-line bg-white transition-colors hover:bg-mist"><ChevronRight className="size-4" /></button>
        </div>
      )}
    </div>
  );
}

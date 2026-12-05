"use client";

import { Box, Gamepad2, Info, Laptop, Pause, Play, Printer, Sparkles, User, Video, Zap } from "lucide-react";
import Image from "next/image";
import type * as React from "react";
import { useEffect, useRef, useState } from "react";
import { hero, story, type Card } from "@/content/site";
import { createDirector } from "./gl/director";
import { CHAPTERS, chapterAt, END, useStory } from "./useStory";

/** Hotbar icons, in the same order as the chapters. */
const ICONS = [User, Laptop, Gamepad2, Zap, Sparkles, Box, Printer, Video];

function Text({ card }: { card: Card }) {
  return (
    <>
      {card.photo && (
        <div className="relative mb-4 aspect-video overflow-hidden rounded-xl">
          <Image src={card.photo.src} alt={card.photo.alt} fill sizes="360px" className="object-cover" />
        </div>
      )}
      <h2>{card.title}</h2>
      <p>{card.text}</p>
    </>
  );
}

/** The whole opening: your character, the MacBook, the block world, the portal and what comes after. */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [still, setStill] = useState(false);
  const [ready, setReady] = useState(false);
  const { time, playing, toggle, goTo } = useStory(!still);
  const live = useRef({ time: 0, drag: 0, jumpedAt: -10 });
  const dragFrom = useRef<{ x: number; drag: number; moved: boolean } | null>(null);
  const chapter = chapterAt(time);
  live.current.time = time;

  // Looking around by dragging lasts until the next chapter.
  useEffect(() => { live.current.drag = 0; }, [chapter]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setStill(query.matches);
    preference();
    query.addEventListener("change", preference);
    return () => query.removeEventListener("change", preference);
  }, []);

  useEffect(() => {
    const view = canvas.current;
    if (!view) return;
    const director = createDirector(view);
    if (!director) { setStill(true); return; }
    setReady(true);
    let frame = 0;
    const loop = (stamp: number) => {
      frame = requestAnimationFrame(loop);
      if (window.scrollY > window.innerHeight) return;
      director({ ...live.current, width: view.clientWidth, height: view.clientHeight }, stamp / 1000);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [still]);

  if (still) {
    return (
      <section id="motion-stage" aria-label="My world" className="mx-auto max-w-4xl px-6 py-20">
        <h1 className="text-4xl font-extrabold tracking-tight">{hero.heading}</h1>
        <div className="mt-12 grid gap-10 sm:grid-cols-2">
          {Object.entries(story).filter(([key]) => key !== "portal").map(([key, card]) => <div key={key} className="plain"><Text card={card} /></div>)}
        </div>
      </section>
    );
  }

  const started = time > 0.01;
  const current = CHAPTERS[chapter];
  const next = CHAPTERS[chapter + 1];
  const showCard = current.card && (!next || time < next.lead + 0.25) && time >= current.time - 0.05;
  const inWorld = time >= 8 && time < 20.5;

  return (
    <section id="motion-stage" aria-label="My world" className={`stage ${inWorld ? "in-world" : ""}`}>
      <h1 className="sr-only">{hero.heading}</h1>
      <canvas
        ref={canvas}
        role="img"
        aria-label="Sven's Minecraft character"
        className={ready ? "view view-on" : "view"}
        onPointerDown={(e: React.PointerEvent<HTMLCanvasElement>) => {
          dragFrom.current = { x: e.clientX, drag: live.current.drag, moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e: React.PointerEvent<HTMLCanvasElement>) => {
          const from = dragFrom.current;
          if (!from) return;
          if (Math.abs(e.clientX - from.x) > 6) from.moved = true;
          if (from.moved) live.current.drag = from.drag + (from.x - e.clientX) * 0.005;
        }}
        onPointerUp={() => {
          if (dragFrom.current && !dragFrom.current.moved) live.current.jumpedAt = performance.now() / 1000;
          dragFrom.current = null;
        }}
        onPointerCancel={() => { dragFrom.current = null; }}
      />

      {Object.entries(story).map(([key, card]) => {
        const on = Boolean(showCard) && current.card === key;
        return (
          <article key={key} className={on ? "card card-on" : "card"} aria-hidden={!on}>
            <Text card={card} />
          </article>
        );
      })}

      {!started && !playing ? (
        <button type="button" onClick={toggle} className="start">
          <Play className="size-4" fill="currentColor" />Play
        </button>
      ) : (
        <div className="controls">
          <p aria-live="polite">{current.name}</p>
          <div className="bar">
            <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="playpause">
              {playing ? <Pause className="size-4" fill="currentColor" /> : <Play className="size-4" fill="currentColor" />}
            </button>
            <div className="hotbar">
              {CHAPTERS.map((c, i) => {
                const Icon = ICONS[i] ?? User;
                return (
                  <button key={c.name} type="button" onClick={() => goTo(i)} aria-label={c.name} title={c.name} aria-current={i === chapter ? "step" : undefined}>
                    <Icon className="size-[52%]" />
                  </button>
                );
              })}
              <a href="#about" aria-label="About" title="About"><Info className="size-[52%]" /></a>
            </div>
          </div>
          <div className="progress"><span style={{ width: `${(time / END) * 100}%` }} /></div>
        </div>
      )}
    </section>
  );
}

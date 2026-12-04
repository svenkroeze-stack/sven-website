"use client";

import { ChevronDown, Cpu, Gamepad2, Globe, Info, Laptop, LogIn, Pause, Play, Printer, User, Video } from "lucide-react";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type * as React from "react";
import { hero, world, type Stop } from "@/content/site";
import { Cheese } from "./Cheese";
import { focalLength, GameWorld, TURN } from "./GameWorld";
import { chapterAt, CHAPTERS, END, lookAt, positionAt, useStory } from "./useStory";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 to 1: how far `p` is between `from` and `to`, with soft start and stop. */
const step = (p: number, from: number, to: number) => {
  const t = clamp((p - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** Scroll positions (0 to 1) where each part of the story happens. */
const T = {
  spin: [0.02, 0.14],
  plug: [0.14, 0.19],
  open: [0.2, 0.28],
  launch: [0.29, 0.33],
  boot: [0.33, 0.37],
  load: [0.37, 0.42],
  hop: [0.43, 0.51],
  zoom: [0.52, 0.61],
};

/** Hotbar icons, in the same order as the chapters. */
const ICONS = [User, Laptop, LogIn, Globe, Gamepad2, Printer, Cpu, Video];

type Box = { x: number; y: number; w: number; h: number };
const NONE: Box = { x: 0, y: 0, w: 0, h: 0 };

/** Player height and distance from the bottom, as fractions of the game window. */
const playerSize = (zoom: number) => ({ height: mix(0.52, 0.34, zoom), bottom: mix(0.03, 0.14, zoom) });

function Sign({ stop }: { stop: Stop }) {
  return (
    <article className="sign">
      {stop.photo && (
        <div className="relative mb-3 aspect-video overflow-hidden border-2 border-ink">
          <Image src={stop.photo.src} alt={stop.photo.alt} fill sizes="360px" className="object-cover" />
        </div>
      )}
      <h3 className="font-display text-2xl sm:text-3xl">{stop.title}</h3>
      <p className="mt-2 leading-snug sm:text-lg">{stop.text}</p>
    </article>
  );
}

function Skin({ alt = "" }: { alt?: string }) {
  return <Image src={hero.skin.src} alt={alt} width={hero.skin.width} height={hero.skin.height} priority />;
}

/**
 * The whole story: your character, the laptop spinning in, the game starting,
 * the character hopping in with the camera, and looking around inside.
 */
export function LaptopStage() {
  const stage = useRef<HTMLDivElement>(null);
  const display = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [screen, setScreen] = useState<Box>(NONE);
  const [still, setStill] = useState(false);
  const [jumps, setJumps] = useState(0);
  const [drag, setDrag] = useState(0);
  const [onScreen, setOnScreen] = useState(true);
  const dragFrom = useRef<number | null>(null);
  const { time, playing, toggle, goTo } = useStory(!still);
  const p = positionAt(time);
  const chapter = chapterAt(time);

  // Looking around by dragging lasts until the next chapter.
  useEffect(() => setDrag(0), [chapter]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const measure = () => {
      const view = stage.current;
      if (view) setSize({ w: view.clientWidth, h: view.clientHeight });
    };
    const scrolled = () => setOnScreen(window.scrollY < window.innerHeight);
    const preference = () => setStill(query.matches);
    preference();
    measure();
    scrolled();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", scrolled, { passive: true });
    query.addEventListener("change", preference);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", scrolled);
      query.removeEventListener("change", preference);
    };
  }, [still]);

  // Find where the laptop's screen is, so the game can start inside it.
  useLayoutEffect(() => {
    if (p < T.open[1] || !display.current || !stage.current) return;
    const a = display.current.getBoundingClientRect();
    const b = stage.current.getBoundingClientRect();
    const next = { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
    setScreen((s) => (Math.abs(s.x - next.x) + Math.abs(s.y - next.y) + Math.abs(s.w - next.w) > 0.5 ? next : s));
  }, [p, size]);

  if (still) {
    return (
      <section id="motion-stage" aria-label="My world" className="bg-sky px-5 py-16">
        <h1 className="sr-only">{hero.heading}</h1>
        <div className="mx-auto mb-10 flex h-[50svh] justify-center [&_img]:h-full [&_img]:w-auto"><Skin alt={hero.skin.alt} /></div>
        <div className="mx-auto grid max-w-3xl gap-5 sm:grid-cols-2">
          {world.stops.map((s) => <Sign key={s.title} stop={s} />)}
        </div>
      </section>
    );
  }

  const spin = step(p, T.spin[0], T.spin[1]);
  const plug = step(p, T.plug[0], T.plug[1]);
  const open = step(p, T.open[0], T.open[1]);
  const launch = step(p, T.launch[0], T.launch[1]);
  const boot = step(p, T.boot[0], T.boot[1]);
  const load = clamp((p - T.load[0]) / (T.load[1] - T.load[0]));
  const hop = step(p, T.hop[0], T.hop[1]);
  const zoom = step(p, T.zoom[0], T.zoom[1]);
  const look = lookAt(time) + drag / TURN;
  const turning = lookAt(time + 0.05) - lookAt(time);
  const started = time > 0.01;

  // The game window: grows from the dock into the laptop screen, then to the whole page.
  const dock: Box = { x: screen.x + screen.w / 2, y: screen.y + screen.h * 0.9, w: 0, h: 0 };
  const from: Box = { x: mix(dock.x, screen.x, boot), y: mix(dock.y, screen.y, boot), w: screen.w * boot, h: screen.h * boot };
  const game: Box = { x: mix(from.x, 0, zoom), y: mix(from.y, 0, zoom), w: mix(from.w, size.w, zoom), h: mix(from.h, size.h, zoom) };
  const player = playerSize(zoom);

  // The character: big on the first screen, steps aside for the laptop, then hops into the game.
  const wide = size.w > size.h;
  const short = size.h < 500; // phones held sideways
  const intro = { x: size.w / 2, y: size.h * (short ? 0.42 : 0.52), h: Math.min(size.h * (short ? 0.64 : 0.72), size.w * 1.45) };
  const aside = wide ? { x: size.w * 0.13, y: size.h * 0.55, h: size.h * 0.5 } : { x: size.w * 0.24, y: size.h * 0.755, h: size.h * 0.26 };
  const settled = playerSize(0);
  const inside = { x: screen.x + screen.w / 2, y: screen.y + screen.h * (1 - settled.bottom - settled.height / 2), h: screen.h * settled.height };
  const body = {
    x: mix(mix(intro.x, aside.x, spin), inside.x, hop),
    y: mix(mix(intro.y, aside.y, spin), inside.y, hop) - Math.sin(hop * Math.PI) * size.h * 0.3,
    h: mix(mix(intro.h, aside.h, spin), inside.h, hop),
  };
  const arrived = hop >= 1;
  const focal = focalLength(game.w, game.h);

  return (
    <section id="motion-stage" aria-label="My world" className="relative h-svh">
      <h1 className="sr-only">{hero.heading}</h1>
      <div ref={stage} className="relative h-full overflow-hidden" style={{ background: `color-mix(in srgb, var(--color-jade) ${spin * 100}%, var(--color-sky))` }}>
        {/* The laptop */}
        <div aria-hidden className="laptop-area absolute inset-0 grid place-items-center" style={{ visibility: p <= T.spin[0] || zoom >= 1 ? "hidden" : "visible" }}>
          <div className="laptop" style={{ transform: `translate(${(1 - spin) * 70}vw, ${(1 - open) * -14}%) scale(${0.4 + spin * 0.6})` }}>
            <div className="cable" style={{ transform: `translateX(${(1 - plug) * 100}vw)`, opacity: p >= T.plug[0] ? 1 : 0 }}>
              <span className={plug >= 1 ? "plug plug-on" : "plug"} />
              <span className="wire" />
            </div>
            <div className="laptop-body" style={{ transform: `rotateX(${-24 + open * 16}deg) rotateY(${(1 - spin) * -720}deg)` }}>
              <div className="laptop-lid" style={{ transform: `rotateX(${-86 + open * 86}deg)` }}>
                <div className="laptop-face laptop-screen">
                  <div ref={display} className="desktop" style={{ opacity: step(p, T.open[0] + 0.04, T.open[1]) }}>
                    <div className="dock">
                      <i /><i />
                      <span className="app" style={{ transform: `translateY(${-Math.abs(Math.sin(launch * Math.PI * 2)) * 70}%)` }}>
                        <span className="grass-icon" />
                      </span>
                      <i /><i />
                    </div>
                  </div>
                </div>
                <div className="laptop-face laptop-back"><Cheese className="size-[18cqw]" /></div>
              </div>
              <div className="laptop-base">
                <div className="laptop-keys">{Array.from({ length: 56 }, (_, i) => <span key={i} />)}</div>
                <div className="laptop-pad" />
              </div>
            </div>
          </div>
        </div>

        {/* The game */}
        <div
          className="game"
          style={{ left: game.x, top: game.y, width: game.w, height: game.h, visibility: boot > 0 && screen.w > 0 ? "visible" : "hidden" }}
          onPointerDown={(e: React.PointerEvent<HTMLDivElement>) => {
            if (zoom < 1) return;
            dragFrom.current = e.clientX + drag * 5;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e: React.PointerEvent<HTMLDivElement>) => { if (dragFrom.current !== null) setDrag((dragFrom.current - e.clientX) / 5); }}
          onPointerUp={() => { dragFrom.current = null; }}
          onPointerCancel={() => { dragFrom.current = null; }}
        >
          <GameWorld yaw={look * TURN} width={game.w} height={game.h} active={boot > 0 && onScreen} />
          {load < 1 && (
            <div className="loading">
              <Cheese className="w-[16%]" />
              <p>Loading world</p>
              <div><span style={{ width: `${load * 100}%` }} /></div>
            </div>
          )}
          {arrived && (
            <div aria-hidden className="player" style={{ left: `${mix(50, wide ? 33 : 24, zoom)}%`, height: `${player.height * 100}%`, bottom: `${player.bottom * 100}%`, transform: `translateX(-50%) translateY(${Math.abs(turning) > 0.001 ? -Math.abs(Math.sin(time * 11)) * 3 : 0}%) scaleX(${turning < -0.001 ? -1 : 1}) rotate(${Math.abs(turning) > 0.001 ? Math.sin(time * 11) * 3 : 0}deg)` }}>
              <span className="shadow" />
              <Skin />
            </div>
          )}
          {zoom >= 1 && (
            <>
              <span aria-hidden className="crosshair" />
              {[world.welcome, ...world.stops].map((stop) => {
                const angle = (stop.look - look) * TURN;
                const seen = Math.abs(angle) < 40;
                return (
                  <div key={stop.title} className="spot" style={{ visibility: seen ? "visible" : "hidden", opacity: clamp((40 - Math.abs(angle)) / 15), transform: `translateX(${seen ? Math.tan((angle * Math.PI) / 180) * focal : 0}px)` }}>
                    <Sign stop={stop} />
                  </div>
                );
              })}
            </>
          )}
        </div>
        {/* The character, until he is inside the game */}
        {size.h > 0 && (
          <button
            type="button"
            tabIndex={started ? -1 : 0}
            aria-hidden={arrived}
            onClick={() => setJumps((n) => n + 1)}
            aria-label="Make the character jump"
            className="character"
            style={{ visibility: arrived ? "hidden" : "visible", left: body.x, top: body.y, height: body.h, transform: `translate(-50%, -50%) rotate(${hop * 360}deg)` }}
          >
            <span key={jumps} className={jumps ? "jump" : undefined}><Skin alt={hero.skin.alt} /></span>
          </button>
        )}
        {/* Shown before the page has measured itself */}
        {size.h === 0 && <div className="character first-paint"><span><Skin alt={hero.skin.alt} /></span></div>}

        {!started && !playing ? (
          <button type="button" onClick={toggle} aria-label="Play" className="start">
            <span><Play className="size-5" fill="currentColor" />Play</span>
            <ChevronDown className="bounce size-6" />
          </button>
        ) : (
          <div className="controls">
            <p aria-live="polite">{CHAPTERS[chapter].name}</p>
            <div className="flex items-stretch justify-center gap-1.5">
              <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="playpause">
                {playing ? <Pause className="size-4" fill="currentColor" /> : <Play className="size-4" fill="currentColor" />}
              </button>
              <div className="hotbar">
                {CHAPTERS.map((c, i) => {
                  const Icon = ICONS[i] ?? Globe;
                  return (
                    <button key={c.name} type="button" onClick={() => goTo(i)} aria-label={c.name} title={c.name} aria-current={i === chapter ? "step" : undefined}>
                      <Icon className="size-[55%]" />
                    </button>
                  );
                })}
                <a href="#about" aria-label="About" title="About"><Info className="size-[55%]" /></a>
              </div>
            </div>
            <div className="progress"><span style={{ width: `${(time / END) * 100}%` }} /></div>
          </div>
        )}
      </div>
    </section>
  );
}

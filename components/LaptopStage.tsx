"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { hero, world, type Stop } from "@/content/site";
import { Cheese } from "./Cheese";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** 0 to 1: how far `p` is between `from` and `to`, with soft start and stop. */
const step = (p: number, from: number, to: number) => {
  const t = clamp((p - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** Scroll positions where each part of the story happens. */
const T = { spin: [0, 0.13], plug: [0.13, 0.2], open: [0.22, 0.32], hop: [0.33, 0.42], launch: [0.44, 0.47], zoom: [0.48, 0.56], look: 0.6 };

/** The camera holds on each stop, then turns to the next one. */
function cameraAt(p: number) {
  const part = (1 - T.look) / world.stops.length;
  let from = world.welcome.look;
  for (let i = 0; i < world.stops.length; i++) {
    const start = T.look + i * part;
    const to = world.stops[i].look;
    if (p < start + part) return from + (to - from) * step(p, start, start + part * 0.55);
    from = to;
  }
  return from;
}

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

/** Blocky hills: each number is the height of one column, in blocks. */
const FAR = [3, 4, 4, 5, 6, 5, 4, 3, 3, 4, 5, 5, 4, 3, 2, 3];
const NEAR = [2, 2, 3, 2, 1, 1, 2, 3, 3, 2, 1, 2];

function Hills({ heights, repeat, shift, className }: { heights: number[]; repeat: number; shift: number; className: string }) {
  const columns = Array.from({ length: heights.length * repeat }, (_, i) => heights[i % heights.length]);
  return (
    <div aria-hidden className={`hills ${className}`} style={{ transform: `translateX(calc(-50% - ${shift}vw))` }}>
      {columns.map((h, i) => <span key={i} style={{ height: `calc(${h} * var(--block))` }} />)}
    </div>
  );
}

/**
 * The story: the laptop spins in, gets plugged in, opens, the skin jumps inside,
 * an app opens, and the camera looks around the world behind it.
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
      const distance = box.height - window.innerHeight;
      setP(distance > 0 ? clamp(-(box.top - 56) / distance) : 0);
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
  }, [still]);

  if (still) {
    return (
      <section id="motion-stage" aria-label="My world" className="bg-sky px-5 py-16">
        <div className="mx-auto grid max-w-3xl gap-5 sm:grid-cols-2">
          {world.stops.map((s) => <Sign key={s.title} stop={s} />)}
        </div>
      </section>
    );
  }

  const spin = step(p, T.spin[0], T.spin[1]);
  const plug = step(p, T.plug[0], T.plug[1]);
  const open = step(p, T.open[0], T.open[1]);
  const hop = step(p, T.hop[0], T.hop[1]);
  const launch = step(p, T.launch[0], T.launch[1]);
  const zoom = step(p, T.zoom[0], T.zoom[1]);
  const camera = cameraAt(p);

  return (
    <section ref={ref} id="motion-stage" aria-label="My world" className="relative h-[760svh]">
      <div className="sticky top-14 h-[calc(100svh-3.5rem)] overflow-hidden bg-jade">
        {/* 1. The laptop */}
        <div aria-hidden className="absolute inset-0 grid place-items-center" style={{ visibility: zoom >= 1 ? "hidden" : "visible" }}>
          <div className="laptop" style={{ transform: `translateY(${(1 - open) * -14}%) scale(${0.55 + spin * 0.45})` }}>
            <div className="cable" style={{ transform: `translateX(${(1 - plug) * 100}vw)`, opacity: p >= T.plug[0] ? 1 : 0 }}>
              <span className={plug >= 1 ? "plug plug-on" : "plug"} />
              <span className="wire" />
            </div>
            <div className="laptop-body" style={{ transform: `rotateX(${-24 + open * 8}deg) rotateY(${(1 - spin) * -540}deg)` }}>
              <div className="laptop-lid" style={{ transform: `rotateX(${-86 + open * 86}deg)` }}>
                <div className="laptop-face laptop-screen">
                  <div className="desktop" style={{ opacity: step(p, T.open[0] + 0.05, T.open[1]) }}>
                    <div className="dock">
                      <i /><i />
                      <span className="app" style={{ transform: `translateY(${-Math.abs(Math.sin(launch * Math.PI * 2)) * 70}%)` }}>
                        <Cheese className="h-full w-full" />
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

        {/* 2. The skin jumps into the screen */}
        <div
          aria-hidden
          className="jumper"
          style={{
            opacity: p > T.open[0] && hop < 1 ? step(p, T.open[0], T.open[0] + 0.025) : 0,
            transform: `translate(calc(-50% + ${(1 - hop) * -32}vw), calc(-50% + ${(1 - hop) * 22 - Math.sin(hop * Math.PI) * 26}svh)) scale(${1 - hop * 0.8}) rotate(${hop * 360}deg)`,
          }}
        >
          <Image src={hero.skin.src} alt="" width={hero.skin.width} height={hero.skin.height} />
        </div>

        {/* 3. The app window grows out of the dock, and we look around inside it */}
        <div
          className="world"
          style={{
            visibility: zoom > 0 ? "visible" : "hidden",
            opacity: clamp(zoom * 3),
            transform: `scale(${0.03 + zoom * 0.97})`,
            borderRadius: `${(1 - zoom) * 120}px`,
          }}
        >
          <div aria-hidden className="sun" style={{ transform: `translateX(${-camera * 12}vw)` }} />
          <Hills heights={FAR} repeat={5} shift={camera * 35} className="hills-far" />
          <Hills heights={NEAR} repeat={8} shift={camera * 65} className="hills-near" />
          <div aria-hidden className="ground" />
          {[world.welcome, ...world.stops].map((stop) => (
            <div key={stop.title} className="spot" style={{ transform: `translateX(${(stop.look - camera) * 100}%)` }}>
              <Sign stop={stop} />
            </div>
          ))}
          <div aria-hidden className="player" style={{ transform: `translateX(-50%) scaleX(${camera < -0.05 ? -1 : 1})` }}>
            <Image src={hero.skin.src} alt="" width={hero.skin.width} height={hero.skin.height} />
          </div>
        </div>

        <a href="#about" className="skip">Skip</a>
      </div>
    </section>
  );
}

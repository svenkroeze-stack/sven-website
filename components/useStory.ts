"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { world } from "@/content/site";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** [seconds, story position]. Change the seconds to make a part faster or slower. */
const SCRIPT = [[0, 0], [1.8, 0.14], [2.6, 0.19], [3.8, 0.28], [4.4, 0.33], [4.9, 0.37], [6.1, 0.42], [7.4, 0.51], [8.9, 0.61], [9.4, 0.64]];
const FIRST_TURN = 11.4; // when the camera starts looking around
const PER_STOP = 4.8; // seconds for each stop
const TURNING = 1.5; // of which spent turning
export const END = FIRST_TURN + world.stops.length * PER_STOP;

/** One entry for each hotbar slot (the ninth slot goes to About). */
export const CHAPTERS = [
  { name: "Start", time: 0 },
  { name: "Laptop", time: 3.8 },
  { name: "Hop in", time: 6.1 },
  { name: "World", time: 10 },
  ...world.stops.map((s, i) => ({ name: s.title, time: FIRST_TURN + i * PER_STOP + TURNING + 0.1 })),
];

export function positionAt(time: number) {
  for (let i = 1; i < SCRIPT.length; i++) {
    const [t0, p0] = SCRIPT[i - 1], [t1, p1] = SCRIPT[i];
    if (time <= t1) return p0 + ((p1 - p0) * (time - t0)) / (t1 - t0);
  }
  return SCRIPT[SCRIPT.length - 1][1];
}

export function lookAt(time: number) {
  let from = world.welcome.look;
  for (let i = 0; i < world.stops.length; i++) {
    const begin = FIRST_TURN + i * PER_STOP;
    const to = world.stops[i].look;
    if (time < begin + PER_STOP) return from + (to - from) * smooth(clamp((time - begin) / TURNING));
    from = to;
  }
  return from;
}

export const chapterAt = (time: number) => CHAPTERS.reduce((found, c, i) => (c.time <= time + 0.05 ? i : found), 0);

type Seek = { from: number; to: number; began: number; length: number };

/** Plays the story like a video, and lets scroll, swipe and keys move through it. */
export function useStory(enabled: boolean) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const now = useRef(0);
  const run = useRef(false);
  const seek = useRef<Seek | null>(null);
  const visible = useRef(true);

  const set = useCallback((t: number) => { now.current = t; setTime(t); }, []);
  const play = useCallback((on: boolean) => { run.current = on; setPlaying(on); }, []);

  const jump = useCallback((to: number) => {
    const from = now.current;
    if (Math.abs(to - from) < 0.01) return;
    seek.current = { from, to, began: performance.now(), length: Math.min(Math.abs(to - from), to > from ? 2.4 : 1.3) * 1000 };
  }, []);

  const goTo = useCallback((index: number) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    jump(CHAPTERS[index].time);
    if (index === 0) play(false);
  }, [jump, play]);

  /** Returns false when there is nowhere left to go, so the page can scroll normally. */
  const step = useCallback((direction: 1 | -1, act: boolean) => {
    const aim = seek.current ? seek.current.to : now.current;
    if (direction > 0) {
      const next = CHAPTERS.find((c) => c.time > aim + 0.15);
      if (!next) return false;
      if (act) {
        if (aim === 0 && !run.current) play(true);
        else jump(next.time);
      }
    } else {
      if (aim <= 0.01) return false;
      const previous = CHAPTERS[chapterAt(aim - 0.1) - 1];
      if (act) { play(false); jump(previous ? previous.time : 0); }
    }
    return true;
  }, [jump, play]);

  const toggle = useCallback(() => {
    if (!run.current && now.current >= END - 0.05) { seek.current = null; set(0); }
    play(!run.current);
  }, [play, set]);

  useEffect(() => {
    if (!enabled) return;
    let frame = 0, last = performance.now();
    const tick = (stamp: number) => {
      frame = requestAnimationFrame(tick);
      const delta = clamp((stamp - last) / 1000, 0, 0.1);
      last = stamp;
      const s = seek.current;
      if (s) {
        const k = clamp((performance.now() - s.began) / s.length);
        set(s.from + (s.to - s.from) * smooth(k));
        if (k >= 1) seek.current = null;
      } else if (run.current && visible.current) {
        set(Math.min(END, now.current + delta));
        if (now.current >= END) play(false);
      }
    };
    frame = requestAnimationFrame(tick);

    const atTop = () => window.scrollY <= 2;
    const onScroll = () => { visible.current = window.scrollY < window.innerHeight * 0.7; };

    // One scroll gesture (including trackpad momentum) moves exactly one step.
    let lastWheel = 0, owned = false;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const stamp = performance.now();
      const fresh = stamp - lastWheel > 220;
      lastWheel = stamp;
      if (fresh) {
        const direction = e.deltaY > 0 ? 1 : -1;
        owned = atTop() && step(direction, Math.abs(e.deltaY) > 1);
      }
      if (owned) e.preventDefault();
    };

    let x = 0, y = 0, swipe: "none" | "ours" | "page" = "none";
    const onTouchStart = (e: TouchEvent) => { x = e.touches[0].clientX; y = e.touches[0].clientY; swipe = "none"; };
    const onTouchMove = (e: TouchEvent) => {
      const dx = x - e.touches[0].clientX, dy = y - e.touches[0].clientY;
      if (swipe === "none") {
        if (Math.abs(dy) < 6 || Math.abs(dx) > Math.abs(dy)) {
          if (atTop() && Math.abs(dx) > Math.abs(dy)) e.preventDefault();
          return;
        }
        swipe = atTop() && step(dy > 0 ? 1 : -1, false) ? "ours" : "page";
      }
      if (swipe === "ours") e.preventDefault();
    };
    const onTouchEnd = (e: TouchEvent) => {
      const dy = y - e.changedTouches[0].clientY;
      if (swipe === "ours" && Math.abs(dy) > 35) step(dy > 0 ? 1 : -1, true);
      swipe = "none";
    };

    const onKey = (e: KeyboardEvent) => {
      if (!atTop() || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === " " && (e.target as HTMLElement).closest("button, a")) return;
      const direction = ["ArrowDown", "ArrowRight", "PageDown", " "].includes(e.key) ? 1 : ["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key) ? -1 : 0;
      if (direction && step(direction as 1 | -1, !e.repeat)) e.preventDefault();
      const slot = Number(e.key);
      if (slot >= 1 && slot <= CHAPTERS.length) goTo(slot - 1);
    };

    const toWorld = () => goTo(3);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("keydown", onKey);
    window.addEventListener("go-world", toWorld);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("go-world", toWorld);
    };
  }, [enabled, goTo, play, set, step]);

  return { time, playing, toggle, goTo };
}

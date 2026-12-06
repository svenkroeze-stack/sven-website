"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * The story is a video. Each chapter: `lead` is when the movement towards it starts,
 * `time` is when it has arrived. Both are in seconds and match components/gl/director.ts.
 */
export const CHAPTERS = [
  { name: "Start", lead: 0, time: 0, card: null },
  { name: "MacBook", lead: 0, time: 4, card: null },
  { name: "Minecraft", lead: 4.9, time: 10, card: "minecraft" },
  { name: "Portal", lead: 12.5, time: 16, card: "portal" },
  { name: "AI", lead: 18, time: 23, card: "ai" },
  { name: "3D modelling", lead: 27, time: 29.5, card: "modelling" },
  { name: "3D printing", lead: 33.5, time: 36, card: "printing" },
  { name: "YouTube", lead: 40, time: 42.5, card: "youtube" },
] as const;
export const END = 46;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
export const chapterAt = (time: number) => CHAPTERS.reduce((found, c, i) => (c.time <= time + 0.05 ? i : found), 0);

type Rewind = { from: number; to: number; began: number; length: number };

/** Plays the story, and lets scroll, swipe, keys and the hotbar move through it. */
export function useStory(enabled: boolean) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const now = useRef(0);
  const run = useRef(false);
  const stopAt = useRef<number | null>(null);
  const rewind = useRef<Rewind | null>(null);
  const visible = useRef(true);
  const rate = useRef(1);
  const [speed, setSpeedState] = useState(1);
  /** Playback speed, 0.25× to 3×. It is remembered in this browser. */
  const setSpeed = useCallback((value: number) => {
    const next = Math.round(clamp(value, 0.25, 3) * 20) / 20;
    rate.current = next;
    setSpeedState(next);
    try { localStorage.setItem("sven-speed", String(next)); } catch { /* private window */ }
  }, []);
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem("sven-speed"));
      if (saved >= 0.25 && saved <= 3) { rate.current = saved; setSpeedState(saved); }
    } catch { /* private window */ }
  }, []);

  const set = useCallback((t: number) => { now.current = t; setTime(t); }, []);
  const play = useCallback((on: boolean) => { run.current = on; setPlaying(on); }, []);
  /** Where the story is heading right now. */
  const aim = useCallback(() => rewind.current?.to ?? stopAt.current ?? now.current, []);

  const goTo = useCallback((index: number) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    const chapter = CHAPTERS[index];
    const from = now.current;
    rewind.current = null;
    stopAt.current = null;
    if (index === 0) {
      play(false);
      if (from > 0) rewind.current = { from, to: 0, began: performance.now(), length: Math.min(from, 1.2) * 1000 };
    } else if (chapter.time > from) {
      // Skip any waiting, then show the movement itself at its normal speed.
      if (from < chapter.lead) set(chapter.lead);
      if (!run.current) stopAt.current = chapter.time;
    } else if (from - chapter.time > 0.01) {
      play(false);
      rewind.current = { from, to: chapter.time, began: performance.now(), length: Math.min(from - chapter.time, 1.4) * 1000 };
    }
  }, [play, set]);

  /** Returns false when there is nowhere left to go, so the page can scroll normally. */
  const step = useCallback((direction: 1 | -1, act: boolean) => {
    const heading = aim();
    if (direction > 0) {
      const next = CHAPTERS.findIndex((c) => c.time > heading + 0.15);
      if (next < 0) return false;
      if (!act) return true;
      if (heading === 0 && !run.current) { rewind.current = null; play(true); return true; }
      // Already on the way there: a second push skips to the arrival.
      if (now.current > CHAPTERS[next].lead + 0.2 && (run.current || stopAt.current !== null)) { stopAt.current = null; set(CHAPTERS[next].time); }
      else goTo(next);
    } else {
      if (heading <= 0.01) return false;
      if (act) goTo(Math.max(0, chapterAt(heading) - 1));
    }
    return true;
  }, [aim, goTo, play, set]);

  const toggle = useCallback(() => {
    const on = !run.current;
    if (on && now.current >= END - 0.05) set(0);
    rewind.current = null;
    stopAt.current = null;
    play(on);
  }, [play, set]);

  useEffect(() => {
    if (!enabled) return;
    let frame = 0, last = performance.now();
    const tick = (stamp: number) => {
      frame = requestAnimationFrame(tick);
      const delta = clamp((stamp - last) / 1000, 0, 0.1) * rate.current;
      last = stamp;
      const back = rewind.current;
      if (back) {
        const k = clamp((performance.now() - back.began) / back.length);
        set(back.from + (back.to - back.from) * smooth(k));
        if (k >= 1) rewind.current = null;
      } else if ((run.current || stopAt.current !== null) && visible.current) {
        const next = Math.min(stopAt.current ?? END, now.current + delta);
        set(next);
        if (stopAt.current !== null && next >= stopAt.current) stopAt.current = null;
        if (next >= END) play(false);
      }
    };
    frame = requestAnimationFrame(tick);

    const atTop = () => window.scrollY <= 2;
    const onScroll = () => { visible.current = window.scrollY < window.innerHeight * 0.7; };

    // The wheel changes the speed. The page only scrolls on once the story has ended.
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX) || !atTop()) return;
      if (now.current >= END - 0.05 && e.deltaY > 0) return;
      e.preventDefault();
      setSpeed(rate.current + clamp(e.deltaY, -120, 120) / 480);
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

    const toWorld = () => goTo(2);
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
  }, [enabled, goTo, play, set, setSpeed, step]);

  return { time, playing, toggle, goTo, speed, setSpeed };
}

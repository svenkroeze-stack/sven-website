"use client";

import { ArrowDown } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { hero } from "@/content/site";

export function Hero() {
  const [clicks, setClicks] = useState(0);
  return (
    <section id="top" className="mx-auto grid min-h-[calc(100svh-3.5rem)] max-w-5xl content-center items-center gap-8 px-5 py-8 md:grid-cols-[1.2fr_1fr]">
      <div className="order-2 text-center md:order-1 md:text-left">
        <h1 className="font-display text-[clamp(2.75rem,8vw,5rem)] leading-[0.98]">{hero.heading}</h1>
        <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed md:mx-0">{hero.subtitle}</p>
        <a href="#motion-stage" className="button mt-7">
          {hero.button} <ArrowDown className="size-4" />
        </a>
      </div>

      <div className="hero-figure order-1 md:order-2">
        <p key={clicks} className="bubble" aria-live="polite">{hero.bubbles[clicks % hero.bubbles.length]}</p>
        <button type="button" onClick={() => setClicks((n) => n + 1)} aria-label="Poke the Minecraft skin" className="relative block h-full w-full cursor-pointer">
          <span aria-hidden className="slab" />
          <span key={clicks} className={clicks ? "skin skin-jump" : "skin"}>
            <Image src={hero.skin.src} alt={hero.skin.alt} width={hero.skin.width} height={hero.skin.height} priority />
          </span>
        </button>
      </div>
    </section>
  );
}

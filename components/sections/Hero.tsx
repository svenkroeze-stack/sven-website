import { ArrowDown } from "lucide-react";
import { hero } from "@/content/site";
import { Button } from "../ui/Button";

export function Hero() {
  return (
    <section id="top" className="relative z-10 mx-auto flex min-h-[64svh] max-w-3xl flex-col items-center justify-center px-5 pb-10 pt-24 text-center">
      <p className="rise inline-flex items-center gap-2 text-sm text-mist">
        <span className="size-1.5 rounded-full bg-ice" />
        {hero.status}
      </p>
      <h1 className="rise display mt-5 text-[clamp(2.5rem,7vw,4.25rem)] font-semibold" style={{ animationDelay: ".08s" }}>
        {hero.heading}
      </h1>
      <p className="rise mt-4 max-w-md text-base leading-relaxed text-mist sm:text-lg" style={{ animationDelay: ".16s" }}>
        {hero.subtitle}
      </p>
      <div className="rise mt-7 flex flex-wrap justify-center gap-3" style={{ animationDelay: ".24s" }}>
        <Button href={hero.primary.href}>
          {hero.primary.label}
          <ArrowDown className="size-4" />
        </Button>
        <Button href={hero.secondary.href} variant="ghost">{hero.secondary.label}</Button>
      </div>
    </section>
  );
}

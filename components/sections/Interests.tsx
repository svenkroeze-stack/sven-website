import { Code2, Cpu, Gamepad2, Palette, Printer, Video, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { interests, type IconName } from "@/content/site";
import { cn } from "@/lib/utils";
import { Reveal } from "../ui/Reveal";
import { Section } from "../ui/Section";
import { SpotlightCard } from "../ui/SpotlightCard";

const icons: Record<IconName, LucideIcon> = { gamepad: Gamepad2, cpu: Cpu, printer: Printer, palette: Palette, code: Code2, video: Video };

export function Interests() {
  return (
    <Section id="interests" title="Things I can lose an evening to." intro="Six interests that keep feeding into each other: a game gives me a design idea, the design turns into a model or some code.">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {interests.map((item, i) => {
          const Icon = icons[item.icon];
          const wide = item.size === "wide";
          return (
            <Reveal key={item.title} delay={(i % 2) * 0.08} className={cn("grid", wide && "lg:col-span-2")}>
              <SpotlightCard className="flex flex-col">
                <div className="relative h-36 overflow-hidden lg:h-44">
                  <Image src={item.image} alt={item.alt} fill sizes={wide ? "(min-width: 1024px) 740px, (min-width: 768px) 50vw, 100vw" : "(min-width: 1024px) 370px, (min-width: 768px) 50vw, 100vw"} className="object-cover transition duration-700 ease-out group-hover:scale-105" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-panel to-transparent to-55%" />
                </div>
                <div className="flex flex-1 flex-col p-6 pt-2 sm:p-7 sm:pt-2">
                  <div className="flex items-center gap-3">
                    <Icon className="size-5 shrink-0 text-ice" />
                    <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
                  </div>
                  <p className="mt-2 max-w-lg flex-1 text-sm leading-relaxed text-mist">{item.text}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <li key={tag} className="rounded-full border border-line px-3 py-1 text-xs text-mist transition-colors group-hover:border-volt/40 group-hover:text-snow">
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              </SpotlightCard>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}

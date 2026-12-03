import { Cpu, Gamepad2, Monitor, PenTool } from "lucide-react";
import { setup } from "@/content/site";
import { Reveal } from "../ui/Reveal";
import { Section } from "../ui/Section";
import { SpotlightCard } from "../ui/SpotlightCard";

const icons = [Cpu, Monitor, Gamepad2, PenTool];

export function Setup() {
  return (
    <Section id="setup" title="My setup." intro="The machines and tools behind the games, designs and experiments. Dashed fields are still waiting for details.">
      <div className="grid gap-4 md:grid-cols-2">
        {setup.map((group, i) => {
          const Icon = icons[i % icons.length];
          return (
            <Reveal key={group.title} delay={(i % 2) * 0.08} className="grid">
              <SpotlightCard className="p-5 sm:p-6">
                <div className="flex items-center gap-4">
                  <span className="grid size-12 place-items-center rounded-2xl border border-volt/30 bg-volt/10 text-ice transition duration-500 group-hover:bg-volt group-hover:text-white">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="text-lg font-semibold tracking-tight">{group.title}</h3>
                </div>
                <dl className="mt-6">
                  {group.items.map((item) => (
                    <div key={item.label} className="flex items-center justify-between gap-4 border-t border-line py-2.5 text-sm">
                      <dt className="text-mist">{item.label}</dt>
                      <dd className="min-w-0 break-words text-right">
                        {item.value || <span className="rounded-md border border-dashed border-ice/30 px-2.5 py-1 text-sm text-ice/80">Add yours</span>}
                      </dd>
                    </div>
                  ))}
                </dl>
              </SpotlightCard>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}

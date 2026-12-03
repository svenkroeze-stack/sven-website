import { currently } from "@/content/site";
import { Reveal } from "../ui/Reveal";

export function Currently() {
  return (
    <section id="currently" aria-labelledby="currently-title" className="mx-auto max-w-5xl px-5 py-14 sm:px-8 md:py-24">
      <Reveal className="relative overflow-hidden rounded-[2rem] border border-volt/25 bg-gradient-to-br from-volt/20 via-panel to-panel p-6 sm:p-10 lg:p-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 id="currently-title" className="display text-3xl font-semibold">Currently.</h2>
            <p className="mt-4 max-w-xs leading-relaxed text-mist">What has my attention right now.</p>
            {currently.items.some((i) => i.placeholder) && <p className="mt-2 text-sm text-mist">These are example entries.</p>}
            <p className="mt-6 inline-block rounded-full border border-dashed border-ice/40 px-3.5 py-1.5 text-sm text-ice">
              Last updated: {currently.updated || "add a date"}
            </p>
          </div>
          <ul>
            {currently.items.map((item) => (
              <li key={item.label} className="group grid gap-1 border-t border-white/10 py-5 first:border-t-0 first:pt-0 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <span className="font-medium text-ice">{item.label}</span>
                <span className="text-lg leading-snug transition-transform duration-300 group-hover:translate-x-1">
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}

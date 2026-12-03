import { ArrowUp, ArrowUpRight, AtSign, Camera, Mail, MessageCircle, Play, type LucideIcon } from "lucide-react";
import { contact, nav, site, socials, type SocialIcon } from "@/content/site";
import { Reveal } from "../ui/Reveal";

// Lucide no longer ships brand logos, so these are neutral stand-ins.
const icons: Record<SocialIcon, LucideIcon> = { discord: MessageCircle, youtube: Play, instagram: Camera, other: AtSign, mail: Mail };

export function Footer() {
  return (
    <footer id="contact" className="relative overflow-hidden border-t border-line">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-96 bg-[radial-gradient(50%_100%_at_50%_100%,rgb(47_107_255/0.22),transparent)]" />
      <div className="relative mx-auto max-w-5xl px-5 pb-10 pt-14 sm:px-8 md:pt-24">
        <Reveal>
          <h2 className="display max-w-2xl text-3xl font-semibold sm:text-4xl">{contact.heading}</h2>
          <p className="mt-6 max-w-md text-lg text-mist">{contact.text}</p>
        </Reveal>

        <ul className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {socials.map((s) => {
            const Icon = icons[s.icon];
            const body = (
              <>
                <span className="flex items-center justify-between">
                  <Icon className="size-6 text-ice" />
                  {s.href && <ArrowUpRight className="size-5 text-mist transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-snow" />}
                </span>
                <span className="mt-5 block text-base font-semibold">{s.label}</span>
                <span className="block break-words text-sm text-mist">{s.href ? s.handle || "Visit profile" : "Link coming soon"}</span>
              </>
            );
            return (
              <li key={s.label}>
                {s.href ? (
                  <a href={s.href} target={s.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="group block h-full rounded-3xl border border-line bg-panel/80 p-5 sm:p-6 transition duration-300 hover:-translate-y-1 hover:border-volt">
                    {body}
                  </a>
                ) : (
                  <div className="h-full rounded-3xl border border-dashed border-ice/25 bg-panel/50 p-5 sm:p-6">{body}</div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-14 flex flex-col gap-6 border-t border-line pt-8 text-sm text-mist md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {site.name}</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
            {nav.map((n) => (
              <a key={n.id} href={`#${n.id}`} className="transition hover:text-snow">{n.label}</a>
            ))}
          </nav>
          <a href="#top" className="inline-flex items-center gap-1.5 transition hover:text-snow">
            Back to top <ArrowUp className="size-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}

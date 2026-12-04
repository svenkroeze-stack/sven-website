import { site, socials } from "@/content/site";
import { Cheese } from "./Cheese";

export function Footer() {
  const links = socials.filter((s) => s.href);
  return (
    <footer id="contact" className="bg-ink text-paper">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-6 px-5 py-10">
        <p className="font-display flex items-center gap-3 text-lg"><Cheese className="size-10" />{site.name}</p>
        {links.length > 0 && (
          <ul className="flex flex-wrap gap-6 font-bold">
            {links.map((s) => <li key={s.label}><a className="link" href={s.href} target="_blank" rel="noreferrer">{s.label}</a></li>)}
          </ul>
        )}
        <a className="link text-sm font-bold" href="#motion-stage">Back to top</a>
      </div>
    </footer>
  );
}

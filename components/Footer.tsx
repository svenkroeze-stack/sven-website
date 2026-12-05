import { site, socials } from "@/content/site";
import { Cheese } from "./Cheese";

export function Footer() {
  const links = socials.filter((s) => s.href);
  return (
    <footer id="contact" className="bg-mist">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-6 px-5 py-10">
        <p className="flex items-center gap-2 font-bold"><Cheese className="size-7" />{site.name}</p>
        {links.length > 0 && (
          <ul className="flex flex-wrap gap-6 text-sm font-medium">
            {links.map((s) => <li key={s.label}><a className="link" href={s.href} target="_blank" rel="noreferrer">{s.label}</a></li>)}
          </ul>
        )}
        <a className="link text-sm font-medium" href="#motion-stage">Back to top</a>
      </div>
    </footer>
  );
}

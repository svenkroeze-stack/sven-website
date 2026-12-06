import { discord, site } from "@/content/site";
import { Cheese } from "./Cheese";
import { CopyButton } from "./CopyButton";

export function Footer() {
  return (
    <footer id="contact" className="bg-mist">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-6 px-5 py-10">
        <p className="flex items-center gap-2 font-bold"><Cheese className="size-7" />{site.name}</p>
        <p className="flex items-center gap-3 text-sm">
          <span className="font-medium text-soft">Discord</span>
          <span className="text-lg font-bold">{discord}</span>
          <CopyButton text={discord} />
        </p>
        <a className="link text-sm font-medium" href="#motion-stage">Back to top</a>
      </div>
    </footer>
  );
}

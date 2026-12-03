"use client";

import { cn } from "@/lib/utils";

export function SpotlightCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <article
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className={cn(
        "spotlight group overflow-hidden rounded-3xl border border-line bg-panel transition duration-500 hover:-translate-y-1 hover:border-ice/35",
        className,
      )}
    >
      {children}
    </article>
  );
}

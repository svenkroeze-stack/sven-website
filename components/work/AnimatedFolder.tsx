"use client";

import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type * as React from "react";
import { cn } from "@/lib/cn";

/**
 * A folder that opens on hover or tap and fans out three previews; a click opens them large.
 * Based on the "3D Folder" by jatin-yadav05 (21st.dev), restyled with this site's colours.
 */
export type FolderProject = { id: string; image: string; title: string; href?: string };

type FolderProps = { title: string; projects: FolderProject[]; unit?: string; className?: string };

export function AnimatedFolder({ title, projects, unit = "item", className }: FolderProps) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [sourceRect, setSourceRect] = useState<DOMRect | null>(null);
  const [hiddenId, setHiddenId] = useState<string | null>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const shown = projects.slice(0, 3);

  const pick = (project: FolderProject, index: number) => {
    const el = cards.current[index];
    if (el) setSourceRect(el.getBoundingClientRect());
    setSelected(index);
    setHiddenId(project.id);
  };

  const spring = "500ms cubic-bezier(0.34, 1.56, 0.64, 1)";
  const body = { transformOrigin: "bottom center", transition: `transform ${spring}` } as const;

  return (
    <>
      <div
        className={cn(
          "group relative flex min-h-80 min-w-64 cursor-pointer flex-col items-center justify-center rounded-2xl border border-line bg-white p-8",
          "transition-all duration-500 ease-out hover:border-cheese hover:shadow-2xl hover:shadow-cheese/20",
          className,
        )}
        style={{ perspective: "1000px" }}
        onPointerEnter={(e: { pointerType: string }) => e.pointerType === "mouse" && setOpen(true)}
        onPointerLeave={(e: { pointerType: string }) => e.pointerType === "mouse" && setOpen(false)}
        onClick={() => setOpen((v) => !v)}
      >
        <div className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-500" style={{ background: "radial-gradient(circle at 50% 70%, var(--color-cheese) 0%, transparent 70%)", opacity: open ? 0.14 : 0 }} />
        <div className="relative mb-4 flex items-center justify-center" style={{ height: 160, width: 200 }}>
          <div className="absolute h-24 w-32 rounded-lg bg-cheese-deep shadow-md" style={{ ...body, transform: open ? "rotateX(-15deg)" : "rotateX(0deg)", zIndex: 10 }} />
          <div className="absolute h-4 w-12 rounded-t-md bg-cheese-deep" style={{ ...body, top: "calc(50% - 60px)", left: "calc(50% - 48px)", transform: open ? "rotateX(-25deg) translateY(-2px)" : "rotateX(0deg)", zIndex: 10 }} />
          <div className="absolute" style={{ top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: 20 }}>
            {shown.map((project, index) => (
              <PreviewCard
                key={project.id}
                ref={(el: HTMLDivElement | null) => { cards.current[index] = el; }}
                project={project}
                index={index}
                visible={open}
                hidden={hiddenId === project.id}
                onOpen={() => pick(project, index)}
              />
            ))}
          </div>
          <div className="absolute h-24 w-32 rounded-lg bg-cheese shadow-lg" style={{ ...body, top: "calc(50% - 44px)", transform: open ? "rotateX(25deg) translateY(8px)" : "rotateX(0deg)", zIndex: 30 }} />
          <div className="pointer-events-none absolute h-24 w-32 overflow-hidden rounded-lg" style={{ ...body, top: "calc(50% - 44px)", background: "linear-gradient(135deg, rgba(255,255,255,0.45) 0%, transparent 50%)", transform: open ? "rotateX(25deg) translateY(8px)" : "rotateX(0deg)", zIndex: 31 }} />
        </div>
        <h3 className="mt-4 text-lg font-bold text-ink transition-transform duration-300" style={{ transform: open ? "translateY(4px)" : "none" }}>{title}</h3>
        <p className="text-sm text-soft">{projects.length} {unit}{projects.length === 1 ? "" : "s"}</p>
        <p className="absolute bottom-4 text-xs text-soft transition-all duration-300" style={{ opacity: open ? 0 : 0.8 }}>Hover or tap to open</p>
      </div>
      <Lightbox
        projects={shown}
        index={selected ?? 0}
        isOpen={selected !== null}
        sourceRect={sourceRect}
        onClose={() => { setSelected(null); setSourceRect(null); }}
        onDone={() => setHiddenId(null)}
        onNavigate={(i: number) => { setSelected(i); setHiddenId(shown[i]?.id ?? null); }}
      />
    </>
  );
}

const rotations = [-12, 0, 12];
const slides = [-55, 0, 55];

const PreviewCard = forwardRef<HTMLDivElement, { project: FolderProject; index: number; visible: boolean; hidden: boolean; onOpen: () => void }>(
  ({ project, index, visible, hidden, onOpen }, ref) => (
    <div
      ref={ref}
      role="button"
      tabIndex={visible ? 0 : -1}
      aria-label={`Open ${project.title}`}
      className={cn("absolute h-28 w-20 cursor-pointer overflow-hidden rounded-lg border border-line bg-white shadow-xl hover:ring-2 hover:ring-cheese", hidden && "opacity-0")}
      style={{
        transform: visible ? `translateY(-90px) translateX(${slides[index]}px) rotate(${rotations[index]}deg) scale(1)` : "translateY(0) translateX(0) rotate(0deg) scale(0.5)",
        opacity: hidden ? 0 : visible ? 1 : 0,
        transition: `all 600ms cubic-bezier(0.34, 1.56, 0.64, 1) ${index * 80}ms`,
        zIndex: 10 - index,
        left: -40,
        top: -56,
        pointerEvents: visible ? "auto" : "none",
      }}
      onClick={(e: { stopPropagation: () => void }) => { e.stopPropagation(); onOpen(); }}
      onKeyDown={(e: { key: string; preventDefault: () => void }) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(); } }}
    >
      <img src={project.image} alt="" className="h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
      <p className="absolute inset-x-1.5 bottom-1.5 truncate text-[10px] font-semibold text-white">{project.title}</p>
    </div>
  ),
);
PreviewCard.displayName = "PreviewCard";

type LightboxProps = { projects: FolderProject[]; index: number; isOpen: boolean; sourceRect: DOMRect | null; onClose: () => void; onDone: () => void; onNavigate: (index: number) => void };

/** The large view: it grows out of the small card and can be flipped with the arrow keys. */
function Lightbox({ projects, index, isOpen, sourceRect, onClose, onDone, onNavigate }: LightboxProps) {
  const [phase, setPhase] = useState<"initial" | "animating" | "complete">("initial");
  const [closing, setClosing] = useState(false);
  const [render, setRender] = useState(false);
  const [current, setCurrent] = useState(index);
  const [sliding, setSliding] = useState(false);
  const total = projects.length;
  const project = projects[current];

  useEffect(() => {
    if (isOpen && index !== current && !sliding) {
      setSliding(true);
      const id = setTimeout(() => { setCurrent(index); setSliding(false); }, 400);
      return () => clearTimeout(id);
    }
  }, [index, isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (isOpen) { setCurrent(index); setSliding(false); } }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = useCallback(() => { if (current < total - 1 && !sliding) onNavigate(current + 1); }, [current, total, sliding, onNavigate]);
  const previous = useCallback(() => { if (current > 0 && !sliding) onNavigate(current - 1); }, [current, sliding, onNavigate]);
  const close = useCallback(() => {
    setClosing(true);
    onClose();
    setTimeout(() => { setClosing(false); setRender(false); setPhase("initial"); onDone(); }, 400);
  }, [onClose, onDone]);

  useEffect(() => {
    if (!isOpen) return;
    const keys = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") previous();
    };
    window.addEventListener("keydown", keys);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", keys); document.body.style.overflow = ""; };
  }, [isOpen, close, next, previous]);

  useLayoutEffect(() => {
    if (!isOpen || !sourceRect) return;
    setRender(true);
    setPhase("initial");
    setClosing(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setPhase("animating")));
    const id = setTimeout(() => setPhase("complete"), 500);
    return () => clearTimeout(id);
  }, [isOpen, sourceRect]);

  if (!render || !project) return null;

  const fromCard = (): React.CSSProperties => {
    if (!sourceRect) return {};
    const vw = window.innerWidth, vh = window.innerHeight;
    const w = Math.min(768, vw - 64), h = Math.min(vh * 0.85, 600);
    const scale = Math.max(sourceRect.width / w, sourceRect.height / h);
    const x = sourceRect.left + sourceRect.width / 2 - vw / 2, y = sourceRect.top + sourceRect.height / 2 - vh / 2;
    return { transform: `translate(${x}px, ${y}px) scale(${scale})`, opacity: 1 };
  };
  const placed = phase === "initial" && !closing ? fromCard() : { transform: "translate(0, 0) scale(1)", opacity: 1 };
  const done = phase === "complete" && !closing;
  const round = "grid size-10 place-items-center rounded-full border border-line bg-white/90 text-soft backdrop-blur-md transition-all duration-300 hover:scale-105 hover:text-ink active:scale-95";

  return (
    <div role="dialog" aria-modal="true" aria-label={project.title} className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-8" onClick={close} style={{ opacity: closing ? 0 : 1, transition: "opacity 400ms cubic-bezier(0.16, 1, 0.3, 1)" }}>
      <div className="absolute inset-0 bg-white/80 backdrop-blur-xl" style={{ opacity: phase === "initial" && !closing ? 0 : 1, transition: "opacity 400ms cubic-bezier(0.16, 1, 0.3, 1)" }} />
      <button type="button" aria-label="Close" onClick={(e: { stopPropagation: () => void }) => { e.stopPropagation(); close(); }} className={cn(round, "absolute right-5 top-5 z-50")} style={{ opacity: done ? 1 : 0 }}><X className="size-4" /></button>
      <button type="button" aria-label="Previous" disabled={current === 0 || sliding} onClick={(e: { stopPropagation: () => void }) => { e.stopPropagation(); previous(); }} className={cn(round, "absolute left-4 z-50 md:left-8 disabled:pointer-events-none")} style={{ opacity: done && current > 0 ? 1 : 0 }}><ChevronLeft className="size-5" /></button>
      <button type="button" aria-label="Next" disabled={current >= total - 1 || sliding} onClick={(e: { stopPropagation: () => void }) => { e.stopPropagation(); next(); }} className={cn(round, "absolute right-4 z-50 md:right-8 disabled:pointer-events-none")} style={{ opacity: done && current < total - 1 ? 1 : 0 }}><ChevronRight className="size-5" /></button>
      <div
        className="relative z-10 w-full max-w-3xl"
        onClick={(e: { stopPropagation: () => void }) => e.stopPropagation()}
        style={{ ...placed, transform: closing ? "translate(0, 0) scale(0.95)" : placed.transform, transition: phase === "initial" && !closing ? "none" : "transform 400ms cubic-bezier(0.16, 1, 0.3, 1), opacity 400ms ease-out", transformOrigin: "center center" }}
      >
        <div className="overflow-hidden bg-white shadow-2xl ring-1 ring-line" style={{ borderRadius: phase === "initial" && !closing ? 8 : 16, transition: "border-radius 500ms cubic-bezier(0.16, 1, 0.3, 1)" }}>
          <div className="overflow-hidden">
            <div className="flex" style={{ transform: `translateX(-${current * 100}%)`, transition: sliding ? "transform 400ms cubic-bezier(0.32, 0.72, 0, 1)" : "none" }}>
              {projects.map((p) => <img key={p.id} src={p.image} alt={p.title} className="h-auto max-h-[70vh] min-w-full flex-shrink-0 bg-mist object-contain" />)}
            </div>
          </div>
          <div className="border-t border-line bg-white px-6 py-5" style={{ opacity: done ? 1 : 0, transform: done ? "none" : "translateY(20px)", transition: "opacity 300ms ease-out 100ms, transform 300ms ease-out 100ms" }}>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-lg font-bold tracking-tight text-ink">{project.title}</h3>
                <div className="mt-1 flex items-center gap-3">
                  <p className="text-sm text-soft">Use the arrow keys to flip through</p>
                  <div className="flex items-center gap-1.5">
                    {projects.map((p, i) => (
                      <button key={p.id} type="button" aria-label={`Show ${p.title}`} onClick={() => !sliding && i !== current && onNavigate(i)} className={cn("size-2 rounded-full transition-all duration-300", i === current ? "scale-110 bg-ink" : "bg-line hover:bg-soft")} />
                    ))}
                  </div>
                </div>
              </div>
              {project.href && (
                <a href={project.href} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-lg border border-line px-4 py-2 text-sm font-semibold text-soft transition-colors hover:bg-mist hover:text-ink">
                  Open<ExternalLink className="size-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

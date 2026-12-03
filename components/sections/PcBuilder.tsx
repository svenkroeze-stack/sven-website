"use client";

import { Check, Lock, Plus, Power, RotateCcw, Wand2 } from "lucide-react";
import { useEffect, useState } from "react";
import { install, isComplete, missingFor, parts, remove, type PartId } from "@/lib/pc";
import { cn } from "@/lib/utils";
import { PcCase } from "../PcCase";
import { Section } from "../ui/Section";

const nameOf = (id: PartId) => ({ motherboard: "motherboard", cpu: "processor", cooler: "CPU cooler", ram: "memory", storage: "SSD", gpu: "graphics card", psu: "power supply", cables: "power cables" })[id];
const start = "Pick a part to begin. The motherboard or power supply can go in first.";

export function PcBuilder() {
  const [installed, setInstalled] = useState<PartId[]>([]);
  const [power, setPower] = useState<"off" | "booting" | "on">("off");
  const [auto, setAuto] = useState(false);
  const [message, setMessage] = useState(start);
  const complete = isComplete(installed);

  useEffect(() => {
    if (!auto) return;
    const next = parts.find((p) => !installed.includes(p.id));
    if (!next) {
      setAuto(false);
      return;
    }
    const t = setTimeout(() => {
      setInstalled((list) => install(next.id, list));
      setMessage(`${next.name} installed. ${next.does}`);
    }, 420);
    return () => clearTimeout(t);
  }, [auto, installed]);

  useEffect(() => {
    if (power !== "booting") return;
    const t = setTimeout(() => {
      setPower("on");
      setMessage("It boots. Nice build.");
    }, 1600);
    return () => clearTimeout(t);
  }, [power]);

  function toggle(id: PartId) {
    setAuto(false);
    const part = parts.find((p) => p.id === id)!;
    if (installed.includes(id)) {
      const next = remove(id, installed);
      const extra = installed.length - next.length - 1;
      setInstalled(next);
      setPower("off");
      setMessage(`${part.name} removed${extra ? `, along with ${extra} part${extra > 1 ? "s" : ""} that depended on it` : ""}.`);
      return;
    }
    const missing = missingFor(id, installed);
    if (missing.length) {
      setMessage(`First install: ${missing.map(nameOf).join(", ")}.`);
      return;
    }
    setInstalled(install(id, installed));
    setMessage(`${part.name} installed. ${part.does}`);
  }

  function pressPower() {
    if (!complete) {
      setMessage(`${parts.length - installed.length} parts still to go before it can start.`);
    } else if (power === "off") {
      setPower("booting");
      setMessage("Starting up...");
    } else {
      setPower("off");
      setMessage("Powered off.");
    }
  }

  function reset() {
    setAuto(false);
    setPower("off");
    setInstalled([]);
    setMessage(start);
  }

  const control = "inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm transition hover:border-ice/50";

  return (
    <Section id="build" title="Build a PC." intro="Put the parts in, connect the power and switch it on. Click an installed part to take it out again.">
      <div className="grid gap-5 rounded-3xl border border-line bg-panel p-4 sm:p-6 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
        <div className="mx-auto w-full max-w-md">
          <PcCase installed={installed} on={power !== "off"} />
          <div className="mt-3 flex h-20 flex-col justify-center rounded-xl border border-line bg-black px-4 font-mono text-xs leading-relaxed text-ice" aria-hidden>
            {power === "off" && <span className="text-mist">Monitor: no signal</span>}
            {power === "booting" && (
              <>
                <span className="boot">Checking memory... ok</span>
                <span className="boot" style={{ animationDelay: ".5s" }}>Finding the SSD... ok</span>
                <span className="boot" style={{ animationDelay: "1s" }}>Loading...</span>
              </>
            )}
            {power === "on" && <span className="boot text-base text-snow">Welcome, builder.</span>}
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          <div className="flex items-center justify-between text-sm text-mist">
            <span>{installed.length} of {parts.length} installed</span>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-volt transition-all duration-500" style={{ width: `${(installed.length / parts.length) * 100}%` }} />
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-2">
            {parts.map((p) => {
              const done = installed.includes(p.id);
              const locked = !done && missingFor(p.id, installed).length > 0;
              const Icon = done ? Check : locked ? Lock : Plus;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    data-part={p.id}
                    aria-pressed={done}
                    onClick={() => toggle(p.id)}
                    className={cn(
                      "flex h-full min-h-12 w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm transition active:scale-[0.97]",
                      done ? "border-volt bg-volt/15" : locked ? "border-line text-mist/70" : "border-line hover:border-ice/50 hover:bg-white/5",
                    )}
                  >
                    <Icon className={cn("size-4 shrink-0", done && "text-ice")} />
                    {p.name}
                  </button>
                </li>
              );
            })}
          </ul>
          <p role="status" className="my-4 min-h-12 text-sm leading-relaxed text-mist">{message}</p>
          <div className="mt-auto flex flex-wrap gap-2">
            <button type="button" onClick={pressPower} aria-disabled={!complete} className={cn(control, complete ? "border-volt bg-volt text-white" : "text-mist")}>
              <Power className="size-4" /> {power === "off" ? "Power on" : "Power off"}
            </button>
            <button type="button" onClick={() => { setAuto(true); setMessage("Building it for you..."); }} disabled={complete || auto} className={cn(control, "disabled:opacity-40")}>
              <Wand2 className="size-4" /> Auto build
            </button>
            <button type="button" onClick={reset} className={control}>
              <RotateCcw className="size-4" /> Reset
            </button>
          </div>
        </div>
      </div>
    </Section>
  );
}

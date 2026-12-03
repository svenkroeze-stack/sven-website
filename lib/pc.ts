export type PartId = "motherboard" | "cpu" | "cooler" | "ram" | "storage" | "gpu" | "psu" | "cables";

export type Part = { id: PartId; name: string; does: string; needs: PartId[] };

/** Listed in a sensible build order. `needs` = parts that must be installed first. */
export const parts: Part[] = [
  { id: "motherboard", name: "Motherboard", does: "Connects every other part.", needs: [] },
  { id: "cpu", name: "Processor", does: "Runs the instructions.", needs: ["motherboard"] },
  { id: "cooler", name: "CPU cooler", does: "Keeps the processor from overheating.", needs: ["cpu"] },
  { id: "ram", name: "Memory", does: "Holds what you're working on right now.", needs: ["motherboard"] },
  { id: "storage", name: "SSD", does: "Keeps your files and games.", needs: ["motherboard"] },
  { id: "gpu", name: "Graphics card", does: "Draws every frame you see.", needs: ["motherboard"] },
  { id: "psu", name: "Power supply", does: "Feeds power to the whole build.", needs: [] },
  { id: "cables", name: "Power cables", does: "Carry power to the board and graphics card.", needs: ["motherboard", "gpu", "psu"] },
];

export const missingFor = (id: PartId, installed: PartId[]) =>
  parts.find((p) => p.id === id)!.needs.filter((n) => !installed.includes(n));

export const install = (id: PartId, installed: PartId[]) =>
  installed.includes(id) || missingFor(id, installed).length ? installed : [...installed, id];

/** Removing a part also removes everything that depends on it. */
export function remove(id: PartId, installed: PartId[]): PartId[] {
  let next = installed.filter((p) => p !== id);
  for (;;) {
    const valid = next.filter((p) => !missingFor(p, next).length);
    if (valid.length === next.length) return next;
    next = valid;
  }
}

export const isComplete = (installed: PartId[]) => parts.every((p) => installed.includes(p.id));

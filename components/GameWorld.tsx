"use client";

import { useEffect, useRef } from "react";

/** A small block world drawn on a canvas. `yaw` is where the player is looking, in degrees. */
type Point = [number, number, number];
type Face = { points: Point[]; color: [number, number, number]; holes?: boolean };

const GRASS: Face["color"] = [161, 204, 166];
const DIRT: Face["color"] = [214, 134, 98];
const WOOD: Face["color"] = [140, 90, 70];
const LEAF: Face["color"] = [9, 124, 135];
const CHEESE: Face["color"] = [249, 215, 121];
const SKY: [number, number, number] = [35, 206, 217];
const RADIUS = 17;
const EYE = 3.6;

function groundHeight(x: number, z: number) {
  const distance = Math.hypot(x, z);
  if (distance < 6) return 0;
  const wave = Math.sin(x * 0.45) + Math.cos(z * 0.38) + Math.sin((x + z) * 0.23);
  return Math.max(0, Math.round(wave * Math.min(1.5, (distance - 6) / 5)));
}

const shade = (c: Face["color"], k: number): Face["color"] => [c[0] * k, c[1] * k, c[2] * k];

/** Adds the visible faces of a unit block. `open` says which sides are not covered by a neighbour. */
function block(faces: Face[], x: number, y: number, z: number, color: Face["color"], top = color, open = [true, true, true, true], holes = false) {
  const [a, b, c, d] = [x - 0.5, x + 0.5, z - 0.5, z + 0.5];
  const t = y + 1;
  if (y + 1 < EYE) faces.push({ points: [[a, t, c], [b, t, c], [b, t, d], [a, t, d]], color: top, holes });
  // Only sides that face the player at the centre of the world are ever visible.
  if (open[0] && x < -0.5) faces.push({ points: [[b, y, c], [b, y, d], [b, t, d], [b, t, c]], color: shade(color, 0.82), holes });
  if (open[1] && x > 0.5) faces.push({ points: [[a, y, d], [a, y, c], [a, t, c], [a, t, d]], color: shade(color, 0.82), holes });
  if (open[2] && z < -0.5) faces.push({ points: [[a, y, d], [b, y, d], [b, t, d], [a, t, d]], color: shade(color, 0.68), holes });
  if (open[3] && z > 0.5) faces.push({ points: [[b, y, c], [a, y, c], [a, t, c], [b, t, c]], color: shade(color, 0.68), holes });
}

function buildWorld() {
  const faces: Face[] = [];
  for (let x = -RADIUS; x <= RADIUS; x++) {
    for (let z = -RADIUS; z <= RADIUS; z++) {
      if (Math.hypot(x, z) > RADIUS) continue;
      const h = groundHeight(x, z);
      const tint = (x + z) % 2 ? 1 : 0.95;
      for (let y = -1; y < h; y++) {
        const open = [groundHeight(x + 1, z) <= y, groundHeight(x - 1, z) <= y, groundHeight(x, z + 1) <= y, groundHeight(x, z - 1) <= y];
        if (y === h - 1) block(faces, x, y, z, DIRT, shade(GRASS, tint), open);
        else if (open.some(Boolean)) block(faces, x, y, z, DIRT, DIRT, open);
      }
    }
  }
  for (const [x, z] of [[-9, 6], [7, 9], [11, -3], [-6, -10], [3, -12], [-13, -2], [2, 13]]) {
    const h = groundHeight(x, z);
    for (let y = 0; y < 3; y++) block(faces, x, h + y, z, WOOD);
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) block(faces, x + dx, h + 3, z + dz, LEAF, shade(LEAF, 1.18));
    block(faces, x, h + 4, z, LEAF, shade(LEAF, 1.18));
  }
  // Cheese blocks scattered around
  for (const [x, z, n] of [[-4, 7, 2], [6, 5, 1], [8, -8, 2], [-8, -4, 1], [1, -8, 1]]) {
    for (let y = 0; y < n; y++) block(faces, x, groundHeight(x, z) + y, z, CHEESE, CHEESE, [true, true, true, true], true);
  }
  return faces;
}

let world: Face[] | null = null;

/** Cuts off the part of a polygon that is behind the camera. */
function clip(points: Point[], near = 0.35) {
  const out: Point[] = [];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    if (p[2] >= near) out.push(p);
    if ((p[2] >= near) !== (q[2] >= near)) {
      const t = (near - p[2]) / (q[2] - p[2]);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, near]);
    }
  });
  return out;
}

export const focalLength = (width: number, height: number) => Math.max(width, height) * 0.62;

export function GameWorld({ yaw, width, height }: { yaw: number; width: number; height: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || width < 2 || height < 2) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = `rgb(${SKY})`;
    ctx.fillRect(0, 0, width, height);

    const angle = (yaw * Math.PI) / 180;
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    const focal = focalLength(width, height);
    const horizon = height * 0.4;

    // Square sun that moves as you turn
    const sun = ((40 - yaw + 540) % 360) - 180;
    if (Math.abs(sun) < 75) {
      const size = focal * 0.11;
      ctx.fillStyle = `rgb(${CHEESE})`;
      ctx.fillRect(width / 2 + Math.tan((sun * Math.PI) / 180) * focal - size / 2, height * 0.07, size, size);
    }

    world ??= buildWorld();
    const visible = [];
    for (const face of world) {
      const points = face.points.map(([x, y, z]): Point => [x * cos - z * sin, y - EYE, x * sin + z * cos]);
      const cut = clip(points);
      if (cut.length < 3) continue;
      const mid = points.reduce((m, p) => [m[0] + p[0] / 4, m[1] + p[1] / 4, m[2] + p[2] / 4], [0, 0, 0]);
      visible.push({ face, cut, distance: Math.hypot(mid[0], mid[1], mid[2]) });
    }
    visible.sort((a, b) => b.distance - a.distance);

    for (const { face, cut, distance } of visible) {
      const screen = cut.map(([x, y, z]) => [width / 2 + (x / z) * focal, horizon - (y / z) * focal]);
      const fog = Math.min(1, Math.max(0, (distance - 9) / 9));
      const color = face.color.map((c, i) => Math.round(c + (SKY[i] - c) * fog));
      ctx.beginPath();
      screen.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle = `rgb(${color})`;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.stroke();
      if (fog < 0.6) {
        ctx.strokeStyle = "rgba(11,50,56,0.18)";
        ctx.stroke();
      }
      if (face.holes && cut.length === 4 && distance < 14) {
        const cx = screen.reduce((s, p) => s + p[0], 0) / 4;
        const cy = screen.reduce((s, p) => s + p[1], 0) / 4;
        ctx.fillStyle = "rgb(252,164,124)";
        ctx.beginPath();
        ctx.arc(cx, cy, (focal / distance) * 0.14, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, [yaw, width, height]);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />;
}

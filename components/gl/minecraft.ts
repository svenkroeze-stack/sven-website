import { MODE, Shape, hex, type Engine } from "./engine";
import { createLife } from "./life";
import { dot, move, mul, norm, rotY, size, type Camera, type Mat4, type V3 } from "./math";

/** The block world: pixel textures, corner shading, sun shadows, water, trees, a cabin and a portal. */
const N = 36; // the world reaches this far in every direction
const LOW = -4;
const TALL = 22;
const SUN: V3 = norm([-0.55, 0.72, 0.42]);
export const SKY_TOP = hex(0x4f86e8);
export const HAZE = hex(0xbcd8ff);
export const PORTAL_Z = -12;

const AIR = 0, GRASS = 1, DIRT = 2, STONE = 3, LOG = 4, LEAVES = 5, SAND = 6, WATER = 7, PLANKS = 8, OBSIDIAN = 9, COBBLE = 10, LAMP = 11, GLASS = 12, SOIL = 13;
type Tex = "grassTop" | "grassSide" | "dirt" | "stone" | "logSide" | "logTop" | "leaves" | "sand" | "water" | "planks" | "obsidian" | "cobble" | "lamp" | "glass" | "flowerRed" | "flowerYellow" | "tuft" | "soil" | "wheat" | "wool" | "tnt" | "slime";
const FACES: Record<number, [Tex, Tex, Tex]> = {
  [GRASS]: ["grassTop", "grassSide", "dirt"], [DIRT]: ["dirt", "dirt", "dirt"], [STONE]: ["stone", "stone", "stone"],
  [LOG]: ["logTop", "logSide", "logTop"], [LEAVES]: ["leaves", "leaves", "leaves"], [SAND]: ["sand", "sand", "sand"],
  [WATER]: ["water", "water", "water"], [PLANKS]: ["planks", "planks", "planks"], [OBSIDIAN]: ["obsidian", "obsidian", "obsidian"],
  [SOIL]: ["soil", "dirt", "dirt"],
  [COBBLE]: ["cobble", "cobble", "cobble"], [LAMP]: ["lamp", "lamp", "lamp"], [GLASS]: ["glass", "glass", "glass"],
};

/** 16×16 textures, painted pixel by pixel. */
export function paint(kind: Tex) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 16;
  const g = canvas.getContext("2d")!;
  let seed = [...kind].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 2147483647;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dot16 = (x: number, y: number, color: number, light = 0) => {
    const [r, gr, b] = hex(color).map((v) => Math.max(0, Math.min(255, Math.round(v * 255 * (1 + light)))));
    g.fillStyle = `rgb(${r},${gr},${b})`;
    g.fillRect(x, y, 1, 1);
  };
  const noise = (colors: number[], vary = 0.05) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) dot16(x, y, colors[Math.floor(random() * colors.length)], (random() - 0.5) * vary);
  };
  const dirt = () => { noise([0x8a6040, 0x96694a, 0x7c5438, 0x8a6040]); for (let i = 0; i < 14; i++) dot16(Math.floor(random() * 16), Math.floor(random() * 16), i % 3 ? 0x674530 : 0xa88466); };
  const grass = [0x6aac40, 0x73b647, 0x5f9e39, 0x7dbf4e];
  if (kind === "grassTop") noise(grass, 0.06);
  if (kind === "dirt") dirt();
  if (kind === "grassSide") { dirt(); for (let x = 0; x < 16; x++) { const deep = 3 + Math.floor(random() * 3); for (let y = 0; y < deep; y++) dot16(x, y, grass[Math.floor(random() * 4)], y === deep - 1 ? -0.15 : 0); } }
  if (kind === "stone") { noise([0x858585, 0x7d7d7d, 0x8e8e8e], 0.03); for (let i = 0; i < 12; i++) { const x = Math.floor(random() * 13), y = Math.floor(random() * 16); for (let k = 0; k < 3; k++) dot16(x + k, y, i % 2 ? 0x727272 : 0x999999); } }
  if (kind === "logSide") for (let x = 0; x < 16; x++) { const c = [0x6b5232, 0x5a4429, 0x7a5f3b, 0x4c3921][Math.floor(random() * 4)]; for (let y = 0; y < 16; y++) dot16(x, y, c, (random() - 0.5) * 0.18); }
  if (kind === "logTop") for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const r = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); dot16(x, y, r > 6.5 ? 0x5a4429 : Math.floor(r) % 2 ? 0xb8945c : 0x9d7c49, (random() - 0.5) * 0.08); }
  if (kind === "leaves") { noise([0x3f8a2a, 0x347522, 0x4c9c34, 0x2a5f1b], 0.08); for (let i = 0; i < 13; i++) g.clearRect(Math.floor(random() * 16), Math.floor(random() * 16), 1, 1); }
  if (kind === "sand") noise([0xdcd09c, 0xd3c590, 0xe5daaa], 0.03);
  if (kind === "water") { noise([0x3a6fd8, 0x3f76de, 0x366ad0], 0.02); for (let i = 0; i < 9; i++) { const x = Math.floor(random() * 11), y = Math.floor(random() * 16); for (let k = 0; k < 4; k++) dot16(x + k, y, 0x6d9bee); } }
  if (kind === "planks") for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const row = Math.floor(y / 4); const seam = y % 4 === 3 || x === (row * 7 + 3) % 16; dot16(x, y, seam ? 0x74572f : row % 2 ? 0xb08a52 : 0xa47f4a, (random() - 0.5) * 0.1); }
  if (kind === "obsidian") { noise([0x15101f, 0x1d1530, 0x0f0b17], 0.1); for (let i = 0; i < 14; i++) dot16(Math.floor(random() * 16), Math.floor(random() * 16), i % 2 ? 0x3d2a63 : 0x2c2048); }
  if (kind === "cobble") { noise([0x6a6a6a], 0.05); for (const [x, y, w, h] of [[0, 0, 6, 4], [7, 0, 8, 5], [1, 5, 5, 5], [7, 6, 4, 4], [12, 6, 4, 5], [0, 11, 8, 4], [9, 11, 6, 5]]) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot16(x + i, y + j, j === 0 || i === 0 ? 0xa6a6a6 : j === h - 1 ? 0x6f6f6f : 0x8b8b8b, (random() - 0.5) * 0.08); }
  if (kind === "lamp") { noise([0xffd978, 0xffe9a8, 0xf2b84c, 0xfff4cc], 0.04); g.strokeStyle = "#7a5a2c"; g.strokeRect(0.5, 0.5, 15, 15); }
  if (kind === "glass") { g.fillStyle = "#cfeaf2"; g.fillRect(0, 0, 16, 1); g.fillRect(0, 15, 16, 1); g.fillRect(0, 0, 1, 16); g.fillRect(15, 0, 1, 16); for (let i = 3; i < 8; i++) { dot16(i, 11 - i, 0xffffff); dot16(i + 5, 15 - i, 0xe4f6fb); } }
  if (kind === "flowerRed" || kind === "flowerYellow") { for (let y = 8; y < 16; y++) dot16(7, y, 0x3f8a2a); dot16(6, 12, 0x4c9c34); dot16(8, 11, 0x4c9c34); const petal = kind === "flowerRed" ? 0xd8362b : 0xf6cf2f; for (const [x, y] of [[7, 5], [6, 6], [8, 6], [7, 7], [7, 4], [5, 6], [9, 6], [6, 5], [8, 5]]) dot16(x, y, petal); dot16(7, 6, kind === "flowerRed" ? 0x3a1210 : 0xc98a12); }
  if (kind === "tuft") for (let x = 1; x < 15; x += 1) { const h = 3 + Math.floor(random() * 7); const c = grass[Math.floor(random() * 4)]; if (random() > 0.25) for (let y = 16 - h; y < 16; y++) dot16(x, y, c, (y - 12) * -0.015); }
  if (kind === "soil") for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) dot16(x, y, x % 4 === 0 ? 0x3d2717 : x % 4 === 2 ? 0x70492c : 0x5a3a22, (random() - 0.5) * 0.14);
  if (kind === "wheat") for (let x = 1; x < 16; x += 2) { const top = 2 + Math.floor(random() * 4); for (let y = top; y < 16; y++) dot16(x, y, y < top + 5 ? 0xe3bd4a : 0x9aa83a, (random() - 0.5) * 0.15); if (x < 15) { dot16(x + 1, top + 1, 0xf2d878); dot16(x - 1, top + 3, 0xc99a2e); } }
  if (kind === "wool") { noise([0xf2f0ea, 0xe6e3dc, 0xfbfaf6], 0.03); for (let i = 0; i < 16; i++) dot16(Math.floor(random() * 16), Math.floor(random() * 16), 0xd6d2c8); }
  if (kind === "tnt") {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) dot16(x, y, y >= 5 && y <= 10 ? 0xe9e1d2 : 0xc9301f, (random() - 0.5) * 0.08);
    for (let x = 0; x < 16; x++) { dot16(x, 4, 0x8f2214); dot16(x, 11, 0x8f2214); }
    for (const [x, y] of [[2, 6], [3, 6], [4, 6], [3, 7], [3, 8], [3, 9], [6, 6], [6, 7], [6, 8], [6, 9], [7, 7], [8, 8], [9, 6], [9, 7], [9, 8], [9, 9], [11, 6], [12, 6], [13, 6], [12, 7], [12, 8], [12, 9]]) dot16(x, y, 0x3b2a2a);
  }
  if (kind === "slime") { noise([0x7cd35c, 0x72c853, 0x86de65], 0.04); for (let i = 0; i < 16; i++) { dot16(i, 0, 0x4e9a38); dot16(i, 15, 0x4e9a38); dot16(0, i, 0x4e9a38); dot16(15, i, 0x4e9a38); } }
  return canvas;
}

function build() {
  const W = N * 2;
  const cells = new Uint8Array(W * TALL * W);
  const index = (x: number, y: number, z: number) => x + N + W * (y - LOW + TALL * (z + N));
  const inside = (x: number, y: number, z: number) => x >= -N && x < N && z >= -N && z < N && y >= LOW && y < LOW + TALL;
  const get = (x: number, y: number, z: number) => (inside(x, y, z) ? cells[index(x, y, z)] : y < LOW ? STONE : AIR);
  const set = (x: number, y: number, z: number, b: number) => { if (inside(x, y, z)) cells[index(x, y, z)] = b; };
  const hash = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
  const pond = (x: number, z: number) => Math.hypot((x - 9) * 0.8, z + 6) < 4.4 + Math.sin(x * 1.7 + z) * 0.6;
  const heightAt = (x: number, z: number) => {
    const flat = Math.min(Math.hypot(x, z), Math.hypot(x, z - PORTAL_Z), Math.hypot(x + 10, z + 4), Math.hypot(x, z + 6));
    if (flat < 9) return 0;
    const wave = Math.sin(x * 0.19 + 1) * 1.7 + Math.cos(z * 0.23) * 1.5 + Math.sin((x + z) * 0.11) * 1.8 + 1.2;
    return Math.max(0, Math.min(8, Math.round(wave * Math.min(1.5, (flat - 9) / 8))));
  };
  // Ground: the surface of a column with height h is at y = h
  for (let x = -N; x < N; x++) {
    for (let z = -N; z < N; z++) {
      const h = heightAt(x, z);
      for (let y = LOW; y < h; y++) set(x, y, z, y === h - 1 ? GRASS : y > h - 4 ? DIRT : STONE);
      if (pond(x, z)) { set(x, -1, z, WATER); set(x, -2, z, WATER); set(x, -3, z, SAND); for (let y = 0; y < h; y++) set(x, y, z, AIR); }
      else if (h === 0 && (pond(x + 1, z) || pond(x - 1, z) || pond(x, z + 1) || pond(x, z - 1))) set(x, -1, z, SAND);
    }
  }
  const tree = (x: number, z: number, tall: number) => {
    const base = heightAt(x, z);
    for (let dy = tall - 2; dy <= tall + 1; dy++) {
      const r = dy < tall ? 2 : 1;
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r && (dy === tall + 1 || hash(x + dx * 3 + dy, z + dz * 5) < 0.55)) continue;
        set(x + dx, base + dy, z + dz, LEAVES);
      }
    }
    for (let y = 0; y < tall; y++) set(x, base + y, z, LOG);
  };
  const trees: [number, number, number][] = [[-7, -12, 5], [13, -22, 6], [-14, -17, 5], [14, -2, 5], [-17, 6, 6], [13, 10, 5], [-4, -22, 5], [3, -26, 6], [20, -14, 5], [-22, -6, 5], [-10, 14, 5], [4, 18, 6], [22, 3, 6], [-24, -22, 5], [17, -26, 5], [-6, 24, 5], [26, 18, 5]];
  trees.forEach((t) => tree(...t));
  // A bridge over the pond
  for (let x = 3; x <= 15; x++) if (pond(x, -7)) set(x, -1, -7, PLANKS);
  // A wheat field with a water channel
  for (let x = 3; x <= 6; x++) for (let z = -1; z <= 2; z++) set(x, -1, z, x === 5 ? WATER : SOIL);
  // A well
  for (let x = -7; x <= -5; x++) for (let z = 0; z <= 2; z++) set(x, 0, z, x === -6 && z === 1 ? WATER : COBBLE);
  // A watchtower behind the portal
  for (let x = 4; x <= 8; x++) for (let z = -20; z <= -16; z++) {
    const edgeX = x === 4 || x === 8, edgeZ = z === -20 || z === -16, corner = edgeX && edgeZ;
    for (let y = 0; y < 6; y++) if (edgeX || edgeZ) set(x, y, z, corner ? LOG : COBBLE);
    set(x, 6, z, PLANKS);
    if (corner) { set(x, 7, z, LOG); set(x, 8, z, LOG); }
    set(x, 9, z, PLANKS);
    if (x > 4 && x < 8 && z > -20 && z < -16) set(x, 10, z, PLANKS);
  }
  for (const [x, y, z] of [[6, 0, -16], [6, 1, -16]]) set(x, y, z, AIR);
  for (const [x, y, z] of [[6, 3, -16], [4, 3, -18]]) set(x, y, z, GLASS);
  set(6, 8, -18, LAMP); set(6, 11, -18, LOG);
  // A cave in a small hill, with the machine inside
  for (let x = -7; x <= -2; x++) for (let z = -9; z <= -2; z++) {
    const wall = x === -7 || x === -2 || z === -9;
    set(x, -1, z, STONE);
    for (let y = 0; y < 3; y++) set(x, y, z, wall ? STONE : AIR);
    set(x, 3, z, STONE);
    if (x > -7 && x < -2 && z > -9 && z < -3) { set(x, 4, z, GRASS); if (x > -6 && x < -3 && z > -8) set(x, 5, z, GRASS); }
  }
  set(-6, 1, -9, LAMP); set(-3, 1, -9, LAMP); set(-7, 2, -5, LAMP); set(-2, 2, -5, LAMP);
  // A small cabin
  for (let x = -14; x <= -8; x++) for (let z = -8; z <= -2; z++) {
    const edgeX = x === -14 || x === -8, edgeZ = z === -8 || z === -2;
    set(x, -1, z, COBBLE);
    for (let y = 0; y < 3; y++) if (edgeX || edgeZ) set(x, y, z, edgeX && edgeZ ? LOG : PLANKS);
  }
  for (const [x, y, z] of [[-8, 0, -5], [-8, 1, -5]]) set(x, y, z, AIR);
  for (const [x, y, z] of [[-8, 1, -7], [-8, 1, -3], [-11, 1, -2]]) set(x, y, z, GLASS);
  for (let step = 0; step < 4; step++) for (let x = -15 + step; x <= -7 - step; x++) for (let z = -9; z <= -1; z++) set(x, 3 + step, z, step === 3 ? LOG : COBBLE);
  // The portal frame
  for (let x = -2; x <= 1; x++) { set(x, -1, PORTAL_Z, OBSIDIAN); set(x, 3, PORTAL_Z, OBSIDIAN); }
  for (let y = 0; y < 3; y++) { set(-2, y, PORTAL_Z, OBSIDIAN); set(1, y, PORTAL_Z, OBSIDIAN); }
  // Lamp posts along the way
  for (const [x, z] of [[-6, -11], [4, -11], [-6, 3]]) { set(x, 0, z, LOG); set(x, 1, z, LOG); set(x, 2, z, LAMP); }
  // A path to the portal
  for (let z = PORTAL_Z + 1; z <= 3; z++) for (const x of [-1, 0]) if (hash(x, z) > 0.12) set(x, -1, z, hash(z, x) > 0.5 ? COBBLE : DIRT);

  const opaque = (b: number) => b !== AIR && b !== WATER && b !== LEAVES && b !== GLASS;
  const blocksSun = (p: V3) => {
    for (let s = 0.25; s < 26; s += 0.45) {
      const b = get(Math.floor(p[0] + SUN[0] * s), Math.floor(p[1] + SUN[1] * s), Math.floor(p[2] + SUN[2] * s));
      if (b !== AIR && b !== WATER && b !== GLASS) return b === LEAVES ? 0.75 : 1;
    }
    return 0;
  };
  const shapes = {} as Record<Tex, Shape>;
  const shape = (t: Tex) => (shapes[t] ??= new Shape());
  // n = outward direction; a, b = the two edge directions of the face
  const sides: [V3, V3, V3, number][] = [
    [[0, 1, 0], [1, 0, 0], [0, 0, -1], 0], [[0, 0, 1], [1, 0, 0], [0, 1, 0], 1], [[0, 0, -1], [-1, 0, 0], [0, 1, 0], 1],
    [[1, 0, 0], [0, 0, -1], [0, 1, 0], 1], [[-1, 0, 0], [0, 0, 1], [0, 1, 0], 1], [[0, -1, 0], [1, 0, 0], [0, 0, 1], 2],
  ];
  for (let x = -N; x < N; x++) for (let y = LOW; y < LOW + TALL; y++) for (let z = -N; z < N; z++) {
    const block = get(x, y, z);
    if (block === AIR) continue;
    for (const [n, a, b, which] of sides) {
      const next = get(x + n[0], y + n[1], z + n[2]);
      if (opaque(next) || (next === block && block !== LEAVES) || (block === WATER && n[1] !== 1)) continue;
      const centre: V3 = [x + 0.5 + n[0] * 0.5, y + 0.5 + n[1] * 0.5, z + 0.5 + n[2] * 0.5];
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      const points: V3[] = [], colors: V3[] = [];
      for (const [i, j] of corners) {
        const p: V3 = [centre[0] + (a[0] * i + b[0] * j) / 2, centre[1] + (a[1] * i + b[1] * j) / 2, centre[2] + (a[2] * i + b[2] * j) / 2];
        points.push(p);
        const near = (u: number, v: number) => opaque(get(x + n[0] + a[0] * u + b[0] * v, y + n[1] + a[1] * u + b[1] * v, z + n[2] + a[2] * u + b[2] * v));
        const s1 = near(i, 0), s2 = near(0, j), c = near(i, j);
        const corner = 1 - 0.17 * (s1 && s2 ? 3 : +s1 + +s2 + +c);
        const probe: V3 = [p[0] + n[0] * 0.06 - (a[0] * i + b[0] * j) * 0.12, p[1] + n[1] * 0.06 - (a[1] * i + b[1] * j) * 0.12, p[2] + n[2] * 0.06 - (a[2] * i + b[2] * j) * 0.12];
        const facing = dot(n, SUN);
        const shade = facing <= 0 ? 1 : blocksSun(probe);
        const direct = Math.max(facing, 0) * (1 - shade);
        const sky = 0.56 + 0.1 * n[1];
        const inCave = x + n[0] >= -6 && x + n[0] <= -3 && z + n[2] >= -8 && z + n[2] <= -2 && y + n[1] >= 0 && y + n[1] <= 2 && !(z + n[2] === -2 && y + n[1] >= 0);
        const gloom = inCave || (x + n[0] >= -6 && x + n[0] <= -3 && z + n[2] >= -8 && z + n[2] <= -3 && y + n[1] === 0 && n[1] === 1) ? 0.5 : 1;
        const light: V3 = block === LAMP ? [1.25, 1.2, 1.1] : [(sky + direct * 0.62) * corner * gloom, (sky * 1.03 + direct * 0.57) * corner * gloom, (sky * 1.15 + direct * 0.44) * corner * gloom];
        colors.push(light);
      }
      shape(FACES[block][which]).quad(points, colors, undefined, n);
    }
  }
  // Flowers and long grass: two crossed pictures
  for (let x = -22; x < 22; x++) for (let z = -26; z < 20; z++) {
    const h = heightAt(x, z), r = hash(x * 3 + 1, z * 7 + 2);
    if (r > 0.14 || get(x, h - 1, z) !== GRASS || get(x, h, z) !== AIR || (Math.abs(x) < 2 && z < 5) || (x >= -8 && x <= -1 && z >= -10 && z <= -1)) continue;
    const kind: Tex = r < 0.012 ? "flowerRed" : r < 0.026 ? "flowerYellow" : "tuft";
    const lit: V3 = blocksSun([x + 0.5, h + 0.4, z + 0.5]) ? [0.68, 0.72, 0.8] : [1.1, 1.08, 1];
    for (const d of [1, -1]) shape(kind).quad([[x + 0.15, h, z + 0.5 - 0.35 * d], [x + 0.85, h, z + 0.5 + 0.35 * d], [x + 0.85, h + 0.75, z + 0.5 + 0.35 * d], [x + 0.15, h + 0.75, z + 0.5 - 0.35 * d]], lit);
  }
  // Thin things that are not whole blocks: fences, rails, the well roof and the wheat
  const plain = (kind: Tex, a: V3, b: V3) => {
    const lit: V3 = blocksSun([(a[0] + b[0]) / 2, b[1] + 0.05, (a[2] + b[2]) / 2]) ? [0.66, 0.7, 0.78] : [1.06, 1.03, 0.96];
    shape(kind).box(a, b, lit);
  };
  const fence = (x0: number, z0: number, x1: number, z1: number) => {
    const long = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)), steps = Math.round(long);
    for (let i = 0; i <= steps; i++) { const x = x0 + ((x1 - x0) * i) / steps, z = z0 + ((z1 - z0) * i) / steps; plain("planks", [x - 0.09, 0, z - 0.09], [x + 0.09, 0.78, z + 0.09]); }
    for (const y of [0.3, 0.58]) plain("planks", [Math.min(x0, x1) - 0.04, y, Math.min(z0, z1) - 0.04], [Math.max(x0, x1) + 0.04, y + 0.1, Math.max(z0, z1) + 0.04]);
  };
  fence(3, -1, 7, -1); fence(7, -1, 7, 3); fence(4, 3, 7, 3);
  fence(5, -7, 13, -7); fence(5, -6, 13, -6);
  for (const x of [-6.9, -5.1]) plain("logSide", [x - 0.09, 1, 0.91], [x + 0.09, 2.3, 1.09]);
  plain("planks", [-7.15, 2.3, 0.1], [-4.85, 2.46, 1.9]);
  plain("planks", [-6.8, 2.46, 0.45], [-5.2, 2.62, 1.55]);
  // Railing around the top of the tower
  for (const y of [7.55]) { plain("planks", [4.1, y, -15.14], [8.9, y + 0.1, -15.04]); plain("planks", [8.96, y, -19.9], [9.06, y + 0.1, -15.1]); }
  for (let x = 3; x <= 6; x++) if (x !== 5) for (let z = -1; z <= 2; z++) for (const d of [0.3, 0.7]) {
    shape("wheat").quad([[x + 0.08, 0, z + d], [x + 0.92, 0, z + d], [x + 0.92, 0.55 + hash(x, z) * 0.15, z + d], [x + 0.08, 0.55 + hash(x, z) * 0.15, z + d]], [1.08, 1.05, 0.95]);
  }
  return shapes;
}

export function createMinecraft(engine: Engine) {
  const shapes = build();
  const parts = (Object.keys(shapes) as Tex[]).map((kind) => ({ kind, mesh: engine.mesh(shapes[kind]), texture: engine.texture(paint(kind), true) }));
  const cube = engine.mesh(new Shape().box([-0.5, -0.5, -0.5], [0.5, 0.5, 0.5]));
  const portal = engine.mesh(new Shape().quad([[-1, 0, PORTAL_Z + 0.5], [1, 0, PORTAL_Z + 0.5], [1, 3, PORTAL_Z + 0.5], [-1, 3, PORTAL_Z + 0.5]]));
  const soft = engine.mesh(new Shape().quad([[-0.5, 0, 0.5], [0.5, 0, 0.5], [0.5, 0, -0.5], [-0.5, 0, -0.5]]));

  const life = createLife(engine);

  /** Draws the whole world. `actors` draws whoever is standing in it. */
  return (camera: Camera, viewProjection: Mat4, time: number, actors: () => void) => {
    engine.begin({ viewProjection, eye: camera.eye, time, fog: HAZE, range: [20, 52] });
    const pitch = Math.atan2(camera.target[1] - camera.eye[1], Math.hypot(camera.target[0] - camera.eye[0], camera.target[2] - camera.eye[2]));
    engine.sky(SKY_TOP, 0.5 - Math.tan(pitch) / camera.tan / 2 + camera.shiftY / 2);
    const flat = (m: V3, s: V3, color: V3, mode: number = MODE.flat) => engine.draw(cube, null, { model: mul(move(...m), size(...s)), mode, tint: [color[0], color[1], color[2], 1] });
    // Square sun
    flat([camera.eye[0] + SUN[0] * 70, 24, camera.eye[2] - 70], [6, 6, 0.2], [1.2, 1.14, 0.86]);
    // Clouds drift slowly
    for (let i = 0; i < 14; i++) {
      const x = ((i * 23 + time * 0.55) % 120) - 60, z = ((i * 37) % 110) - 70;
      flat([x, 20 + (i % 3) * 0.4, z], [7 + (i % 4) * 2, 0.7, 4 + (i % 3) * 2], [1, 1, 1.01]);
    }
    for (const part of parts) {
      if (part.kind === "water" || part.kind === "glass") continue;
      engine.draw(part.mesh, part.texture, { mode: MODE.flat });
    }
    life(time, soft);
    actors();
    for (const part of parts) {
      if (part.kind === "water") engine.draw(part.mesh, part.texture, { mode: MODE.water, tint: [1, 1, 1, 0.82], blend: true });
      if (part.kind === "glass") engine.draw(part.mesh, part.texture, { mode: MODE.flat });
    }
    engine.draw(portal, null, { mode: MODE.portal, blend: true });
    engine.draw(soft, null, { model: mul(move(0, 0.03, PORTAL_Z + 1.4), size(4.5, 1, 3)), mode: MODE.shadow, tint: [0.62, 0.25, 0.95, 0.45], blend: true });
    for (let i = 0; i < 22; i++) {
      const k = (time * (0.22 + (i % 5) * 0.03) + i * 0.137) % 1;
      const m: V3 = [Math.sin(i * 12.9) * 1.1, 0.2 + ((i * 0.41) % 2.6) + k * 0.3, PORTAL_Z + 0.6 + k * 1.1];
      engine.draw(cube, null, { model: mul(move(...m), rotY(i), size(0.045 * (1 - k))), mode: MODE.flat, tint: [0.75, 0.45, 1, 1] });
    }
  };
}

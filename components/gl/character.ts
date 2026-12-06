import { MODE, Shape, WHITE, type Engine, type UV } from "./engine";
import { clamp, mul, move, rotX, rotY, rotZ, size, type Mat4, type V3 } from "./math";

/** Sven's character, built in 3D from his 64×64 Minecraft skin file. */
export type Pose = {
  head: [number, number]; // nod, turn
  body: number; // lean
  armL: [number, number]; // swing, lift sideways
  armR: [number, number];
  legL: number;
  legR: number;
};

export const stand = (t: number): Pose => ({
  head: [Math.sin(t * 0.9) * 0.04, Math.sin(t * 0.55) * 0.16],
  body: 0,
  armL: [Math.sin(t * 1.7) * 0.03, 0.07 + Math.sin(t * 1.7) * 0.025],
  armR: [-Math.sin(t * 1.7) * 0.03, -0.07 - Math.sin(t * 1.7) * 0.025],
  legL: 0,
  legR: 0,
});

export const walk = (phase: number): Pose => {
  const s = Math.sin(phase) * 0.75;
  return { head: [0.03, 0], body: 0.05, armL: [s, 0.05], armR: [-s, -0.05], legL: -s, legR: s };
};

export const leap = (k: number): Pose => ({ head: [-0.25 * k, 0], body: 0.35 * k, armL: [-2.7 * k, 0.15], armR: [-2.7 * k, -0.15], legL: 0.55 * k, legR: -0.35 * k });

export const wave = (t: number, k: number): Pose => {
  const p = stand(t);
  return { ...p, armR: [p.armR[0], -0.07 - k * (2.45 + Math.sin(t * 9) * 0.28)], head: [p.head[0], p.head[1] * (1 - k)] };
};

export const blend = (a: Pose, b: Pose, k: number): Pose => {
  const m = (x: number, y: number) => x + (y - x) * k;
  const pair = (x: [number, number], y: [number, number]): [number, number] => [m(x[0], y[0]), m(x[1], y[1])];
  return { head: pair(a.head, b.head), body: m(a.body, b.body), armL: pair(a.armL, b.armL), armR: pair(a.armR, b.armR), legL: m(a.legL, b.legL), legR: m(a.legR, b.legR) };
};

/** One box of the skin: `u,v` is where its pieces start in the skin file. */
function skinBox(shape: Shape, from: V3, w: number, h: number, d: number, u: number, v: number, grow: number) {
  const [x0, y0, z0] = [from[0] - grow, from[1] - grow, from[2] - grow];
  const [x1, y1, z1] = [from[0] + w + grow, from[1] + h + grow, from[2] + d + grow];
  const face = (points: V3[], x: number, y: number, fw: number, fh: number) => {
    const e = 0.1; // stay inside the piece so edges never pick up neighbouring pixels
    const uv: UV[] = [[(x + e) / 64, (y + fh - e) / 64], [(x + fw - e) / 64, (y + fh - e) / 64], [(x + fw - e) / 64, (y + e) / 64], [(x + e) / 64, (y + e) / 64]];
    shape.quad(points, WHITE, uv);
  };
  face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], u + d, v + d, w, h); // front
  face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], u + d + w + d, v + d, w, h); // back
  face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], u, v + d, d, h); // his right
  face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], u + d + w, v + d, d, h); // his left
  face([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], u + d, v, w, d); // top
  face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], u + d + w, v, w, d); // bottom
}

/** Netherite: dark plates with a lighter edge and a few worn highlights. */
function plate() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 16;
  const g = canvas.getContext("2d")!;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const rim = x === 0 || y === 0 || x === 15 || y === 15;
    const n = (x * 7 + y * 13 + ((x * y) % 5)) % 7;
    g.fillStyle = rim ? "#2b2629" : n === 0 ? "#7b7378" : n < 3 ? "#575055" : n < 5 ? "#4a4448" : "#3f3a3d";
    g.fillRect(x, y, 1, 1);
  }
  return canvas;
}

/** The twelve edges of a box, for the wireframe view. */
function edges(from: V3, w: number, h: number, d: number, grow: number) {
  const [x0, y0, z0] = [from[0] - grow, from[1] - grow, from[2] - grow];
  const [x1, y1, z1] = [from[0] + w + grow, from[1] + h + grow, from[2] + d + grow];
  const s = new Shape();
  const c: V3[] = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) for (const i of [a, b]) s.vertex(c[i], [0, 1, 0], [0.5, 0.5], WHITE);
  return s;
}

export function createCharacter(engine: Engine) {
  const part = (from: V3, w: number, h: number, d: number, base: [number, number], over: [number, number], grow: number) => {
    const s = new Shape();
    skinBox(s, from, w, h, d, base[0], base[1], 0);
    skinBox(s, from, w, h, d, over[0], over[1], grow);
    return engine.mesh(s);
  };
  const head = part([-4, 0, -4], 8, 8, 8, [0, 0], [32, 0], 0.45);
  const body = part([-4, 0, -2], 8, 12, 4, [16, 16], [16, 32], 0.25);
  const armR = part([-2, -10, -2], 4, 12, 4, [40, 16], [40, 32], 0.25);
  const armL = part([-2, -10, -2], 4, 12, 4, [32, 48], [48, 48], 0.25);
  const legR = part([-2, -12, -2], 4, 12, 4, [0, 16], [0, 32], 0.22);
  const legL = part([-2, -12, -2], 4, 12, 4, [16, 48], [0, 48], 0.22);
  const wires = {
    head: engine.mesh(edges([-4, 0, -4], 8, 8, 8, 0.6), true), body: engine.mesh(edges([-4, 0, -2], 8, 12, 4, 0.4), true),
    arm: engine.mesh(edges([-2, -10, -2], 4, 12, 4, 0.4), true), leg: engine.mesh(edges([-2, -12, -2], 4, 12, 4, 0.4), true),
  };

  const armour = engine.texture(plate(), true);
  const bar = (a: V3, b: V3) => engine.mesh(new Shape().box(a, b));
  const piece = (a: V3, b: V3) => ({ mesh: bar(a, b), middle: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] as V3 });
  type Piece = ReturnType<typeof piece>;
  const helmet = [
    piece([-4.7, 6.9, -4.7], [4.7, 8.8, 4.7]), piece([-4.7, 0.4, -4.7], [4.7, 6.9, -3.8]),
    piece([-4.7, 0.4, -4.7], [-3.8, 6.9, 4.7]), piece([3.8, 0.4, -4.7], [4.7, 6.9, 4.7]), piece([-4.7, 5.5, 3.8], [4.7, 6.9, 4.7]),
    piece([-4.7, 0.4, 3.8], [-3.3, 5.5, 4.7]), piece([3.3, 0.4, 3.8], [4.7, 5.5, 4.7]),
  ];
  const chest = piece([-4.55, 2.6, -2.65], [4.55, 12.55, 2.65]);
  const shoulder = piece([-2.65, -2.4, -2.65], [2.65, 2.65, 2.65]);
  const bracer = piece([-2.6, -10.2, -2.6], [2.6, -6.4, 2.6]);
  const thighs = [piece([-2.42, -6, -2.42], [2.42, 0.3, 2.42]), piece([-2.38, -6, -2.38], [2.38, 0.28, 2.38])];
  const boots = [piece([-2.62, -12.08, -2.62], [2.62, -8, 2.62]), piece([-2.58, -12.06, -2.58], [2.58, -8.02, 2.58])];
  const sword: [ReturnType<typeof bar>, V3][] = [
    [bar([-0.55, -0.55, -2.6], [0.55, 0.55, 2]), [0.3, 0.22, 0.16]],
    [bar([-0.75, -0.75, -3.6], [0.75, 0.75, -2.6]), [0.17, 0.15, 0.18]],
    [bar([-0.7, -3.2, 2], [0.7, 3.2, 3.3]), [0.2, 0.18, 0.21]],
    [bar([-0.4, -1.25, 3.3], [0.4, 1.25, 13.5]), [0.27, 0.25, 0.29]],
    [bar([-0.46, -0.3, 3.3], [0.46, 0.3, 13]), [0.46, 0.43, 0.49]],
    [bar([-0.4, -0.75, 13.5], [0.4, 0.75, 14.7]), [0.27, 0.25, 0.29]],
    [bar([-0.4, -0.32, 14.7], [0.4, 0.32, 15.7]), [0.46, 0.43, 0.49]],
  ];

  let skin: WebGLTexture | null = null;
  const image = new window.Image();
  image.onload = () => { skin = engine.texture(image, true, false); };
  image.src = "/images/skin64.png";

  /**
   * `place` moves the whole character; he is 2 units tall with his feet at 0.
   * `gear` 0 to 1 puts on the full netherite set and a sword; `wire` 0 to 1 shows the model's edges.
   */
  return (place: Mat4, pose: Pose, gear = 0, wire = 0) => {
    if (!skin) return;
    const root = mul(place, size(1 / 16));
    const upper = mul(root, move(0, 12, 0), rotX(pose.body), move(0, -12, 0));
    const put = (mesh: typeof head, model: Mat4) => engine.draw(mesh, skin, { model, mode: MODE.lit, tint: [1.04, 1.04, 1.04, 1] });
    const parts = {
      body: mul(upper, move(0, 12, 0)),
      head: mul(upper, move(0, 24, 0), rotY(pose.head[1]), rotX(pose.head[0])),
      right: mul(upper, move(-6, 22, 0), rotZ(pose.armR[1]), rotX(pose.armR[0])),
      left: mul(upper, move(6, 22, 0), rotZ(pose.armL[1]), rotX(pose.armL[0])),
      legR: mul(root, move(-2, 12, 0), rotX(pose.legR)),
      legL: mul(root, move(2, 12, 0), rotX(pose.legL)),
    };
    put(body, parts.body); put(head, parts.head); put(armR, parts.right); put(armL, parts.left); put(legR, parts.legR); put(legL, parts.legL);
    /** Each piece pops on a moment after the one before, with a purple shimmer on top. */
    const shimmer = 0.06 + 0.05 * Math.sin(performance.now() / 420);
    const wear = (p: Piece, model: Mat4, after: number) => {
      const k = clamp((gear - after) / 0.25);
      if (k <= 0) return;
      const s = 1 + (1 - k) * 0.9, glow = 1 + (1 - k) * 1.2;
      const around = (grow: number) => mul(model, move(...p.middle), size(s * grow), move(-p.middle[0], -p.middle[1], -p.middle[2]));
      engine.draw(p.mesh, armour, { model: around(1), mode: MODE.lit, tint: [glow, glow, glow, 1] });
      if (k >= 1) engine.draw(p.mesh, null, { model: around(1.012), mode: MODE.flat, tint: [0.7, 0.45, 1, shimmer], blend: true });
    };
    if (gear > 0) {
      wear(boots[0], parts.legR, 0); wear(boots[1], parts.legL, 0);
      wear(thighs[0], parts.legR, 0.1); wear(thighs[1], parts.legL, 0.1);
      wear(chest, parts.body, 0.22);
      wear(shoulder, parts.right, 0.34); wear(shoulder, parts.left, 0.34);
      wear(bracer, parts.right, 0.42); wear(bracer, parts.left, 0.42);
      helmet.forEach((p) => wear(p, parts.head, 0.52));
      const drawn = clamp((gear - 0.68) / 0.32);
      if (drawn > 0) for (const [mesh, color] of sword) engine.draw(mesh, null, { model: mul(parts.right, move(-0.2, -9, 0.4), rotX(-0.5), size(drawn)), mode: MODE.lit, tint: [color[0], color[1], color[2], 1] });
    }
    if (wire > 0) {
      const line = (mesh: typeof head, model: Mat4) => engine.draw(mesh, null, { model, mode: MODE.flat, tint: [1, 0.56, 0.12, wire], blend: true });
      line(wires.body, parts.body); line(wires.head, parts.head); line(wires.arm, parts.right); line(wires.arm, parts.left); line(wires.leg, parts.legR); line(wires.leg, parts.legL);
    }
  };
}

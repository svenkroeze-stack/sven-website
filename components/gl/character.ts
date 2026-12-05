import { MODE, Shape, WHITE, type Engine, type UV } from "./engine";
import { mul, move, rotX, rotY, rotZ, size, type Mat4, type V3 } from "./math";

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

  let skin: WebGLTexture | null = null;
  const image = new window.Image();
  image.onload = () => { skin = engine.texture(image, true, false); };
  image.src = "/images/skin64.png";

  /** `place` moves the whole character; he is 2 units tall with his feet at 0. */
  return (place: Mat4, pose: Pose) => {
    if (!skin) return;
    const root = mul(place, size(1 / 16));
    const upper = mul(root, move(0, 12, 0), rotX(pose.body), move(0, -12, 0));
    const put = (mesh: typeof head, model: Mat4) => engine.draw(mesh, skin, { model, mode: MODE.lit, tint: [1.04, 1.04, 1.04, 1] });
    put(body, mul(upper, move(0, 12, 0)));
    put(head, mul(upper, move(0, 24, 0), rotY(pose.head[1]), rotX(pose.head[0])));
    put(armR, mul(upper, move(-6, 22, 0), rotZ(pose.armR[1]), rotX(pose.armR[0])));
    put(armL, mul(upper, move(6, 22, 0), rotZ(pose.armL[1]), rotX(pose.armL[0])));
    put(legR, mul(root, move(-2, 12, 0), rotX(pose.legR)));
    put(legL, mul(root, move(2, 12, 0), rotX(pose.legL)));
  };
}

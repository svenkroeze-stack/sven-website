import { MODE, Shape, type Engine, type Mesh } from "./engine";
import { move, mul, rotX, rotY, rotZ, size, span, type Mat4, type V3 } from "./math";
import { paint } from "./minecraft";

/** The things that move in the block world: a TNT duper inside the cave, and Sven's golden retriever. */
export function createLife(engine: Engine) {
  const cube = engine.mesh(new Shape().box([-0.5, -0.5, -0.5], [0.5, 0.5, 0.5]));
  const texture = (kind: Parameters<typeof paint>[0]) => engine.texture(paint(kind), true);
  const stone = texture("stone"), planks = texture("planks"), cobble = texture("cobble"), lamp = texture("lamp"), log = texture("logSide"), tnt = texture("tnt"), slime = texture("slime");

  /** One box: `at` is its middle, `s` its size. */
  const box = (base: Mat4, at: V3, s: V3, color: V3, map: WebGLTexture | null = null, mode: number = MODE.lit) =>
    engine.draw(cube, map, { model: mul(base, move(...at), size(...s)), mode, tint: [color[0], color[1], color[2], 1] });
  const ground = move(0, 0, 0);
  const white: V3 = [1, 1, 1];
  const bright: V3 = [1.25, 1.25, 1.25];

  /**
   * A lever starts three pistons. Each one pushes a slime block with a TNT block on it;
   * the block that comes back is a copy, which flies into the chest at the back.
   */
  const duper = (time: number) => {
    const cycle = time % 5;
    const on = cycle > 0.6 && cycle < 4.2;
    const columns = [-5.7, -4.6, -3.5];
    box(ground, [-4.6, 0.015, -5.2], [4.6, 0.03, 4.4], [0.7, 0.7, 0.73], stone, MODE.flat);
    // Lever
    box(ground, [-2.55, 0.12, -3.45], [0.42, 0.22, 0.42], white, cobble);
    box(mul(move(-2.55, 0.2, -3.45), rotZ(on ? -0.65 : 0.65)), [0, 0.24, 0], [0.09, 0.46, 0.09], [0.85, 0.7, 0.5], planks);
    const dust = (x: number, z: number, along: number) => {
      const lit = on && (cycle - 0.6) * 7 > along;
      box(ground, [x, 0.045, z], [0.17, 0.03, 0.17], lit ? [1, 0.16, 0.1] : [0.36, 0.05, 0.04], null, MODE.flat);
    };
    for (let i = 0; i <= 16; i++) dust(-2.85 - i * 0.18, -3.45, i * 0.18);
    columns.forEach((x, i) => {
      for (let n = 1; n <= 3; n++) dust(x, -3.45 - n * 0.2, -2.85 - x + n * 0.2);
      const start = 1.0 + i * 0.28;
      const up = span(cycle, start, start + 0.2) * (1 - span(cycle, 3.1 + i * 0.1, 3.4 + i * 0.1));
      const lift = up * 0.72;
      // observer on the front, sticky piston under the slime
      box(ground, [x, 0.3, -3.95], [0.7, 0.6, 0.34], white, cobble);
      box(ground, [x, 0.34, -3.775], [0.12, 0.12, 0.03], on && up > 0 ? [1.2, 0.2, 0.15] : [0.5, 0.1, 0.1], null, MODE.flat);
      box(ground, [x, 0.33, -4.55], [0.82, 0.62, 0.82], white, cobble);
      box(ground, [x, 0.66 + up * 0.35, -4.55], [0.2, 0.1 + up * 0.7, 0.2], [0.9, 0.78, 0.55], log);
      box(ground, [x, 0.73 + lift, -4.55], [0.86, 0.14, 0.86], white, planks);
      box(ground, [x, 1.15 + lift, -4.55], [0.7, 0.7, 0.7], white, slime);
      box(ground, [x, 1.85 + lift, -4.55], [0.7, 0.7, 0.7], white, tnt);
      // the copy
      const fly = span(cycle, 1.5 + i * 0.28, 2.3 + i * 0.28);
      if (fly > 0 && fly < 1) {
        const y = 2.4 + (0.7 - 2.4) * fly + Math.sin(fly * Math.PI) * 0.9;
        box(mul(move(x, y, -4.55 + (-6.3 + 4.55) * fly), rotY(fly * 5), rotX(fly * 3)), [0, 0, 0], [0.5, 0.5, 0.5], bright, tnt);
      }
    });
    // The chest at the back fills up
    box(ground, [-4.6, 0.3, -6.35], [2.3, 0.6, 0.7], white, planks);
    box(ground, [-4.6, 0.62, -6.35], [2.34, 0.06, 0.74], [0.5, 0.42, 0.34], log);
    const filled = Math.floor(time / 5) % 4;
    for (let n = 0; n < 3 + filled * 2; n++) box(ground, [-5.35 + (n % 6) * 0.3, 0.8 + Math.floor(n / 6) * 0.3, -6.35], [0.28, 0.28, 0.28], white, tnt);
  };

  /** The golden retriever. */
  const dog = (soft: Mesh, x: number, z: number, turn: number, time: number) => {
    const base = mul(move(x, 0, z), rotY(turn), size(1.35));
    const fur: V3 = [0.92, 0.66, 0.27], light: V3 = [0.98, 0.8, 0.5], dark: V3 = [0.72, 0.44, 0.16];
    engine.draw(soft, null, { model: mul(move(x, 0.025, z), rotY(turn), size(1.2, 1, 1.6)), mode: MODE.shadow, tint: [0.05, 0.12, 0.05, 0.42], blend: true });
    for (const lx of [-0.13, 0.13]) for (const lz of [-0.24, 0.24]) { box(base, [lx, 0.14, lz], [0.12, 0.28, 0.12], fur); box(base, [lx, 0.045, lz + 0.01], [0.15, 0.09, 0.15], light); }
    box(base, [0, 0.42, -0.05], [0.36, 0.34, 0.66], fur);
    box(base, [0, 0.33, -0.05], [0.38, 0.12, 0.62], light);
    box(base, [0, 0.45, 0.2], [0.42, 0.4, 0.26], light);
    box(base, [0, 0.42, 0.335], [0.44, 0.07, 0.03], [0.72, 0.15, 0.12]);
    const head = mul(base, move(0, 0.68, 0.36), rotZ(Math.sin(time * 0.8) * 0.12), rotX(-0.1));
    box(head, [0, 0, 0], [0.36, 0.33, 0.28], fur);
    box(head, [0, -0.07, 0.2], [0.2, 0.16, 0.2], light);
    box(head, [0, -0.01, 0.31], [0.1, 0.07, 0.03], [0.12, 0.09, 0.09]);
    box(head, [0, -0.15, 0.2], [0.14, 0.03, 0.14], [0.9, 0.45, 0.45]);
    for (const side of [-1, 1]) { box(head, [side * 0.105, 0.05, 0.145], [0.065, 0.065, 0.02], [0.08, 0.06, 0.05]); box(head, [side * 0.2, -0.04, -0.02], [0.07, 0.26, 0.15], dark); }
    // The tail is a long soft plume
    const tail = mul(base, move(0, 0.5, -0.38), rotY(Math.sin(time * 8) * 0.5), rotX(0.55));
    box(tail, [0, 0, -0.14], [0.11, 0.11, 0.3], fur);
    box(tail, [0, -0.04, -0.3], [0.15, 0.17, 0.2], light);
  };

  return (time: number, soft: Mesh) => {
    duper(time);
    dog(soft, 1.2, -0.45, -0.1, time);
  };
}

import { MODE, Shape, type Engine, type Mesh } from "./engine";
import { move, mul, rotX, rotY, rotZ, size, span, type Mat4, type V3 } from "./math";
import { paint } from "./minecraft";

/** The things that move in the block world: a redstone machine and some animals. */
export function createLife(engine: Engine) {
  const cube = engine.mesh(new Shape().box([-0.5, -0.5, -0.5], [0.5, 0.5, 0.5]));
  const texture = (kind: Parameters<typeof paint>[0]) => engine.texture(paint(kind), true);
  const stone = texture("stone"), planks = texture("planks"), cobble = texture("cobble"), lamp = texture("lamp"), wool = texture("wool"), log = texture("logSide");

  /** One box: `at` is its middle, `s` its size. */
  const box = (base: Mat4, at: V3, s: V3, color: V3, map: WebGLTexture | null = null, mode: number = MODE.lit) =>
    engine.draw(cube, map, { model: mul(base, move(...at), size(...s)), mode, tint: [color[0], color[1], color[2], 1] });
  const ground = move(0, 0, 0);
  const white: V3 = [1, 1, 1];

  /** A lever sends a signal down the wire; three pistons lift blocks and three lamps light up. */
  const redstone = (time: number) => {
    const cycle = time % 4.8;
    const on = cycle > 0.7 && cycle < 3.9;
    const pistons = [-3.5, -4.6, -5.7];
    box(ground, [-4.4, 0.015, -4.55], [4.4, 0.03, 3], [0.72, 0.72, 0.75], stone, MODE.flat);
    // Lever
    box(ground, [-2.55, 0.12, -3.45], [0.42, 0.22, 0.42], white, cobble);
    box(mul(move(-2.55, 0.2, -3.45), rotZ(on ? -0.65 : 0.65)), [0, 0.24, 0], [0.09, 0.46, 0.09], [0.85, 0.7, 0.5], planks);
    // Wire, lit bit by bit
    const dust = (x: number, z: number, along: number) => {
      const lit = on && (cycle - 0.7) * 7 > along;
      box(ground, [x, 0.045, z], [0.17, 0.03, 0.17], lit ? [1, 0.16, 0.1] : [0.36, 0.05, 0.04], null, MODE.flat);
    };
    for (let i = 0; i <= 16; i++) dust(-2.85 - i * 0.18, -3.45, i * 0.18);
    pistons.forEach((x, i) => {
      for (let n = 1; n <= 3; n++) dust(x, -3.45 - n * 0.2, -2.85 - x + n * 0.2);
      const start = 1.05 + i * 0.32;
      const up = span(cycle, start, start + 0.22) * (1 - span(cycle, 3.9 + i * 0.12, 4.15 + i * 0.12));
      box(ground, [x, 0.33, -4.55], [0.82, 0.62, 0.82], white, cobble);
      box(ground, [x, 0.66 + up * 0.35, -4.55], [0.2, 0.1 + up * 0.7, 0.2], [0.9, 0.78, 0.55], log);
      box(ground, [x, 0.73 + up * 0.72, -4.55], [0.86, 0.14, 0.86], white, planks);
      box(ground, [x, 1.1 + up * 0.72, -4.55], [0.6, 0.6, 0.6], [1.05, 1.05, 1.1], stone);
      const glows = on && cycle > start + 0.15;
      box(ground, [x, 0.22, -5.6], [0.46, 0.44, 0.46], white, cobble);
      box(ground, [x, 0.7, -5.6], [0.52, 0.52, 0.52], glows ? [1.2, 1.15, 1] : [0.42, 0.3, 0.22], lamp, MODE.flat);
    });
  };

  const sheep = (soft: Mesh, x: number, z: number, turn: number, time: number) => {
    const graze = span(Math.sin(time * 0.7 + x), 0.3, 0.8);
    const base = mul(move(x, 0, z), rotY(turn));
    engine.draw(soft, null, { model: mul(base, move(0, 0.025, 0), size(1.3, 1, 1.6)), mode: MODE.shadow, tint: [0.05, 0.12, 0.05, 0.4], blend: true });
    for (const lx of [-0.23, 0.23]) for (const lz of [-0.36, 0.36]) box(base, [lx, 0.2, lz], [0.2, 0.4, 0.2], [0.76, 0.62, 0.5]);
    box(base, [0, 0.66, 0], [0.78, 0.64, 1.12], white, wool);
    const head = mul(base, move(0, 0.82, 0.55), rotX(graze * 0.95));
    box(head, [0, 0.03, 0.2], [0.46, 0.46, 0.38], [0.82, 0.68, 0.56]);
    box(head, [0, 0.24, 0.14], [0.52, 0.16, 0.36], white, wool);
    for (const ex of [-0.12, 0.12]) box(head, [ex, 0.07, 0.395], [0.08, 0.08, 0.02], [0.12, 0.1, 0.1]);
    box(head, [0, -0.1, 0.4], [0.18, 0.08, 0.03], [0.86, 0.5, 0.5]);
  };

  const dog = (soft: Mesh, x: number, z: number, turn: number, time: number) => {
    const base = mul(move(x, 0, z), rotY(turn));
    const fur: V3 = [0.8, 0.55, 0.26], dark: V3 = [0.45, 0.27, 0.13];
    engine.draw(soft, null, { model: mul(base, move(0, 0.025, 0), size(0.8, 1, 1.15)), mode: MODE.shadow, tint: [0.05, 0.12, 0.05, 0.42], blend: true });
    for (const lx of [-0.13, 0.13]) for (const lz of [-0.24, 0.24]) box(base, [lx, 0.14, lz], [0.12, 0.28, 0.12], fur);
    box(base, [0, 0.41, -0.06], [0.36, 0.32, 0.62], fur);
    box(base, [0, 0.45, 0.2], [0.44, 0.42, 0.28], [0.86, 0.62, 0.32]);
    box(base, [0, 0.45, 0.345], [0.46, 0.1, 0.03], [0.16, 0.38, 0.86]);
    box(base, [0, 0.36, 0.346], [0.2, 0.09, 0.03], [0.16, 0.38, 0.86]);
    const head = mul(base, move(0, 0.68, 0.38), rotZ(Math.sin(time * 0.8) * 0.14), rotX(-0.12));
    box(head, [0, 0, 0], [0.38, 0.34, 0.28], fur);
    box(head, [0, -0.07, 0.2], [0.18, 0.16, 0.18], [0.97, 0.88, 0.7]);
    box(head, [0, -0.02, 0.3], [0.09, 0.07, 0.03], dark);
    for (const side of [-1, 1]) { box(head, [side * 0.1, 0.05, 0.145], [0.065, 0.065, 0.02], [0.1, 0.09, 0.09]); box(head, [side * 0.23, -0.01, -0.02], [0.08, 0.28, 0.16], dark); }
    box(mul(base, move(0, 0.5, -0.36), rotY(Math.sin(time * 9) * 0.55), rotX(0.7)), [0, 0, -0.18], [0.1, 0.1, 0.38], fur);
  };

  const hen = (soft: Mesh, x: number, z: number, turn: number, time: number) => {
    const peck = span(Math.sin(time * 2.3 + x * 5), 0.6, 0.95);
    const base = mul(move(x, 0, z), rotY(turn + Math.sin(time * 0.4 + z) * 0.4));
    engine.draw(soft, null, { model: mul(base, move(0, 0.025, 0), size(0.6)), mode: MODE.shadow, tint: [0.05, 0.12, 0.05, 0.35], blend: true });
    for (const lx of [-0.08, 0.08]) box(base, [lx, 0.09, 0], [0.04, 0.18, 0.04], [0.95, 0.66, 0.15]);
    box(base, [0, 0.31, -0.02], [0.32, 0.28, 0.4], white, wool);
    const head = mul(base, move(0, 0.38, 0.16), rotX(peck * 1.25));
    box(head, [0, 0.14, 0.04], [0.2, 0.28, 0.18], white, wool);
    box(head, [0, 0.16, 0.17], [0.13, 0.08, 0.1], [0.97, 0.68, 0.14]);
    box(head, [0, 0.32, 0.05], [0.06, 0.08, 0.12], [0.85, 0.16, 0.14]);
    for (const ex of [-0.101, 0.101]) box(head, [ex, 0.2, 0.08], [0.012, 0.05, 0.05], [0.08, 0.07, 0.07]);
  };

  return (time: number, soft: Mesh) => {
    redstone(time);
    dog(soft, 1.2, -0.45, -0.1, time);
    sheep(soft, 2.35, -3.3, -0.7, time);
    sheep(soft, 3.4, -4.4, 0.9, time + 3);
    sheep(soft, -3.9, -1.5, 1.0, time + 6);
    hen(soft, 2.35, 1.1, -0.6, time);
    hen(soft, 2.55, -0.2, 0.5, time + 1.7);
    hen(soft, -2.2, -2.3, 0.9, time + 3.1);
  };
}

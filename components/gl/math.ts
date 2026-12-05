export type V3 = [number, number, number];
export type Mat4 = number[];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const ease = (t: number) => t * t * (3 - 2 * t);
/** 0 to 1: how far `t` is between `from` and `to`, with a soft start and stop. */
export const span = (t: number, from: number, to: number) => ease(clamp((t - from) / (to - from)));

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export const identity = (): Mat4 => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

/** Multiplies matrices left to right (column-major, like WebGL). */
export function mul(...list: Mat4[]): Mat4 {
  return list.reduce((a, b) => {
    const out = new Array<number>(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return out;
  });
}

export const move = (x: number, y: number, z: number): Mat4 => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
export const size = (x: number, y = x, z = x): Mat4 => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
export const rotX = (a: number): Mat4 => [1, 0, 0, 0, 0, Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1];
export const rotY = (a: number): Mat4 => [Math.cos(a), 0, -Math.sin(a), 0, 0, 1, 0, 0, Math.sin(a), 0, Math.cos(a), 0, 0, 0, 0, 1];
export const rotZ = (a: number): Mat4 => [Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

export type Camera = { eye: V3; target: V3; tan: number; shiftX: number; shiftY: number };

export function viewProjection(cam: Camera, aspect: number): Mat4 {
  const z = norm(sub(cam.eye, cam.target));
  const x = norm(cross([0, 1, 0], z));
  const y = cross(z, x);
  const view: Mat4 = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, cam.eye), -dot(y, cam.eye), -dot(z, cam.eye), 1];
  const near = 0.1, far = 200;
  const projection: Mat4 = [1 / (cam.tan * aspect), 0, 0, 0, 0, 1 / cam.tan, 0, 0, -cam.shiftX, -cam.shiftY, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0];
  return mul(projection, view);
}

export const mixCamera = (a: Camera, b: Camera, t: number): Camera => ({
  eye: mix3(a.eye, b.eye, t), target: mix3(a.target, b.target, t),
  tan: mix(a.tan, b.tan, t), shiftX: mix(a.shiftX, b.shiftX, t), shiftY: mix(a.shiftY, b.shiftY, t),
});

/** Where a point ends up after a matrix. */
export const apply = (m: Mat4, p: V3): V3 => [0, 1, 2].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]) as V3;

"use client";

import { useEffect, useRef } from "react";

/**
 * A small 3D block world drawn with WebGL: smooth textures made in the browser,
 * soft shadows, water, clouds and one animated landmark for every stop.
 */
type V = [number, number, number];
type Tint = [number, number, number];
type Mat = "grass" | "side" | "dirt" | "wood" | "leaf" | "cheese" | "stone" | "water" | "plain";
type Mesh = Record<Mat, number[]>;

const MATS: Mat[] = ["grass", "side", "dirt", "wood", "leaf", "cheese", "stone", "water", "plain"];
const EYE = 3.7;
const RADIUS = 24;
/** Degrees the player turns for one step of `look` (see content/site.ts). */
export const TURN = 65;

const WHITE: Tint = [1, 1, 1];
const rgb = (hex: number): Tint => [(hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
const INK = rgb(0x0b3238), JADE = rgb(0x097c87), SKY = rgb(0x23ced9), SUN = rgb(0xf9d779), CORAL = rgb(0xfca47c), SAGE = rgb(0xa1cca6), PAPER = rgb(0xfffdf8);

const emptyMesh = () => Object.fromEntries(MATS.map((m) => [m, [] as number[]])) as Mesh;

/** One four-cornered face. `light` is the brightness of each corner. */
function quad(mesh: Mesh, mat: Mat, p: V[], tint: Tint, light: number[], uv: number[][] = [[0, 0], [1, 0], [1, 1], [0, 1]]) {
  for (const i of [0, 1, 2, 0, 2, 3]) mesh[mat].push(...p[i], ...uv[i], tint[0] * light[i], tint[1] * light[i], tint[2] * light[i]);
}

const flat = (k: number) => [k, k, k, k];

type Place = (u: number, y: number, v: number) => V;
const here: Place = (u, y, v) => [u, y, v];

/** A landmark's own coordinates: u = right, v = away from the player. */
function at(angle: number, distance: number): Place {
  const a = (angle * Math.PI) / 180;
  return (u, y, v) => [Math.sin(a) * distance + u * Math.cos(a) + v * Math.sin(a), y, Math.cos(a) * distance - u * Math.sin(a) + v * Math.cos(a)];
}

function box(mesh: Mesh, place: Place, a: V, b: V, mat: Mat, tint: Tint = WHITE, side: Mat = mat, glow = 0) {
  const [x0, y0, z0] = a;
  const [x1, y1, z1] = b;
  const f = (m: Mat, k: number, ...p: V[]) => quad(mesh, m, p.map((q) => place(...q)), tint, flat(Math.max(k, glow)));
  f(mat, 1.05, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]);
  f(side, 0.9, [x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0]);
  f(side, 0.72, [x1, y1, z1], [x0, y1, z1], [x0, y0, z1], [x1, y0, z1]);
  f(side, 0.8, [x0, y1, z1], [x0, y1, z0], [x0, y0, z0], [x0, y0, z1]);
  f(side, 0.8, [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [x1, y0, z0]);
  f(mat, 0.55, [x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]);
}

const POND = { x: Math.sin(0.56) * 13, z: Math.cos(0.56) * 13, r: 3.6 };
const wet = (x: number, z: number) => Math.hypot(x - POND.x, z - POND.z) < POND.r;
const LANDMARKS: [number, number][] = [[0, 12], [-65, 11], [65, 11], [-130, 11], [130, 11]];

function heightAt(x: number, z: number) {
  if (wet(x, z)) return -1;
  const d = Math.hypot(x, z);
  if (d < 8) return 0;
  for (const [angle, distance] of LANDMARKS) {
    const [lx, , lz] = at(angle, distance)(0, 0, 0);
    if (Math.hypot(x - lx, z - lz) < 5) return 0;
  }
  const wave = Math.sin(x * 0.33) + Math.cos(z * 0.29) + Math.sin((x - z) * 0.19) + 0.5;
  return Math.max(0, Math.round(wave * Math.min(1.9, (d - 8) / 5)));
}

function terrain(mesh: Mesh) {
  for (let x = -RADIUS; x <= RADIUS; x++) {
    for (let z = -RADIUS; z <= RADIUS; z++) {
      if (Math.hypot(x, z) > RADIUS) continue;
      const h = heightAt(x, z);
      const [a, b, c, d] = [x - 0.5, x + 0.5, z - 0.5, z + 0.5];
      // Corners next to a higher block get a soft shadow.
      const shade = (sx: number, sz: number) => (heightAt(x + sx, z) > h || heightAt(x, z + sz) > h || heightAt(x + sx, z + sz) > h ? 0.7 : 1);
      if (h < 0) {
        quad(mesh, "water", [[a, -0.25, c], [b, -0.25, c], [b, -0.25, d], [a, -0.25, d]], WHITE, flat(1));
      } else {
        quad(mesh, "grass", [[a, h, c], [b, h, c], [b, h, d], [a, h, d]], WHITE, [shade(-1, -1), shade(1, -1), shade(1, 1), shade(-1, 1)]);
      }
      const edges: [number, number, V, V, number][] = [[1, 0, [b, 0, c], [b, 0, d], 0.78], [-1, 0, [a, 0, d], [a, 0, c], 0.78], [0, 1, [b, 0, d], [a, 0, d], 0.68], [0, -1, [a, 0, c], [b, 0, c], 0.9]];
      for (const [dx, dz, p, q, k] of edges) {
        const low = heightAt(x + dx, z + dz);
        for (let y = low; y < h; y++) {
          quad(mesh, y === h - 1 ? "side" : "dirt", [[p[0], y + 1, p[2]], [q[0], y + 1, q[2]], [q[0], y, q[2]], [p[0], y, p[2]]], WHITE, [k, k, k * 0.85, k * 0.85]);
        }
      }
    }
  }
}

function scenery() {
  const mesh = emptyMesh();
  terrain(mesh);
  const trees = [[-34, 15], [-98, 13], [-160, 12], [158, 13], [97, 14], [18, 19], [-14, 18], [40, 20], [-52, 19], [180, 17]];
  for (const [angle, distance] of trees) {
    const [wx, , wz] = at(angle, distance)(0, 0, 0);
    const x = Math.round(wx), z = Math.round(wz), h = Math.max(0, heightAt(x, z));
    box(mesh, here, [x - 0.35, h, z - 0.35], [x + 0.35, h + 3.2, z + 0.35], "wood");
    box(mesh, here, [x - 1.5, h + 2.6, z - 1.5], [x + 1.5, h + 4, z + 1.5], "leaf");
    box(mesh, here, [x - 1, h + 4, z - 1], [x + 1, h + 5, z + 1], "leaf", [1.1, 1.1, 1.1]);
  }
  // Welcome: a cheese gate
  const gate = at(0, 12);
  for (const u of [-3, 2]) for (let y = 0; y < 5; y++) box(mesh, gate, [u, y, 0], [u + 1, y + 1, 1], "cheese");
  for (let u = -3; u < 3; u++) box(mesh, gate, [u, 5, 0], [u + 1, 6, 1], "cheese");
  // Gaming: stone towers with a target
  const game = at(-65, 11);
  for (const u of [-3.4, 2.4]) { for (let y = 0; y < 4; y++) box(mesh, game, [u, y, 0], [u + 1, y + 1, 1], "stone"); box(mesh, game, [u + 0.3, 4, 0.3], [u + 0.7, 4.4, 0.7], "wood"); }
  [[1.5, PAPER], [1.1, CORAL], [0.7, PAPER], [0.3, CORAL]].forEach(([r, color], i) => {
    const s = r as number;
    box(mesh, game, [-s, 2.2 - s, 0.4 - i * 0.06], [s, 2.2 + s, 0.6], "plain", color as Tint);
  });
  box(mesh, game, [-0.15, 0, 0.45], [0.15, 0.8, 0.75], "wood");
  // 3D printing: an open-frame printer on a stone table
  const print = at(65, 11);
  box(mesh, print, [-2.4, 0, -1], [2.4, 0.8, 1.6], "stone");
  box(mesh, print, [-1.9, 0.8, -0.6], [1.9, 1, 1.2], "plain", INK);
  for (const u of [-2.2, 1.95]) box(mesh, print, [u, 0.8, 0.8], [u + 0.25, 4.6, 1.05], "plain", PAPER);
  box(mesh, print, [-2.2, 4.4, 0.8], [2.2, 4.65, 1.05], "plain", PAPER);
  // Tech: a giant laptop
  const tech = at(-130, 11);
  box(mesh, tech, [-2.8, 0, -1.8], [2.8, 0.35, 0.8], "plain", rgb(0xc3cfcd));
  for (let r = 0; r < 3; r++) for (let k = 0; k < 10; k++) box(mesh, tech, [-2.4 + k * 0.49, 0.35, -1.1 + r * 0.5], [-2.0 + k * 0.49, 0.45, -0.75 + r * 0.5], "plain", INK);
  box(mesh, tech, [-2.8, 0.35, 0.8], [2.8, 4.2, 1.1], "plain", INK);
  // YouTube: a big screen on two legs
  const video = at(130, 11);
  for (const u of [-1.9, 1.6]) box(mesh, video, [u, 0, 0.4], [u + 0.3, 1.2, 0.7], "wood");
  box(mesh, video, [-3, 1.2, 0.3], [3, 4.8, 0.8], "plain", INK);
  box(mesh, video, [-2.75, 1.45, 0.22], [2.75, 4.55, 0.3], "plain", CORAL, "plain", 1);
  return mesh;
}

/** Everything that moves, rebuilt every frame. */
function moving(t: number) {
  const mesh = emptyMesh();
  // Floating, spinning cheese above each landmark
  LANDMARKS.forEach(([angle, distance], i) => {
    const centre = at(angle, distance)(0, (i === 0 ? 7.1 : 6) + Math.sin(t * 2 + i) * 0.25, 0.5);
    const c = Math.cos(t * 1.4 + i), s = Math.sin(t * 1.4 + i);
    box(mesh, (u, y, v) => [centre[0] + u * c + v * s, centre[1] + y, centre[2] - u * s + v * c], [-0.55, -0.45, -0.16], [0.55, 0.45, 0.16], "cheese", [1.1, 1.1, 1.1]);
  });
  // Torches
  const game = at(-65, 11);
  for (const u of [-3.4, 2.4]) {
    const f = Math.sin(t * 13 + u) * 0.07;
    box(mesh, game, [u + 0.28 - f, 4.4, 0.28], [u + 0.72 + f, 4.9 + f * 2, 0.72], "plain", CORAL, "plain", 1.1);
  }
  // The printer builds a vase, layer by layer
  const print = at(65, 11);
  const layers = Math.floor((t * 3) % 22);
  for (let i = 0; i <= layers; i++) {
    const w = 0.55 + Math.sin(i / 3.2) * 0.3;
    box(mesh, print, [-w, 1 + i * 0.12, 0.2 - w], [w, 1.1 + i * 0.12, 0.2 + w], "plain", i % 2 ? SUN : CORAL);
  }
  const head = Math.sin(t * 5) * 0.8, top = 1.15 + layers * 0.12;
  box(mesh, print, [-2.1, top + 0.45, 0.8], [2.1, top + 0.6, 0.95], "plain", PAPER);
  box(mesh, print, [head - 0.3, top + 0.2, -0.05], [head + 0.3, top + 0.75, 0.95], "plain", JADE);
  box(mesh, print, [head - 0.08, top, 0.12], [head + 0.08, top + 0.2, 0.28], "plain", SUN);
  // Code scrolling over the giant laptop
  const tech = at(-130, 11);
  for (let i = 0; i < 9; i++) {
    const y = 0.7 + ((i * 0.37 + t * 0.5) % 3.25);
    const u = -2.4 + (i % 3) * 0.35;
    box(mesh, tech, [u, y, 0.74], [u + 1 + ((i * 7) % 5) * 0.5, y + 0.14, 0.8], "plain", [SKY, SUN, SAGE][i % 3], "plain", 1.1);
  }
  // Play button
  const video = at(130, 11);
  const k = 1 + Math.sin(t * 3) * 0.08;
  quad(mesh, "plain", [video(-0.7 * k, 3 + 0.85 * k, 0.18), video(1 * k, 3, 0.18), video(-0.7 * k, 3 - 0.85 * k, 0.18), video(-0.7 * k, 3 - 0.85 * k, 0.18)], PAPER, flat(1.1));
  // Clouds
  for (let i = 0; i < 9; i++) {
    const [x, , z] = at(i * 41 + t * 0.9, 27 + (i % 3) * 4)(0, 0, 0);
    const y = 11 + (i % 4) * 1.6;
    box(mesh, here, [x - 2.4, y, z - 1.4], [x + 2.4, y + 0.8, z + 1.4], "plain", PAPER, "plain", 1);
    box(mesh, here, [x - 1.2, y + 0.8, z - 0.9], [x + 1.5, y + 1.5, z + 0.9], "plain", PAPER, "plain", 1);
  }
  // Square sun
  box(mesh, at(35, 38), [-2.2, 17, 0], [2.2, 21.4, 0.2], "plain", SUN, "plain", 1.15);
  // Sparks drifting upwards
  for (let i = 0; i < 40; i++) {
    const [x, , z] = at(i * 67, 5 + (i % 9))(0, 0, 0);
    const y = 0.3 + ((i * 0.53 + t * (0.25 + (i % 3) * 0.1)) % 4.5);
    box(mesh, here, [x - 0.035, y, z - 0.035], [x + 0.035, y + 0.07, z + 0.035], "plain", i % 2 ? SUN : PAPER, "plain", 1.2);
  }
  return mesh;
}

/** Paints one smooth, seamlessly repeating texture. */
function texture(mat: Mat) {
  const S = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const g = canvas.getContext("2d")!;
  let seed = mat.length * 97 + mat.charCodeAt(0);
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const fill = (color: string) => { g.fillStyle = color; g.fillRect(0, 0, S, S); };
  /** Draws a shape and its wrapped copies so the edges join up. */
  const wrap = (draw: (x: number, y: number) => void) => {
    const x = random() * S, y = random() * S;
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) draw(x + dx, y + dy);
  };
  const blobs = (colors: string[], count: number, min: number, max: number) => {
    for (let i = 0; i < count; i++) {
      const color = colors[i % colors.length], r = min + random() * (max - min);
      wrap((x, y) => {
        const soft = g.createRadialGradient(x, y, 0, x, y, r);
        soft.addColorStop(0, color);
        soft.addColorStop(1, `${color.slice(0, 7)}00`);
        g.fillStyle = soft;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      });
    }
  };
  const strokes = (color: string, count: number, length: number, width: number) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = "round";
    for (let i = 0; i < count; i++) {
      const lean = (random() - 0.5) * length * 0.6;
      wrap((x, y) => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean * 0.3, y - length * 0.6, x + lean, y - length); g.stroke(); });
    }
  };
  const dirt = () => { fill("#c47c5c"); blobs(["#a9604acc", "#e09a74cc"], 90, 12, 40); blobs(["#8d4f3dee", "#efb592ee"], 70, 3, 8); };
  if (mat === "grass") { fill("#8fc48f"); blobs(["#6fb07ecc", "#bfe0aacc"], 90, 14, 50); strokes("#5e9f6e99", 260, 13, 2.5); strokes("#d3edbb99", 160, 10, 2); }
  if (mat === "dirt") dirt();
  if (mat === "side") {
    dirt();
    g.fillStyle = "#8fc48f";
    g.beginPath(); g.moveTo(0, 0); g.lineTo(S, 0); g.lineTo(S, 58);
    for (let x = S; x > 0; x -= 32) g.quadraticCurveTo(x - 16, 58 + ((x / 32) % 2 ? 44 : 12), x - 32, 58);
    g.fill();
  }
  if (mat === "wood") { fill("#8c5a46"); for (let x = 8; x < S; x += 26) { g.fillStyle = "#6c4134aa"; g.fillRect(x + random() * 8, 0, 5 + random() * 6, S); } blobs(["#b07a5c88", "#5b352b88"], 40, 10, 30); }
  if (mat === "leaf") { fill("#0c6f78"); blobs(["#097c87ee", "#064f58ee"], 80, 12, 34); for (let i = 0; i < 170; i++) { const color = ["#1f9a95", "#52b5a0", "#0a666e"][i % 3]; const turn = random() * 6.3; wrap((x, y) => { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, 12, 6, turn, 0, 6.3); g.fill(); }); } }
  if (mat === "cheese") {
    fill("#f9d779"); blobs(["#ffe9a6cc", "#eec35ccc"], 40, 20, 60);
    for (const [x, y, r] of [[62, 70, 30], [184, 52, 15], [170, 168, 38], [66, 190, 18], [124, 122, 9], [226, 108, 10]]) {
      g.fillStyle = "#d99a3f"; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill();
      g.fillStyle = "#eab354"; g.beginPath(); g.arc(x + r * 0.12, y + r * 0.16, r * 0.8, 0, 6.3); g.fill();
    }
    g.strokeStyle = "#e0ad45"; g.lineWidth = 8; g.strokeRect(0, 0, S, S);
  }
  if (mat === "stone") { fill("#8fa4a6"); blobs(["#6f878acc", "#b4c6c4cc"], 90, 14, 44); g.strokeStyle = "#5b7376aa"; g.lineWidth = 7; for (let y = 0; y < S; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); for (let x = (y / 64) % 2 ? 0 : 64; x < S; x += 128) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); } } }
  if (mat === "water") { fill("#1fb7c9"); blobs(["#52e0e6aa", "#0f8fa8aa"], 60, 20, 56); strokes("#d8ffffaa", 30, 5, 3); }
  if (mat === "plain") { fill("#ffffff"); blobs(["#eef3f3aa"], 20, 30, 80); }
  return canvas;
}

const VERTEX = `
attribute vec3 position; attribute vec2 uv; attribute vec3 color;
uniform vec2 turn; uniform vec2 lens; uniform float eye; uniform float time; uniform float water;
varying vec2 vUv; varying vec3 vColor; varying float vFar;
void main() {
  vec3 p = position;
  p.y += water * (sin(p.x * 1.7 + time * 1.8) + cos(p.z * 1.5 + time * 1.3)) * 0.045;
  vec3 v = vec3(p.x * turn.x - p.z * turn.y, p.y - eye, p.x * turn.y + p.z * turn.x);
  gl_Position = vec4(v.x * lens.x, v.y * lens.y + v.z * 0.2, v.z * 1.004 - 0.4, v.z);
  vUv = uv + water * vec2(time * 0.04, time * 0.025);
  vColor = color;
  vFar = length(v.xz);
}`;

const FRAGMENT = `
precision mediump float;
uniform sampler2D map;
varying vec2 vUv; varying vec3 vColor; varying float vFar;
void main() {
  vec3 c = texture2D(map, vUv).rgb * vColor;
  float fog = smoothstep(15.0, 44.0, vFar) * 0.85;
  gl_FragColor = vec4(mix(c, vec3(0.80, 0.95, 0.93), fog), 1.0);
}`;

function start(canvas: HTMLCanvasElement, view: () => { yaw: number; width: number; height: number; active: boolean }) {
  const gl = canvas.getContext("webgl", { antialias: true });
  if (!gl) return () => {};
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);

  const anisotropy = gl.getExtension("EXT_texture_filter_anisotropic");
  const textures = MATS.map((mat) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, texture(mat));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (anisotropy) gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return t;
  });

  const upload = (mesh: Mesh, buffers: WebGLBuffer[], usage: number) => MATS.map((mat, i) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh[mat]), usage);
    return mesh[mat].length / 8;
  });
  const fixed = MATS.map(() => gl.createBuffer()!);
  const live = MATS.map(() => gl.createBuffer()!);
  const fixedCount = upload(scenery(), fixed, gl.STATIC_DRAW);

  const attributes = (["position", "uv", "color"] as const).map((name) => gl.getAttribLocation(program, name));
  attributes.forEach((a) => gl.enableVertexAttribArray(a));
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const [turn, lens, eye, time, water] = ["turn", "lens", "eye", "time", "water"].map(uniform);

  const draw = (buffers: WebGLBuffer[], counts: number[]) => MATS.forEach((mat, i) => {
    if (!counts[i]) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]);
    gl.vertexAttribPointer(attributes[0], 3, gl.FLOAT, false, 32, 0);
    gl.vertexAttribPointer(attributes[1], 2, gl.FLOAT, false, 32, 12);
    gl.vertexAttribPointer(attributes[2], 3, gl.FLOAT, false, 32, 20);
    gl.bindTexture(gl.TEXTURE_2D, textures[i]);
    gl.uniform1f(water, mat === "water" ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, counts[i]);
  });

  let frame = 0;
  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    const { yaw, width, height, active } = view();
    if (!active || width < 2 || height < 2) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(width * ratio), h = Math.round(height * ratio);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const t = now / 1000;
    const angle = ((yaw + Math.sin(t * 0.7) * 0.8) * Math.PI) / 180;
    const focal = focalLength(width, height);
    gl.uniform2f(turn, Math.cos(angle), Math.sin(angle));
    gl.uniform2f(lens, (2 * focal) / width, (2 * focal) / height);
    gl.uniform1f(eye, EYE + Math.sin(t * 1.6) * 0.04);
    gl.uniform1f(time, t);
    draw(fixed, fixedCount);
    draw(live, upload(moving(t), live, gl.DYNAMIC_DRAW));
  };
  frame = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(frame);
}

export const focalLength = (width: number, height: number) => Math.max(width, height) * 0.6;

export function GameWorld(props: { yaw: number; width: number; height: number; active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef(props);
  latest.current = props;
  useEffect(() => (canvas.current ? start(canvas.current, () => latest.current) : undefined), []);
  return <canvas ref={canvas} aria-hidden className="sky absolute inset-0 h-full w-full" />;
}

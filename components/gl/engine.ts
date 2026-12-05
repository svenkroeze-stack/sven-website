import { cross, identity, norm, sub, type Mat4, type V3 } from "./math";

/** A very small WebGL renderer: textured triangles, one sun, soft fog. */
export type UV = [number, number];
export type Mesh = { buffer: WebGLBuffer; count: number; lines: boolean };

export const MODE = { lit: 0, flat: 1, water: 2, portal: 3, shadow: 4, metal: 5, sky: 6, veil: 7 } as const;

export const hex = (v: number): V3 => [(v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
export const WHITE: V3 = [1, 1, 1];
const UNIT: UV[] = [[0, 1], [1, 1], [1, 0], [0, 0]];

/** Collects triangles before they are sent to the graphics card. */
export class Shape {
  data: number[] = [];

  vertex(p: V3, n: V3, uv: UV, c: V3) {
    this.data.push(p[0], p[1], p[2], n[0], n[1], n[2], uv[0], uv[1], c[0], c[1], c[2]);
  }

  /** Four corners, going bottom left, bottom right, top right, top left. */
  quad(p: V3[], color: V3 | V3[] = WHITE, uv: UV[] = UNIT, normal?: V3) {
    const n = normal ?? norm(cross(sub(p[1], p[0]), sub(p[3], p[0])));
    const colors = (typeof color[0] === "number" ? [color, color, color, color] : color) as V3[];
    for (const i of [0, 1, 2, 0, 2, 3]) this.vertex(p[i], n, uv[i], colors[i]);
    return this;
  }

  box(a: V3, b: V3, color: V3 = WHITE) {
    const [x0, y0, z0] = a, [x1, y1, z1] = b;
    this.quad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], color);
    this.quad([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], color);
    this.quad([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], color);
    this.quad([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], color);
    this.quad([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], color);
    this.quad([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], color);
    return this;
  }
}

const VERTEX = `
attribute vec3 position; attribute vec3 normal; attribute vec2 uv; attribute vec3 color;
uniform mat4 viewProjection; uniform mat4 model; uniform mediump float time; uniform mediump int mode;
varying vec2 vUv; varying vec3 vColor; varying vec3 vNormal; varying vec3 vWorld; varying vec3 vLocal;
void main() {
  vec4 w = model * vec4(position, 1.0);
  if (mode == 2) w.y += (sin(w.x * 1.9 + time * 1.6) + cos(w.z * 1.7 + time * 1.2)) * 0.025 - 0.12;
  vUv = uv; vColor = color; vWorld = w.xyz; vLocal = position;
  vNormal = mat3(model[0].xyz, model[1].xyz, model[2].xyz) * normal;
  if (mode >= 6) { gl_Position = vec4(position.xy, mode == 6 ? 0.9999 : 0.0, 1.0); return; }
  gl_Position = viewProjection * w;
}`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D map; uniform vec3 eye; uniform mediump float time; uniform mediump int mode;
uniform vec4 tint; uniform vec3 fogColor; uniform vec2 fogRange; uniform float clip; uniform vec3 skyTop; uniform float horizon;
varying vec2 vUv; varying vec3 vColor; varying vec3 vNormal; varying vec3 vWorld; varying vec3 vLocal;
void main() {
  if (mode == 6) {
    float h = clamp((vUv.y - horizon) * 1.5, 0.0, 1.0);
    gl_FragColor = vec4(mix(fogColor, skyTop, pow(h, 0.7)), 1.0); return;
  }
  if (mode == 7) {
    vec2 p = vUv - 0.5; float r = length(p); float a = atan(p.y, p.x);
    float s = sin(a * 3.0 + r * 22.0 - time * 5.0) * 0.5 + sin(a * 7.0 - r * 35.0 + time * 3.0) * 0.5;
    vec3 c = mix(vec3(0.17, 0.02, 0.33), vec3(0.66, 0.27, 0.96), 0.5 + s * 0.4);
    gl_FragColor = vec4(c, tint.a); return;
  }
  if (vLocal.y > clip) discard;
  if (mode == 3) {
    vec2 p = vec2(vWorld.x, vWorld.y) * 1.7;
    float s = sin(p.x * 2.1 + sin(p.y * 1.7 + time * 1.9) * 1.6) + sin(p.y * 2.6 - time * 2.3 + sin(p.x * 1.3 + time) * 1.9);
    vec3 c = mix(vec3(0.22, 0.04, 0.42), vec3(0.72, 0.32, 0.98), 0.5 + s * 0.26);
    gl_FragColor = vec4(c, 0.9); return;
  }
  if (mode == 4) {
    float d = length(vUv - 0.5) * 2.0;
    gl_FragColor = vec4(tint.rgb, tint.a * pow(clamp(1.0 - d, 0.0, 1.0), 1.6)); return;
  }
  vec4 t = texture2D(map, mode == 2 ? vUv + vec2(time * 0.03, time * 0.02) : vUv);
  if (t.a < 0.4) discard;
  vec3 c = t.rgb * vColor * tint.rgb;
  vec3 n = normalize(vNormal);
  vec3 sun = normalize(vec3(-0.45, 0.8, 0.55));
  if (mode == 0) c *= 0.62 + 0.46 * max(dot(n, sun), 0.0) + 0.08 * n.y;
  if (mode == 5) {
    vec3 v = normalize(eye - vWorld);
    vec3 r = reflect(-v, n);
    float shine = pow(max(dot(r, sun), 0.0), 24.0);
    c *= 0.66 + 0.26 * max(dot(n, sun), 0.0) + 0.16 * smoothstep(-0.3, 0.9, r.y) + 0.08 * sin(r.x * 3.0);
    c += shine * 0.35;
  }
  float fog = smoothstep(fogRange.x, fogRange.y, length(vWorld.xz - eye.xz));
  gl_FragColor = vec4(mix(c, fogColor, fog), tint.a);
}`;

export type DrawOptions = { model?: Mat4; mode?: number; tint?: [number, number, number, number]; clip?: number; blend?: boolean };

export function createEngine(gl: WebGLRenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as [number, string][]) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(program));
  gl.useProgram(program);

  const attributes = ([["position", 3, 0], ["normal", 3, 12], ["uv", 2, 24], ["color", 3, 32]] as [string, number, number][])
    .map(([name, count, offset]) => ({ at: gl.getAttribLocation(program, name), count, offset }));
  attributes.forEach((a) => gl.enableVertexAttribArray(a.at));
  const cache: Record<string, WebGLUniformLocation | null> = {};
  const u = (name: string) => (cache[name] ??= gl.getUniformLocation(program, name));
  const anisotropy = gl.getExtension("EXT_texture_filter_anisotropic");

  const mesh = (shape: Shape, lines = false, old?: Mesh): Mesh => {
    const buffer = old?.buffer ?? gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(shape.data), gl.STATIC_DRAW);
    return { buffer, count: shape.data.length / 11, lines };
  };

  /** `pixel` keeps block textures crisp; sizes must be powers of two. */
  const texture = (source: TexImageSource, pixel = false, repeat = true) => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, pixel ? gl.NEAREST_MIPMAP_LINEAR : gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, pixel ? gl.NEAREST : gl.LINEAR);
    if (!repeat) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
    if (anisotropy && !pixel) gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return t;
  };

  const update = (t: WebGLTexture, source: TexImageSource) => {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
  };

  const white = document.createElement("canvas");
  white.width = white.height = 4;
  const w = white.getContext("2d")!;
  w.fillStyle = "#fff";
  w.fillRect(0, 0, 4, 4);
  const blank = texture(white);

  /** An off-screen picture, used for the game running on the laptop's screen. */
  const target = () => {
    const color = gl.createTexture()!, depth = gl.createRenderbuffer()!, frame = gl.createFramebuffer()!;
    let width = 0, height = 0;
    const resize = (nw: number, nh: number) => {
      if (nw === width && nh === height) return;
      width = nw; height = nh;
      gl.bindTexture(gl.TEXTURE_2D, color);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, width, height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    };
    return { texture: color, resize, bind: () => { gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.viewport(0, 0, width, height); } };
  };

  const begin = (o: { viewProjection: Mat4; eye: V3; time: number; fog: V3; range: [number, number] }) => {
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(o.fog[0], o.fog[1], o.fog[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(u("viewProjection"), false, o.viewProjection);
    gl.uniform3fv(u("eye"), o.eye);
    gl.uniform1f(u("time"), o.time % 600);
    gl.uniform3fv(u("fogColor"), o.fog);
    gl.uniform2fv(u("fogRange"), o.range);
  };

  const draw = (m: Mesh, map: WebGLTexture | null, o: DrawOptions = {}) => {
    if (!m.count) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, m.buffer);
    attributes.forEach((a) => gl.vertexAttribPointer(a.at, a.count, gl.FLOAT, false, 44, a.offset));
    gl.bindTexture(gl.TEXTURE_2D, map ?? blank);
    gl.uniformMatrix4fv(u("model"), false, o.model ?? identity());
    gl.uniform1i(u("mode"), o.mode ?? MODE.lit);
    gl.uniform4fv(u("tint"), o.tint ?? [1, 1, 1, 1]);
    gl.uniform1f(u("clip"), o.clip ?? 10000);
    if (o.blend) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); }
    gl.drawArrays(m.lines ? gl.LINES : gl.TRIANGLES, 0, m.count);
    if (o.blend) { gl.disable(gl.BLEND); gl.depthMask(true); }
  };

  const screen = mesh(new Shape().quad([[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]], WHITE, [[0, 0], [1, 0], [1, 1], [0, 1]]));
  const sky = (top: V3, horizon: number) => {
    gl.uniform3fv(u("skyTop"), top);
    gl.uniform1f(u("horizon"), horizon);
    draw(screen, null, { mode: MODE.sky });
  };
  /** The purple swirl that covers the view while going through the portal. */
  const veil = (alpha: number) => {
    gl.disable(gl.DEPTH_TEST);
    draw(screen, null, { mode: MODE.veil, tint: [1, 1, 1, alpha], blend: true });
    gl.enable(gl.DEPTH_TEST);
  };

  return { gl, mesh, texture, update, target, begin, draw, sky, veil };
}

export type Engine = ReturnType<typeof createEngine>;

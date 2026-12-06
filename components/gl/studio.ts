import { ai } from "@/content/site";
import { MODE, Shape, WHITE, hex, type Engine, type UV } from "./engine";
import { apply, clamp, move, mul, norm, rotX, rotY, rotZ, size, span, type Mat4, type V3 } from "./math";

/** The bright studio: the MacBook, and the AI, 3D modelling, 3D printing and YouTube scenes. */
export const PAPER = hex(0xe9e9ee);
export const SKY = hex(0xffffff);
export const LID = { width: 3.3, height: 2.0625, middle: 1.16 };

type P2 = [number, number];

/** A flat shape with thickness: the outline is drawn in x/y and pushed from z0 to z1. */
function slab(s: Shape, outline: P2[], z0: number, z1: number, color: V3, map: (p: P2) => UV = () => [0.01, 0.01]) {
  const cx = outline.reduce((a, p) => a + p[0], 0) / outline.length, cy = outline.reduce((a, p) => a + p[1], 0) / outline.length;
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length];
    const n = norm([q[1] - p[1], p[0] - q[0], 0]);
    s.vertex([cx, cy, z1], [0, 0, 1], map([cx, cy]), color); s.vertex([p[0], p[1], z1], [0, 0, 1], map(p), color); s.vertex([q[0], q[1], z1], [0, 0, 1], map(q), color);
    s.vertex([cx, cy, z0], [0, 0, -1], map([cx, cy]), color); s.vertex([q[0], q[1], z0], [0, 0, -1], map(q), color); s.vertex([p[0], p[1], z0], [0, 0, -1], map(p), color);
    s.quad([[p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [p[0], p[1], z1]], color, [[0.01, 0.01], [0.01, 0.01], [0.01, 0.01], [0.01, 0.01]], n);
  });
  return s;
}

function rounded(x0: number, y0: number, x1: number, y1: number, r: number): P2[] {
  const out: P2[] = [];
  const corners: [number, number, number][] = [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]];
  for (const [x, y, start] of corners) for (let i = 0; i <= 6; i++) { const a = ((start + i * 15) * Math.PI) / 180; out.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  return out;
}

const canvasOf = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")!] as const; };

export function createStudio(engine: Engine) {
  const { mesh } = engine;
  const plane = mesh(new Shape().quad([[-0.5, -0.5, 0], [0.5, -0.5, 0], [0.5, 0.5, 0], [-0.5, 0.5, 0]]));
  const flipped = mesh(new Shape().quad([[-0.5, -0.5, 0], [0.5, -0.5, 0], [0.5, 0.5, 0], [-0.5, 0.5, 0]], WHITE, [[0, 0], [1, 0], [1, 1], [0, 1]]));
  const cube = mesh(new Shape().box([-0.5, -0.5, -0.5], [0.5, 0.5, 0.5]));
  const soft = mesh(new Shape().quad([[-0.5, 0, 0.5], [0.5, 0, 0.5], [0.5, 0, -0.5], [-0.5, 0, -0.5]]));

  const block = (at: Mat4, dims: V3, color: V3, mode: number = MODE.lit) => engine.draw(cube, null, { model: mul(at, size(...dims)), mode, tint: [color[0], color[1], color[2], 1] });
  const shadow = (x: number, z: number, w: number, d: number, strength = 0.28, y = 0.004) => engine.draw(soft, null, { model: mul(move(x, y, z), size(w, 1, d)), mode: MODE.shadow, tint: [0.08, 0.08, 0.14, strength], blend: true });

  // ---------- MacBook ----------
  const silver = hex(0xd6d8dd), black = hex(0x0a0a0c);
  const base = mesh(slab(new Shape(), rounded(-1.75, -1.17, 1.75, 1.17, 0.14), 0, 0.12, silver));
  const shell = mesh(slab(new Shape(), rounded(-1.75, 0, 1.75, 2.32, 0.14), -0.065, 0, silver));
  const bezel = mesh(slab(new Shape(), rounded(-1.72, 0.035, 1.72, 2.29, 0.11), 0, 0.004, black));
  const notch = mesh(slab(new Shape(), rounded(-0.2, 2.11, 0.2, 2.2, 0.035), 0.006, 0.009, black));
  const well = new Shape().box([-1.52, 0.12, -0.99], [1.52, 0.123, 0.18], hex(0xc2c4ca));
  const keys = new Shape();
  for (let row = 0; row < 5; row++) {
    const count = row === 4 ? 10 : 14;
    for (let i = 0; i < count; i++) {
      const unit = 2.96 / 14;
      let x = -1.48 + i * unit, w = unit;
      if (row === 4) { x = -1.48 + (i < 4 ? i * unit : i === 4 ? 4 * unit : (i + 4) * unit); w = i === 4 ? unit * 5 : unit; }
      keys.box([x + 0.022, 0.12, -0.95 + row * 0.22], [x + w - 0.022, 0.14, -0.795 + row * 0.22], hex(0x2b2d33));
    }
  }
  const deck = mesh(well), keyboard = mesh(keys);
  const pad = mesh(slab(new Shape(), rounded(-0.65, -1.02, 0.65, -0.34, 0.05), 0.121, 0.123, hex(0xcbcdd2)));
  const [logoCanvas, l] = canvasOf(256, 256);
  l.fillStyle = "#f6c445"; l.beginPath(); l.moveTo(36, 62); l.lineTo(222, 36); l.quadraticCurveTo(236, 120, 224, 212); l.lineTo(34, 224); l.quadraticCurveTo(46, 140, 36, 62); l.fill();
  l.fillStyle = "#d99a1e"; for (const [x, y, r] of [[92, 104, 24], [174, 90, 14], [162, 160, 21], [80, 180, 11]]) { l.beginPath(); l.arc(x, y, r, 0, 7); l.fill(); }
  const logo = engine.texture(logoCanvas, false, false);

  /** `lid` is the hinge angle: 1.5708 is closed, -0.14 is open. */
  const laptopParts = (at: Mat4, lid: number) => ({ hinge: mul(at, move(0, 0.13, -1.15), rotX(lid)) });
  const laptop = (at: Mat4, lid: number, screen: WebGLTexture | null, power: number) => {
    const flat = mul(at, rotX(-Math.PI / 2));
    engine.draw(base, null, { model: flat, mode: MODE.metal });
    engine.draw(deck, null, { model: at, mode: MODE.metal });
    engine.draw(keyboard, null, { model: at });
    engine.draw(pad, null, { model: flat, mode: MODE.metal });
    const { hinge } = laptopParts(at, lid);
    engine.draw(shell, null, { model: hinge, mode: MODE.metal });
    engine.draw(bezel, null, { model: hinge, mode: MODE.flat });
    engine.draw(flipped, screen, { model: mul(hinge, move(0, LID.middle, 0.006), size(LID.width, LID.height, 1)), mode: MODE.flat, tint: [power, power, power, 1] });
    engine.draw(notch, null, { model: hinge, mode: MODE.flat });
    engine.draw(plane, logo, { model: mul(hinge, move(0, 1.16, -0.069), rotY(Math.PI), size(0.5)), mode: MODE.flat });
  };
  /** Centre of the screen and the direction it faces, for flying the camera into it. */
  const screenSpot = (at: Mat4, lid: number) => {
    const { hinge } = laptopParts(at, lid);
    const middle = apply(hinge, [0, LID.middle, 0.006]), front = apply(hinge, [0, LID.middle, 1.006]);
    return { middle, normal: norm([front[0] - middle[0], front[1] - middle[1], front[2] - middle[2]]) };
  };
  const cable = (portX: number, z: number, plugged: number) => {
    const x = portX + (1 - plugged) * 9;
    block(move(x + 0.12, 0.065, z), [0.24, 0.09, 0.17], hex(0xf4f4f6));
    block(move(x + 0.26, 0.065, z), [0.06, 0.06, 0.1], hex(0xd0d2d8));
    block(move(x + 6.28, 0.05, z), [12, 0.045, 0.045], hex(0xf4f4f6));
    if (plugged >= 1) block(move(x + 0.14, 0.113, z), [0.04, 0.012, 0.04], hex(0x5ee27a), MODE.flat);
  };

  // ---------- AI chat ----------
  const [chat, c] = canvasOf(1024, 1024);
  const chatTexture = engine.texture(chat, false, false);
  const panel = mesh(new Shape().quad([[-1.5, -1.2, 0], [1.5, -1.2, 0], [1.5, 1.2, 0], [-1.5, 1.2, 0]], WHITE, [[0, 0.8], [1, 0.8], [1, 0], [0, 0]]));
  const panelBack = mesh(slab(new Shape(), rounded(-1.54, -1.24, 1.54, 1.24, 0.1), -0.07, -0.004, hex(0xdcdde2)));
  let drawn = "";
  const box = (x: number, y: number, w: number, h: number, r: number, color: string) => { c.fillStyle = color; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.fill(); };
  /** The questions appear one after another, each typed and then answered with placeholder lines. */
  const EACH = 1.1;
  const paintChat = (age: number) => {
    const turn = Math.min(ai.prompts.length - 1, Math.floor(age / EACH));
    const within = age - turn * EACH;
    const typed = Math.floor(clamp(within / 0.55) * ai.prompts[turn].length);
    const sent = within > 0.65;
    const lines = Math.floor(clamp((within - 0.7) / 0.35) * 2);
    const key = `${turn} ${typed} ${sent} ${lines}`;
    if (key === drawn) return;
    drawn = key;
    const font = 'Inter, ui-sans-serif, system-ui, sans-serif';
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, 1024, 1024);
    c.fillStyle = "#f4f4f6"; c.fillRect(0, 0, 1024, 108);
    c.fillStyle = "#1d1d1f"; c.font = `700 46px ${font}`; c.textBaseline = "middle"; c.textAlign = "center"; c.fillText(ai.name, 512, 56);
    c.textAlign = "left";
    c.font = `500 36px ${font}`;
    ai.prompts.forEach((prompt, i) => {
      if (i > turn || (i === turn && !sent)) return;
      const y = 128 + i * 140;
      const w = Math.min(880, c.measureText(prompt).width + 60);
      box(984 - w, y, w, 68, 28, "#1d1d1f");
      c.fillStyle = "#fff"; c.fillText(prompt, 1014 - w, y + 35, w - 60);
      const shown = i < turn ? 2 : lines;
      for (let n = 0; n < shown; n++) box(52, y + 80 + n * 26, [640 - i * 40, 430 + i * 55][n], 14, 7, "#dcdde4");
    });
    box(40, 704, 944, 88, 44, "#f4f4f6");
    c.fillStyle = sent ? "#9a9aa2" : "#1d1d1f";
    c.fillText(sent ? "Ask anything" : `${ai.prompts[turn].slice(0, typed)}|`, 84, 749, 790);
    box(902, 718, 62, 60, 30, typed > 0 && !sent ? "#1d1d1f" : "#d4d4da");
    engine.update(chatTexture, chat);
  };
  const chatPanel = (at: Mat4, age: number) => {
    paintChat(age);
    engine.draw(panelBack, null, { model: at, mode: MODE.metal });
    engine.draw(panel, chatTexture, { model: at, mode: MODE.flat });
  };

  // ---------- 3D modelling and printing ----------
  const [skinCanvas, k] = canvasOf(256, 256);
  k.fillStyle = "#f7c94b"; k.fillRect(0, 0, 256, 256);
  k.fillStyle = "#dc9d25"; for (const [x, y, r] of [[70, 190, 22], [150, 150, 30], [205, 205, 16], [190, 90, 18], [105, 225, 11], [40, 235, 8]]) { k.beginPath(); k.arc(x, y, r, 0, 7); k.fill(); }
  const cheeseTexture = engine.texture(skinCanvas, false, false);
  const outline: P2[] = [[-0.85, 0], [0.85, 0], [0.85, 1.0], [-0.85, 0.34]];
  const wedge = mesh(slab(new Shape(), outline, -0.45, 0.45, WHITE, ([x, y]) => [(x + 0.9) / 1.8, 1 - y / 1.1]));
  const gridShape = new Shape();
  const grid = (a: V3, b: V3, color: V3) => { for (const p of [a, b]) gridShape.vertex(p, [0, 1, 0], [0.5, 0.5], color); };
  for (let i = -8; i <= 8; i++) {
    const g = hex(0xc9cad2);
    grid([i * 0.35, 0, -2.8], [i * 0.35, 0, 2.8], i === 0 ? hex(0x4fb34a) : g);
    grid([-2.8, 0, i * 0.35], [2.8, 0, i * 0.35], i === 0 ? hex(0xe2515c) : g);
  }
  const floorGrid = mesh(gridShape, true);

  // The editing window: a dark workspace with a viewport, an outliner, properties and a timeline
  const [uiCanvas, ui] = canvasOf(1024, 1024);
  const font = "Inter, ui-sans-serif, system-ui, sans-serif";
  const text = (value: string, x: number, y: number, size: number, color: string, weight = 500, align: CanvasTextAlign = "left") => { ui.font = `${weight} ${size}px ${font}`; ui.fillStyle = color; ui.textAlign = align; ui.textBaseline = "middle"; ui.fillText(value, x, y); };
  const round = (x: number, y: number, w: number, h: number, r: number, color: string) => { ui.fillStyle = color; ui.beginPath(); ui.roundRect(x, y, w, h, r); ui.fill(); };
  {
    ui.fillStyle = "#232428"; ui.fillRect(0, 0, 1024, 640);
    ui.fillStyle = "#2e2f34"; ui.fillRect(0, 0, 1024, 38);
    ["Layout", "Modelling", "Sculpting", "UV Editing", "Texture Paint", "Shading", "Animation"].forEach((name, i) => {
      const x = 14 + i * 104;
      if (i === 1) round(x - 6, 6, 98, 27, 6, "#45464d");
      text(name, x + 43, 20, 13, i === 1 ? "#ffffff" : "#a3a4ac", i === 1 ? 600 : 500, "center");
    });
    // viewport
    const view = ui.createLinearGradient(0, 38, 0, 576);
    view.addColorStop(0, "#4a4f5a"); view.addColorStop(0.62, "#363a43"); view.addColorStop(1, "#2a2d34");
    ui.fillStyle = view; ui.fillRect(44, 38, 772, 538);
    ui.fillStyle = "#2a2b30"; ui.fillRect(44, 38, 772, 24);
    text("Object Mode", 58, 50, 12, "#d9dae0", 600); text("View", 148, 50, 12, "#a3a4ac"); text("Select", 196, 50, 12, "#a3a4ac"); text("Add", 252, 50, 12, "#a3a4ac"); text("Object", 292, 50, 12, "#a3a4ac");
    text("User Perspective", 60, 84, 13, "#e8e9ee", 600); text("(1) Collection | Minecraft model", 60, 102, 12, "#a9abb4");
    // tool strip
    ui.fillStyle = "#2a2b30"; ui.fillRect(0, 38, 44, 538);
    for (let i = 0; i < 9; i++) { round(8, 52 + i * 42, 28, 28, 6, i === 1 ? "#4a7bd6" : "#3a3b41"); ui.strokeStyle = "#d9dae0"; ui.lineWidth = 1.6; ui.strokeRect(17, 61 + i * 42, 10, 10); }
    // navigation gizmo
    ui.beginPath(); ui.arc(768, 108, 30, 0, 7); ui.fillStyle = "rgba(255,255,255,0.07)"; ui.fill();
    for (const [dx, dy, c] of [[22, 0, "#e2515c"], [0, -22, "#7bc24a"], [-12, 14, "#4d86e8"]] as [number, number, string][]) { ui.strokeStyle = c; ui.lineWidth = 3; ui.beginPath(); ui.moveTo(768, 108); ui.lineTo(768 + dx, 108 + dy); ui.stroke(); ui.fillStyle = c; ui.beginPath(); ui.arc(768 + dx, 108 + dy, 6, 0, 7); ui.fill(); }
    // outliner
    ui.fillStyle = "#2a2b30"; ui.fillRect(816, 38, 208, 538);
    text("Scene Collection", 830, 56, 13, "#e8e9ee", 600);
    const rows: [string, number, string][] = [["Collection", 0, "#c9cad2"], ["Sven", 1, "#f4a742"], ["Head", 2, "#8f9099"], ["Body", 2, "#8f9099"], ["Arms", 2, "#8f9099"], ["Legs", 2, "#8f9099"], ["Netherite armor", 1, "#6d7be0"], ["Sword", 1, "#6d7be0"], ["Camera", 1, "#5fb0c9"], ["Sun light", 1, "#e6c653"]];
    rows.forEach(([name, depth, color], i) => {
      const y = 86 + i * 25;
      if (i === 1) round(822, y - 11, 196, 22, 4, "#3c4f78");
      round(836 + depth * 16, y - 5, 10, 10, 2, color); text(name, 854 + depth * 16, y, 12.5, "#d9dae0");
    });
    text("Properties", 830, 356, 13, "#e8e9ee", 600);
    ["Location", "Rotation", "Scale"].forEach((name, i) => {
      text(name, 830, 388 + i * 62, 11.5, "#a9abb4", 600);
      [["X", "#e2515c"], ["Y", "#7bc24a"], ["Z", "#4d86e8"]].forEach(([axis, c], j) => {
        round(830, 400 + i * 62 + j * 17 - 7, 182, 15, 4, "#3a3b41"); round(830, 400 + i * 62 + j * 17 - 7, 4, 15, 2, c);
        text(axis, 844, 400 + i * 62 + j * 17, 10.5, "#a9abb4"); text(i === 2 ? "1.000" : i === 1 ? "0°" : "0 m", 1004, 400 + i * 62 + j * 17, 11, "#e8e9ee", 500, "right");
      });
    });
    // timeline
    ui.fillStyle = "#2a2b30"; ui.fillRect(0, 576, 1024, 64);
    ui.fillStyle = "#34353b"; ui.fillRect(44, 590, 972, 22);
    for (let i = 0; i <= 12; i++) { text(String(i * 20), 60 + i * 76, 601, 10.5, "#a3a4ac", 500, "center"); }
    for (const x of [60, 212, 364, 516, 744]) { ui.fillStyle = "#f4a742"; ui.save(); ui.translate(x, 626); ui.rotate(0.785); ui.fillRect(-5, -5, 10, 10); ui.restore(); }
    ui.fillStyle = "#4a7bd6"; ui.fillRect(398, 586, 2, 54); round(390, 580, 18, 14, 3, "#4a7bd6");
    text("Playback", 12, 601, 11.5, "#a3a4ac", 600);
  }
  const uiTexture = engine.texture(uiCanvas, false, false);
  const uiPlane = mesh(new Shape().quad([[-1.6, -1, 0], [1.6, -1, 0], [1.6, 1, 0], [-1.6, 1, 0]], WHITE, [[0, 0.625], [1, 0.625], [1, 0], [0, 0]]));
  const uiFrame = mesh(slab(new Shape(), rounded(-1.66, -1.06, 1.66, 1.06, 0.09), -0.09, -0.004, hex(0x15161a)));

  /** `model` draws the character wherever the window asks for him. */
  const modelling = (x: number, y: number, z: number, scale: number, age: number, spin: number, model: (at: Mat4, wire: number, grown: number) => void) => {
    const frame = mul(move(x, y, z), size(scale));
    shadow(x, z, 3.8 * scale, 1.5 * scale, 0.22, 0.008);
    engine.draw(uiFrame, null, { model: frame, mode: MODE.metal });
    engine.draw(uiPlane, uiTexture, { model: frame, mode: MODE.flat });
    // The floor is a real grid in front of the window, so the model stands on it
    const stage = mul(frame, move(-0.27, -0.62, 0.55));
    block(mul(stage, move(0, -0.004, 0.0)), [1.46, 0.006, 1.46], hex(0x2f3239), MODE.flat);
    engine.draw(floorGrid, null, { model: mul(stage, size(0.26)), mode: MODE.flat });
    const grown = span(age, 1.0, 2.2);
    const wire = clamp(age / 1.0) * (grown > 0.98 ? 0.5 + Math.sin(spin * 2.5) * 0.12 : 1);
    model(mul(stage, move(0, 0.004, -0.05), rotY(-0.6 + Math.sin(spin * 0.5) * 0.4), size(0.7)), wire, grown);
    if (grown >= 1) {
      const centre = mul(stage, move(0.48, 0.55, 0.15));
      const arrows: [V3, V3][] = [[[1, 0, 0], hex(0xe2515c)], [[0, 1, 0], hex(0x7bc24a)], [[0, 0, 1], hex(0x4d86e8)]];
      for (const [d, color] of arrows) {
        block(mul(centre, move(d[0] * 0.15, d[1] * 0.15, d[2] * 0.15)), [0.014 + d[0] * 0.3, 0.014 + d[1] * 0.3, 0.014 + d[2] * 0.3], color, MODE.flat);
        block(mul(centre, move(d[0] * 0.33, d[1] * 0.33, d[2] * 0.33), rotY(0.78), rotZ(0.78)), [0.05, 0.05, 0.05], color, MODE.flat);
      }
    }
  };

  const printer = (x: number, z: number, age: number, t: number) => {
    const frame = hex(0xcfd1d7), dark = hex(0x26272c);
    shadow(x, z, 4, 2.6, 0.3);
    block(move(x, 0.17, z), [2.7, 0.34, 1.5], dark);
    block(move(x, 0.36, z), [2.74, 0.05, 1.54], frame, MODE.metal);
    block(move(x + 0.95, 0.2, z + 0.76), [0.5, 0.2, 0.02], hex(0x7fe0a0), MODE.flat);
    block(move(x, 0.5, z + 0.1), [2.0, 0.07, 1.25], hex(0x3a3b42), MODE.metal);
    for (const side of [-1.3, 1.3]) block(move(x + side, 1.52, z - 0.45), [0.17, 2.32, 0.17], frame, MODE.metal);
    block(move(x, 2.72, z - 0.45), [2.77, 0.17, 0.17], frame, MODE.metal);
    const done = clamp(age / 5.5);
    const height = done * 0.9;
    const model = mul(move(x, 0.535, z + 0.1), size(0.9));
    engine.draw(wedge, cheeseTexture, { model, clip: Math.max(0.02, done * 1.0) });
    const level = 0.535 + height + 0.17;
    const head = x + Math.sin(t * 4.2) * 0.62 * (done < 1 ? 1 : 0) + (done < 1 ? 0 : 0.85);
    block(move(x, level + 0.2, z - 0.33), [2.55, 0.12, 0.1], frame, MODE.metal);
    block(move(head, level + 0.18, z - 0.02), [0.36, 0.4, 0.46], dark);
    block(move(head, level + 0.2, z + 0.22), [0.28, 0.24, 0.02], frame, MODE.metal);
    block(move(head, level - 0.075, z + 0.1), [0.07, 0.11, 0.07], hex(0xc89b4a), MODE.metal);
    if (done < 1) block(move(head, level - 0.15, z + 0.1), [0.035, 0.035, 0.035], hex(0xffd75e), MODE.flat);
    // The AMS: a rail on top that holds four spools in different colours
    block(move(x, 2.865, z - 0.45), [2.2, 0.1, 0.3], dark);
    [0xf6c445, 0xff7a1a, 0xf1f1f3, 0x2d9cdb].forEach((color, i) => {
      const sx = x - 0.78 + i * 0.52, cy = 3.14;
      for (const turn of [0, 0.7854]) block(mul(move(sx, cy, z - 0.45), rotX(turn)), [0.17, 0.54, 0.54], hex(color));
      block(move(sx, cy, z - 0.45), [0.3, 0.14, 0.14], dark);
    });
    block(move(x + 0.7, 2.99, z - 0.1), [0.025, 0.025, 0.7], hex(0x2a2b30), MODE.flat);
  };

  // ---------- YouTube ----------
  const tri = mesh(slab(new Shape(), [[-0.2, -0.27], [0.28, 0], [-0.2, 0.27]], 0, 0.02, WHITE));
  const disc = mesh(slab(new Shape(), rounded(-0.5, -0.36, 0.5, 0.36, 0.2), 0, 0.01, WHITE));
  const frameBox = mesh(slab(new Shape(), rounded(-1.78, -1.06, 1.78, 1.06, 0.1), -0.09, 0, hex(0x141519)));
  const video = (at: Mat4, picture: WebGLTexture, t: number) => {
    engine.draw(frameBox, null, { model: at, mode: MODE.metal });
    engine.draw(flipped, picture, { model: mul(at, move(0, 0, 0.004), size(3.4, 1.9125, 1)), mode: MODE.flat, tint: [0.82, 0.82, 0.86, 1] });
    const pulse = 1 + Math.sin(t * 2.4) * 0.04;
    engine.draw(disc, null, { model: mul(at, move(0, 0.05, 0.02), size(0.82 * pulse)), mode: MODE.flat, tint: [0.05, 0.05, 0.07, 0.78], blend: true });
    engine.draw(tri, null, { model: mul(at, move(0, 0.05, 0.04), size(0.62 * pulse)), mode: MODE.flat });
    const k = (t * 0.07) % 1;
    block(mul(at, move(0, -0.83, 0.02)), [3.1, 0.035, 0.005], hex(0x8b8c94), MODE.flat);
    block(mul(at, move(-1.55 + k * 1.55, -0.83, 0.026)), [k * 3.1, 0.036, 0.005], WHITE, MODE.flat);
    block(mul(at, move(-1.55 + k * 3.1, -0.83, 0.03)), [0.09, 0.09, 0.02], WHITE, MODE.flat);
  };

  return { laptop, screenSpot, cable, shadow, chatPanel, modelling, printer, video };
}

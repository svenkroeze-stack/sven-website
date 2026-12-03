// Regenerates the placeholder artwork. Optional: needs `sharp` (installed alongside Next.js).
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const W = 800, H = 600;
const iso = (cx, cy, s, h, c = ["#8fbcff", "#2f6bff", "#173a99"]) =>
  `<g stroke="#bcd6ff" stroke-opacity=".3" stroke-linejoin="round"><path d="M${cx} ${cy - s * 0.58}l${s} ${s * 0.58}-${s} ${s * 0.58}-${s}-${s * 0.58}z" fill="${c[0]}"/><path d="M${cx - s} ${cy}l${s} ${s * 0.58}v${h}l-${s}-${s * 0.58}z" fill="${c[1]}"/><path d="M${cx + s} ${cy}l-${s} ${s * 0.58}v${h}l${s}-${s * 0.58}z" fill="${c[2]}"/></g>`;
const dim = ["#1d2a4d", "#131c36", "#0c1225"];

const wrap = (body, gx = 400, gy = 250, [vx, vy, vw, vh] = [0, 0, W, H]) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" width="${vw}" height="${vh}"><defs><radialGradient id="g" cx="${gx / W}" cy="${gy / H}" r=".65"><stop offset="0" stop-color="#2f6bff" stop-opacity=".38"/><stop offset="1" stop-color="#2f6bff" stop-opacity="0"/></radialGradient><pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#8aa8ff" stroke-opacity=".08"/></pattern></defs><rect x="-300" y="0" width="1400" height="${H}" fill="#0a0e1a"/><rect x="-300" y="0" width="1400" height="${H}" fill="url(#p)"/><rect x="-300" y="0" width="1400" height="${H}" fill="url(#g)"/>${body}</svg>`;

const line = (d, o = 1, w = 4, c = "#5b93ff") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`;
const box = (x, y, w, h, r = 14, fill = "#0f1629", so = 0.3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="#8fb4ff" stroke-opacity="${so}"/>`;
const dot = (x, y, r = 7, c = "#9cc6ff") => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${c}" opacity=".15"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;

// Interests
const WIDE = [-250, 40, 1300, 460]; // framing for the double-width interest cards
const gaming = wrap(
  line("M80 400H240V300H400V200H560V280H720", 0.9, 6) + line("M240 400V470H520V380H640", 0.35, 6) +
  [[80, 400], [240, 300], [400, 200], [560, 280], [720, 280], [640, 380]].map(([x, y]) => dot(x, y, 9)).join("") +
  iso(400, 175, 55, 60) + iso(150, 190, 38, 42, dim) + iso(660, 130, 30, 34, dim) + line("M720 280H900V190H1100", 0.3) + line("M80 400H-60V230H-260", 0.3) + dot(900, 190) + dot(-60, 230), 400, 250, WIDE);
const tech = wrap(
  [260, 330, 400, 470, 540].map((x) => line(`M${x} 170V80`, 0.5) + line(`M${x} 390V480`, 0.5)).join("") +
  [210, 280, 350].map((y) => line(`M250 ${y}H130`, 0.5) + line(`M550 ${y}H670`, 0.5)).join("") +
  box(250, 140, 300, 280, 28) + box(315, 195, 170, 170, 18, "#2f6bff", 0.8) + iso(400, 262, 40, 36));
const printing = wrap(
  box(150, 450, 500, 26, 8, "#16213f") +
  Array.from({ length: 13 }, (_, i) => { const w = 250 - Math.abs(i - 4) * 14; return `<rect x="${400 - w / 2}" y="${430 - i * 17}" width="${w}" height="13" rx="6.5" fill="hsl(220 100% ${42 + i * 3}%)"/>`; }).join("") +
  line("M130 140H670", 0.35, 10) + box(360, 112, 80, 60, 10, "#1b2850", 0.6) + `<path d="M385 172h30l-15 28z" fill="#9cc6ff"/>` + dot(400, 216, 5));
const design = wrap(
  [30, 80, 130, 175].map((r) => `<ellipse cx="400" cy="250" rx="${r}" ry="175" fill="none" stroke="#6c9dff" stroke-opacity=".5" stroke-width="2"/><ellipse cx="400" cy="250" rx="175" ry="${r}" fill="none" stroke="#6c9dff" stroke-opacity=".28" stroke-width="2"/>`).join("") +
  line("M110 420C220 120 560 480 690 150", 1, 5, "#cfe0ff") + line("M110 420L180 232M690 150L624 340", 0.6, 2, "#cfe0ff") + [[110, 420], [690, 150], [180, 232], [624, 340]].map(([x, y]) => dot(x, y, 8)).join(""), 400, 250, WIDE);
const code = wrap(
  box(130, 80, 540, 380, 24) + [170, 196, 222].map((x) => `<circle cx="${x}" cy="118" r="7" fill="#3a4d7d"/>`).join("") + line("M130 150H670", 0.2, 1) +
  [[170, 90, 1], [200, 220, 0], [200, 150, 2], [230, 260, 0], [230, 120, 1], [200, 190, 2], [170, 70, 1]].map(([x, w, k], i) => `<rect x="${x}" y="${178 + i * 38}" width="${w}" height="12" rx="6" fill="${["#33456f", "#2f6bff", "#9cc6ff"][k]}"/>`).join("") +
  `<rect x="252" y="402" width="4" height="22" fill="#fff"/>` + iso(0, 220, 55, 60, dim) + iso(830, 290, 42, 46), 400, 250, WIDE);
const content = wrap(
  box(110, 90, 460, 300, 22) + `<circle cx="340" cy="240" r="62" fill="#2f6bff"/><path d="M322 208l52 32-52 32z" fill="#fff"/>` +
  box(590, 90, 100, 300, 18) + [125, 165, 205, 245, 285, 325].map((y, i) => `<rect x="608" y="${y}" width="${i % 2 ? 46 : 64}" height="10" rx="5" fill="#3a5290"/>`).join("") +
  box(110, 412, 580, 56, 16) + line("M140 440H520", 1, 6) + line("M520 440H660", 0.2, 6) + dot(520, 440, 9));

// Projects
const heights = [[3, 2, 1, 1], [2, 2, 1, 0], [1, 1, 0, 0], [1, 0, 0, 0]];
let island = "";
heights.forEach((row, y) => row.forEach((h, x) => { for (let z = 0; z <= h; z++) island += iso(400 + (x - y) * 72, 270 + (x + y) * 42 - z * 78, 72, 78, z === h ? undefined : dim); }));
const mc = wrap(`<g transform="translate(400 310) scale(.82) translate(-400 -300)">${island}</g>`);
const graphics = wrap(
  `<g transform="rotate(-8 400 300)">${box(150, 130, 420, 260, 22, "#0e1528")}</g><g transform="rotate(5 420 320)">${box(220, 190, 430, 270, 22, "#121b33", 0.5)}${iso(335, 285, 58, 62)}<rect x="430" y="270" width="170" height="22" rx="11" fill="#eef1f8"/><rect x="430" y="308" width="120" height="22" rx="11" fill="#2f6bff"/><rect x="250" y="410" width="130" height="14" rx="7" fill="#3a5290"/></g>`);
const print3d = wrap(
  line("M120 440L400 560L680 440L400 320Z", 0.4, 3) +
  Array.from({ length: 22 }, (_, i) => { const rx = 105 + Math.sin(i / 3.4) * 48; return `<ellipse cx="400" cy="${440 - i * 13}" rx="${rx}" ry="${rx * 0.34}" fill="#0d1630" stroke="hsl(218 100% ${48 + i * 1.8}%)" stroke-width="6"/>`; }).join(""), 400, 300);
const web = wrap(
  box(110, 110, 580, 380, 22) + line("M110 165H690", 0.2, 1) + box(260, 127, 280, 22, 11, "#182342", 0.1) +
  `<rect x="150" y="205" width="260" height="30" rx="8" fill="#eef1f8"/><rect x="150" y="250" width="200" height="30" rx="8" fill="#eef1f8"/><rect x="150" y="305" width="230" height="10" rx="5" fill="#44588c"/><rect x="150" y="340" width="110" height="36" rx="18" fill="#2f6bff"/>` +
  iso(550, 245, 70, 76) + box(150, 405, 160, 60) + box(320, 405, 160, 60) + box(490, 405, 160, 60));
const experiments = wrap(
  [220, 160, 100].map((r, i) => `<ellipse cx="400" cy="300" rx="${r}" ry="${r * 0.4}" fill="none" stroke="#6c9dff" stroke-opacity="${0.25 + i * 0.2}" stroke-width="3" transform="rotate(${-25 + i * 38} 400 300)"/>`).join("") +
  iso(400, 270, 62, 68) + iso(205, 190, 24, 26) + iso(610, 405, 30, 32) + dot(580, 165, 8) + dot(235, 420, 6), 400, 300);

const files = {
  interests: { gaming, tech, printing, design, code, content },
  projects: { minecraft: mc, graphics, printing: print3d, code: web, experiments },
};
for (const [dir, set] of Object.entries(files))
  for (const [name, svg] of Object.entries(set)) writeFileSync(`public/images/${dir}/${name}.svg`, svg);

// Favicon, touch icon and social share image
const block = `<path d="M16 2 29 9.5 16 17 3 9.5Z" fill="#9cc6ff"/><path d="M3 9.5 16 17v13L3 22.5Z" fill="#2f6bff"/><path d="M29 9.5 16 17v13l13-7.5Z" fill="#1a43b0"/>`;
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${block}</svg>`;
writeFileSync("app/icon.svg", icon);
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><rect width="180" height="180" fill="#05060a"/><g transform="translate(26 26) scale(4)">${block}</g></svg>`)).png().toFile("app/apple-icon.png");
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><radialGradient id="g" cx=".8" cy=".35" r=".6"><stop offset="0" stop-color="#2f6bff" stop-opacity=".5"/><stop offset="1" stop-color="#2f6bff" stop-opacity="0"/></radialGradient></defs><rect width="1200" height="630" fill="#05060a"/><rect width="1200" height="630" fill="url(#g)"/><g transform="translate(830 170) scale(9)">${block}</g><text x="90" y="320" font-family="Inter Display, Inter, sans-serif" font-weight="700" font-size="92" letter-spacing="-4" fill="#fff">Hey, I'm Sven.</text><text x="94" y="390" font-family="Inter, sans-serif" font-size="30" fill="#9aa4bb">Technology, gaming and creative projects</text></svg>`)).png().toFile("app/opengraph-image.png");
console.log("Artwork written.");

// Rebuilds the favicon, touch icon and share image from the cheese logo. Optional.
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const cheese = `<path d="M9 14 55 8q3 20 1 44L38 54a6 6 0 0 0-12 1L8 56Q11 36 9 14Z" fill="#F9D779" stroke="#0B3238" stroke-width="3.5" stroke-linejoin="round"/><circle cx="23" cy="26" r="6" fill="#FCA47C" stroke="#0B3238" stroke-width="3"/><circle cx="43" cy="22" r="3.5" fill="#FCA47C" stroke="#0B3238" stroke-width="3"/><circle cx="41" cy="39" r="5" fill="#FCA47C" stroke="#0B3238" stroke-width="3"/>`;
const svg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`);

writeFileSync("app/icon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${cheese}</svg>`);
await sharp(svg(180, 180, `<rect width="180" height="180" fill="#23CED9"/><g transform="translate(26 26) scale(2)">${cheese}</g>`)).png().toFile("app/apple-icon.png");
const skin = await sharp("public/images/skin.png").resize({ height: 540 }).toBuffer();
await sharp(svg(1200, 630, `<rect width="1200" height="630" fill="#23CED9"/><g transform="translate(80 90) scale(2.2)">${cheese}</g><text x="84" y="400" font-family="Archivo Black" font-size="84" fill="#0B3238">Hey, I'm Sven.</text><text x="88" y="470" font-family="DM Sans" font-size="32" fill="#0B3238">Gaming, tech, 3D printing and YouTube</text>`))
  .composite([{ input: skin, left: 840, top: 60 }]).png().toFile("app/opengraph-image.png");
console.log("Brand images written.");

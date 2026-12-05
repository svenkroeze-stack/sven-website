// Rebuilds the favicon and touch icon from the cheese logo. Optional.
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const cheese = `<path d="M9 14 55 8q3 20 1 44L38 54a6 6 0 0 0-12 1L8 56Q11 36 9 14Z" fill="#F6C445"/><circle cx="23" cy="26" r="6" fill="#D99A1E"/><circle cx="43" cy="22" r="3.5" fill="#D99A1E"/><circle cx="41" cy="39" r="5" fill="#D99A1E"/>`;
const svg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`);

writeFileSync("app/icon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${cheese}</svg>`);
await sharp(svg(180, 180, `<rect width="180" height="180" fill="#ffffff"/><g transform="translate(26 26) scale(2)">${cheese}</g>`)).png().toFile("app/apple-icon.png");
console.log("Brand images written.");

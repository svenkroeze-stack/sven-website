/** Everything you'll want to edit lives here. Nothing shows up on the site until it has real content. */

export const site = {
  name: "Sven",
  title: "Sven | Gaming, tech, 3D printing and YouTube",
  description: "Sven is a student who plays Minecraft on a MacBook, prints on a Bambu Lab, makes things and puts them online.",
  url: "https://vibe-site.svenkroeze.workers.dev",
  locale: "en_US",
};

export const hero = {
  heading: "Hey, I'm Sven.",
  subtitle: "Exploring technology, creating things and turning ideas into reality.",
  button: "Explore my world",
  /** Click the skin to cycle through these. */
  bubbles: ["Hi!", "I play on a MacBook.", "Low FPS, still playing."],
  skin: { src: "/images/skin.png", alt: "Sven's Minecraft skin", width: 305, height: 579 },
};

export type Stop = {
  /** Where the camera looks: negative is left, positive is right. */
  look: number;
  title: string;
  text: string;
  /** Optional photo, e.g. "/images/printer.jpg" (put the file in public/images). */
  photo?: { src: string; alt: string };
};

/** The world inside the laptop, in the order the camera visits it. */
export const world: { welcome: Stop; stops: Stop[] } = {
  welcome: { look: 0, title: "You're in.", text: "Keep scrolling to look around." },
  stops: [
    { look: -1, title: "Gaming", text: "Minecraft, on a MacBook. The FPS is low. I play anyway." },
    { look: 1, title: "3D printing", text: "Designing things and printing them on a Bambu Lab." },
    { look: -2, title: "Tech and AI", text: "A MacBook, AI tools, some code and a lot of trying things out." },
    { look: 2, title: "YouTube", text: "Making videos, plus the graphics that go with them." },
  ],
};

export const about = {
  heading: "A student who likes building things.",
  text: "If something looks interesting, I want to try it myself and see where it goes. Some ideas work. The others teach me what to do next time.",
};

/** Add real projects here. The section appears as soon as there is at least one. */
export const projects: { title: string; text: string; image: string; alt: string; href?: string }[] = [];

/** Paste a full URL into `href`. Links without one stay hidden. */
export const socials = [
  { label: "YouTube", href: "" },
  { label: "Discord", href: "" },
  { label: "Instagram", href: "" },
];

/** Everything you'll want to edit lives here. Nothing shows up on the site until it has real content. */

export const site = {
  name: "Sven",
  title: "Sven | Minecraft, AI, 3D modelling, 3D printing and YouTube",
  description: "Sven is a student who plays Minecraft on a MacBook, builds with AI, models in 3D, prints on a Bambu Lab and makes videos.",
  url: "https://vibe-site.svenkroeze.workers.dev",
  locale: "en_US",
};

export const hero = {
  /** Read by search engines and screen readers; the first screen only shows the character. */
  heading: "Hey, I'm Sven.",
};

export type Card = {
  title: string;
  text: string;
  /** Optional photo, e.g. "/images/printer.jpg" (put the file in public/images). */
  photo?: { src: string; alt: string };
};

/** The chat shown in the AI scene. Up to four `prompts` get typed one after another. */
export const ai = {
  name: "Claude",
  prompts: ["Help me build my website", "Why does my code crash?", "Help me fix my redstone door", "Help me study for my test"],
};

/** The text next to each part of the story. */
export const story: Record<"minecraft" | "portal" | "ai" | "modelling" | "printing" | "youtube", Card> = {
  minecraft: { title: "Minecraft", text: "Survival, PvP and redstone, all on a MacBook. The FPS is low. I play anyway." },
  portal: { title: "Through the portal", text: "Next stop: the things I make outside the game." },
  ai: { title: "AI with Claude", text: "I use Claude to build websites, work on code, get help with Minecraft redstone and with school work." },
  modelling: { title: "3D modelling", text: "Making models and graphics in Blender." },
  printing: { title: "3D printing", text: "Then the models become real on a Bambu Lab printer." },
  youtube: { title: "YouTube", text: "Making videos, plus the graphics that go with them." },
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

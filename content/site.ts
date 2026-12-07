/** Everything you'll want to edit lives here. Nothing shows up on the site until it has real content. */

export const site = {
  name: "Sven",
  title: "Sven | Minecraft, AI, 3D modelling and YouTube",
  description: "Sven is a student who plays Minecraft on a MacBook, builds with AI, edits 3D Minecraft models in Blender and wants to start an economics channel on YouTube.",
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
  modelling: { title: "3D modelling", text: "I edit 3D Minecraft models in Blender for my YouTube videos." },
  printing: { title: "3D printing", text: "I don't own a printer yet. My dream is a Bambu Lab A1 with an AMS, so I can print my models in colour." },
  youtube: { title: "YouTube", text: "My dream is an economics channel. So far my MacBook and AI limits have held me back, but I'm getting there." },
};

export const about = {
  heading: "A student who likes building things.",
  text: "If something looks interesting, I want to try it myself and see where it goes. Some ideas work. The others teach me what to do next time.",
};

/**
 * Featured work for the card carousel. Put images in public/images and add one entry per image, for example:
 * { image: "/images/creeper-render.png", alt: "Render of my creeper model", title: "Creeper model", description: "Made in Blender", badge: "Model" }
 * The section stays hidden until there is at least one.
 */
export const showcase: { image: string; alt: string; title: string; description?: string; badge?: string }[] = [];

/**
 * Folders that group the rest of your work. Each folder shows its first three items.
 * { id: "1", image: "/images/skin-pack.png", title: "Skin pack" }
 */
export const archive: { title: string; projects: { id: string; image: string; title: string; href?: string }[] }[] = [
  { title: "Minecraft models", projects: [] },
  { title: "3D prints", projects: [] },
];

/** Add real projects here. The section appears as soon as there is at least one. */
export const projects: { title: string; text: string; image: string; alt: string; href?: string }[] = [];

/** Discord has no public link to a username, so it is shown as text with a copy button. */
export const discord = "sven_06688";

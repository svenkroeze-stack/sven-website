/**
 * EVERYTHING YOU'LL WANT TO EDIT LIVES IN THIS FILE.
 *
 * Anything with `placeholder: true`, or an empty `value` / `href`, is shown on the
 * site with a visible "placeholder" style until you fill it in.
 */

export const site = {
  name: "Sven",
  title: "Sven | Technology, gaming and creative projects",
  description:
    "Sven is a student exploring technology, Minecraft, 3D printing, design and code, and turning ideas into real things.",
  /** Used for SEO. Change this if you move to your own domain. */
  url: "https://vibe-site.svenkroeze.workers.dev",
  locale: "en_US",
};

export const nav = [
  { label: "About", id: "about" },
  { label: "Interests", id: "interests" },
  { label: "Projects", id: "projects" },
  { label: "Build a PC", id: "build" },
  { label: "Setup", id: "setup" },
  { label: "Currently", id: "currently" },
  { label: "Contact", id: "contact" },
];

export const hero = {
  status: "Currently exploring new projects",
  heading: "Hey, I'm Sven.",
  subtitle: "Exploring technology, creating things and turning ideas into reality.",
  primary: { label: "Explore my world", href: "#motion-stage" },
  secondary: { label: "My projects", href: "#projects" },
};

/** The scroll story inside the laptop. Keep the notes short so they fit on phones. */
export const stage = {
  label: "A look inside Sven's laptop",
  file: "about-sven.txt",
  welcome: "Hi, come on in.",
  hint: "Scroll to open",
  skip: "Skip intro",
  notes: [
    { title: "What I play", text: "Minecraft, mostly: SMP servers, PvP, survival and redstone." },
    { title: "What I make", text: "3D prints, Blender scenes, graphics, stream designs and websites." },
    { title: "What's next", text: "Learning more about code, hardware and AI, one project at a time." },
  ],
};

export const about = {
  heading: "I like finding out how things work, then making my own.",
  paragraphs: [
    "I'm a student who gets pulled in by technology, gaming and anything I can build. If something looks interesting, I usually want to open it up, try it myself and see where it goes.",
    "Some days that means designing a redstone contraption on a Minecraft server. Other days it's tinkering with hardware, modelling something in Blender, sending it to a 3D printer or building a website.",
    "I don't know everything yet, and that's the fun part. Every new project teaches me something I can use in the next one.",
  ],
  traits: [
    { title: "Curious", text: "I experiment first and read the manual somewhere in the middle." },
    { title: "Creative", text: "Builds, graphics, models and code are all ways of making an idea visible." },
    { title: "Ambitious", text: "There's always a next project, and I want it to be better than the last." },
  ],
};

export type IconName = "gamepad" | "cpu" | "printer" | "palette" | "code" | "video";

export const interests: {
  title: string;
  text: string;
  tags: string[];
  icon: IconName;
  image: string;
  alt: string;
  size: "wide" | "normal";
}[] = [
  {
    title: "Gaming & Minecraft",
    text: "SMP servers, PvP, long survival worlds and redstone that works on the third try.",
    tags: ["SMP", "PvP", "Survival", "Redstone"],
    icon: "gamepad",
    image: "/images/interests/gaming.svg",
    alt: "Abstract redstone-style circuit on a block grid",
    size: "wide",
  },
  {
    title: "Technology & computers",
    text: "Hardware, software and the experiments that happen when you combine them.",
    tags: ["Hardware", "Software"],
    icon: "cpu",
    image: "/images/interests/tech.svg",
    alt: "Abstract processor with circuit traces",
    size: "normal",
  },
  {
    title: "3D printing",
    text: "Designing a part, printing it, measuring it and printing a better one.",
    tags: ["Modelling", "Prototyping"],
    icon: "printer",
    image: "/images/interests/printing.svg",
    alt: "Layered object being printed on a build plate",
    size: "normal",
  },
  {
    title: "Creative design",
    text: "Blender scenes, graphic design and playing with light, shape and colour.",
    tags: ["Blender", "Graphics"],
    icon: "palette",
    image: "/images/interests/design.svg",
    alt: "Wireframe sphere with curve handles",
    size: "wide",
  },
  {
    title: "Programming & AI",
    text: "Building websites, trying out AI tools and learning to make computers do the boring parts.",
    tags: ["Web", "AI", "Code"],
    icon: "code",
    image: "/images/interests/code.svg",
    alt: "Stylised code editor",
    size: "wide",
  },
  {
    title: "Content creation",
    text: "Streaming, stream designs and turning good moments into something worth watching.",
    tags: ["Streaming", "Video"],
    icon: "video",
    image: "/images/interests/content.svg",
    alt: "Stylised stream layout with a play button",
    size: "normal",
  },
];

export const projectCategories = ["Minecraft", "Design", "3D printing", "Code", "Experiments"] as const;
export type ProjectCategory = (typeof projectCategories)[number];

export type Project = {
  title: string;
  category: ProjectCategory;
  summary: string;
  details: string;
  tools: string[];
  image: string;
  alt: string;
  /** Leave empty until you have something to link to. */
  href: string;
  /** Set to false (or delete) once this is a real project. */
  placeholder?: boolean;
};

/** To add a project: copy one block, paste it here and drop its image in /public/images/projects/. */
export const projects: Project[] = [
  {
    title: "Minecraft builds",
    category: "Minecraft",
    summary: "A place for your favourite survival bases, SMP builds and redstone machines.",
    details:
      "Example entry. Describe the world or server, what you built, the hardest part and what you'd change next time.",
    tools: ["Survival", "Redstone"],
    image: "/images/projects/minecraft.svg",
    alt: "Placeholder artwork for a Minecraft build",
    href: "",
    placeholder: true,
  },
  {
    title: "Stream graphics",
    category: "Design",
    summary: "Minecraft thumbnails, overlays and streaming designs.",
    details: "Example entry. Show an overlay, banner or thumbnail and explain the style you were going for.",
    tools: ["Graphic design", "Streaming"],
    image: "/images/projects/graphics.svg",
    alt: "Placeholder artwork for stream graphics",
    href: "",
    placeholder: true,
  },
  {
    title: "3D printing experiments",
    category: "3D printing",
    summary: "Designs that went from a model on screen to an object on the desk.",
    details: "Example entry. Add a photo of the print, the problem it solves and how many versions it took.",
    tools: ["Modelling", "Printing"],
    image: "/images/projects/printing.svg",
    alt: "Placeholder artwork for a 3D print",
    href: "",
    placeholder: true,
  },
  {
    title: "Websites and code",
    category: "Code",
    summary: "Web projects, small tools and things built to learn something new.",
    details: "Example entry. Say what it does, what you used and link to the live version or the code.",
    tools: ["Web", "Programming"],
    image: "/images/projects/code.svg",
    alt: "Placeholder artwork for a coding project",
    href: "",
    placeholder: true,
  },
  {
    title: "Creative experiments",
    category: "Experiments",
    summary: "Blender renders, odd ideas and everything that doesn't fit a box yet.",
    details: "Example entry. Unfinished is fine here. Share the idea, a render or sketch and what you learned.",
    tools: ["Blender", "Ideas"],
    image: "/images/projects/experiments.svg",
    alt: "Placeholder artwork for a creative experiment",
    href: "",
    placeholder: true,
  },
];

/** Fill in `value`. Empty values show as placeholders, so nothing is made up. */
export const setup = [
  {
    title: "Computer and hardware",
    items: [
      { label: "Processor", value: "" },
      { label: "Graphics card", value: "" },
      { label: "Memory", value: "" },
      { label: "Storage", value: "" },
    ],
  },
  {
    title: "Software",
    items: [
      { label: "Operating system", value: "" },
      { label: "Code editor", value: "" },
      { label: "Browser", value: "" },
      { label: "Favourite utility", value: "" },
    ],
  },
  {
    title: "Gaming setup",
    items: [
      { label: "Monitor", value: "" },
      { label: "Keyboard", value: "" },
      { label: "Mouse", value: "" },
      { label: "Headset", value: "" },
    ],
  },
  {
    title: "Creative tools",
    items: [
      { label: "3D modelling", value: "Blender" },
      { label: "Graphic design", value: "" },
      { label: "3D printer", value: "" },
      { label: "Streaming / video", value: "" },
    ],
  },
];

/** Update this whenever your focus changes. The lines below are examples: make them yours. */
export const currently = {
  /** PLACEHOLDER: e.g. "December 2026" */
  updated: "",
  items: [
    { label: "Working on", text: "This website, and filling it with real projects.", placeholder: true },
    { label: "Learning", text: "More about web development, AI and programming.", placeholder: true },
    { label: "Designing", text: "New ideas in Blender and for the 3D printer.", placeholder: true },
    { label: "Playing", text: "Minecraft: survival, SMP and a bit of redstone.", placeholder: true },
  ],
};

export const contact = {
  heading: "Got an idea, or just want to talk blocks and tech?",
  text: "Find me on any of these. I'm always up for hearing about a good project.",
};

export type SocialIcon = "discord" | "youtube" | "instagram" | "other" | "mail";

/** Paste a full URL into `href` (for email use "mailto:you@yourdomain.com"). */
export const socials: { label: string; handle: string; href: string; icon: SocialIcon }[] = [
  { label: "Discord", handle: "", href: "", icon: "discord" },
  { label: "YouTube", handle: "", href: "", icon: "youtube" },
  { label: "Instagram", handle: "", href: "", icon: "instagram" },
  { label: "Other account", handle: "", href: "", icon: "other" },
];

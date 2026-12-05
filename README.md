# Sven's website

Next.js, TypeScript and Tailwind CSS, published on Cloudflare Workers.

```bash
npm install
npm run dev
npm run deploy   # not needed if Cloudflare builds from GitHub
```

- All text is in `content/site.ts` (`story` for the scenes, `ai` for the chat, `about`, `projects`, `socials`).
- Photos go in `public/images/`. `story.<scene>.photo` adds one next to that scene.
- `public/images/skin64.png` is the Minecraft skin file. Replace it to change the character.
- Timing: chapters in `components/useStory.ts`, camera and movement in `components/gl/director.ts`.
- Scenes: block world and portal in `components/gl/minecraft.ts`, MacBook and the other scenes in `components/gl/studio.ts`.

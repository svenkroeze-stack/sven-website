# Sven's website

Next.js, TypeScript and Tailwind CSS, published on Cloudflare Workers.

```bash
npm install
npm run dev
npm run deploy   # not needed if Cloudflare builds from GitHub
```

Edit text, photos, projects and links in `content/site.ts`. Photos go in `public/images/`.

- `world.stops[].photo` adds a photo to a sign inside the laptop.
- `projects` is empty; the section appears when you add one.
- `socials` links appear when they have an `href`.

# Sven's website

Next.js (App Router), TypeScript, Tailwind CSS 4, Framer Motion and Lucide.

## Run it

Needs Node 22 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in /out
```

## Make it yours

Almost everything is in **`content/site.ts`**.

| What | Where |
|---|---|
| Hero text, status line, buttons | `hero` |
| About text and traits | `about` |
| Interest cards | `interests` |
| Projects | `projects` (copy a block to add one) |
| Hardware, software, gear | `setup` (empty values show "Add yours") |
| Currently section and date | `currently` |
| Discord, YouTube, Instagram, other | `socials` (paste a URL into `href`) |
| Domain for SEO | `site.url` |

**Images:** put files in `public/images/projects/` or `public/images/interests/` and change the `image` and `alt` fields. 4:3 works best for projects. JPG, PNG and WebP are optimised automatically.

**Real projects:** delete `placeholder: true` to remove the badge. Do the same for `currently` items.

**Laptop intro:** edit `stage` in `content/site.ts`. **PC game parts:** `lib/pc.ts`.

**Colours:** the `@theme` block in `app/globals.css`. Some artwork and glows use fixed blues.

## Placeholders to replace before publishing

- [ ] Example projects and their artwork
- [ ] Setup values
- [ ] Currently items and date
- [ ] Social links and handles
- [ ] About text: check that it sounds like you

`scripts/make-images.mjs` regenerates the placeholder art, favicon and share image. It overwrites files with those names, and the share image text is written in that script.

## Publish to Cloudflare

```bash
npm install
npx wrangler login   # once, opens your browser
npm run deploy
```

This **replaces** what is currently on https://vibe-site.svenkroeze.workers.dev (Worker name `vibe-site`, set in `wrangler.jsonc`).

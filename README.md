# Preshak Bhattarai — Editorial Portfolio

A single-page portfolio designed as a digital broadsheet. The front page, the
opening newspaper animation and the individual project pages all read from one
content file, so the printed intro and the live edition never drift apart.

**Live:** [www.preshak.com.np](https://www.preshak.com.np)

The site covers work in computer vision, agentic AI and security: PRAVAH,
HealthBridge, MockDeu, Deferred API and WorkClock.

## Highlights

- **Newspaper front page** with dateline, nameplate, deck and pull quote.
- **Opening animation** that folds a printed edition over the front page.
- **Project pages** at `/projects/<id>`, generated at build time from one
  `projects` array.
- **Photo loupe** — hover a project cover with a mouse; on touch, tap to open,
  drag to inspect.
- **Live portrait placard** showing today's date and a shared visitor count.
- **SEO built in**: Open Graph, Twitter cards, JSON-LD (Person, WebSite,
  ProfilePage, SoftwareSourceCode, BreadcrumbList), sitemap and robots.
- **Static export** with a per-document Content Security Policy and security
  headers.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, static export) |
| UI | React 19, TypeScript |
| Styling | Tailwind CSS 4 plus hand-written CSS in `app/globals.css` |
| Fonts | `next/font/local` — Abril Fatface, Playfair Display, Source Serif 4 |
| Images | `sharp` build scripts, WebP artwork |
| Runtime | Node.js 24+ |

No database, no server runtime. The build produces plain HTML, CSS, JS and
images in `out/`.

## Run locally

Install Node.js 24 or newer, then:

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Edits reload as you save.

`npm run dev` first runs `scripts/clean-portrait.mjs`, which erases the printed
placard text from the portrait so the live sign can be drawn over it. The
script is idempotent and safe to run on every start.

## Editing content

All edition content lives in [`app/edition.ts`](app/edition.ts): name, newspaper
title, dateline details, portrait, front-page copy, profile story, projects,
experience, education, skills, links and SEO copy.

The `projects` array drives four surfaces at once:

1. the featured story on the front page,
2. the Selected Work section,
3. the opening newspaper animation,
4. the detail page at `/projects/<id>`.

| Field | What it does |
| --- | --- |
| `id` | URL segment for the project page, for example `pravah` |
| `name`, `desk`, `headline`, `description` | Nameplate, section label, headline and standfirst |
| `seoTitle`, `seoDescription` | Page title, meta description and social copy |
| `stack`, `year` | Byline facts beside the story |
| `image` | Cover, alt text, caption and intrinsic dimensions |
| `details` | Body paragraphs on the project page |
| `repository` | Optional GitHub link |
| `action` | Optional demo or release link |
| `dispatch` | Optional shorter headline and summary for the front page |
| `paperclip` | Optional decorative paperclip on the cover |

The first project in the array is the featured story. Keep at least one
project, and give each a unique `id` that does not collide with a section anchor
such as `selected-work`.

The paper and ink palette lives at the top of `app/globals.css`; change
`--intro-duration` there to adjust the opening animation.

## Images

Artwork is served from [`public/images/`](public/images/). Replace a file there
(keeping the filename) or point `edition.ts` at a new one. When an image
changes, update its `alt`, `caption`, `width` and `height` in `edition.ts`.

| File | Used for | Size |
| --- | --- | --- |
| `preshak-portrait.webp` | Front-page portrait and printed opening cover | 1086 × 1375 |
| `pravah-cover.webp` | Featured project cover | 1672 × 941 |
| `healthbridge-cover.webp` | Project cover | 1672 × 941 |
| `mockdeu-cover.webp` | Project cover | 1671 × 941 |
| `deferred-cover.webp` | Project cover | 1672 × 941 |
| `workclock-cover.webp` | Project cover | 1672 × 941 |
| `preshak-social.jpg` | Open Graph and Twitter share card | 1200 × 564 |
| `intro-wall-landscape.webp` | Opening backdrop, landscape | responsive |
| `intro-wall-portrait.webp` | Opening backdrop, portrait | responsive |
| `intro-newsprint.webp` | Paper texture for the intro and page background | — |
| `grain.png` | Paper grain | — |
| `brass-loupe.webp` | Magnifier handle for the photo loupe | — |

`scripts/optimize-images.mjs` normalises the high-resolution source artwork
into these WebP/JPEG files and regenerates the iOS icon. Point `ARTWORK_DIR` at
the folder holding the source files and run:

```sh
ARTWORK_DIR=/path/to/artwork node scripts/optimize-images.mjs
```

`scripts/clean-portrait.mjs` erases the baked-in placard text from the portrait
while keeping the hands. It reads the file into memory, encodes a cleaned copy
beside it and swaps the copy in, which avoids in-place-write failures on
Windows.

## Live portrait sign

The front-page portrait carries a live placard overlay with two values:

- **Date** — today's date in the edition time zone (`America/Chicago`),
  refreshed every minute and rolled over at midnight.
- **Visitor No.** — a shared total from the free
  [Abacus](https://abacus.jasoncameron.dev/) counter API. It increments once per
  session.

No account or cookie is used, but like any web request the counter service can
see the visitor's IP address. If the counter cannot be reached, the sign shows
`— — —` and the date keeps working. Configuration lives in
[`app/visits.ts`](app/visits.ts); if you change the endpoint, update the
`connect-src` allowlist in [`scripts/add-export-csp.mjs`](scripts/add-export-csp.mjs)
as well.

The fixed placard text is erased by `scripts/clean-portrait.mjs`; the sign and
the hands holding it stay in the photo, and the live layout is drawn on top. The
overlay is positioned by the `--sign-*` variables in the `:root` block of
`app/globals.css`.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Clean the portrait, then start the Next.js dev server |
| `npm run build` | Clean the portrait, build the static export, add the CSP |
| `npm run start` | Serve the built `out/` folder on port 3000 |
| `npm run lint` | ESLint with the Next.js core-web-vitals and TypeScript rules |
| `npm run typecheck` | `tsc --noEmit` across the project |
| `scripts/optimize-images.mjs` | Rebuild artwork from high-resolution sources |
| `scripts/clean-portrait.mjs` | Erase the printed placard from the portrait |
| `scripts/add-export-csp.mjs` | Hash inline scripts/styles and add a CSP to each page |
| `scripts/serve-export.mjs` | Static file server for `out/`, used by `npm run start` |

## Build and deploy

The production build needs an absolute site origin so social crawlers and
canonical URLs get real links:

```sh
SITE_URL=https://www.preshak.com.np npm run build
```

The build writes static HTML to `out/` and then runs
`scripts/add-export-csp.mjs`, which adds a Content Security Policy with hashes
for each document's inline scripts and styles. The policy also allows
`https://abacus.jasoncameron.dev` in `connect-src` for the visitor counter.

To preview the compiled export locally:

```sh
npm run start
```

That serves `out/` on [localhost:3000](http://localhost:3000). Set `PORT` to use
another port, or serve `out/` with any static file server.

### Vercel

The checked-in [`vercel.json`](vercel.json) builds and serves `out/` and applies
the security headers.

1. Import the repository into Vercel.
2. Set `SITE_URL` = `https://www.preshak.com.np` for the Production environment.
3. Deploy. Pick a current Node.js major version in the project settings — the
   build fails if Vercel is still pinned to a retired version such as 20.x.
4. Attach the domain under Settings → Domains and point DNS at Vercel.

### GitHub Pages

Pages serves this build correctly only at a domain root, because asset paths
such as `/images/...` are root-absolute. With a custom domain it works as-is;
at `username.github.io/<repo>/` the styles and images 404 unless the project is
reworked to use `basePath`.

## Project structure

| Path | What it does |
| --- | --- |
| `app/page.tsx` | Front page, story, selected work, experience, skills and contact |
| `app/edition.ts` | All content, in one typed object |
| `app/layout.tsx` | Metadata, Open Graph, Twitter card, fonts and site-wide JSON-LD |
| `app/seo.ts` | Person, WebSite, ProfilePage, SoftwareSourceCode and Breadcrumb JSON-LD |
| `app/site.ts` | Resolves `SITE_URL` and builds absolute URLs |
| `app/robots.ts`, `app/sitemap.ts` | Generated `robots.txt` and `sitemap.xml` |
| `app/projects/[id]/page.tsx` | Static project pages and per-project metadata |
| `app/_components/` | Intro animation, editorial artwork, press effects, loupe, sign |
| `app/globals.css` | Palette, layout, responsive rules and animation styles |
| `app/fonts/` | Bundled typefaces and their license files |
| `scripts/` | Image pipeline, portrait cleanup, CSP injection, preview server |
| `next.config.ts` | Static export, unoptimised images, dev indicators off |
| `vercel.json` | Vercel build settings and HTTP security headers |

Project pages are generated at build time with `generateStaticParams`,
`dynamic = "force-static"` and `dynamicParams = false`, so an unknown
`/projects/<id>` returns the static 404 page.

## Checks before shipping

```sh
npm run lint
npm run typecheck
npm run build
```

## License

The code is available under the [template license](LICENSE), which requires
keeping the license and copyright notice with any shared source. Selling or
redistributing the template itself needs written permission from the copyright
holder. The photographs and project artwork in `public/images/` are Preshak
Bhattarai's own and are not covered by the template license. Bundled fonts are
covered by the OFL files in [`app/fonts/`](app/fonts/).

Template by [Aswin Panengal](https://github.com/aswin-panengal/newspaper-portfolio).

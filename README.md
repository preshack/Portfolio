# Preshak Bhattarai — Editorial Portfolio

A single-page portfolio styled as a digital broadsheet, built with Next.js (App Router), React, TypeScript and CSS. The front page, the opening newspaper animation and the project pages all read from one content file, so the printed intro and the live edition stay in sync.

The site covers Preshak Bhattarai's work in computer vision, agentic AI and security: PRAVAH, HealthBridge, MockDeu, Deferred API and WorkClock.

## Run it locally

Install Node.js 24, then install dependencies and start the development server.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The development server picks up edits as you save.

## Where the content lives

All edition content is in [`app/edition.ts`](app/edition.ts): the name, newspaper title, dateline details, portrait, front-page deck, profile story, projects, experience, education, skills, links and SEO description.

The `projects` array drives four surfaces at once: the featured story on the front page, the Selected Work section, the opening newspaper animation, and a detail page at `/projects/<id>`.

| Field | What it does |
| --- | --- |
| `id` | URL segment for the project page, such as `pravah` |
| `name`, `desk`, `headline`, `description` | Nameplate, section label, headline and standfirst |
| `seoTitle`, `seoDescription` | Page title, meta description and social copy |
| `stack`, `year` | Byline facts shown beside the story |
| `image` | Cover, alt text, caption and intrinsic dimensions |
| `details` | Body paragraphs on the project page |
| `repository` | Optional GitHub link |
| `action` | Optional demo or release link |
| `dispatch` | Optional shorter headline and summary for the front page |
| `paperclip` | Optional decorative paperclip on the cover |

The first project in the array is the featured story. Keep at least one project, and give each a unique `id` that does not collide with a section anchor such as `selected-work`.

## Images

Artwork is served from [`public/images/`](public/images/). Replace a file there (keeping the same filename) or point `edition.ts` at a new one.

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

When an image changes, update its `alt`, `caption`, `width` and `height` in `app/edition.ts` as well. [`scripts/optimize-images.mjs`](scripts/optimize-images.mjs) normalises the high-resolution source artwork into these WebP/JPEG files. [`scripts/clean-portrait.mjs`](scripts/clean-portrait.mjs) erases the baked-in text from the portrait placard while keeping the hands; `npm run dev` and `npm run build` run it automatically, and you can run it directly after replacing the portrait. Point `ARTWORK_DIR` at the source folder and rerun the image script whenever the source artwork changes.

The portrait is also used as the profile image in structured data, and the share card is referenced by absolute URL from `app/layout.tsx`.

## Live portrait sign

The front-page portrait carries a live placard overlay with two values:

- **Date** — today's date in the edition time zone (`America/Chicago`), refreshed every minute and rolled over at midnight.
- **Visitor No.** — a shared total from the free [Abacus](https://abacus.jasoncameron.dev/) counter API. It increments on each full page load, so every new visitor and refresh is counted once.

No account or cookie is used. The request carries only the namespace and key; like any web request, the counter service can see the visitor's IP address. If the counter cannot be reached, the sign shows `— — —` and the date keeps working; check the browser console for a network or CORS error if that happens. The counter configuration lives in [`app/visits.ts`](app/visits.ts); if you change the endpoint, update the `connect-src` allowlist in [`scripts/add-export-csp.mjs`](scripts/add-export-csp.mjs) as well.

The fixed placard text is erased from the portrait by [`scripts/clean-portrait.mjs`](scripts/clean-portrait.mjs); the sign and the hands holding it stay in the photo, and the live layout is drawn on top. The overlay is positioned by the `--sign-top`, `--sign-left`, `--sign-width` and `--sign-height` variables in the `:root` block of `app/globals.css`. If you replace the portrait, run the clean script and adjust those variables plus the erase bands in the script.

## SEO and static pages

| File | What it does |
| --- | --- |
| [`app/layout.tsx`](app/layout.tsx) | Metadata, Open Graph, Twitter card, fonts and site-wide JSON-LD |
| [`app/seo.ts`](app/seo.ts) | Person, WebSite, ProfilePage, SoftwareSourceCode and BreadcrumbList JSON-LD |
| [`app/site.ts`](app/site.ts) | Resolves `SITE_URL` and builds absolute URLs |
| [`app/robots.ts`](app/robots.ts) | `robots.txt` with the sitemap location |
| [`app/sitemap.ts`](app/sitemap.ts) | `sitemap.xml` covering the front page and every project page |
| [`app/projects/[id]/page.tsx`](app/projects/%5Bid%5D/page.tsx) | Static project pages, per-project metadata and project JSON-LD |

Project pages are generated at build time from `edition.projects` with `generateStaticParams`, `dynamic = "force-static"` and `dynamicParams = false`, so an unknown `/projects/<id>` returns a 404 from the static export.

`SITE_URL` must be an absolute HTTP(S) origin. It is required for a production build and falls back to `http://localhost:3000` in development.

## Project structure

| File | What it does |
| --- | --- |
| [`app/page.tsx`](app/page.tsx) | Front page, story, selected work, experience, skills and contact sections |
| [`app/_components/edition-intro.tsx`](app/_components/edition-intro.tsx) | Opening animation and its printed front page |
| [`app/_components/editorial-details.tsx`](app/_components/editorial-details.tsx) | Pencil marks, seal, paperclip and envelope artwork |
| [`app/_components/press.tsx`](app/_components/press.tsx) | Dateline, scroll reveals and the footer ticker |
| [`app/_components/photo-loupe.tsx`](app/_components/photo-loupe.tsx) | Photo magnifier for project covers |
| [`app/_components/portrait-sign.tsx`](app/_components/portrait-sign.tsx) | Live date and visitor number drawn over the portrait placard |
| [`app/_components/visit-counter.tsx`](app/_components/visit-counter.tsx) | Counts a visit once per session and shares the total with the sign |
| [`app/visits.ts`](app/visits.ts) | Counter endpoint, storage keys and response parsing |
| [`app/_components/section-link.tsx`](app/_components/section-link.tsx) | Section links that scroll and move keyboard focus |
| [`app/globals.css`](app/globals.css) | Paper and ink colors, layout, responsive rules and animation styles |
| [`scripts/add-export-csp.mjs`](scripts/add-export-csp.mjs) | Adds a Content Security Policy to each exported HTML document |
| [`scripts/clean-portrait.mjs`](scripts/clean-portrait.mjs) | Erases the baked placard text from the portrait, keeping the hands |
| [`scripts/serve-export.mjs`](scripts/serve-export.mjs) | Serves the compiled `out/` folder for local previews |

Hover over a project cover with a mouse. On a touch screen, tap the cover to open the loupe, drag to inspect, and tap again or tap away to close it.

The paper and ink colors sit at the top of `app/globals.css`. Change `--intro-duration` there to adjust the opening animation.

## Fonts

The bundled typefaces live in [`app/fonts/`](app/fonts/) and load through `next/font/local`:

- **Abril Fatface** for the masthead
- **Playfair Display** for display headlines
- **Source Serif 4** for body copy

Each font ships with its license file in the same folder.

## Build and deploy

Set `SITE_URL` to the public HTTPS origin so social crawlers receive an absolute share image URL.

```dotenv
SITE_URL=https://www.preshak.com.np
```

Run the checks and create the static site.

```sh
npm run lint
npm run typecheck
npm run build
```

The build exports static HTML to `out/` and then runs `scripts/add-export-csp.mjs`, which adds a Content Security Policy with hashes for each document's inline scripts and styles. The policy also allows `https://abacus.jasoncameron.dev` in `connect-src` for the visitor counter.

To serve the compiled export locally:

```sh
npm run start
```

That runs [`scripts/serve-export.mjs`](scripts/serve-export.mjs) on [localhost:3000](http://localhost:3000). Set `PORT` to use a different port. You can also serve `out/` with any static file server, for example `python -m http.server 3111 --directory out`.

On Vercel, point the project at this repository. The checked-in [`vercel.json`](vercel.json) builds and serves `out/` and applies the HTTP security headers.

## License

The code is available under the [template license](LICENSE), including the requirement to keep the license notice intact. Selling or redistributing the code as a template requires written permission. The photographs and project artwork in `public/images/` are Preshak Bhattarai's own and are not covered by the template license. Bundled fonts are covered by their individual licenses in [`app/fonts/`](app/fonts/).

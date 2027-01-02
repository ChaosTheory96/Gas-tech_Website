# Gastech Combustions — website

Next.js 15 (App Router, TypeScript, plain global CSS) site for Gastech Combustions,
with a full **SEO / AEO / GEO** layer. Every page is pre-built as static HTML; the
only server code is the enquiry endpoint (`app/api/enquiry/route.ts`) and a tiny
middleware that answers `410 Gone` for two retired legacy URLs.

Launch steps that need the client's accounts (domain, email, Sentry, ERP):
see **[LAUNCH-CHECKLIST.md](LAUNCH-CHECKLIST.md)**.

## Quick start

```bash
npm install
cp .env.example .env.local   # optional locally
npm run dev                  # http://localhost:3000
```

## Checks

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # next lint
npm test            # enquiry rules + redirect list (node:test, no extra packages)
npm run build       # production build; prints page sizes
```

## Environment

All variables are listed, with comments, in `.env.example`. The important ones:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Real public address. Drives canonical links, sitemap, robots, JSON-LD, social image. **Set before building for production.** |
| `ENQUIRY_WEBHOOK_URL` (+ `ENQUIRY_WEBHOOK_TOKEN`) | Sends each enquiry to the ERP / CRM as JSON. |
| `RESEND_API_KEY` + `ENQUIRY_FROM` | Emails each enquiry to sales@ / technical@. |
| `ENQUIRY_DRY_RUN=1` | Review mode: nothing is sent. Remove at launch. |
| `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | Error monitoring. Off until the DSN is set. |

With no delivery route set, production answers the form with an honest "not
switched on yet" message instead of pretending the enquiry was received.

## Where things are

| Path | What |
| --- | --- |
| `app/` | Routes: home, `products/[...slug]`, `brands/[...slug]`, `services`, `about-us`, `contact-us`, `gas-trains`, `privacy-policy`, `api/enquiry`, plus `sitemap`, `robots`, `manifest`, `llms.txt`. |
| `lib/` | Data and rules: `site.ts` (company facts), `products.ts`, `brands.ts`, `cutouts.ts`, `schema.ts` (JSON-LD), `seo.ts`, `enquiry.ts` (validation, rate limit, delivery), `monitoring.ts` and `sentry-privacy.ts`. |
| `components/` | Page building blocks. `icons.tsx` holds the inline SVG icons (no icon font or library). |
| `styles/` | `tokens.css` (design tokens), `fonts.css`, `site.css`, `enhancements.css`. Imported once by `app/globals.css`. |
| `tests/` | `enquiry.test.mjs`, `redirects.test.mjs`. |
| `qa/` | Design-audit and image-cutout helper scripts. Not part of the build. |
| `next.config.mjs` | Redirects (legacy URLs to new ones), security headers and CSP, cache headers for `/images`, `/fonts`, `/assets`. |

## SEO / AEO / GEO

- **SEO**: per-route metadata (title, description, canonical, Open Graph, Twitter),
  `app/sitemap.ts`, `app/robots.ts`, `app/manifest.ts`, and 301 redirects from the
  old site's addresses.
- **AEO**: `FAQPage` JSON-LD plus a visible FAQ accordion on product pages.
- **GEO**: Organization, WebSite and LocalBusiness graph on every page; `Product`,
  `Service`, `CollectionPage` / `ItemList` and `BreadcrumbList` per route; `/llms.txt`.

## Notes

- Images are served as-is (`images.unoptimized`): the large photos are already
  converted to WebP at the sizes the pages need, so no image server is required. Assets under
  `public/` are cached for a day (`next.config.mjs`); after replacing a photo under
  the same file name, expect up to a day for returning visitors, or rename the file.
- Motion is CSS-first. `ScrollFx` adds Lenis smooth scrolling, `framer-motion` is
  used only by the gas-train diagram, and everything respects reduced-motion.
- Sentry sends errors only. No tracing, replay, cookies, headers, request bodies or
  query strings are collected (`lib/sentry-privacy.ts`), because the enquiry form
  carries personal data.

## Deploying

The live host is not decided yet. The Vercel copy built from the `main` branch of the
GitHub repository is for internal review only. The site needs a host that runs a Node
server (the enquiry form is a server route): `npm ci && npm run build && npm start`,
with the environment variables in `.env.example` set on that server.

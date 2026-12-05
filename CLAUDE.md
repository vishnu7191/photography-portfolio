# KALYAN CHAKARAVARTHI — Photography Portfolio

A premium fashion photography portfolio. Frontend only: React + Vite +
TypeScript + MUI, deployed as a static site.

**The full project instructions live in [`doc/CLAUDE.md`](./doc/CLAUDE.md).
Read that file before changing anything.** It is the authority on the design
system, the photography pipeline, animation, accessibility and the testing
rules, and it must be kept in step with the code.

@doc/CLAUDE.md

## The short version

- **Brand, contact details and the photographer's name live only in
  `src/config/site.ts`.** Never hard-code them in a component.
- **Never invent** awards, clients, testimonials, locations or project
  details, and **never publish a model's name** — collections are named for
  the work.
- **The photographs are the site.** Roughly 95% image, 5% text.
- **Masters in `assets-source/originals/` are never modified and never
  deployed.** `npm run images:optimize` generates everything the site serves.
- **Size photographs from viewport height, not width** — see `cappedWidth()`
  in `src/components/gallery/layout.ts`. This is the single most common way
  this layout goes wrong.
- **Design tokens are centralised** in `src/theme/tokens.ts` and mirrored in
  `src/styles/global.css`. No raw hex values or px font sizes in components.
- **Nothing is claimed without being verified** — run the build, run the
  tests, and look at the screenshots.

## Commands

```bash
npm run dev              # development server
npm run build            # typecheck + production build
npm run preview          # serve the production build
npm run typecheck        # tsc only
npm run lint             # eslint
npm run format           # prettier
npm run images:optimize  # process new masters (add --force to re-encode)
npm run branding         # regenerate favicon, touch icon and OG image
npm run seo              # robots.txt, and sitemap.xml once a domain is set
npm run test:e2e         # Playwright, all browsers, against the built site
```

On Windows the preview server locks `dist/`; `bash scripts/dev-server.sh`
stops it, rebuilds and restarts in one step.

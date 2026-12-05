# Deployment

The site builds to a folder of static files. No server runtime, no
environment variables, no secrets.

---

## Live

|                       |                                                       |
| --------------------- | ----------------------------------------------------- |
| **Production URL**    | <https://kalyanchakaravarthi.vercel.app>              |
| **Host**              | Vercel                                                |
| **Vercel scope**      | `vishnus-projects-6ab371dc`                           |
| **Project**           | `kalyanchakaravarthi`                                 |
| **Repository**        | <https://github.com/vishnu7191/photography-portfolio> |
| **Production branch** | `main` — every push deploys automatically             |
| **Framework preset**  | Vite                                                  |
| **Build command**     | `npm run build`                                       |
| **Output directory**  | `dist`                                                |
| **Root directory**    | repository root                                       |
| **Backend**           | none                                                  |
| **First deployed**    | 5 December 2026                                       |

Routing, caching and headers come from `vercel.json` in the repository root,
so the dashboard needs no manual configuration. Vercel reads that file on
every deploy; changing hosting behaviour means editing that file and pushing,
not clicking in the dashboard.

HTTPS is provisioned and renewed by Vercel for the `.vercel.app` domain. There
is nothing to configure and no certificate to renew.

### Deploying a change

```bash
npm run typecheck && npm run lint && npm run build   # must all pass
npm run test:e2e                                     # 318 tests
git push origin main                                 # Vercel deploys from here
```

There is no manual deploy step and no `vercel` command in the normal workflow.
A push to `main` is the deploy. Pushes to any other branch produce a preview
deployment on its own URL and leave production alone.

### If the photographs or the hero change

The generated images are committed, so a deploy serves whatever is in
`public/images/`. After `npm run images:optimize` or `npm run hero`, the new
files have to be committed and pushed like any other change — the build does
not regenerate them, and the masters are not in the repository for it to work
from.

---

## Local setup

**Requires Node 20.19+ or 22.12+** (Vite 8). Verified on Node 20.20.2.

```bash
git clone <repository>
cd photography-portfolio
npm install
```

`npm install` does not process photographs. Run the pipeline once if
`public/images/optimized/` is empty:

```bash
npm run images:optimize
```

---

## Development commands

| Command                           | What it does                                     |
| --------------------------------- | ------------------------------------------------ |
| `npm run dev`                     | Vite dev server on :5173                         |
| `npm run build`                   | Typecheck, then production build to `dist/`      |
| `npm run preview`                 | Serve the production build on :4173              |
| `npm run typecheck`               | `tsc -b` only                                    |
| `npm run lint` / `lint:fix`       | ESLint                                           |
| `npm run format` / `format:check` | Prettier                                         |
| `npm run images:optimize`         | Process new masters (idempotent)                 |
| `npm run images:force`            | Re-encode everything                             |
| `npm run branding`                | Regenerate favicon, touch icon, OG image         |
| `npm run seo`                     | robots.txt, and sitemap.xml once a domain is set |
| `npm run test:e2e`                | Playwright, all browsers, against the built site |

### A Windows note

The preview server holds a file lock on `dist/`, so a rebuild while it is
running fails with `EPERM`. `bash scripts/dev-server.sh` stops it, rebuilds and
restarts in one step.

---

## Production build

```bash
npm run build
```

`tsc -b` runs first, so a type error fails the build rather than shipping.

Output in `dist/`: `index.html`, hashed assets under `dist/assets/`, and the
optimized photographs copied from `public/`.

|                           |                            |
| ------------------------- | -------------------------- |
| JavaScript + CSS, gzipped | ~206 KB first load         |
| Fonts                     | 62 KB (two variable WOFF2) |
| Optimized photographs     | ~55 MB across 393 variants |
| **Total `dist/`**         | **~56 MB**                 |

The photograph total is the whole responsive set. A visitor downloads one
variant per photograph per viewport — about 300 KB for the landing page.

Master photographs are **not** in `dist/`. They live in `assets-source/`,
which the build never touches.

---

## Set the production domain

**Already set** to `https://kalyanchakaravarthi.vercel.app` in
`src/config/site.ts`, with `public/sitemap.xml` generated against it. The rest
of this section is what to do if the site moves to a custom domain.

Until a domain is live, canonical URLs fall back to the runtime origin and no
sitemap is generated — publishing a sitemap full of URLs that do not resolve
is worse than having none.

Once the domain is known:

1. Set `seo.siteUrl` in `src/config/site.ts` (e.g. `https://kalyanchakaravarthi.com`)
2. Generate the sitemap and a robots.txt that points at it:

```bash
npm run seo -- --site-url=https://your-domain.com
```

3. Rebuild.

---

## Hosting

Any static host works. Configuration for the three most likely is committed.

### Cloudflare Pages

- Build command: `npm run build`
- Output directory: `dist`
- Node version: 20 or newer

`public/_redirects` and `public/_headers` are picked up automatically.

### Netlify

`netlify.toml` is committed: build command, publish directory, Node version,
SPA fallback and cache headers.

### Vercel

`vercel.json` is committed: build command, output directory, rewrites and
cache headers.

### GitHub Pages

Works, with caveats. Pages has no rewrite rules, so the usual workaround is to
copy `index.html` to `404.html` after building:

```bash
npm run build && cp dist/index.html dist/404.html
```

If the site is served from a subpath rather than a custom domain, also set
`base` in `vite.config.ts` and update the absolute paths in `index.html`.
A custom domain avoids both problems.

---

## SPA routing

The site uses client-side routing, so the host must serve `index.html` for any
path that does not match a file. Without it, a direct hit on `/work/esha` or a
refresh returns 404.

| Host                       | Mechanism                                    |
| -------------------------- | -------------------------------------------- |
| Cloudflare Pages / Netlify | `public/_redirects` → `/*  /index.html  200` |
| Netlify                    | also `netlify.toml` `[[redirects]]`          |
| Vercel                     | `vercel.json` rewrites                       |
| GitHub Pages               | `404.html` copy                              |
| nginx                      | `try_files $uri $uri/ /index.html;`          |
| Apache                     | `FallbackResource /index.html`               |

Covered by `tests/e2e/navigation.spec.ts` — direct navigation and refresh on a
deep route.

---

## Caching

Set in `public/_headers`, `netlify.toml` and `vercel.json`.

| Path                                                     | Policy                        | Why                                                 |
| -------------------------------------------------------- | ----------------------------- | --------------------------------------------------- |
| `/index.html`                                            | `max-age=0, must-revalidate`  | Or visitors keep an old bundle after a deploy       |
| `/assets/*`                                              | `max-age=31536000, immutable` | Content-hashed; the name changes when the file does |
| `/images/optimized/*`                                    | `max-age=31536000, immutable` | Never change under the same name                    |
| `/favicon.svg`, `/apple-touch-icon.png`, `/og-image.jpg` | `max-age=604800`              | Stable, but may be updated                          |

Vendor chunks are split from application code, so an ordinary change does not
invalidate ~180 KB of framework in every visitor's cache.

---

## HTTPS

All three hosts provision and renew certificates automatically. Nothing to
configure.

Enable HSTS once the domain is confirmed working over HTTPS. The site has no
mixed content: every asset is same-origin, and nothing is fetched from a
third party at runtime — no font CDN, no analytics, no embeds.

---

## Pre-deployment checklist

```bash
npm run typecheck   # clean
npm run lint        # clean
npm run build       # succeeds
npm run preview     # then npm run test:e2e
```

Then confirm:

- [ ] `seo.siteUrl` set and `npm run seo` run with the real domain
- [ ] Direct navigation to `/work/leather-goods` works, and survives a refresh
- [ ] Email, telephone and Instagram links open correctly
- [ ] No master photographs in `dist/` — `find dist -path '*assets-source*'`
      returns nothing
- [ ] `doc/` is not published (see below)
- [ ] No secrets anywhere — there are none; keep it that way

### Keeping `doc/` out of the deployment

`doc/` sits outside `public/`, so Vite never copies it into `dist/`. It is in
the repository, not on the site. `robots.txt` also disallows `/doc/` as a
belt-and-braces measure in case a host is configured to serve the repo root.

---

## What is not deployed

|                            | Why                                           |
| -------------------------- | --------------------------------------------- |
| `assets-source/originals/` | 254 MB of masters; the archive, not the site  |
| `doc/`                     | Internal documentation and the task dashboard |
| `tests/`, `scripts/`       | Development tooling                           |
| `node_modules/`            | Build-time only                               |

---

## Rollback

Every one of these hosts keeps previous deployments and can roll back from
their dashboard. Because `index.html` is always revalidated and assets are
content-hashed, a rollback takes effect on the next request without anyone
needing to clear a cache.

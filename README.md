# Pickleball Rules: Astro static site

A fast, SEO-focused static site about pickleball rules for a US audience. It's built with Astro 7 and Markdown content collections, and ships no client-side JavaScript.

## Set the domain (one value)

Open `site.config.mjs` and change `SITE_URL` (no trailing slash). Alternatively, set a `SITE_URL` environment variable in Netlify or Vercel, which overrides the file. Canonical tags, Open Graph URLs, JSON-LD, `sitemap.xml`, `robots.txt` and `llms.txt` all read from it.

`SITE_NAME` lives in the same file. The site is information-only: there is no contact page or email address on purpose.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies (Node 22.23.4+; `.nvmrc` pins 24) |
| `npm run dev` | Local dev server |
| `npm run build` | Build to `dist/` |
| `npm run preview` | Serve the built site locally |
| `npm run check:seo` | After a build: checks every page's title, description, canonical, OG tags, JSON-LD, breadcrumbs, links, sitemap/noindex consistency and the internal-link plan |

> Local note: a stray `node` package in `C:\Users\hp\node_modules` makes `npm run …` use Node 20 on this machine. Run `node node_modules/astro/bin/astro.mjs build` directly, or remove that package. Netlify and Vercel are not affected.

## Content

- `src/content/rules/`: the pillar (`pickleball-rules.md`), 8 category pages (level 2) and 9 posts (level 3). The `url` field in each file sets its URL.
- `src/content/rules/resources/`: glossary, etiquette and safety, and the printable cheat sheet (`resource: true` keeps them out of the header nav).
- Optional front matter: `quickAnswer` (answer-first box), `sources` (cited links plus Article `citation`), `printable` (Print / Save as PDF button).
- **Author box:** fill in `AUTHOR` in `site.config.mjs` with a real coach to show the byline and Person schema. It stays hidden while empty.
- **Animations:** `python scripts/make-animations.py` regenerates the animated SVG diagrams in `public/images/anim/`.
- **Image formats:** photos go in as WebP (`npm run check:seo` fails on PNG/JPG/GIF in an `<img>`). Diagrams and animations stay SVG (sharp at any size and smaller). Only the social share image (`og/default.png`), `apple-touch-icon.png`, `favicon-32.png` and `favicon.ico` stay PNG/ICO, because WhatsApp, LinkedIn, iPhones and older browsers need those formats.
- `original-article/`: the article exactly as delivered (reference only; the site does not read it).
- `src/content/info/`: About, Privacy Policy, Terms.
- Front matter: `title` (H1), `metaTitle`, `metaDescription`, `crumb` (nav and breadcrumb label), `level`, `parent`, `draft`, keywords and dates.
- Custom heading anchors: `## Heading {#my-anchor}`.

### Publishing a draft
1. Write the lesson under the outline headings. Answer each FAQ under `## Frequently asked questions`; answered questions automatically become FAQPage schema.
2. Set `draft: false` and update `dateModified`.
3. Build. The page drops `noindex` and is added to `sitemap.xml` and `llms.txt` automatically.

## Deploy

### Hostinger (GitHub Actions + FTP)
Every push to `main` runs `.github/workflows/deploy-hostinger.yml`: install, build, SEO checks, then upload `dist/` to Hostinger. Only changed files are uploaded.

One-time setup in GitHub (**Settings → Secrets and variables → Actions**):

| Type | Name | Value |
|---|---|---|
| Secret | `FTP_SERVER` | FTP host from hPanel → Files → FTP Accounts (e.g. `ftp.your-domain.com` or the IP) |
| Secret | `FTP_USERNAME` | FTP username from the same page |
| Secret | `FTP_PASSWORD` | FTP password |
| Variable | `SITE_URL` | `https://www.your-domain.com` (no trailing slash) |
| Variable (optional) | `FTP_SERVER_DIR` | Folder to upload into; default `./public_html/`. Use `./` if your FTP account already opens inside `public_html`. |
| Variable (optional) | `FTP_PROTOCOL` | Default `ftps`. Set `ftp` only if the deploy fails with a TLS error. |

Then run the workflow from the **Actions** tab (or push a commit). `public/.htaccess` handles HTTPS, trailing slashes, the 404 page and caching on Hostinger.

### Netlify / Vercel (alternative)

- **Netlify:** connect the repo; `netlify.toml` sets the build command, publish directory, Node version and cache headers.
- **Vercel:** import the repo; `vercel.json` sets the framework, trailing slashes and headers.

## After the domain is live
1. Set `SITE_URL`, redeploy, and confirm `https://your-domain/sitemap.xml` and `/robots.txt`.
2. Add the property in Google Search Console and submit `sitemap.xml`. Then inspect `/pickleball-rules/` and request indexing.
3. Do the same in Bing Webmaster Tools; Bing feeds Copilot and ChatGPT search.

## Temporary hosting on Netlify (staging)

Import the GitHub repo at app.netlify.com ("Add new site" > "Import an existing project"). `netlify.toml` already has the build settings. Leave `SITE_URL` unset there: the build then uses the `*.netlify.app` address and switches on **STAGING** mode, so every page is `noindex, nofollow` and `robots.txt` has no sitemap. The Hostinger build from GitHub Actions is never in staging mode. Force staging anywhere with `STAGING=1`.

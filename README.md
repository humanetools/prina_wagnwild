# Prina site — Next.js

A Next.js site that shows the content of a [Prina](https://prina.app) project. Prina Cloud created this repository
from its starter; the code is yours. The site runs on the edge: each request runs your server code for a moment —
there is no server to keep up.

## How it works

1. **Content is read on the server, at request time**, through `lib/prina.ts`. Reads are cached and tagged by
   content type.
2. **A path asks the project which entry lives there.** `app/[...path]/page.tsx` handles every path that has no
   route of its own: the content type's SEO URL pattern (set in Prina) decides which entry a path belongs to.
3. **Every push is built** by `.github/workflows/prina-site.yml` and handed to Prina Cloud, which puts it on a
   **preview address**. The live site changes when that preview is promoted.
4. **Publishing content refreshes the pages.** Prina Cloud calls `app/api/prina/revalidate` on the live site.

## Changing the site

| To do this | Edit |
| :-- | :-- |
| List content types on the home page | `prina.config.json` — `"types": ["product"]` |
| Design the page of a content type | `app/[...path]/page.tsx` (switch on `entry.type`), or a route of its own under `app/` |
| Change the home page | `app/page.tsx` |
| Global styles | `app/globals.css` |

Images and files stay in the project's media library — use `mediaUrl(value, width)` from `lib/prina.ts`.

## Working locally

```bash
npm install
PRINA_URL=https://<your-project>.prina.app npm run dev
```

`npm run preview` runs the site the way it runs on the edge.

## What not to change

- `next.config.ts`: do not turn on `cacheComponents` — it is not supported on the edge yet, and every page would fail.
- The Next.js version in `package.json` is the one this setup was checked with; upgrade it deliberately.
- `.github/workflows/prina-site.yml`: keep its two `prina-site-deploy` steps and the `id-token: write` permission.
- `app/api/prina/revalidate/route.ts`: how published content reaches the running site.

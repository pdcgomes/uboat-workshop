# The website

A single page that introduces Undersea, its aim and its roadmap. Next.js, plain CSS, no other libraries.

    npm install
    npm run dev        # http://localhost:3000
    npm run build

The simulation is copied from the repository root into `public/sim` before each build (`scripts/copy-sim.mjs`), so "Explore the sea" always opens the version on the same branch.

## The reef and the experiments

These come from the commit named in `benches.json`, so that work in progress cannot break them. To show a newer version, put a newer commit from `main` there and open each page once before you push.

The build follows every page's scripts and imports, and stops when a file is missing. If it does, add the folder to the list in `scripts/copy-sim.mjs` (the submarine) or to `parts` in `benches.json` (the rest).

## On Vercel

1. Import the repository and set **Root Directory** to `site`. Everything else is found by itself.
2. Leave **Include files outside the root directory in the Build Step** on. The simulation lies there.
3. With a domain of its own, set `NEXT_PUBLIC_SITE_URL` to it, such as `https://example.com`. It is only used for the picture shown when a link is shared.

## Words

Write for someone who has never heard of the project: no names of tools, tests or earlier versions, and nothing that needs explaining.

## Where things are

| | |
|---|---|
| `lib/content.ts` | The experiments, the weather and the roadmap. Change it together with `ROADMAP.md` |
| `app/page.tsx` | The page and its other words |
| `app/globals.css` | Colours, type and layout |
| `public/img`, `public/film` | Pictures and loops, all rendered by the simulation |
| `tools/` | How they were rendered: `render-boat.cjs`, `render-page.cjs`, `render-animals.cjs` and their `jobs`, then `pictures.py`, `cut.py` and `share.cjs` |

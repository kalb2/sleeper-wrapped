# Sleeper Wrapped

A Spotify Wrapped–style, mobile-first recap for **public** Sleeper fantasy football leagues. Enter a league ID, pick your team, and swipe through slides built from Sleeper’s read-only API.

No API keys, passwords, or paid services.

## What you get

- Portrait slides (swipe or tap edges) with record, PF/PA, best/worst weeks, biggest win, closest loss, top starters, waiver/trade notes, and a shareable summary card
- Server-side proxies for Sleeper and nflverse injury CSVs (avoids browser CORS blocks)
- Clear errors for bad IDs, missing leagues, empty leagues, and slow upstream responses

## Project layout

| Path | Purpose |
|------|---------|
| `public/index.html` | Static app (HTML, CSS, JS) |
| `api/sleeper.js` | Read-only Sleeper API proxy with path allow-list |
| `api/injuries.js` | nflverse weekly injury CSV proxy |
| `scripts/dev.mjs` | Local dev server (static + API handlers) |
| `vercel.json` | Vercel function settings |

There is **one** HTML entrypoint: `public/index.html`. Vercel serves `public/` at the site root.

## Local development

```bash
npm run dev
```

Open `http://localhost:3000`, paste a public league ID, choose a team, and swipe.

Uses `scripts/dev.mjs` by default (no Vercel login). Alternatively: `npm run dev:vercel` if you use the Vercel CLI.

## Deploying (owner)

1. Push this repo to GitHub.
2. Import in Vercel with default settings (no env vars).
3. Share the HTTPS URL; recap links support `?league=…&team=…` query params.

## Data & limits

- Only **read-only** Sleeper routes used by the app are allowed through `api/sleeper.js`.
- Injury matching uses nflverse CSVs (CC BY 4.0).
- In-progress seasons show whatever weeks Sleeper has scored; slides label the season accordingly.
- Commissioner score adjustments and private leagues may limit or skew results.

## Fan project

Independent fan project, not affiliated with Sleeper.
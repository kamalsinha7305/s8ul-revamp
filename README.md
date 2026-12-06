# S8UL Revamp: concept redesign, v2

**Live preview:** https://s8ul-revamp.vercel.app

A gaming-themed, single-site redesign for S8UL that brings the live creators hub, esports, Hall of Fame and the official store together. It was built as a pitch.

> **Unofficial fan-made concept.** It is not affiliated with or endorsed by S8UL. Names, logos and content belong to their owners. The site sets `noindex`, and a disclaimer sits in every footer. Run it locally or share a private preview with S8UL directly. Don't publish it as if it were the official site.

## What's inside

| Route | What it does |
|---|---|
| `/` | Launch-countdown boot screen, an orbit hero (the crest circled by all 16 division emblems), live ticker, a **Live now** strip with a next-up countdown, network stats, a "Six ways in" scroll tour of the site, latest uploads, an emblem marquee, jersey spotlight and Hall of Fame teaser |
| `/live` | **Live hub**: a theater player for whoever is on air, live and scheduled lists (with calendar reminders) and the offline roster. **Squad View** watches up to 4 streams at once with one-click audio focus. |
| `/creators` | All 31 channels as "player cards": rank, power bar, live ring, search, and filters for Live, Founders and 1M+ |
| `/creators/[slug]` | Creator profile: banner, stats and network rank, a player that switches to the live stream automatically, recent uploads and shorts |
| `/videos` | ~300 recent uploads with real view counts: creator chips, a Videos/Shorts toggle, sort, search and theater modal |
| `/merch` | Live prices and stock from **s8ul.club**: size chips (sold out struck through), front/back flip, the jersey's five stars. "Buy" opens the exact size on s8ul.club. |
| `/esports` | EWC 2026 banner, recent title cards and 16 division cards with rosters, coaches and flags, filterable by platform |
| `/hall-of-fame` | Trophy cabinet counters and a scroll-driven timeline of titles, awards and milestones (2018–2026), each linked to its source |

**Rocket motif:** S8UL's line is "Same roots. New heights.", so the site is built around a launch:

- the first visit opens on a 3-2-1 countdown that ends in #GAMEशुरु and a liftoff;
- every page change rides a rocket up a curtain;
- an altitude gauge on the right climbs from 0 to 100 km as you scroll;
- the footer is a launch pad: press **Launch** and the rocket flies you back to the top, unlocking the "Liftoff" achievement;
- on the 404 a lost rocket circles a planet, and the error page shows a rocket with a sputtering engine.

**Animated SVG:** every game S8UL plays has its own animated emblem (a swinging airdrop for BGMI, clashing blades for MLBB, a pickaxe mid-swing for Fortnite, a chess knight making its L-shaped hop, and so on). They orbit the crest in the hero, scroll by in the marquee and mark every division. Each page header also has an animated illustration: a broadcast tower, fanning player cards, a clapperboard, a globe with a satellite, a trophy and a jersey on a swinging hanger. The emblems are original drawings, not the games' logos.

**Sketch layer:** hand-drawn underlines, circles, arrows, notes and rough frames, drawn in as you scroll and inspired by notebook-style portfolios.

**Gaming layer:** XP and levels, 13 achievements with toasts (saved in the browser), a Konami-code "God Mode" theme that turns the site gold (↑↑↓↓←→←→BA), a crosshair cursor, synthesized UI sounds (off by default), 3D tilt cards and confetti. Everything respects *reduce motion*: animations stop, the boot screen is skipped and the drawings appear already drawn.

**Light mode:** the sun/moon button in the navbar switches the site from the night sky to a "paper" theme: notebook grid, ink-dark type, deep-lime accents and a gold that reads on white. The new theme spreads out from the button in a circle (instant with reduced motion). The choice is saved in the browser and applied before the first paint, so pages never flash the wrong theme. Dark is the default. The footer launch pad stays a night scene in both themes, and God Mode has a light version.

**Reliability:** every data section has a loading state, a friendly empty state and a cached fallback, so no section ever shows a raw error. This fixes the "0 members", "404" and "Failed to retrieve clips" problems on s8ul.live today.

## Run it

```bash
npm install
cp .env.example .env.local   # optional: add a YouTube API key (see below)
npm run dev                  # http://localhost:3000
```

Production build: `npm run build && npm start`.

### YouTube API key (optional, recommended)

Without a key, the site still works. It reads YouTube's public RSS feeds and live pages, and uses a saved subscriber snapshot. A key makes live detection faster and keeps subscriber counts fresh:

1. In [Google Cloud Console](https://console.cloud.google.com/), create a project and enable **YouTube Data API v3**.
2. Go to **APIs & Services → Credentials → Create credentials → API key**. Restrict the key to the YouTube Data API.
3. Put it in `.env.local` as `YOUTUBE_API_KEY=...`. It is read only on the server and never reaches the browser.

**Quota:** each live check costs about 4 units (`videos.list` for the newest videos of all 31 channels, 50 IDs per unit). With the 60-second server cache, use stays far below the free 10,000 units a day. The site never calls `search.list`, which costs 100 units.

## How the data works

| Data | Source | Freshness |
|---|---|---|
| Live and scheduled streams | YouTube API (`videos.list`), or each channel's `/live` page without a key | cached 60s; the page polls every 2 min |
| Uploads and view counts | YouTube RSS feeds (free, no key) | 15 min |
| Subscribers, avatars, banners | YouTube API, else `src/data/channels.generated.json` | hours |
| Merch | `s8ul.club/products.json` (Shopify), else `src/data/merch-snapshot.json` | 15 min |
| Esports rosters, Hall of Fame | Curated in `src/data/esports.ts` and `src/data/hall-of-fame.ts`, with a source link per entry | edit by hand |

Built on Next.js 16 with **Cache Components** (`"use cache"` plus `cacheLife` profiles in `next.config.ts`). Pages are prerendered and refresh in the background, so they load instantly.

### Updating the creator list

Edit the roster in `src/data/creators.ts` and the handles in `scripts/resolve-channels.mjs`, then run:

```bash
node scripts/resolve-channels.mjs   # uses YOUTUBE_API_KEY if set, otherwise public channel pages
```

This rewrites `src/data/channels.generated.json` (channel IDs, avatars, banners, subscriber counts).

## Project layout

```
src/app/                 routes (live, creators, videos, merch, esports, hall-of-fame, api/live), icon and social card
src/components/          layout (Navbar, Footer, LaunchPad), home (OrbitHero, Playbook), live, creators, media, merch, esports, fame,
                         brand (Rocket, GameEmblem, PageArt), sketch (doodles, rough frames), fx, ui, providers
src/lib/                 youtube.ts, shop.ts, brand.ts, format.ts, game/ (achievements, sounds)
src/data/                creators, esports, hall-of-fame, site config, generated channel and merch snapshots
scripts/                 resolve-channels.mjs
```

## Ideas for phase 2

- **Partners / media-kit page:** audience reach, sponsors, a "Partner with S8UL" form
- **Jersey customizer:** preview your name and number, then buy on s8ul.club
- **Go-live alerts:** an installable PWA with push notifications for favourite creators
- **Fan accounts:** Discord login, pick'em predictions, XP leaderboard
- **Clips with community voting** (a working version of the broken Clips page), **stream schedule calendar**, **Hindi/English toggle**, and a mini aim-trainer behind the easter egg

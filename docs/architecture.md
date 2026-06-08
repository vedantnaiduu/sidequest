# Architecture

A map of how SideQuest fits together, so you can find the right file fast.

## The big picture

SideQuest is a **single Next.js 16 app** (App Router, Turbopack) with no backend
database — all activity/vibe/quest data is curated and shipped as TypeScript in
`data/`. Live events and Reddit posts are fetched at request time through two API
routes. Player progress (XP, badges) is client-side state.

```
                ┌─────────────────────────────────────────────┐
                │                  Browser                      │
                │  app/page.tsx, discover, events, activity,    │
                │  profile  →  components/*  →  lib/* (logic)    │
                └───────────────┬─────────────────┬─────────────┘
                                │                 │
                    static import            fetch()
                                │                 │
                   ┌────────────▼───────┐  ┌──────▼────────────────┐
                   │ data/*.ts          │  │ app/api/reddit        │
                   │ activities, vibes, │  │ app/api/events        │
                   │ quests             │  │ (server-side proxies) │
                   └────────────────────┘  └──────┬────────────────┘
                                                  │
                                       external APIs (Reddit,
                                       Ticketmaster, SeatGeek, UW iCal)
```

## Routes (`app/`)

| Route | File | What it does |
|-------|------|--------------|
| `/` | `app/page.tsx` | Home — vibe selector, live events strip, random picker, Reddit feed |
| `/discover` | `app/discover/page.tsx` | Browse/filter all activities by vibe + **time of day** |
| `/activity/[id]` | `app/activity/[id]/page.tsx` | Full detail for one activity |
| `/events` | `app/events/page.tsx` | Live events with source/category/age filters |
| `/profile` | `app/profile/page.tsx` | Gamification — XP, level, badges, quest lines |
| `/api/reddit` | `app/api/reddit/route.ts` | Server proxy to Reddit's public JSON API |
| `/api/events` | `app/api/events/route.ts` | Aggregates + normalizes live events |

## Logic modules (`lib/`)

- **`scoring.ts`** — turns a vibe + time of day into a ranked activity list.
  `rankActivities()` gates on vibe and reorders by time fit; `timeScore()` scores
  time independently (used to reorder an already-filtered list, e.g. on
  `/discover`). See [ADR-001](decisions/ADR-001-time-of-day-scoring.md).
- **`time.ts`** — the canonical time-of-day model: the six buckets, their hour
  ranges, midnight-wrapping adjacency, `timeOfDayFromDate()`, and
  `resolveActivityTimes()` which **infers** an activity's time buckets from its
  `hours`/`bestTime`/`lateNight` when `timeOfDay` isn't set explicitly.
- **`events.ts`** — fetches and normalizes live events from configured sources;
  `getLiveEvents()` is the entry point, `hasAnyEventKeys()` reports config state.
- **`gamification.ts`** — XP math, level thresholds, and badge inference rules.
- **`player-store.tsx`** — React context holding client-side player progress.
- **`utils.ts`** — small shared helpers (`cn`, `formatCost`, `isOpenNow`,
  `getTimeOfDay`, `shuffleArray`).

## Data model (`types/`)

`types/index.ts` is the contract for the curated content:

- **`Activity`** — one thing to do (the core record).
- **`Vibe`** — the mood unions (`boys-night`, `date-night`, …). Each has a display
  config in `data/vibes.ts`.
- **`Area`** — the geographic regions covered.
- **`TimeOfDay`** — `morning · midday · afternoon · evening · night · late-night`.

`types/gamification.ts` covers `Quest`, `QuestLine`, `Badge`, `Player`, etc.

## How scoring flows (the core loop)

1. User picks a **vibe** (and optionally a **time of day**; defaults to "now").
2. `rankActivities(activities, { vibe, timeOfDay })`:
   - keeps only activities whose `vibes` include the chosen vibe (**vibe is the gate**),
   - scores each: vibe match (60) + time fit (exact 40 / adjacent 20 / late-night bonus 10),
   - sorts highest first.
3. Time fit uses `resolveActivityTimes()`, so even activities without an explicit
   `timeOfDay` participate via inference.

The design intent: **vibe filters, time reorders.** "Things you do based on the
time" — a boys-night at 9am surfaces different picks than a boys-night at 9pm.

## Conventions worth knowing

- Path alias `@/` points at the repo root (`tsconfig.json`).
- No database — editing content means editing `data/*.ts`.
- API routes are server-side only; secrets stay in `.env.local`.
- See [ADRs](decisions/) for the reasoning behind significant decisions.

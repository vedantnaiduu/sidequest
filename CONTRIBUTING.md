# Contributing to SideQuest

Welcome! This guide gets you from clone to first edit. SideQuest is a Next.js app
that helps you find something to do tonight based on a **vibe** and the **time of
day** — plus live events and a light gamification layer.

If you just want to add activities or tweak copy, you only need the
[Editing the data](#editing-the-data) section. No deep React knowledge required.

## Setup

```bash
git clone <repo-url>
cd SideQuest
npm install
npm run dev          # http://localhost:3000
```

Optional — live ticketed events need API keys (the app works fine without them,
UW campus events and everything else still load):

```bash
cp .env.local.example .env.local   # then fill in keys you have
```

Before you push, make sure these pass:

```bash
npm run lint
npx tsc --noEmit     # type check
npm run build        # production build
```

## Project map

```
app/                    Next.js App Router — each folder is a route
  page.tsx              Home: vibe selector, live events, random picker, reddit feed
  discover/page.tsx     Browse + filter all activities (vibe + time-of-day)
  activity/[id]/page.tsx  Activity detail page
  events/page.tsx       Live events with source/category/age filters
  profile/page.tsx      Gamification profile (XP, badges, quests)
  api/reddit/route.ts   Proxy to Reddit's public JSON API
  api/events/route.ts   Aggregates live events from configured sources

components/             Reusable UI (ActivityCard, EventCard, FilterBar, XPBar, …)

data/                   The stuff you'll most likely edit
  activities.ts         The curated activity list (the heart of the app)
  vibes.ts              The vibe definitions (labels, emoji, colors)
  quests.ts             Gamification quest lines

lib/                    Logic, no JSX
  scoring.ts            Vibe + time-of-day ranking
  time.ts               Time-of-day buckets + inference (see ADR-001)
  events.ts             Live event fetching/normalizing
  gamification.ts       XP, levels, badge rules
  utils.ts              Small shared helpers
  player-store.tsx      Client-side player/progress state

types/                  TypeScript contracts
  index.ts              Activity, Vibe, Area, TimeOfDay, …
  gamification.ts       Quest, Badge, Player, …

docs/                   Specs and decisions — read these to understand "why"
```

## Editing the data

### Add an activity

Open `data/activities.ts` and copy an existing entry. Every field in the
`Activity` type (`types/index.ts`) must be filled unless marked optional (`?`):

```ts
{
  id: "kebab-case-unique-id",
  name: "Place Name",
  description: "What it is and why it's worth doing — be honest and specific.",
  tip: "Insider tip: when to go, where to park, what to order.",
  location: "Neighborhood, WA",
  area: "Issaquah",                 // must be one of the Area union values
  address: "Full street address",
  cost: "$$",                        // "Free" | "$" | "$$" | "$$$"
  costNote: "optional extra detail like a pass requirement",
  vibes: ["chill-hangout", "date-night"],   // one or more Vibe values
  timeOfDay: ["evening", "night"],   // OPTIONAL — see note below
  tags: ["lowercase", "searchable", "keywords"],
  hours: "Daily 9am–10pm",
  lateNight: false,
  friendly420: true,
  coordinates: { lat: 47.5, lng: -122.0 },
  emoji: "🎯",
  distanceFromSammamish: "15 min",
  bestTime: "Weekend afternoons",    // optional free-text hint
}
```

**About `timeOfDay`:** it's optional. If you leave it off, the app *infers* the
right time buckets from `hours`, `bestTime`, and `lateNight` (see
[ADR-001](docs/decisions/ADR-001-time-of-day-scoring.md)). Only set it explicitly
when the inference gets it wrong or you want to override.

`vibes` and `area` are typed unions — your editor will autocomplete the valid
values, and an invalid one fails the type check. That's intentional; it keeps the
data honest.

### Add a vibe

Add a value to the `Vibe` union in `types/index.ts`, then add a matching config
object to `data/vibes.ts` (label, emoji, color, gradient, description). The two
must stay in sync — a `Vibe` with no config (or vice versa) is a bug.

### Add a quest

Quest lines live in `data/quests.ts`. Quest `id`s are namespaced (`host-`,
`night-`, `invite-`) so the badge rules in `lib/gamification.ts` can infer
achievements. See [`docs/gamification-spec.md`](docs/gamification-spec.md) for the
full model before adding goals or rewards.

## Conventions

- **TypeScript everywhere.** Prefer the typed unions; let the compiler catch bad data.
- **`@/` is the project root** (`@/lib/...`, `@/data/...`) — see `tsconfig.json`.
- **Components are presentational**; logic lives in `lib/`. Keep JSX out of `lib/`.
- **Comment the *why*, not the *what*.** If a value is non-obvious (a magic
  number, a workaround), say why it's there.
- **Match the surrounding style** — naming, spacing, and structure of nearby code.

## Workflow

1. Branch off `main`: `git checkout -b your-change`
2. Make the change; run lint + type check + build (see [Setup](#setup)).
3. Commit with a clear message describing the *why*.
4. Open a PR. If you made a notable architectural decision, add an ADR under
   `docs/decisions/` (copy the format of ADR-001).

Questions about why something is built a certain way? Check `docs/` first — that's
what it's for.

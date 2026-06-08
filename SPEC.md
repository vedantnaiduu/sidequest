# Spec: SideQuest

## Objective
A spontaneous activity discovery web app for young adults (target: 20-year-old guy) in the Sammamish / Issaquah / Seattle Washington area.

**User story:** "I'm bored, maybe high or buzzed, and I want to find something actually cool to do tonight — not just Google 'things to do Seattle.'"

**Success criteria:**
- User can pick a vibe (Boys Night, Date Night, 420 Friendly, etc.) and see relevant activities in <2 seconds
- Activities include insider tips, real addresses, honest cost info
- Reddit feed surfaces live local recommendations from r/Seattle
- Live events include concerts, comedy, sports, theater, festivals, and public UW campus events
- Event filters can exclude known 21+ and unknown-age listings when the user wants 18+ eligible events
- Random picker gives a spontaneous suggestion instantly
- All 40+ activities have correct metadata and are filterable

## Tech Stack
- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Data:** Static curated JSON + Reddit JSON API (no auth)

## Commands
```
Dev:   npm run dev
Build: npm run build
Lint:  npm run lint
Start: npm start
```

## Project Structure
```
app/
  page.tsx              ← Home (vibe selector + live events + random picker + reddit feed)
  events/page.tsx       ← Live event discovery with source/category/age filters
  discover/page.tsx     ← Browse/filter all activities
  activity/[id]/page.tsx ← Activity detail
  api/reddit/route.ts   ← Proxy to Reddit JSON API
  globals.css
  layout.tsx
components/
  Header.tsx
  VibeCard.tsx
  ActivityCard.tsx
  FilterBar.tsx
  RandomPicker.tsx
  RedditFeed.tsx
data/
  activities.ts         ← 40+ curated activities with full metadata
  vibes.ts              ← Vibe config (11 vibes)
lib/
  utils.ts
types/
  index.ts
```

## Vibes
boys-night · date-night · chill-hangout · 420-friendly · late-night · adventure · creative · weird-and-wild · solo-adventure · party · budget

## Data Model (Activity)
Each activity has: id, name, description, tip, location, area, address, cost, vibes[], tags[], hours, lateNight, friendly420, coordinates, emoji, distanceFromSammamish

## Areas Covered
- Sammamish (closest, 5–15min)
- Issaquah (10–20min)
- Bellevue/Eastside (20–25min)
- Renton (25min)
- White Center (40min, underrated)
- Seattle proper (30–40min)

## Boundaries
**Always:** Keep activity data honest, distinguish known facts from inferred tags, mobile-first design
**Ask first:** Paid data sources, authenticated campus/student-only integrations, major UI overhauls
**Never:** Fabricate activity details or addresses, mark age eligibility as known without source text, suggest cannabis for under-21 users

## Live Events (always-on)
Events pulled from real feeds/APIs, auto-refreshing — never static.
- **UW Trumba iCal** (no key) — public Seattle campus events from `sea_campus.ics`
- **Ticketmaster Discovery API** (primary paid-event source) — WA music, comedy, sports, and theater classifications
- **SeatGeek API** (secondary concert source, deduped against TM)
- `lib/events.ts` normalizes sources into a unified `LiveEvent`, tags venues with drive-time from Sammamish, detects explicit age labels, dedupes, sorts soonest-first
- `app/api/events/route.ts` — `export const revalidate = 1800` → Next.js refetches at most every 30 min, serves cache between. Client also re-polls every 15 min. No cron, no manual updates.
- `/events` page + homepage feed (`components/EventsFeed.tsx`, `EventCard.tsx`)
- Keys live in `.env.local` (see `.env.local.example`); UW events still work if paid-event keys are absent.

## SideQuest Layer
Events should not be shown as plain listings. Each event can carry a `sideQuestHook` that adds a constraint, pre-game, post-game, campus detour, outfit rule, food stop, or character rule. This supports "experience maxing": combining normal errands, live events, and small game mechanics into something new.

## Age and Access Rules
- `18+ OK` includes only known all-ages, known 18+, and public UW listings.
- Known 21+ and unknown-age events are excluded from the 18+ filter.
- Ticketmaster age details must be confirmed on the event page or venue site when unclear.
- Cannabis-related quests are treated as 21+ in Washington and should avoid driving assumptions.

### Why NOT TikTok / Facebook
- **TikTok:** no public search API (Research API is academics-only; Display API is own-content-only). Third-party scrapers cost money, violate ToS, break constantly. Deliberately excluded.
- **Facebook events:** public Graph API event access removed in 2018. Direct scraping = IP bans + ToS violation. Deliberately excluded.
- Social-discovery need is served by event APIs + the Reddit feed instead.

## Open Questions / Future Features
- User-submitted activities
- Real-time "what's open now" using actual hours parsing
- Location detection to sort by actual distance
- Push notifications for time-based suggestions (e.g. "Rufus Du Sol just dropped at the Gorge")
- Bandsintown integration to follow specific artists

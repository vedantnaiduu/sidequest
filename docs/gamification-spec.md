# Spec: SideQuest — Social, Gamified, Event-Based Layer

> Status: Draft v1 · Owner: founder · Companion doc: [`age-gate-plan.md`](./age-gate-plan.md)
> This spec evolves SideQuest from a **single-player static discovery app** into a **social, addictive, event-based game**. It builds on the existing code (`types/index.ts`, `data/activities.ts`, `lib/scoring.ts`, the App Router pages) and the existing "quest" framing already in the UI.

---

## 1. Objective

Turn "I'm bored, what do I do tonight?" into "Who's doing a SideQuest tonight, and what do I get for showing up?"

**Vision:** Activities become **quests**. Users **host** and **join** real-world events, earn **XP / streaks / badges**, climb **friend leaderboards**, and build a profile (investment) they don't want to abandon. The loop is designed to be genuinely habit-forming — *and* to stay on the right side of the dark-patterns line (see §9).

**Audience:** 18+ only. The catalog is already adult-skewed (dispensaries, casinos, bars, late-night). Age gating is a **hard prerequisite**, specified separately in [`age-gate-plan.md`](./age-gate-plan.md). Nothing in this spec ships before the L0 gate is live.

### Success criteria
- A user can **create an event** from any activity (or freeform) and invite friends in < 30s.
- A user can **join an event** and see who else is going, with expressive RSVPs (not just yes/no).
- Returning users have a reason to come back **daily/weekly** that isn't a dark pattern: streaks tied to real-world attendance, friend activity, new local quests.
- Day-1 / Day-7 / Day-30 retention and weekly-active-hosts become the north-star metrics.

---

## 2. The engagement engine (Hook model → SideQuest)

The whole design is one loop, repeated until it's a habit. (Eyal's Hook model: Trigger → Action → Variable Reward → Investment.)

| Stage | Generic | SideQuest implementation |
|---|---|---|
| **Trigger** | External notification / internal "I'm bored" | Push/notif: "3 friends are going out Friday", "New quest unlocked near you", "Your streak ends tonight". Internal: boredom → open app. |
| **Action** | Simplest behavior toward reward | Pick a vibe (already exists) → see quests → **join** or **create** an event. One tap. |
| **Variable reward** | Unpredictable payoff | *Tribe:* who RSVP'd, reactions, post-event photos/recaps. *Hunt:* new quests dropping, limited-spot events, surprise XP/loot. *Self:* XP gain, level-up, badge unlock, streak extended. |
| **Investment** | User loads the next trigger | Hosting events, adding friends, building streaks, earning a reputation/level. Each deposit raises the cost of leaving and seeds the next trigger. |

**Design rule:** every screen should advance the loop. The variable element (which reward, when) is what creates the pull — surface XP/badges/RSVPs unpredictably, not on a fixed schedule.

### The three reward types, mapped
- **Tribe (social):** RSVP lists, reactions/comments, "your friend just joined", attendance photos, kudos. *Cheapest, strongest retention lever — prioritize.*
- **Hunt (resource):** discovering new local quests, snagging limited spots, unlocking new quest lines, surprise drops.
- **Self (mastery):** XP, levels, streaks, badges, completed-quest count, reputation as a reliable host/attendee.

---

## 3. Core features

### 3.1 Events ("quests you can host/join")
The headline pivot. An **Event** is an instance of doing something — built from an existing `Activity` or freeform.

- **Create:** from an activity detail page ("Host this") or from scratch. Fields: title, activity (optional link), date/time, place, capacity, vibe(s), 18+ flag, visibility (friends / public-local / invite-only), description.
- **Join / RSVP:** expressive RSVP — `going` / `maybe` / `cant` plus an emoji reaction (à la Partiful; this is what turns an RSVP list into a social space). Show the attendee list with avatars.
- **Interact:** comments/reactions on the event; post-event photo recap thread.
- **Share-out:** every event has a shareable link openable to iMessage / WhatsApp / IG DM / Discord (distribution = growth loop). Sharing should be one tap and should pre-fill a good preview (OG image with cover + attendee count).

### 3.2 Social graph
- Lightweight profiles: handle, avatar, level, badges, streak, events hosted/attended.
- Friends/follow. "Friends going out this week" feed is a primary trigger surface.
- Privacy-first defaults given 18+ + IRL meetups: control who sees your events and attendance; block/report from day one (see §9 safety).

### 3.3 Gamification mechanics
Backed by the data: gamification lifts retention ~22%; streaks + milestones cut 30-day churn ~35%; 7+ day streaks make users ~2.3× more likely to engage daily.

- **XP & levels** — earn XP for attending (most), hosting (more), bringing friends, completing quest lines. Levels unlock cosmetic/profile flex + (later) host perks.
- **Streaks** — *anchor to real-world attendance, not app-opens.* "3 weeks straight you did a SideQuest." App-open streaks feel hollow for an IRL product and edge toward manipulation. One streak-freeze/skip token per period to avoid punishing real life.
- **Quests & quest lines** — time-boxed or themed missions: "Attend 2 events this month," "Host your first," "Meet 5 new people," "Complete the Nightlife line (5 spots)." Maps perfectly to the app name and the existing vibe taxonomy.
- **Badges** — collectible status for milestones (First Host, Night Owl, Trivia Champ, Explorer-of-area). Cheap to build, strong Self reward.
- **Leagues / leaderboards** — weekly, scoped to **friends** or **city** (not global — keep it social and attainable). Most social of the mechanics.
- **Surprise/variable rewards** — occasional bonus XP, mystery quest drops, limited-spot "tonight only" events. This is where the variability that drives craving lives.

### 3.4 Discovery (evolve, don't replace)
- Keep vibe selector + `rankActivities` scoring. Extend ranking to surface **events** (with friends going / spots left / starting soon), not just static activities.
- "Tonight" surface: live events near you starting in the next few hours.

---

## 4. Data model extensions

Builds on `types/index.ts`. Today everything is static and serverless; events + users require persistence (see §6 and the age-gate plan — a datastore is a shared prerequisite).

```ts
// New, alongside existing Activity / Vibe / RedditPost

export interface User {
  id: string
  handle: string
  avatarUrl?: string
  level: number
  xp: number
  streakCount: number
  streakFreezeTokens: number
  badges: BadgeId[]
  ageBand: "18plus"          // see age-gate-plan.md; only band is stored, never raw DOB
  ageVerifiedAt: string      // ISO
  createdAt: string
}

export type RSVPStatus = "going" | "maybe" | "cant"

export interface RSVP {
  userId: string
  status: RSVPStatus
  reaction?: string          // emoji — expressive RSVP
  at: string
}

export interface SideQuestEvent {
  id: string
  hostId: string
  title: string
  activityId?: string        // optional link to an existing Activity
  description?: string
  startsAt: string           // ISO
  endsAt?: string
  area: Area                 // reuse existing Area union
  placeName: string
  address?: string
  coordinates?: { lat: number; lng: number }
  vibes: Vibe[]              // reuse existing Vibe union
  capacity?: number
  is18Plus: boolean          // most are true; enforced by age gate
  visibility: "friends" | "public-local" | "invite-only"
  rsvps: RSVP[]
  coverEmoji?: string
  createdAt: string
}

export type BadgeId =
  | "first-host" | "first-quest" | "night-owl"
  | "explorer" | "social-butterfly" | "streak-7" | "streak-30" /* … */

export interface Quest {           // a gamified mission, distinct from an Activity
  id: string
  title: string
  description: string
  goal: { type: "attend" | "host" | "invite" | "complete-line"; count: number }
  rewardXp: number
  rewardBadge?: BadgeId
  expiresAt?: string
  area?: Area
}
```

**Reuse note:** `Vibe`, `Area`, `TimeOfDay`, and the `scoreActivity`/`rankActivities` logic carry straight over — events get scored the same way activities do, plus social/recency boosts.

---

## 5. Notifications (the trigger layer)

Triggers are the top of the loop — without them retention leaks. Keep them honest (real value, not fake urgency).
- **Social:** "X joined your event", "Y is going out Friday", new comment/reaction.
- **Streak:** gentle, once, before it lapses — never spammy guilt loops.
- **Discovery:** new quest near you, limited-spot event tonight.
- **Channels:** web push first (PWA); SMS/native push when wrapped. Per-category opt-outs, honest defaults (no pre-ticked everything).

---

## 6. Phased rollout

Each phase is independently shippable and testable. **Phase 0 (age gate) blocks everything** — see [`age-gate-plan.md`](./age-gate-plan.md).

| Phase | Scope | Prereqs | Outcome |
|---|---|---|---|
| **0. Age gate (L0)** | Hard 18+ self-attested DOB gate, signed cookie | none | Legally defensible to ship adult content/events |
| **1. Accounts + persistence** | Minimal auth + a datastore (the first backend) | Phase 0 | Users exist; foundation for everything social |
| **2. Events MVP** | Create / join / expressive RSVP / attendee list / share link | Phase 1 | The core social loop works end-to-end |
| **3. Gamification core** | XP, levels, attendance streaks, badges | Phase 2 | The Self reward + habit loop |
| **4. Social graph + feed** | Friends, "friends going out" feed, profiles | Phase 2 | The Tribe reward + primary trigger surface |
| **5. Leagues + quests + drops** | Weekly leagues, quest lines, surprise rewards | Phases 3–4 | Variability + competition; full Hook loop |
| **6. Notifications + PWA** | Web push triggers, installable PWA | Phases 2–5 | Closes the loop; re-engagement |

> Note: Phases 2+ require a backend + datastore, which the app does **not** have today (it's static TS data + one Reddit proxy route). Phase 1 is the real architectural lift; everything social depends on it.

---

## 7. Metrics

- **North star:** Weekly Active Hosts + events-with-2-plus-attendees / week.
- **Funnel:** install → age-pass → account → first join → first host → 2nd event.
- **Retention:** D1 / D7 / D30; streak adoption; % users with 7+ day streak.
- **Loop health:** invites sent/event, RSVP rate, share-link click-through (the growth loop), notification opt-in & CTR.

---

## 8. Boundaries

**Always:** 18+ gate enforced before any event content; honest data (real addresses/prices — existing rule); mobile-first; one-tap share-out; block/report present from the first social release.

**Ask first (founder decision):** which auth + datastore to adopt (Phase 1); whether public-local events are allowed at launch vs. friends-only; monetization model (Partiful stays free, monetizes food orders — a possible analog).

**Never:** ship social/event features without the age gate; fabricate event data; use dark patterns (see §9); expose a user's location/attendance without their control.

---

## 9. Ethics & regulatory guardrails (non-negotiable)

You're stacking *maximally engaging* + *18+* + *real-world meetups* — the most-scrutinized corner of consumer tech. The FTC defines dark patterns as designs that "trick or manipulate users into choices they wouldn't otherwise make" and is actively enforcing (e.g. the $2.5B Amazon settlement, Sept 2025, over manipulative subscription flows). Stay on the value side of the line:

- **Engagement that delivers real value = fine** (streaks that reward genuinely going out). **Manipulation that traps = liability** (fake urgency, impossible-to-leave, guilt spirals).
- **Easy exit:** leaving an event, muting notifications, and deleting an account must be as easy as joining.
- **No fake scarcity / fake social proof** ("3 people viewing this"). Limited spots must be *real*.
- **Streaks that respect real life:** freeze tokens; no aggressive guilt notifications.
- **Safety as a feature (IRL duty of care):** verified-age profiles, report/block, no-show flags, public-meetup defaults, "share my location with a friend" for safety. IRL meetups carry liability a content app doesn't.

---

## 10. Open questions
- Auth + datastore choice for Phase 1 (founder call — drives everything social).
- Public-local discovery at launch, or friends-only first (safety vs. growth trade-off)?
- Monetization: free + food/partner orders (Partiful model) vs. host/premium tiers?
- Geographic launch: stay hyperlocal (Sammamish/Issaquah/Seattle, where the catalog is real) before expanding — owning a demo beats being for everyone.
- Native wrapper timing — unlocks store age signals (L2 in the age-gate plan) + real push.

---

### Sources (research backing this spec)
- Hook model / variable rewards — Nir Eyal (nirandfar.com), ProductPlan, Userpilot
- Gamification retention data (streaks, churn) — Plotline, Trophy.so, StriveCloud (Duolingo)
- Event-social mechanics — Partiful (CNBC, TIME100 2025); swipe-fatigue trend (Events & Adventures, Selfup)
- Dark-patterns / FTC enforcement — Berkeley Tech Law Journal (2025), FTC

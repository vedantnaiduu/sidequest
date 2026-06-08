# ADR-001: Time-of-day as a scoring modifier

## Status
Accepted

## Date
2026-06-08

## Context
SideQuest's core interaction is "pick a vibe, get things to do." A vibe alone is
too coarse: a *Boys Night* at 9am (coffee, a hike, bike park) is a different set
of suggestions than a *Boys Night* at 9pm (bar, mini golf, Topgolf). We wanted the
results to reflect **what you actually do at the current time** without forcing the
user to apply yet another filter.

Constraints:
- The activity dataset (40+ entries) already existed with loose, free-text time
  hints (`hours`, `bestTime`) and a `lateNight` boolean — but no structured time field.
- Work on the dataset and pages was happening in parallel, so a solution that
  required hand-editing every activity would be slow and collision-prone.
- We didn't want time to *hide* relevant vibe matches — only to influence ordering.

## Decision
Model time of day as **six buckets** (`morning · midday · afternoon · evening ·
night · late-night`) and treat it as a **scoring modifier on top of the vibe**, not
a hard filter.

- **Vibe is the gate.** `rankActivities()` returns only activities matching the
  chosen vibe.
- **Time reorders within that set.** Score = vibe match (60) + time fit (exact 40,
  adjacent bucket 20) + a late-night bonus (10) for venues open after dark.
- **Adjacency wraps around midnight** — `late-night` and `morning` are neighbors,
  so a 1am search still gives partial credit to early-morning activities.
- **Times are inferred when not declared.** `resolveActivityTimes()` derives an
  activity's buckets from its existing `hours`/`bestTime`/`lateNight` (parsing time
  ranges like `8am–10pm`, keyword matching `brunch`/`sunset`/`midnight`, and
  expanding `Dawn – dusk`). An explicit optional `timeOfDay` field overrides the
  inference.

All time logic lives in one canonical module, `lib/time.ts`.

## Alternatives Considered

### Time as a hard filter
- Pros: simple; results strictly match the selected window.
- Cons: a great vibe match gets dropped just because its hours are fuzzy; empty
  result sets are common with sparse time data.
- Rejected: contradicts the intent — time should *shape* a vibe search, not gut it.

### Hand-annotate `timeOfDay` on every activity
- Pros: most accurate; no inference guesswork.
- Cons: 40+ manual edits, ongoing burden for every new activity, and high collision
  risk with the parallel work on `activities.ts`.
- Rejected (as the *requirement*): kept as an *optional override* instead, with
  inference as the default so the dataset works as-is.

### Reuse the existing 4-bucket `getTimeOfDay()` in `lib/utils.ts`
- Pros: already there.
- Cons: only four buckets (`morning/afternoon/evening/late-night`), no `midday` or
  `night` distinction, and it lived separately from any scoring.
- Rejected: collapsed it into the canonical six-bucket model so there's one source
  of truth (the old function now delegates to `timeOfDayFromDate()`).

## Consequences
- Adding an activity does **not** require setting `timeOfDay` — inference handles it.
  Set it explicitly only to correct or override.
- `lib/time.ts` is the single place to change buckets, hour boundaries, or adjacency.
- `/discover` defaults the time picker to the current bucket, so results open
  "tuned for now"; choosing "Any time" disables time sorting.
- Inference is heuristic. An activity with only a single bound (e.g. "Best before
  9pm" and no range) may resolve to no buckets — it then degrades gracefully (vibe
  carries it, no time boost or penalty). Extending the parser for single-bound
  phrases is a known future improvement.
- The vibe/time weights (60/40/20/10) are tunable constants in `lib/scoring.ts`.

import type { Activity, TimeOfDay, Vibe } from "@/types"
import { bucketDistance, resolveActivityTimes } from "@/lib/time"

export interface SearchContext {
  vibe: Vibe
  timeOfDay: TimeOfDay
}

// How much each signal is worth. Vibe is the primary intent; time shapes it.
const WEIGHTS = {
  vibe: 60,
  timeExact: 40,
  timeAdjacent: 20,
  lateNightBonus: 10,
} as const

/**
 * How well an activity fits a time of day, independent of vibe. Used both inside
 * the full score and on its own to reorder an already-filtered list.
 */
export function timeScore(activity: Activity, timeOfDay: TimeOfDay): number {
  let score = 0

  // Explicit times if present, otherwise inferred from hours/bestTime/lateNight.
  const times = resolveActivityTimes(activity)
  if (times.includes(timeOfDay)) {
    score += WEIGHTS.timeExact
  } else if (times.length > 0) {
    const nearest = Math.min(...times.map((t) => bucketDistance(t, timeOfDay)))
    if (nearest === 1) score += WEIGHTS.timeAdjacent
  }

  // After dark, things that actually stay open at night earn a nudge.
  if ((timeOfDay === "night" || timeOfDay === "late-night") && activity.lateNight) {
    score += WEIGHTS.lateNightBonus
  }

  return score
}

/**
 * Score an activity against a vibe + time-of-day search.
 * Higher is better; the vibe is the primary signal and time shapes it.
 */
export function scoreActivity(activity: Activity, ctx: SearchContext): number {
  const vibe = activity.vibes.includes(ctx.vibe) ? WEIGHTS.vibe : 0
  return vibe + timeScore(activity, ctx.timeOfDay)
}

/**
 * Rank activities for a search. The vibe is the gate — only activities that
 * match the chosen vibe are returned; time-of-day reorders within that set
 * (best-fitting times float to the top).
 */
export function rankActivities(
  activities: Activity[],
  ctx: SearchContext
): Activity[] {
  return activities
    .filter((activity) => activity.vibes.includes(ctx.vibe))
    .map((activity) => ({ activity, score: scoreActivity(activity, ctx) }))
    .sort((a, b) => b.score - a.score)
    .map(({ activity }) => activity)
}

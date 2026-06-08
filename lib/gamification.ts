// Pure gamification logic: level math, badge rules, streak helpers.
// No React, no storage — easy to unit test and reuse server-side later.

import type { Badge, BadgeId, LevelInfo, Player } from "@/types/gamification"

// XP awarded per action (the "Self" reward — see gamification-spec.md §2).
export const XP = {
  checkIn: 15,
  attend: 25,
  host: 50,
  invite: 10,
} as const

/** Total cumulative XP required to *reach* a given level (level 1 = 0). */
export function totalXpForLevel(level: number): number {
  // Rising cost: level n needs 100*(n-1) more than the previous → sum.
  const n = Math.max(1, level) - 1
  return 100 * ((n * (n + 1)) / 2)
}

/** Resolve an XP total into level + progress toward the next level. */
export function levelFromXp(xp: number): LevelInfo {
  let level = 1
  while (xp >= totalXpForLevel(level + 1)) level++
  const base = totalXpForLevel(level)
  const span = totalXpForLevel(level + 1) - base
  const intoLevel = xp - base
  return {
    level,
    intoLevel,
    span,
    pct: span === 0 ? 0 : Math.round((intoLevel / span) * 100),
    total: xp,
  }
}

export const BADGES: Badge[] = [
  { id: "first-quest", label: "First Quest", emoji: "🎯", description: "Completed your first quest" },
  { id: "host", label: "Host", emoji: "🎪", description: "Hosted a SideQuest" },
  { id: "night-owl", label: "Night Owl", emoji: "🦉", description: "Completed a late-night quest" },
  { id: "social-butterfly", label: "Social Butterfly", emoji: "🦋", description: "Invited 3 friends" },
  { id: "streak-3", label: "On a Roll", emoji: "🔥", description: "3-day streak" },
  { id: "streak-7", label: "Unstoppable", emoji: "⚡", description: "7-day streak" },
  { id: "explorer", label: "Explorer", emoji: "🗺️", description: "Completed 5 quests" },
]

export function badgeById(id: BadgeId): Badge {
  return BADGES.find((b) => b.id === id) ?? { id, label: id, emoji: "🏅", description: "" }
}

/**
 * Recompute which badges a player has earned from their current stats.
 * Pure: returns the full set of earned ids (order-stable).
 */
export function evaluateBadges(player: Player): BadgeId[] {
  const earned = new Set<BadgeId>()
  // Marking "going" to a real event counts as doing a quest, alongside completions.
  const completed = player.completedQuestIds.length + player.goingEventIds.length

  if (completed >= 1) earned.add("first-quest")
  if (completed >= 5) earned.add("explorer")
  if (player.completedQuestIds.some((id) => id.startsWith("host-"))) earned.add("host")
  if (player.completedQuestIds.some((id) => id.startsWith("night-"))) earned.add("night-owl")
  if (player.completedQuestIds.some((id) => id.startsWith("invite-"))) earned.add("social-butterfly")
  if (player.streakCount >= 3) earned.add("streak-3")
  if (player.streakCount >= 7) earned.add("streak-7")

  // Preserve any already-earned badge that no longer recomputes (sticky rewards).
  player.earnedBadgeIds.forEach((id) => earned.add(id))
  return BADGES.map((b) => b.id).filter((id) => earned.has(id))
}

/** Local YYYY-MM-DD key for streak bookkeeping. */
export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

function dayDiff(a: string, b: string): number {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000)
}

/**
 * Apply a daily check-in to streak state.
 * Same day → no change. Consecutive day → +1. Gap → reset to 1.
 * Returns the new streak fields (does not mutate).
 */
export function applyCheckIn(
  lastCheckIn: string | undefined,
  streakCount: number,
  today = todayKey()
): { streakCount: number; lastCheckIn: string; changed: boolean } {
  if (lastCheckIn === today) {
    return { streakCount, lastCheckIn: today, changed: false }
  }
  if (lastCheckIn && dayDiff(lastCheckIn, today) === 1) {
    return { streakCount: streakCount + 1, lastCheckIn: today, changed: true }
  }
  return { streakCount: 1, lastCheckIn: today, changed: true }
}

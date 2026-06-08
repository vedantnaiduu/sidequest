// Gamification domain types — see docs/gamification-spec.md.
// Kept in a dedicated module (not types/index.ts) so this can be built in
// parallel with the live-events work without edit collisions.

import type { Vibe, Area } from "@/types"

export type BadgeId =
  | "first-quest"
  | "host"
  | "night-owl"
  | "social-butterfly"
  | "streak-3"
  | "streak-7"
  | "explorer"

export interface Badge {
  id: BadgeId
  label: string
  emoji: string
  description: string
}

export type QuestGoal =
  | { type: "attend"; count: number }
  | { type: "host"; count: number }
  | { type: "invite"; count: number }
  | { type: "checkin"; count: number }

/** A single gamified mission inside a quest line. */
export interface Quest {
  id: string
  title: string
  description: string
  goal: QuestGoal
  rewardXp: number
  vibe?: Vibe
  area?: Area
}

/** A themed sequence of quests (e.g. "Nightlife"). */
export interface QuestLine {
  id: string
  title: string
  emoji: string
  blurb: string
  quests: Quest[]
}

/** The signed-in player. Only an age BAND is stored — never a raw DOB. */
export interface Player {
  handle: string
  avatar: string
  xp: number
  streakCount: number
  lastCheckIn?: string // YYYY-MM-DD
  completedQuestIds: string[]
  goingEventIds: string[] // live events the player marked "going" (awards attend XP)
  earnedBadgeIds: BadgeId[]
}

/** A member of the (seeded) friends league. */
export interface LeagueMember {
  handle: string
  avatar: string
  xp: number
  isYou?: boolean
}

/** Derived level info for a given XP total. */
export interface LevelInfo {
  level: number
  intoLevel: number // xp earned toward the next level
  span: number // xp needed to clear this level
  pct: number // 0–100 progress to next level
  total: number
}

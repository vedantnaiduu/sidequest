"use client"

// Client-side player progression store, persisted to localStorage.
// Implemented with useSyncExternalStore (the React 19 idiom for reading from an
// external system) so there's no effect-based hydration and no SSR mismatch.
// This is the Phase-3 gamification MVP from gamification-spec.md running with no
// backend; when accounts land (Phase 1), swap persist()/hydrate() for the server
// and keep the usePlayer() surface identical.

import { useSyncExternalStore } from "react"
import type { Player } from "@/types/gamification"
import {
  applyCheckIn,
  evaluateBadges,
  levelFromXp,
  todayKey,
  XP,
} from "@/lib/gamification"
import { questLines } from "@/data/quests"

const STORAGE_KEY = "sidequest:player:v1"

const DEFAULT_PLAYER: Player = {
  handle: "you",
  avatar: "🎮",
  xp: 0,
  streakCount: 0,
  completedQuestIds: [],
  goingEventIds: [],
  earnedBadgeIds: [],
}

const questXp = new Map(
  questLines.flatMap((line) => line.quests.map((q) => [q.id, q.rewardXp] as const))
)

interface Snapshot {
  player: Player
  ready: boolean
  lastReward: { xp: number; nonce: number } | null
}

// ─── module-level store ──────────────────────────────────────────────────────
let player: Player = DEFAULT_PLAYER
let ready = false
let lastReward: Snapshot["lastReward"] = null
let nonce = 0

const listeners = new Set<() => void>()

// Snapshots must be referentially stable between changes (useSyncExternalStore
// compares by identity), so we cache and only rebuild on mutation.
let clientSnapshot: Snapshot = { player, ready, lastReward }
const serverSnapshot: Snapshot = clientSnapshot

function rebuild() {
  clientSnapshot = { player, ready, lastReward }
}

function emit() {
  rebuild()
  listeners.forEach((l) => l())
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(player))
  } catch {
    /* storage unavailable → in-memory only */
  }
}

function hydrateOnce() {
  if (ready) return
  ready = true
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) player = { ...DEFAULT_PLAYER, ...JSON.parse(raw) }
  } catch {
    /* corrupt storage → start fresh */
  }
  rebuild()
}

/** Commit new player state, recompute badges, flash an optional XP reward. */
function commit(next: Player, reward = 0) {
  player = { ...next, earnedBadgeIds: evaluateBadges(next) }
  if (reward > 0) {
    nonce += 1
    lastReward = { xp: reward, nonce }
  }
  persist()
  emit()
}

// ─── actions (stable module references) ──────────────────────────────────────
export function checkIn() {
  const res = applyCheckIn(player.lastCheckIn, player.streakCount)
  if (!res.changed) return
  commit(
    { ...player, xp: player.xp + XP.checkIn, streakCount: res.streakCount, lastCheckIn: res.lastCheckIn },
    XP.checkIn
  )
}

export function completeQuest(questId: string) {
  if (player.completedQuestIds.includes(questId)) return
  const reward = questXp.get(questId) ?? 0
  commit(
    { ...player, xp: player.xp + reward, completedQuestIds: [...player.completedQuestIds, questId] },
    reward
  )
}

export function uncompleteQuest(questId: string) {
  if (!player.completedQuestIds.includes(questId)) return
  const reward = questXp.get(questId) ?? 0
  commit({
    ...player,
    xp: Math.max(0, player.xp - reward),
    completedQuestIds: player.completedQuestIds.filter((id) => id !== questId),
  })
}

/** Toggle "going" on a live event. Going awards attend XP; nightlife earns Night Owl. */
export function toggleGoing(eventId: string, isNight = false) {
  const going = player.goingEventIds.includes(eventId)
  if (going) {
    commit({
      ...player,
      xp: Math.max(0, player.xp - XP.attend),
      goingEventIds: player.goingEventIds.filter((id) => id !== eventId),
    })
  } else {
    // Night Owl is sticky once earned (evaluateBadges preserves prior badges).
    const earnedBadgeIds = isNight
      ? Array.from(new Set([...player.earnedBadgeIds, "night-owl" as const]))
      : player.earnedBadgeIds
    commit(
      {
        ...player,
        xp: player.xp + XP.attend,
        goingEventIds: [...player.goingEventIds, eventId],
        earnedBadgeIds,
      },
      XP.attend
    )
  }
}

export function reset() {
  commit(DEFAULT_PLAYER)
}

// ─── React binding ───────────────────────────────────────────────────────────
function subscribe(cb: () => void) {
  hydrateOnce() // first subscriber pulls from localStorage
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function usePlayer() {
  const snap = useSyncExternalStore(subscribe, () => clientSnapshot, () => serverSnapshot)
  return {
    player: snap.player,
    ready: snap.ready,
    lastReward: snap.lastReward,
    level: levelFromXp(snap.player.xp),
    checkedInToday: snap.player.lastCheckIn === todayKey(),
    checkIn,
    completeQuest,
    uncompleteQuest,
    reset,
  }
}

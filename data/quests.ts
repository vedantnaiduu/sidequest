import type { QuestLine, LeagueMember } from "@/types/gamification"

// Seed quest lines. Quest ids are namespaced (host-, night-, invite-) so the
// badge rules in lib/gamification.ts can infer achievements from completions.
export const questLines: QuestLine[] = [
  {
    id: "first-steps",
    title: "First Steps",
    emoji: "🌱",
    blurb: "Get the loop going. Your first few side quests.",
    quests: [
      {
        id: "checkin-1",
        title: "Check in today",
        description: "Open SideQuest and check in. Start a streak.",
        goal: { type: "checkin", count: 1 },
        rewardXp: 15,
      },
      {
        id: "attend-first",
        title: "Go on your first quest",
        description: "Pick a vibe and actually go do something.",
        goal: { type: "attend", count: 1 },
        rewardXp: 25,
      },
      {
        id: "host-first",
        title: "Host your first hang",
        description: "Create an event and invite a friend.",
        goal: { type: "host", count: 1 },
        rewardXp: 50,
      },
    ],
  },
  {
    id: "nightlife",
    title: "Nightlife",
    emoji: "🌙",
    blurb: "Bars, late-night, karaoke, the after-hours circuit.",
    quests: [
      {
        id: "night-karaoke",
        title: "Karaoke run",
        description: "Hit a karaoke spot after 9pm.",
        goal: { type: "attend", count: 1 },
        rewardXp: 30,
        vibe: "late-night",
        area: "Seattle",
      },
      {
        id: "night-barcade",
        title: "Barcade crawl",
        description: "Two barcades in one night.",
        goal: { type: "attend", count: 2 },
        rewardXp: 45,
        vibe: "boys-night",
      },
      {
        id: "night-rooftop",
        title: "Rooftop golden hour",
        description: "Catch a sunset from a rooftop bar.",
        goal: { type: "attend", count: 1 },
        rewardXp: 30,
        vibe: "date-night",
      },
    ],
  },
  {
    id: "social",
    title: "Social Climber",
    emoji: "🦋",
    blurb: "Bring people along. The tribe reward.",
    quests: [
      {
        id: "invite-3",
        title: "Bring the crew",
        description: "Invite 3 friends to a quest.",
        goal: { type: "invite", count: 3 },
        rewardXp: 40,
      },
      {
        id: "attend-group",
        title: "Squad outing",
        description: "Go on a quest with 4+ people.",
        goal: { type: "attend", count: 1 },
        rewardXp: 35,
        vibe: "party",
      },
    ],
  },
]

// Seeded friends league — the competitive/Tribe surface. "You" is injected by
// the store with live XP so the leaderboard reorders as you play.
export const seedLeague: LeagueMember[] = [
  { handle: "maya_207", avatar: "🦄", xp: 540 },
  { handle: "deja", avatar: "🌊", xp: 410 },
  { handle: "tlund", avatar: "🐺", xp: 295 },
  { handle: "kfreeman", avatar: "🍄", xp: 180 },
  { handle: "biggie_p", avatar: "🐉", xp: 95 },
]

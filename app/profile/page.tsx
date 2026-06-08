"use client"

import { AnimatePresence, motion } from "framer-motion"
import { Flame, Sparkles, Trophy, RotateCcw } from "lucide-react"
import { usePlayer } from "@/lib/player-store"
import { questLines } from "@/data/quests"
import XPBar from "@/components/XPBar"
import BadgeGrid from "@/components/BadgeGrid"
import QuestLineCard from "@/components/QuestLineCard"
import LeagueBoard from "@/components/LeagueBoard"

function ProfileInner() {
  const { player, ready, level, lastReward, checkedInToday, checkIn, reset } = usePlayer()

  if (!ready) {
    return <div className="min-h-screen bg-zinc-950" />
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* XP reward flash */}
      <AnimatePresence>
        {lastReward && (
          <motion.div
            key={lastReward.nonce}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-violet-600 text-white text-sm font-bold px-4 py-2.5 rounded-full shadow-lg shadow-violet-900/40"
          >
            <Sparkles className="w-4 h-4" />+{lastReward.xp} XP
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero / player header */}
      <div className="relative overflow-hidden bg-gradient-to-b from-zinc-900 to-zinc-950 border-b border-zinc-800">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-900/20 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-3xl mx-auto px-4 py-10 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-4xl shrink-0">
              {player.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-black text-white leading-none">@{player.handle}</h1>
              <div className="flex items-center gap-3 mt-2">
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-orange-300">
                  <Flame className="w-4 h-4" />
                  {player.streakCount} day streak
                </span>
                <span className="inline-flex items-center gap-1 text-sm text-zinc-400">
                  <Trophy className="w-4 h-4" />
                  {player.earnedBadgeIds.length} badges
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <XPBar level={level} />
          </div>

          <button
            onClick={checkIn}
            disabled={checkedInToday}
            className={`mt-5 w-full flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-colors ${
              checkedInToday
                ? "bg-zinc-800 text-zinc-500 cursor-default"
                : "bg-gradient-to-r from-violet-600 to-pink-600 text-white hover:opacity-90"
            }`}
          >
            <Flame className="w-4 h-4" />
            {checkedInToday ? "Checked in today ✓" : "Daily check-in  ·  +15 XP"}
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-10 space-y-12">
        {/* League */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Friends League</h2>
            <span className="text-xs text-zinc-500">· this week</span>
          </div>
          <LeagueBoard />
        </section>

        {/* Quest lines */}
        <section>
          <h2 className="text-lg font-bold text-white mb-4">Quest lines</h2>
          <div className="space-y-4">
            {questLines.map((line, i) => (
              <QuestLineCard key={line.id} line={line} index={i} />
            ))}
          </div>
        </section>

        {/* Badges */}
        <section>
          <h2 className="text-lg font-bold text-white mb-4">Badges</h2>
          <BadgeGrid earned={player.earnedBadgeIds} />
        </section>

        {/* Reset (demo convenience) */}
        <button
          onClick={reset}
          className="inline-flex items-center gap-1.5 text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          Reset progress
        </button>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  return <ProfileInner />
}

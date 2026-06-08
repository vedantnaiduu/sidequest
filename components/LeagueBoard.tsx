"use client"

import { motion } from "framer-motion"
import { seedLeague } from "@/data/quests"
import type { LeagueMember } from "@/types/gamification"
import { usePlayer } from "@/lib/player-store"

export default function LeagueBoard() {
  const { player } = usePlayer()

  const you: LeagueMember = {
    handle: player.handle,
    avatar: player.avatar,
    xp: player.xp,
    isYou: true,
  }
  const ranked = [...seedLeague, you].sort((a, b) => b.xp - a.xp)
  const medal = ["🥇", "🥈", "🥉"]

  return (
    <ul className="space-y-2">
      {ranked.map((m, i) => (
        <motion.li
          key={m.handle}
          layout
          transition={{ type: "spring", stiffness: 200, damping: 26 }}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 border ${
            m.isYou
              ? "bg-violet-500/10 border-violet-500/40"
              : "bg-zinc-900 border-zinc-800"
          }`}
        >
          <span className="w-6 text-center text-sm font-bold text-zinc-500">
            {medal[i] ?? i + 1}
          </span>
          <span className="text-xl">{m.avatar}</span>
          <span className={`flex-1 text-sm font-medium ${m.isYou ? "text-white" : "text-zinc-300"}`}>
            {m.handle}
            {m.isYou && <span className="ml-1.5 text-[10px] text-violet-300">(you)</span>}
          </span>
          <span className="text-sm font-semibold text-zinc-400">{m.xp} XP</span>
        </motion.li>
      ))}
    </ul>
  )
}

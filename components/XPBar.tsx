"use client"

import { motion } from "framer-motion"
import type { LevelInfo } from "@/types/gamification"

export default function XPBar({ level }: { level: LevelInfo }) {
  return (
    <div className="w-full">
      <div className="flex items-end justify-between mb-1.5">
        <span className="text-sm font-bold text-white">Level {level.level}</span>
        <span className="text-xs text-zinc-500">
          {level.intoLevel} / {level.span} XP
        </span>
      </div>
      <div className="h-2.5 w-full rounded-full bg-zinc-800 overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-pink-500"
          initial={{ width: 0 }}
          animate={{ width: `${level.pct}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>
      <p className="text-[11px] text-zinc-600 mt-1">{level.total} total XP</p>
    </div>
  )
}

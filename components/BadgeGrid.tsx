"use client"

import { motion } from "framer-motion"
import { BADGES } from "@/lib/gamification"
import type { BadgeId } from "@/types/gamification"

export default function BadgeGrid({ earned }: { earned: BadgeId[] }) {
  const earnedSet = new Set(earned)
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
      {BADGES.map((badge, i) => {
        const has = earnedSet.has(badge.id)
        return (
          <motion.div
            key={badge.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.04 }}
            title={badge.description}
            className={`flex flex-col items-center text-center rounded-2xl border p-3 transition-colors ${
              has
                ? "border-violet-500/40 bg-violet-500/10"
                : "border-zinc-800 bg-zinc-900/60"
            }`}
          >
            <span className={`text-3xl ${has ? "" : "grayscale opacity-30"}`}>
              {badge.emoji}
            </span>
            <span
              className={`mt-1.5 text-[11px] font-medium leading-tight ${
                has ? "text-white" : "text-zinc-600"
              }`}
            >
              {badge.label}
            </span>
          </motion.div>
        )
      })}
    </div>
  )
}

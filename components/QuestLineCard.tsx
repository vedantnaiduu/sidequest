"use client"

import { motion } from "framer-motion"
import { Check, Plus } from "lucide-react"
import type { QuestLine } from "@/types/gamification"
import { usePlayer } from "@/lib/player-store"

export default function QuestLineCard({ line, index = 0 }: { line: QuestLine; index?: number }) {
  const { player, completeQuest, uncompleteQuest } = usePlayer()
  const done = line.quests.filter((q) => player.completedQuestIds.includes(q.id)).length
  const pct = Math.round((done / line.quests.length) * 100)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{line.emoji}</span>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-white">{line.title}</h3>
            <p className="text-xs text-zinc-500 truncate">{line.blurb}</p>
          </div>
          <span className="text-xs text-zinc-500 shrink-0">
            {done}/{line.quests.length}
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden mt-3">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-pink-500 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <ul className="divide-y divide-zinc-800/70">
        {line.quests.map((q) => {
          const completed = player.completedQuestIds.includes(q.id)
          return (
            <li key={q.id} className="flex items-center gap-3 px-5 py-3">
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm font-medium leading-snug ${
                    completed ? "text-zinc-500 line-through" : "text-white"
                  }`}
                >
                  {q.title}
                </p>
                <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">{q.description}</p>
              </div>
              <span className="text-xs font-semibold text-violet-300 shrink-0">+{q.rewardXp}</span>
              <button
                onClick={() => (completed ? uncompleteQuest(q.id) : completeQuest(q.id))}
                aria-label={completed ? `Undo ${q.title}` : `Complete ${q.title}`}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                  completed
                    ? "bg-violet-600 text-white hover:bg-violet-500"
                    : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white"
                }`}
              >
                {completed ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              </button>
            </li>
          )
        })}
      </ul>
    </motion.div>
  )
}

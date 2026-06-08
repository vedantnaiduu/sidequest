"use client"

import { useState } from "react"
import { Activity } from "@/types"
import { motion, AnimatePresence } from "framer-motion"
import { Shuffle, X, MapPin, Clock, ExternalLink } from "lucide-react"
import { shuffleArray } from "@/lib/utils"
import Link from "next/link"

interface Props {
  activities: Activity[]
}

export default function RandomPicker({ activities }: Props) {
  const [picked, setPicked] = useState<Activity | null>(null)
  const [spinning, setSpinning] = useState(false)

  function spin() {
    if (spinning) return
    setSpinning(true)
    setPicked(null)

    let count = 0
    const max = 8
    const interval = setInterval(() => {
      const rand = activities[Math.floor(Math.random() * activities.length)]
      setPicked(rand)
      count++
      if (count >= max) {
        clearInterval(interval)
        const final = shuffleArray(activities)[0]
        setPicked(final)
        setSpinning(false)
      }
    }, 120)
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-white">Feeling Spontaneous?</h3>
          <p className="text-zinc-500 text-sm">Let the universe decide</p>
        </div>
        <button
          onClick={spin}
          disabled={spinning}
          className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 disabled:opacity-60 text-white font-medium text-sm px-4 py-2 rounded-xl transition-all"
        >
          <Shuffle className="w-4 h-4" />
          {spinning ? "Picking…" : "Random Quest"}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {picked && (
          <motion.div
            key={picked.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="bg-zinc-800 rounded-xl p-4 flex items-start gap-4"
          >
            <span className="text-3xl">{picked.emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-white text-sm">{picked.name}</p>
              <p className="text-zinc-400 text-xs mt-0.5 line-clamp-1">{picked.description}</p>
              <div className="flex items-center gap-3 mt-2 text-zinc-500 text-xs">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {picked.area}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {picked.distanceFromSammamish} away
                </span>
              </div>
            </div>
            <Link
              href={`/activity/${picked.id}`}
              className="shrink-0 text-violet-400 hover:text-violet-300"
            >
              <ExternalLink className="w-4 h-4" />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

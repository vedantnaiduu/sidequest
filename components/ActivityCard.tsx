"use client"

import { Activity } from "@/types"
import { motion } from "framer-motion"
import { MapPin, Clock, DollarSign, ExternalLink } from "lucide-react"
import Link from "next/link"
import { formatCost } from "@/lib/utils"

interface Props {
  activity: Activity
  index?: number
}

const costColors: Record<Activity["cost"], string> = {
  Free: "text-emerald-400 bg-emerald-400/10",
  $: "text-yellow-400 bg-yellow-400/10",
  $$: "text-orange-400 bg-orange-400/10",
  $$$: "text-red-400 bg-red-400/10",
}

export default function ActivityCard({ activity, index = 0 }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
    >
      <Link href={`/activity/${activity.id}`}>
        <div className="group relative bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-600 transition-all hover:shadow-lg hover:shadow-black/20 cursor-pointer">
          {/* Emoji header */}
          <div className="bg-zinc-800/50 px-5 pt-5 pb-4 flex items-start justify-between gap-3">
            <span className="text-4xl">{activity.emoji}</span>
            <div className="flex flex-wrap gap-1.5 justify-end">
              {activity.lateNight && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 font-medium">
                  🌙 Late Night
                </span>
              )}
              {activity.friendly420 && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-lime-500/20 text-lime-300 font-medium">
                  🌿 420
                </span>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="px-5 pb-5">
            <h3 className="font-bold text-white text-base mt-3 leading-snug group-hover:text-violet-300 transition-colors">
              {activity.name}
            </h3>
            <p className="text-zinc-400 text-sm mt-2 leading-relaxed line-clamp-2">
              {activity.description}
            </p>

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-3 mt-4 text-xs text-zinc-500">
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {activity.area} · {activity.distanceFromSammamish}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {activity.hours.split(",")[0].slice(0, 30)}
              </span>
              <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${costColors[activity.cost]}`}>
                {formatCost(activity.cost)}
              </span>
            </div>

            {/* Vibe tags */}
            <div className="flex flex-wrap gap-1.5 mt-3">
              {activity.vibes.slice(0, 3).map((v) => (
                <span
                  key={v}
                  className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700"
                >
                  {v.replace(/-/g, " ")}
                </span>
              ))}
            </div>

            {/* Tip */}
            {activity.tip && (
              <div className="mt-4 flex gap-2 bg-zinc-800/60 rounded-xl p-3">
                <span className="text-base">💡</span>
                <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">{activity.tip}</p>
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

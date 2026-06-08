"use client"

import { LiveEvent } from "@/types"
import { motion } from "framer-motion"
import { MapPin, Calendar, Ticket, ExternalLink, Sparkles, Check, Plus } from "lucide-react"
import { usePlayer, toggleGoing } from "@/lib/player-store"

interface Props {
  event: LiveEvent
  index?: number
}

const categoryStyle: Record<string, { emoji: string; color: string }> = {
  concert: { emoji: "🎸", color: "bg-pink-500/20 text-pink-300" },
  festival: { emoji: "🎪", color: "bg-fuchsia-500/20 text-fuchsia-300" },
  comedy: { emoji: "🎤", color: "bg-yellow-500/20 text-yellow-300" },
  sports: { emoji: "🏟️", color: "bg-blue-500/20 text-blue-300" },
  theater: { emoji: "🎭", color: "bg-purple-500/20 text-purple-300" },
  nightlife: { emoji: "🪩", color: "bg-violet-500/20 text-violet-300" },
  other: { emoji: "🎟️", color: "bg-zinc-500/20 text-zinc-300" },
}

const accessLabel = {
  "uw-community": "UW community",
  students: "Students",
} as const

function whenBadge(days: number): string {
  if (days === 0) return "TONIGHT"
  if (days === 1) return "TOMORROW"
  if (days <= 7) return "THIS WEEK"
  if (days <= 14) return "NEXT WEEK"
  return ""
}

export default function EventCard({ event, index = 0 }: Props) {
  const cat = categoryStyle[event.category] ?? categoryStyle.other
  const soon = whenBadge(event.daysFromNow)

  const { player } = usePlayer()
  const going = player.goingEventIds.includes(event.id)
  const isNight = event.category === "nightlife"

  function onGoing(e: React.MouseEvent) {
    // The whole card is a ticket link — don't navigate when toggling Going.
    e.preventDefault()
    e.stopPropagation()
    toggleGoing(event.id, isNight)
  }

  return (
    <motion.a
      href={event.url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.4), duration: 0.3 }}
      className="group relative flex flex-col bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-600 transition-all hover:shadow-lg hover:shadow-black/30"
    >
      {/* Image */}
      <div className="relative h-36 bg-zinc-800 overflow-hidden">
        {event.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={event.imageUrl}
            alt={event.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">{cat.emoji}</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/20 to-transparent" />

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex gap-1.5">
          {soon && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500 text-white tracking-wide animate-pulse">
              {soon}
            </span>
          )}
          {event.isFestival && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-fuchsia-500 text-white tracking-wide">
              FESTIVAL
            </span>
          )}
        </div>
        {event.distanceNote && (
          <span className="absolute top-2.5 right-2.5 text-[10px] px-2 py-0.5 rounded-full bg-black/60 backdrop-blur text-zinc-200">
            {event.distanceNote}
          </span>
        )}

        {/* Going toggle — awards attend XP without leaving the page */}
        <button
          onClick={onGoing}
          aria-pressed={going}
          aria-label={going ? "Going — tap to undo" : "Mark going (+25 XP)"}
          className={`absolute bottom-2.5 right-2.5 z-10 inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full backdrop-blur transition-colors ${
            going
              ? "bg-violet-600 text-white hover:bg-violet-500"
              : "bg-black/60 text-white border border-white/20 hover:bg-black/80"
          }`}
        >
          {going ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
          Going
        </button>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-1.5">
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${cat.color}`}>
            {cat.emoji} {event.genre || event.category}
          </span>
          {event.ageLabel && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300">
              {event.ageLabel}
            </span>
          )}
          {event.sourceLabel && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
              {event.sourceLabel}
            </span>
          )}
          {event.accessType && event.accessType in accessLabel && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-200">
              {accessLabel[event.accessType as keyof typeof accessLabel]}
            </span>
          )}
        </div>
        <h3 className="font-bold text-white text-sm leading-snug line-clamp-2 group-hover:text-pink-300 transition-colors">
          {event.name}
        </h3>

        <div className="mt-3 space-y-1.5 text-xs text-zinc-400">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3 h-3 shrink-0 text-zinc-500" />
            <span className="font-medium text-zinc-300">{event.dateLabel}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3 h-3 shrink-0 text-zinc-500" />
            <span className="line-clamp-1">
              {event.venue} · {event.city}
            </span>
          </div>
        </div>

        {event.sideQuestHook && (
          <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-950/70 p-2.5">
            <div className="flex items-start gap-2">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
              <p className="text-[11px] leading-relaxed text-zinc-400">{event.sideQuestHook}</p>
            </div>
          </div>
        )}

        <div className="mt-3 pt-3 border-t border-zinc-800 flex items-center justify-between">
          <span className="text-xs font-semibold text-emerald-400">
            {event.priceLabel ?? "See tickets"}
          </span>
          <span className="flex items-center gap-1 text-xs text-zinc-500 group-hover:text-pink-300 transition-colors">
            <Ticket className="w-3 h-3" />
            Tickets
            <ExternalLink className="w-3 h-3" />
          </span>
        </div>
      </div>
    </motion.a>
  )
}

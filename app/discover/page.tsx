"use client"

import { Suspense, useState, useMemo } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { activities } from "@/data/activities"
import { vibes } from "@/data/vibes"
import ActivityCard from "@/components/ActivityCard"
import FilterBar from "@/components/FilterBar"
import { Vibe, TimeOfDay } from "@/types"
import { TIME_ORDER, TIME_META } from "@/lib/time"
import { timeScore } from "@/lib/scoring"
import { getTimeOfDay } from "@/lib/utils"
import { Search, SlidersHorizontal, X } from "lucide-react"
import { motion } from "framer-motion"

function DiscoverContent() {
  const router = useRouter()
  const params = useSearchParams()

  const initialVibe = params.get("vibe") as Vibe | null
  const initialLate = params.get("latenight") === "true"

  const [selectedVibes, setSelectedVibes] = useState<Vibe[]>(
    initialVibe ? [initialVibe] : []
  )
  const [showLateNight, setShowLateNight] = useState(initialLate)
  const [show420, setShow420] = useState(false)
  const [search, setSearch] = useState("")
  const [showFilters, setShowFilters] = useState(true)
  // Defaults to the current bucket so results open "tuned for now"; "any" disables
  // time sorting. Lazy init keeps server and client render in sync.
  const [selectedTime, setSelectedTime] = useState<TimeOfDay | "any">(
    () => getTimeOfDay()
  )

  function toggleVibe(v: Vibe) {
    setSelectedVibes((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]
    )
  }

  function clearFilters() {
    setSelectedVibes([])
    setShowLateNight(false)
    setShow420(false)
    setSearch("")
  }

  const filtered = useMemo(() => {
    let result = activities

    if (selectedVibes.length > 0) {
      result = result.filter((a) => selectedVibes.some((v) => a.vibes.includes(v)))
    }
    if (showLateNight) {
      result = result.filter((a) => a.lateNight)
    }
    if (show420) {
      result = result.filter((a) => a.friendly420)
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.tags.some((t) => t.includes(q)) ||
          a.area.toLowerCase().includes(q)
      )
    }

    // Time of day reorders rather than filters: best-fitting times float up.
    if (selectedTime !== "any") {
      result = [...result].sort(
        (a, b) => timeScore(b, selectedTime) - timeScore(a, selectedTime)
      )
    }

    return result
  }, [selectedVibes, showLateNight, show420, search, selectedTime])

  const activeCount = selectedVibes.length + (showLateNight ? 1 : 0) + (show420 ? 1 : 0)

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Top bar */}
      <div className="sticky top-14 z-40 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 py-3">
          {/* Search */}
          <div className="flex gap-3 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                placeholder="Search activities, vibes, areas…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              onClick={() => setShowFilters((p) => !p)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-colors ${
                showFilters
                  ? "bg-zinc-800 border-zinc-600 text-white"
                  : "border-zinc-800 text-zinc-400 hover:text-white"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {activeCount > 0 && (
                <span className="bg-violet-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {activeCount}
                </span>
              )}
            </button>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="mt-3 pb-1">
              <FilterBar
                selectedVibes={selectedVibes}
                onToggle={toggleVibe}
                onClear={clearFilters}
                showLateNight={showLateNight}
                onToggleLateNight={() => setShowLateNight((p) => !p)}
                show420={show420}
                onToggle420={() => setShow420((p) => !p)}
              />

              {/* Time of day — reorders results by what fits the hour */}
              <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
                <span className="text-xs text-zinc-500 shrink-0 mr-1">When?</span>
                {(["any", ...TIME_ORDER] as const).map((t) => {
                  const active = selectedTime === t
                  const meta = t === "any" ? { emoji: "🕒", label: "Any time" } : TIME_META[t]
                  return (
                    <button
                      key={t}
                      onClick={() => setSelectedTime(t)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors ${
                        active
                          ? "bg-violet-500/20 border-violet-500 text-violet-200"
                          : "border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600"
                      }`}
                    >
                      <span>{meta.emoji}</span>
                      {meta.label}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-sm text-zinc-500 flex items-center gap-2">
            {filtered.length === activities.length ? (
              <span>{activities.length} quests available</span>
            ) : (
              <span>
                <span className="text-white font-medium">{filtered.length}</span> of{" "}
                {activities.length} quests
              </span>
            )}
            {selectedTime !== "any" && (
              <span className="text-zinc-600">
                · sorted for {TIME_META[selectedTime].emoji} {TIME_META[selectedTime].label.toLowerCase()}
              </span>
            )}
          </h2>
          {activeCount > 0 && (
            <button
              onClick={clearFilters}
              className="text-xs text-zinc-500 hover:text-white flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              Clear filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 text-zinc-600">
            <div className="text-4xl mb-4">🤷</div>
            <p className="text-lg font-medium text-zinc-400">Nothing matching that combo</p>
            <p className="text-sm mt-2">Try different filters or clear them all</p>
            <button
              onClick={clearFilters}
              className="mt-4 px-4 py-2 bg-zinc-800 rounded-xl text-sm text-white hover:bg-zinc-700 transition-colors"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((activity, i) => (
              <ActivityCard key={activity.id} activity={activity} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function DiscoverPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-zinc-950" />}>
      <DiscoverContent />
    </Suspense>
  )
}

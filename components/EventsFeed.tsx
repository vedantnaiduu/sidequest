"use client"

import { useEffect, useState } from "react"
import { LiveEvent, EventsResponse } from "@/types"
import EventCard from "@/components/EventCard"
import { Calendar, RefreshCw, Radio } from "lucide-react"
import Link from "next/link"

interface Props {
  /** Cap how many show in compact (homepage) mode */
  limit?: number
  /** Full page mode shows filters + all events */
  full?: boolean
}

const FILTERS = [
  { id: "all", label: "All" },
  { id: "this-week", label: "This week" },
  { id: "18-ok", label: "18+ OK" },
  { id: "comedy", label: "Comedy" },
  { id: "uw", label: "UW" },
  { id: "public", label: "Public" },
  { id: "sports", label: "Sports" },
  { id: "festival", label: "Festivals" },
  { id: "near", label: "Close by" },
] as const

type FilterId = (typeof FILTERS)[number]["id"]

export default function EventsFeed({ limit, full = false }: Props) {
  const [data, setData] = useState<EventsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<FilterId>("all")

  function load() {
    setLoading(true)
    fetch("/api/events")
      .then((r) => r.json())
      .then((d: EventsResponse) => {
        setData(d)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    const timeout = window.setTimeout(load, 0)
    // Auto-refresh on the client every 15 min so a left-open tab stays current.
    const interval = setInterval(load, 15 * 60 * 1000)
    return () => {
      window.clearTimeout(timeout)
      clearInterval(interval)
    }
  }, [])

  const notConfigured =
    data && data.events.length === 0 && data.sources.length === 0

  function applyFilter(events: LiveEvent[]): LiveEvent[] {
    switch (filter) {
      case "this-week":
        return events.filter((e) => e.daysFromNow <= 7)
      case "18-ok":
        return events.filter(
          (e) =>
            (e.minAge === 0 || e.minAge === 18) &&
            e.accessType !== "students" &&
            e.accessType !== "uw-community"
        )
      case "comedy":
        return events.filter((e) => e.category === "comedy")
      case "uw":
        return events.filter((e) => e.source === "uw")
      case "public":
        return events.filter((e) => e.accessType === "public" || e.accessType === "unknown")
      case "sports":
        return events.filter((e) => e.category === "sports")
      case "festival":
        return events.filter((e) => e.isFestival)
      case "near":
        return events.filter(
          (e) => e.distanceNote && !/gorge|tacoma/i.test(e.distanceNote)
        )
      default:
        return events
    }
  }

  const events = data ? applyFilter(data.events) : []
  const shown = limit ? events.slice(0, limit) : events

  return (
    <div className={full ? "" : "bg-zinc-900 border border-zinc-800 rounded-2xl p-5"}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Radio className="w-4 h-4 text-pink-400" />
            <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-pink-400 rounded-full animate-ping" />
          </div>
          <h3 className="font-bold text-white">{full ? "Live Events" : "Concerts & Events"}</h3>
          {data && data.sources.length > 0 && (
            <span className="text-xs text-zinc-600">
              live · {data.events.length} upcoming
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!full && data && data.events.length > 0 && (
            <Link
              href="/events"
              className="text-xs text-zinc-400 hover:text-white transition-colors"
            >
              See all →
            </Link>
          )}
          <button
            onClick={load}
            className="text-zinc-500 hover:text-white transition-colors"
            aria-label="Refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Filters (full mode) */}
      {full && data && data.events.length > 0 && (
        <div className="flex gap-2 mb-5 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                filter === f.id
                  ? "bg-pink-500/20 border-pink-500/40 text-pink-300"
                  : "border-zinc-700 text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      {/* States */}
      {loading && !data ? (
        <div
          className={`grid gap-4 ${full ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"}`}
        >
          {Array.from({ length: full ? 6 : 2 }).map((_, i) => (
            <div key={i} className="h-64 bg-zinc-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : notConfigured ? (
        <div className="bg-zinc-800/40 border border-dashed border-zinc-700 rounded-xl p-6 text-center">
          <Calendar className="w-8 h-8 text-zinc-600 mx-auto mb-3" />
          <p className="text-zinc-300 font-medium text-sm">Live events are not switched on yet</p>
          <p className="text-zinc-500 text-xs mt-2 max-w-md mx-auto leading-relaxed">
            Add a free Ticketmaster API key to <code className="text-pink-300">.env.local</code> and
            this fills up with every concert + festival in WA — including Gorge shows. See{" "}
            <code className="text-pink-300">.env.local.example</code>.
          </p>
        </div>
      ) : shown.length === 0 ? (
        <div className="text-zinc-600 text-sm text-center py-8">
          No events match that filter right now.
        </div>
      ) : (
        <div
          className={`grid gap-4 ${full ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"}`}
        >
          {shown.map((event, i) => (
            <EventCard key={event.id} event={event} index={i} />
          ))}
        </div>
      )}

      {data?.fetchedAt && data.sources.length > 0 && (
        <p className="text-[10px] text-zinc-600 mt-4 text-center">
          Updated {new Date(data.fetchedAt).toLocaleTimeString()} · auto-refreshes every 30 min ·
          source: {data.sources.join(", ")} · verify age rules with the venue
        </p>
      )}
    </div>
  )
}

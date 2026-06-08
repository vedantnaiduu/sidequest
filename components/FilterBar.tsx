"use client"

import { Vibe } from "@/types"
import { vibes } from "@/data/vibes"

interface Props {
  selectedVibes: Vibe[]
  onToggle: (v: Vibe) => void
  onClear: () => void
  showLateNight: boolean
  onToggleLateNight: () => void
  show420: boolean
  onToggle420: () => void
}

export default function FilterBar({
  selectedVibes,
  onToggle,
  onClear,
  showLateNight,
  onToggleLateNight,
  show420,
  onToggle420,
}: Props) {
  return (
    <div className="flex flex-wrap gap-2 items-center">
      {selectedVibes.length > 0 && (
        <button
          onClick={onClear}
          className="text-xs px-3 py-1.5 rounded-full border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500 transition-colors"
        >
          Clear all
        </button>
      )}

      {vibes.map((v) => {
        const active = selectedVibes.includes(v.id)
        return (
          <button
            key={v.id}
            onClick={() => onToggle(v.id)}
            className={`text-xs px-3 py-1.5 rounded-full font-medium transition-all border ${
              active
                ? "text-white border-transparent shadow-md"
                : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500"
            }`}
            style={active ? { backgroundColor: v.color + "dd", borderColor: v.color } : {}}
          >
            {v.emoji} {v.label}
          </button>
        )
      })}

      <div className="flex gap-2 ml-2">
        <button
          onClick={onToggleLateNight}
          className={`text-xs px-3 py-1.5 rounded-full font-medium transition-all border ${
            showLateNight
              ? "bg-violet-600 border-violet-500 text-white"
              : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-white"
          }`}
        >
          🌙 Open Now
        </button>
        <button
          onClick={onToggle420}
          className={`text-xs px-3 py-1.5 rounded-full font-medium transition-all border ${
            show420
              ? "bg-lime-600 border-lime-500 text-white"
              : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-white"
          }`}
        >
          🌿 420 Only
        </button>
      </div>
    </div>
  )
}

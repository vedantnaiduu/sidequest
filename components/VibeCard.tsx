"use client"

import { VibeConfig } from "@/types"
import { motion } from "framer-motion"

interface Props {
  vibe: VibeConfig
  selected: boolean
  onClick: () => void
}

export default function VibeCard({ vibe, selected, onClick }: Props) {
  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={`relative overflow-hidden rounded-2xl p-5 text-left transition-all cursor-pointer border-2 ${
        selected
          ? "border-white shadow-lg shadow-white/10"
          : "border-transparent hover:border-zinc-600"
      }`}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-br ${vibe.bgGradient} opacity-${selected ? "90" : "70"}`}
      />
      <div className="relative z-10">
        <div className="text-3xl mb-2">{vibe.emoji}</div>
        <div className="font-bold text-white text-base leading-tight">{vibe.label}</div>
        <div className="text-white/70 text-xs mt-1 leading-snug">{vibe.description}</div>
      </div>
      {selected && (
        <motion.div
          layoutId="vibe-selected"
          className="absolute inset-0 border-2 border-white rounded-2xl"
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      )}
    </motion.button>
  )
}

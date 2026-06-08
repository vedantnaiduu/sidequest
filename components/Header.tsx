"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Compass, Flame, MapPin } from "lucide-react"
import { usePlayer } from "@/lib/player-store"

export default function Header() {
  const pathname = usePathname()
  const { player, level } = usePlayer()

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center">
            <Compass className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-white text-lg tracking-tight">SideQuest</span>
        </Link>

        <div className="flex items-center gap-1">
          <Link
            href="/"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              pathname === "/"
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
            }`}
          >
            Home
          </Link>
          <Link
            href="/discover"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              pathname === "/discover"
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
            }`}
          >
            Discover
          </Link>
          <Link
            href="/events"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
              pathname === "/events"
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
            }`}
          >
            Events
            <span className="w-1.5 h-1.5 bg-pink-400 rounded-full animate-pulse" />
          </Link>
        </div>

        <div className="flex items-center gap-1.5 text-zinc-500 text-xs">
          <MapPin className="w-3 h-3" />
          <span>Sammamish, WA</span>
        </div>
      </div>
    </header>
  )
}

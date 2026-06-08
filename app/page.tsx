"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { vibes } from "@/data/vibes"
import { activities } from "@/data/activities"
import VibeCard from "@/components/VibeCard"
import ActivityCard from "@/components/ActivityCard"
import RandomPicker from "@/components/RandomPicker"
import RedditFeed from "@/components/RedditFeed"
import EventsFeed from "@/components/EventsFeed"
import { Vibe } from "@/types"
import { ArrowRight, Zap } from "lucide-react"

export default function Home() {
  const router = useRouter()
  const [selectedVibe, setSelectedVibe] = useState<Vibe | null>(null)

  const filteredActivities = selectedVibe
    ? activities.filter((a) => a.vibes.includes(selectedVibe))
    : []

  function handleVibeClick(id: Vibe) {
    setSelectedVibe((prev) => (prev === id ? null : id))
  }

  function goDiscover() {
    if (selectedVibe) {
      router.push(`/discover?vibe=${selectedVibe}`)
    } else {
      router.push("/discover")
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-b from-zinc-900 to-zinc-950 border-b border-zinc-800">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-900/20 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-6xl mx-auto px-4 py-14 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-full px-3 py-1 text-violet-300 text-xs mb-6">
              <Zap className="w-3 h-3" />
              Sammamish · Issaquah · Seattle
            </div>
            <h1 className="text-5xl md:text-6xl font-black tracking-tight text-white mb-4 leading-none">
              What are we
              <br />
              <span className="bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">
                doing tonight?
              </span>
            </h1>
            <p className="text-zinc-400 text-lg max-w-xl leading-relaxed">
              Niche, spontaneous, and actually fun things to do near you. Pick a vibe and go.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10 space-y-12">
        {/* Vibe Selector */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-bold text-white">What&apos;s the vibe?</h2>
              <p className="text-zinc-500 text-sm mt-0.5">Pick one and see what&apos;s out there</p>
            </div>
            <button
              onClick={goDiscover}
              className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors"
            >
              Browse all <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {vibes.map((v) => (
              <VibeCard
                key={v.id}
                vibe={v}
                selected={selectedVibe === v.id}
                onClick={() => handleVibeClick(v.id)}
              />
            ))}
          </div>
        </section>

        {/* Results from vibe selection */}
        <AnimatePresence>
          {selectedVibe && (
            <motion.section
              key={selectedVibe}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    {vibes.find((v) => v.id === selectedVibe)?.emoji}{" "}
                    {filteredActivities.length} quests for{" "}
                    <span className="text-violet-400">
                      {vibes.find((v) => v.id === selectedVibe)?.label}
                    </span>
                  </h2>
                </div>
                <button
                  onClick={goDiscover}
                  className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
                >
                  See all <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredActivities.slice(0, 6).map((activity, i) => (
                  <ActivityCard key={activity.id} activity={activity} index={i} />
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Live Events — concerts & festivals */}
        <section>
          <EventsFeed limit={4} />
        </section>

        {/* Random Picker */}
        <section>
          <RandomPicker activities={activities} />
        </section>

        {/* Reddit Feed */}
        <section>
          <RedditFeed />
        </section>

        {/* Quick CTAs */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              emoji: "🌿",
              title: "420 Friendly",
              desc: "Elevated activities that actually slap",
              href: "/discover?vibe=420-friendly",
              gradient: "from-lime-900/40 to-green-900/20 border-lime-800/40",
            },
            {
              emoji: "🌙",
              title: "Open Late",
              desc: "When it's midnight and you're restless",
              href: "/discover?latenight=true",
              gradient: "from-violet-900/40 to-indigo-900/20 border-violet-800/40",
            },
            {
              emoji: "💰",
              title: "Free & Cheap",
              desc: "Fun without spending your paycheck",
              href: "/discover?vibe=budget",
              gradient: "from-emerald-900/40 to-teal-900/20 border-emerald-800/40",
            },
          ].map((cta) => (
            <motion.a
              key={cta.title}
              href={cta.href}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`bg-gradient-to-br ${cta.gradient} border rounded-2xl p-5 cursor-pointer block`}
            >
              <div className="text-3xl mb-3">{cta.emoji}</div>
              <h3 className="font-bold text-white">{cta.title}</h3>
              <p className="text-zinc-400 text-sm mt-1">{cta.desc}</p>
            </motion.a>
          ))}
        </section>
      </div>
    </div>
  )
}

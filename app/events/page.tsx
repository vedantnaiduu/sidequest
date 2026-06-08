import EventsFeed from "@/components/EventsFeed"
import { Radio } from "lucide-react"

export const metadata = {
  title: "Live Events — SideQuest",
  description: "Seattle, UW, comedy, sports, concerts, and festival SideQuests, updated live.",
}

export default function EventsPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-b from-zinc-900 to-zinc-950 border-b border-zinc-800">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-pink-900/20 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-6xl mx-auto px-4 py-12 relative z-10">
          <div className="inline-flex items-center gap-2 bg-pink-500/10 border border-pink-500/20 rounded-full px-3 py-1 text-pink-300 text-xs mb-5">
            <Radio className="w-3 h-3" />
            Live · UW · 18+ filters
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-3 leading-none">
            Stack the
            <br />
            <span className="bg-gradient-to-r from-pink-400 to-fuchsia-400 bg-clip-text text-transparent">
              next SideQuest
            </span>
          </h1>
          <p className="text-zinc-400 text-base max-w-xl leading-relaxed">
            Concerts, comedy, sports, festivals, and public UW events. Filter for 18+ eligibility,
            campus anchors, nearby events, then add a weird rule that turns the night into a quest.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <EventsFeed full />
      </div>
    </div>
  )
}

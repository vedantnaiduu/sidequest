import { activities } from "@/data/activities"
import { vibes } from "@/data/vibes"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, MapPin, Clock, DollarSign, ExternalLink, Lightbulb } from "lucide-react"
import { formatCost } from "@/lib/utils"
import ActivityCard from "@/components/ActivityCard"

interface Props {
  params: Promise<{ id: string }>
}

export async function generateStaticParams() {
  return activities.map((a) => ({ id: a.id }))
}

export default async function ActivityPage({ params }: Props) {
  const { id } = await params
  const activity = activities.find((a) => a.id === id)
  if (!activity) notFound()

  const related = activities
    .filter(
      (a) =>
        a.id !== activity.id &&
        a.vibes.some((v) => activity.vibes.includes(v))
    )
    .slice(0, 3)

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    activity.address || activity.name + " " + activity.location
  )}`

  const costColors = {
    Free: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
    $: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
    $$: "text-orange-400 bg-orange-400/10 border-orange-400/20",
    $$$: "text-red-400 bg-red-400/10 border-red-400/20",
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Back */}
      <div className="max-w-3xl mx-auto px-4 pt-8">
        <Link
          href="/discover"
          className="inline-flex items-center gap-2 text-zinc-500 hover:text-white text-sm transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to quests
        </Link>

        {/* Header */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
          <div className="bg-gradient-to-br from-zinc-800 to-zinc-900 p-8 flex items-start gap-6">
            <span className="text-6xl">{activity.emoji}</span>
            <div className="flex-1">
              <h1 className="text-2xl font-black text-white leading-tight">{activity.name}</h1>
              <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  {activity.location}
                </span>
                <span className="text-zinc-700">·</span>
                <span className="text-zinc-500">{activity.distanceFromSammamish} from Sammamish</span>
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                {activity.lateNight && (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/20 font-medium">
                    🌙 Late Night
                  </span>
                )}
                {activity.friendly420 && (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-lime-500/20 text-lime-300 border border-lime-500/20 font-medium">
                    🌿 420 Friendly
                  </span>
                )}
                <span
                  className={`text-xs px-2.5 py-1 rounded-full border font-medium ${costColors[activity.cost]}`}
                >
                  {formatCost(activity.cost, activity.costNote)}
                </span>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-8 space-y-6">
            <div>
              <p className="text-zinc-300 text-base leading-relaxed">{activity.description}</p>
            </div>

            {/* Insider tip */}
            <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 flex gap-3">
              <Lightbulb className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-amber-300 text-xs font-semibold uppercase tracking-wide mb-1">
                  Insider Tip
                </p>
                <p className="text-zinc-300 text-sm leading-relaxed">{activity.tip}</p>
              </div>
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-zinc-800/50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-zinc-500 text-xs font-medium uppercase tracking-wide mb-2">
                  <Clock className="w-3.5 h-3.5" />
                  Hours
                </div>
                <p className="text-zinc-200 text-sm leading-relaxed">{activity.hours}</p>
                {activity.bestTime && (
                  <p className="text-zinc-500 text-xs mt-1">Best: {activity.bestTime}</p>
                )}
              </div>
              <div className="bg-zinc-800/50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-zinc-500 text-xs font-medium uppercase tracking-wide mb-2">
                  <MapPin className="w-3.5 h-3.5" />
                  Location
                </div>
                <p className="text-zinc-200 text-sm">{activity.address || activity.location}</p>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-violet-400 hover:text-violet-300 text-xs mt-2 transition-colors"
                >
                  Open in Maps <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Vibes */}
            <div>
              <p className="text-zinc-500 text-xs font-medium uppercase tracking-wide mb-3">Vibes</p>
              <div className="flex flex-wrap gap-2">
                {activity.vibes.map((v) => {
                  const vibe = vibes.find((vb) => vb.id === v)
                  return (
                    <Link
                      key={v}
                      href={`/discover?vibe=${v}`}
                      className="inline-flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 transition-colors"
                    >
                      {vibe?.emoji} {vibe?.label || v.replace(/-/g, " ")}
                    </Link>
                  )
                })}
              </div>
            </div>

            {/* Tags */}
            <div>
              <p className="text-zinc-500 text-xs font-medium uppercase tracking-wide mb-3">Tags</p>
              <div className="flex flex-wrap gap-2">
                {activity.tags.map((t) => (
                  <span
                    key={t}
                    className="text-xs px-2.5 py-1 rounded-full bg-zinc-800/60 text-zinc-500 border border-zinc-800"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-10 mb-16">
            <h2 className="text-lg font-bold text-white mb-4">You might also like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map((a, i) => (
                <ActivityCard key={a.id} activity={a} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

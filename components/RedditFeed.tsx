"use client"

import { useEffect, useState } from "react"
import { RedditPost } from "@/types"
import { ExternalLink, TrendingUp } from "lucide-react"
import { motion } from "framer-motion"

const QUERIES = [
  { q: "things to do", sub: "Seattle" },
  { q: "hidden gem", sub: "Seattle" },
  { q: "weekend activities", sub: "seattlewa" },
]

export default function RedditFeed() {
  const [posts, setPosts] = useState<RedditPost[]>([])
  const [loading, setLoading] = useState(true)
  const [activeQuery, setActiveQuery] = useState(0)

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const { q, sub } = QUERIES[activeQuery]
      setLoading(true)
      fetch(`/api/reddit?q=${encodeURIComponent(q)}&sub=${sub}`)
        .then((r) => r.json())
        .then((d) => {
          setPosts(d.posts ?? [])
          setLoading(false)
        })
        .catch(() => setLoading(false))
    }, 0)

    return () => window.clearTimeout(timeout)
  }, [activeQuery])

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-orange-400" />
          <h3 className="font-bold text-white">From Reddit</h3>
          <span className="text-xs text-zinc-600">r/Seattle locals spilling the goods</span>
        </div>
      </div>

      {/* Query selector */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {QUERIES.map((q, i) => (
          <button
            key={i}
            onClick={() => setActiveQuery(i)}
            className={`text-xs px-3 py-1 rounded-full transition-colors border ${
              activeQuery === i
                ? "bg-orange-500/20 border-orange-500/40 text-orange-300"
                : "border-zinc-700 text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {q.q}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 bg-zinc-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="text-zinc-600 text-sm text-center py-6">
          Reddit did not cooperate right now. Try again later.
        </div>
      ) : (
        <div className="space-y-2">
          {posts.slice(0, 8).map((post, i) => (
            <motion.a
              key={post.id}
              href={post.permalink}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-start gap-3 p-3 rounded-xl hover:bg-zinc-800 transition-colors group"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm text-zinc-300 group-hover:text-white line-clamp-2 leading-snug">
                  {post.title}
                </p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-zinc-600">r/{post.subreddit}</span>
                  <span className="text-xs text-orange-400">↑ {post.score.toLocaleString()}</span>
                </div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-600 group-hover:text-zinc-400 shrink-0 mt-0.5" />
            </motion.a>
          ))}
        </div>
      )}
    </div>
  )
}

import { NextRequest, NextResponse } from "next/server"

const SUBREDDITS = [
  "Seattle",
  "seattlewa",
  "Sammamish",
  "Issaquah",
  "PNWhikers",
  "washingtonstate",
  "SeattleWA",
]

const SEARCH_TERMS = [
  "things to do",
  "hidden gem",
  "underrated",
  "weekend",
  "date night",
  "night out",
  "smoke spot",
  "hike",
  "bored",
]

interface RedditChild {
  data: {
    id: string
    title: string
    url: string
    permalink: string
    score: number
    subreddit: string
    selftext?: string
    created_utc: number
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get("q") || "things to do"
  const subreddit = searchParams.get("sub") || "Seattle"

  try {
    const url = `https://www.reddit.com/r/${subreddit}/search.json?q=${encodeURIComponent(
      query
    )}&sort=top&t=year&limit=20&restrict_sr=true`

    const res = await fetch(url, {
      headers: {
        "User-Agent": "SideQuestApp/1.0 (activity discovery web app)",
        Accept: "application/json",
      },
      next: { revalidate: 3600 },
    })

    if (!res.ok) {
      return NextResponse.json({ posts: [], error: "Reddit API unavailable" }, { status: 200 })
    }

    const data = (await res.json()) as {
      data?: { children?: RedditChild[] }
    }
    const posts = data?.data?.children?.map((child) => ({
      id: child.data.id,
      title: child.data.title,
      url: child.data.url,
      permalink: `https://reddit.com${child.data.permalink}`,
      score: child.data.score,
      subreddit: child.data.subreddit,
      selftext: child.data.selftext?.slice(0, 300),
      created_utc: child.data.created_utc,
    })) ?? []

    return NextResponse.json({ posts })
  } catch {
    return NextResponse.json({ posts: [], error: "Failed to fetch" }, { status: 200 })
  }
}

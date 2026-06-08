import { NextResponse } from "next/server"
import { getLiveEvents, hasAnyEventKeys } from "@/lib/events"
import { EventsResponse } from "@/types"

// "Always on": Next.js re-runs this handler at most once every 30 min and serves
// the cached result in between, so every visitor gets fresh events without anyone
// ever touching the app. No cron, no manual refresh.
export const revalidate = 1800

export async function GET() {
  if (!hasAnyEventKeys()) {
    const body: EventsResponse = {
      events: [],
      sources: [],
      fetchedAt: new Date().toISOString(),
      errors: [
        "No event API keys configured. Add TICKETMASTER_API_KEY (and optionally SEATGEEK_CLIENT_ID) to .env.local — see .env.local.example.",
      ],
    }
    return NextResponse.json(body)
  }

  const { events, sources, errors } = await getLiveEvents()

  const body: EventsResponse = {
    events,
    sources,
    fetchedAt: new Date().toISOString(),
    errors: errors.length ? errors : undefined,
  }

  return NextResponse.json(body)
}

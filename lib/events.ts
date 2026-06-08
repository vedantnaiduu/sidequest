import { LiveEvent, EventCategory, EventSource } from "@/types"

// ─── Config ──────────────────────────────────────────────────────────────────
// Free API keys (server-side only). Get them at:
//   Ticketmaster: https://developer-acct.ticketmaster.com/user/register
//   SeatGeek:     https://seatgeek.com/account/develop
const TM_KEY = process.env.TICKETMASTER_API_KEY
const SEATGEEK_ID = process.env.SEATGEEK_CLIENT_ID
const UW_CALENDAR_URL =
  process.env.UW_EVENTS_ICS_URL ?? "https://www.trumba.com/calendars/sea_campus.ics"

// Keyless source. Songkick server-renders schema.org MusicEvent JSON-LD on its
// metro-area pages, so we parse them with no API key. Venue-specific pages (the
// Gorge, etc.) are bot-blocked, so this covers Seattle/Eastside shows only — the
// Ticketmaster key is what unlocks the Gorge + festivals + ticket prices.
const SONGKICK_PAGES = [
  "https://www.songkick.com/metro-areas/2846-us-seattle",
  "https://www.songkick.com/metro-areas/2846-us-seattle?page=2",
]

// A real browser-ish header set — Songkick 406s naked requests.
const SCRAPE_HEADERS: Record<string, string> = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
}

// Major regional venues → approximate drive time from Sammamish.
// Lets us tag "the Gorge" type events with how far they actually are.
const VENUE_DISTANCE: { match: RegExp; note: string }[] = [
  { match: /gorge/i, note: "~2.5 hr east (worth it)" },
  { match: /climate pledge|key ?arena/i, note: "~35 min" },
  { match: /wamu|lumen|t-?mobile park|showbox|paramount|moore|neptune|crocodile/i, note: "~35 min (Seattle)" },
  { match: /marymoor/i, note: "~10 min (Redmond)" },
  { match: /chateau ste|redhook|woodinville/i, note: "~20 min (Woodinville)" },
  { match: /tacoma dome|tacoma/i, note: "~50 min (Tacoma)" },
  { match: /angel of the winds|everett/i, note: "~45 min (Everett)" },
  { match: /white river|auburn/i, note: "~40 min (Auburn)" },
  { match: /bellevue/i, note: "~20 min (Bellevue)" },
  { match: /uw|university of washington|huskies|alaska airlines arena|husky stadium|meany|kane hall|hub/i, note: "~35 min (UW)" },
]

function distanceNoteFor(venue: string): string | undefined {
  for (const v of VENUE_DISTANCE) {
    if (v.match.test(venue)) return v.note
  }
  return undefined
}

function daysFromNow(iso: string): number {
  const now = new Date()
  const then = new Date(iso)
  const ms = then.getTime() - now.setHours(0, 0, 0, 0)
  return Math.floor(ms / 86_400_000)
}

function formatDateLabel(iso: string, hasTime: boolean): string {
  const d = new Date(iso)
  const datePart = d.toLocaleDateString("en-US", {
    timeZone: "America/Los_Angeles",
    weekday: "short",
    month: "short",
    day: "numeric",
  })
  if (!hasTime) return datePart
  const timePart = d.toLocaleTimeString("en-US", {
    timeZone: "America/Los_Angeles",
    hour: "numeric",
    minute: "2-digit",
  })
  return `${datePart} · ${timePart}`
}

function normalizeUrl(url?: string): string {
  if (!url) return "https://www.trumba.com/events-calendar/wa/seattle/sea_campus/sea_campus"
  if (/^https?:\/\//i.test(url)) return url
  return `https://${url}`
}

function decodeIcsText(value = ""): string {
  return value
    .replace(/\\n/g, " ")
    .replace(/\\,/g, ",")
    .replace(/\\;/g, ";")
    .replace(/\s+/g, " ")
    .trim()
}

function unfoldIcs(text: string): string[] {
  return text.replace(/\r\n[ \t]/g, "").replace(/\n[ \t]/g, "").split(/\r?\n/)
}

function parseIcsDate(value: string): string | undefined {
  const clean = value.trim()
  if (!clean) return undefined

  if (/^\d{8}$/.test(clean)) {
    return `${clean.slice(0, 4)}-${clean.slice(4, 6)}-${clean.slice(6, 8)}T12:00:00-07:00`
  }

  const match = clean.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/)
  if (!match) return undefined

  const [, y, mo, d, h, mi, s, z] = match
  return `${y}-${mo}-${d}T${h}:${mi}:${s}${z ? "Z" : "-07:00"}`
}

function detectAge(text: string, source: EventSource): Pick<LiveEvent, "minAge" | "ageLabel"> {
  if (/\b21\+|\b21 and over|\b21\syears/i.test(text)) {
    return { minAge: 21, ageLabel: "21+" }
  }
  if (/\b18\+|\b18 and over|\b18\syears/i.test(text)) {
    return { minAge: 18, ageLabel: "18+" }
  }
  if (/\ball ages\b|family friendly|open to all/i.test(text)) {
    return { minAge: 0, ageLabel: "All ages" }
  }
  if (source === "uw") {
    return { minAge: 0, ageLabel: "Usually public" }
  }
  return { ageLabel: "Check age" }
}

function accessTypeFor(text: string, source: EventSource): LiveEvent["accessType"] {
  if (source === "uw") {
    if (/student(s)? only|uw students only|current students/i.test(text)) return "students"
    if (/uw netid|uw community|faculty|staff|students/i.test(text)) return "uw-community"
    return "public"
  }
  return "unknown"
}

function sideQuestHookFor(event: Pick<LiveEvent, "category" | "venue" | "source">): string {
  if (event.source === "uw") {
    if (event.category === "sports") return "Campus-mode: pair it with U District food, a bookstore lap, then show up like you found a hidden quest."
    if (event.category === "theater") return "Make it a campus culture crawl: arrive early, explore the building, then grab late food on the Ave."
    return "UW side door: use the campus event as the anchor, then add one small U District detour before or after."
  }
  if (event.category === "comedy") {
    return "Add a bit: pre-show thrift a ridiculous prop or fit, then let the comic become the second activity."
  }
  if (event.category === "sports") {
    return "Turn it into away-game energy: pick a player, invent a stat to track, then do a post-game food stop."
  }
  if (event.category === "festival") {
    return "Run it like a sampler: one act you know, one act you have never heard of, one food stand chosen at random."
  }
  return "Layer it: one ordinary errand, one live event, one weird rule that makes the night feel new."
}

interface TicketmasterEvent {
  id: string
  name: string
  url: string
  info?: string
  pleaseNote?: string
  dates?: {
    start?: {
      dateTime?: string
      localDate?: string
    }
  }
  classifications?: Array<{
    segment?: { name?: string }
    genre?: { name?: string }
  }>
  priceRanges?: Array<{
    min: number
    max?: number
  }>
  images?: Array<{
    url: string
    width: number
  }>
  _embedded?: {
    venues?: Array<{
      name?: string
      city?: { name?: string }
      state?: { stateCode?: string }
    }>
  }
}

interface SeatGeekEvent {
  id: number
  title?: string
  short_title?: string
  url: string
  datetime_local?: string
  datetime_utc?: string
  datetime_tbd?: boolean
  venue?: {
    name?: string
    city?: string
    state?: string
  }
  taxonomies?: Array<{ name?: string }>
  stats?: {
    lowest_price?: number
    highest_price?: number
  }
  performers?: Array<{ image?: string }>
}

// ─── Ticketmaster Discovery API ──────────────────────────────────────────────
async function fetchTicketmaster(): Promise<LiveEvent[]> {
  if (!TM_KEY) return []

  const classifications = ["music", "comedy", "sports", "theatre"]
  const responses = await Promise.all(
    classifications.map(async (classification) => {
      // stateCode=WA catches everything statewide — including the Gorge in George, WA.
      const url =
        `https://app.ticketmaster.com/discovery/v2/events.json` +
        `?apikey=${TM_KEY}` +
        `&stateCode=WA` +
        `&classificationName=${classification}` +
        `&sort=date,asc` +
        `&size=50`

      const res = await fetch(url, { next: { revalidate: 1800 } })
      if (!res.ok) throw new Error(`Ticketmaster ${classification} ${res.status}`)
      const data = (await res.json()) as {
        _embedded?: { events?: TicketmasterEvent[] }
      }
      return data?._embedded?.events ?? []
    })
  )

  const raw = responses.flat()

  return raw.map((e): LiveEvent => {
    const venue = e?._embedded?.venues?.[0]
    const venueName = venue?.name ?? "TBA"
    const city = venue?.city?.name ?? "WA"
    const state = venue?.state?.stateCode ?? "WA"
    const dateStr = e?.dates?.start?.dateTime ?? e?.dates?.start?.localDate
    const hasTime = Boolean(e?.dates?.start?.dateTime)
    const iso = dateStr ?? new Date().toISOString()

    const classification = e?.classifications?.[0]
    const genre = classification?.genre?.name
    const segment = classification?.segment?.name?.toLowerCase() ?? ""
    const isFestival = /festival/i.test(e?.name ?? "") || /festival/i.test(venueName)
    const category = isFestival ? "festival" : classifyCategory(segment, genre)
    const textForAge = `${e?.name ?? ""} ${e?.info ?? ""} ${e?.pleaseNote ?? ""} ${venueName}`
    const age = detectAge(textForAge, "ticketmaster")

    const priceRange = e?.priceRanges?.[0]
    const image = (e?.images ?? []).find((img) => img.width >= 600)?.url ?? e?.images?.[0]?.url

    return {
      id: `tm-${e.id}`,
      name: e.name,
      category,
      genre,
      date: iso,
      dateLabel: formatDateLabel(iso, hasTime),
      venue: venueName,
      city,
      state,
      distanceNote: distanceNoteFor(venueName + " " + city),
      url: e.url,
      imageUrl: image,
      priceMin: priceRange?.min,
      priceMax: priceRange?.max,
      priceLabel: priceRange
        ? `$${Math.round(priceRange.min)}${priceRange.max && priceRange.max !== priceRange.min ? `–$${Math.round(priceRange.max)}` : "+"}`
        : undefined,
      source: "ticketmaster",
      sourceLabel: "Ticketmaster",
      isFestival,
      ...age,
      accessType: "unknown",
      sideQuestHook: sideQuestHookFor({ category, venue: venueName, source: "ticketmaster" }),
      daysFromNow: daysFromNow(iso),
    }
  })
}

// ─── SeatGeek API ────────────────────────────────────────────────────────────
async function fetchSeatGeek(): Promise<LiveEvent[]> {
  if (!SEATGEEK_ID) return []

  const url =
    `https://api.seatgeek.com/2/events` +
    `?client_id=${SEATGEEK_ID}` +
    `&venue.state=WA` +
    `&type=concert` +
    `&sort=datetime_utc.asc` +
    `&per_page=60`

  const res = await fetch(url, { next: { revalidate: 1800 } })
  if (!res.ok) throw new Error(`SeatGeek ${res.status}`)

  const data = (await res.json()) as { events?: SeatGeekEvent[] }
  const raw = data?.events ?? []

  return raw.map((e): LiveEvent => {
    const venueName = e?.venue?.name ?? "TBA"
    const city = e?.venue?.city ?? "WA"
    const state = e?.venue?.state ?? "WA"
    const iso = e?.datetime_local ?? e?.datetime_utc ?? new Date().toISOString()
    const hasTime = e?.datetime_tbd === false
    const genre = e?.taxonomies?.find((t) => t.name !== "concert")?.name
    const isFestival = /festival/i.test(e?.title ?? "")
    const category = isFestival ? "festival" : classifyCategory("music", genre)
    const stats = e?.stats

    const name = e.title ?? e.short_title ?? "SeatGeek Event"

    return {
      id: `sg-${e.id}`,
      name,
      category,
      genre,
      date: iso,
      dateLabel: formatDateLabel(iso, hasTime),
      venue: venueName,
      city,
      state,
      distanceNote: distanceNoteFor(venueName + " " + city),
      url: e.url,
      imageUrl: e?.performers?.[0]?.image,
      priceMin: stats?.lowest_price,
      priceMax: stats?.highest_price,
      priceLabel: stats?.lowest_price ? `from $${Math.round(stats.lowest_price)}` : undefined,
      source: "seatgeek",
      sourceLabel: "SeatGeek",
      isFestival,
      ageLabel: "Check age",
      accessType: "unknown",
      sideQuestHook: sideQuestHookFor({ category, venue: venueName, source: "seatgeek" }),
      daysFromNow: daysFromNow(iso),
    }
  })
}

// ─── UW Trumba iCal feed ─────────────────────────────────────────────────────
async function fetchUwEvents(): Promise<LiveEvent[]> {
  const res = await fetch(UW_CALENDAR_URL, { next: { revalidate: 1800 } })
  if (!res.ok) throw new Error(`UW calendar ${res.status}`)

  const text = await res.text()
  const lines = unfoldIcs(text)
  const events: Record<string, string>[] = []
  let current: Record<string, string> | null = null

  for (const line of lines) {
    if (line === "BEGIN:VEVENT") {
      current = {}
      continue
    }
    if (line === "END:VEVENT") {
      if (current) events.push(current)
      current = null
      continue
    }
    if (!current) continue

    const colon = line.indexOf(":")
    if (colon === -1) continue
    const key = line.slice(0, colon).split(";")[0]
    current[key] = decodeIcsText(line.slice(colon + 1))
  }

  return events.slice(0, 80).flatMap((e): LiveEvent[] => {
    const start = parseIcsDate(e.DTSTART)
    if (!start) return []

    const name = e.SUMMARY || "UW Event"
    const venue = e.LOCATION || "University of Washington"
    const description = e.DESCRIPTION || ""
    const combined = `${name} ${venue} ${description}`
    const category = classifyUwCategory(combined)
    const age = detectAge(combined, "uw")

    return [
      {
        id: `uw-${e.UID ?? `${name}-${start}`}`,
        name,
        category,
        genre: "UW",
        date: start,
        dateLabel: formatDateLabel(start, !/T12:00:00-07:00$/.test(start)),
        venue,
        city: "Seattle",
        state: "WA",
        distanceNote: distanceNoteFor(venue) ?? "~35 min (UW)",
        url: normalizeUrl(e.URL),
        priceLabel: /free admission|free\b/i.test(combined) ? "Free" : undefined,
        source: "uw",
        sourceLabel: "UW Calendar",
        isFestival: /festival/i.test(combined),
        ...age,
        accessType: accessTypeFor(combined, "uw"),
        sideQuestHook: sideQuestHookFor({ category, venue, source: "uw" }),
        daysFromNow: daysFromNow(start),
      },
    ]
  })
}

interface SongkickJsonLdEvent {
  "@type"?: string
  name?: string
  url?: string
  startDate?: string
  image?: string | string[]
  location?: {
    name?: string
    address?: {
      addressLocality?: string
      addressRegion?: string
    }
  }
}

// ─── Songkick (keyless HTML scrape) ──────────────────────────────────────────
// Pulls schema.org MusicEvent JSON-LD blocks out of Songkick's metro pages.
function extractSongkickJsonLd(html: string): SongkickJsonLdEvent[] {
  const blocks = html.match(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
  )
  if (!blocks) return []

  const events: SongkickJsonLdEvent[] = []
  for (const block of blocks) {
    const json = block
      .replace(/<script type="application\/ld\+json">/, "")
      .replace(/<\/script>/, "")
      .trim()
    try {
      const parsed = JSON.parse(json) as SongkickJsonLdEvent | SongkickJsonLdEvent[]
      const items = Array.isArray(parsed) ? parsed : [parsed]
      for (const item of items) {
        if (item?.["@type"] === "MusicEvent") events.push(item)
      }
    } catch {
      // Skip malformed blocks rather than failing the whole scrape.
    }
  }
  return events
}

async function fetchSongkick(): Promise<LiveEvent[]> {
  const pages = await Promise.allSettled(
    SONGKICK_PAGES.map(async (url) => {
      const res = await fetch(url, {
        headers: SCRAPE_HEADERS,
        next: { revalidate: 1800 },
      })
      if (!res.ok) throw new Error(`Songkick ${res.status}`)
      return extractSongkickJsonLd(await res.text())
    })
  )

  const raw = pages.flatMap((p) => (p.status === "fulfilled" ? p.value : []))
  if (raw.length === 0) {
    const firstErr = pages.find(
      (p): p is PromiseRejectedResult => p.status === "rejected"
    )
    if (firstErr) throw new Error(firstErr.reason?.message ?? "Songkick blocked")
  }

  const seen = new Set<string>()
  return raw.flatMap((e): LiveEvent[] => {
    const iso = e?.startDate
    if (!iso) return []

    const venueName = e?.location?.name ?? "TBA"
    const city = e?.location?.address?.addressLocality ?? "Seattle"
    const state = e?.location?.address?.addressRegion ?? "WA"

    // Songkick names are "Artist @ Venue" — strip the venue half so it matches
    // Ticketmaster names for dedupe and reads cleaner on the card.
    const rawName = (e?.name ?? "").trim()
    const name = rawName.includes(" @ ") ? rawName.split(" @ ")[0].trim() : rawName
    if (!name) return []

    const key = `${name.toLowerCase()}-${iso.slice(0, 10)}`
    if (seen.has(key)) return []
    seen.add(key)

    const isFestival = /festival|fest\b/i.test(rawName)
    const category: EventCategory = isFestival ? "festival" : "concert"
    const image = typeof e?.image === "string" ? e.image : e?.image?.[0]

    return [
      {
        id: `sk-${e?.url?.match(/concerts\/(\d+)/)?.[1] ?? key}`,
        name,
        category,
        date: iso,
        dateLabel: formatDateLabel(iso, iso.includes("T")),
        venue: venueName,
        city,
        state,
        distanceNote: distanceNoteFor(`${venueName} ${city}`),
        url: (e?.url ?? "https://www.songkick.com").split("?")[0],
        imageUrl: image,
        source: "songkick",
        sourceLabel: "Songkick",
        isFestival,
        ageLabel: "Check age",
        accessType: "unknown",
        sideQuestHook: sideQuestHookFor({ category, venue: venueName, source: "songkick" }),
        daysFromNow: daysFromNow(iso),
      },
    ]
  })
}

function classifyCategory(segment: string, genre?: string): EventCategory {
  if (segment.includes("music")) return "concert"
  if (segment.includes("comedy")) return "comedy"
  if (segment.includes("sports")) return "sports"
  if (segment.includes("arts") || segment.includes("theatre")) return "theater"
  if (genre && /festival/i.test(genre)) return "festival"
  return "concert"
}

function classifyUwCategory(text: string): EventCategory {
  if (/volleyball|basketball|football|soccer|softball|baseball|gymnastics|huskies|athletics/i.test(text)) return "sports"
  if (/comedy|improv|stand-?up/i.test(text)) return "comedy"
  if (/theater|theatre|performance|concert|music|recital|studio|orchestra|choir|dance/i.test(text)) return "theater"
  if (/festival|fair/i.test(text)) return "festival"
  return "other"
}

// Deduplicate events that show up in both TM and SeatGeek (same name + same day).
function dedupe(events: LiveEvent[]): LiveEvent[] {
  const seen = new Map<string, LiveEvent>()
  for (const e of events) {
    const key = `${e.name.toLowerCase().slice(0, 25)}-${e.date.slice(0, 10)}`
    const existing = seen.get(key)
    // Prefer the one with a price label / image.
    if (!existing || (!existing.priceLabel && e.priceLabel)) {
      seen.set(key, e)
    }
  }
  return [...seen.values()]
}

// ─── Public entrypoint ───────────────────────────────────────────────────────
export async function getLiveEvents(): Promise<{
  events: LiveEvent[]
  sources: EventSource[]
  errors: string[]
}> {
  const sources: EventSource[] = []
  const errors: string[] = []

  const [tm, sg, uw, sk] = await Promise.allSettled([
    fetchTicketmaster(),
    fetchSeatGeek(),
    fetchUwEvents(),
    fetchSongkick(),
  ])

  let events: LiveEvent[] = []

  if (tm.status === "fulfilled") {
    if (TM_KEY) sources.push("ticketmaster")
    events.push(...tm.value)
  } else {
    errors.push(`Ticketmaster: ${tm.reason?.message ?? "failed"}`)
  }

  if (sg.status === "fulfilled") {
    if (SEATGEEK_ID) sources.push("seatgeek")
    events.push(...sg.value)
  } else {
    errors.push(`SeatGeek: ${sg.reason?.message ?? "failed"}`)
  }

  if (uw.status === "fulfilled") {
    sources.push("uw")
    events.push(...uw.value)
  } else {
    errors.push(`UW Calendar: ${uw.reason?.message ?? "failed"}`)
  }

  if (sk.status === "fulfilled") {
    if (sk.value.length > 0) sources.push("songkick")
    events.push(...sk.value)
  } else {
    errors.push(`Songkick: ${sk.reason?.message ?? "failed"}`)
  }

  // Only upcoming, sorted soonest-first, deduped.
  events = dedupe(events)
    .filter((e) => e.daysFromNow >= 0)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  return { events, sources, errors }
}

export function hasAnyEventKeys(): boolean {
  return Boolean(TM_KEY || SEATGEEK_ID || UW_CALENDAR_URL)
}

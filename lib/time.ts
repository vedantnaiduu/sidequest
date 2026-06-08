import type { Activity, TimeOfDay } from "@/types"

// Canonical ordering of the day. Adjacency wraps: late-night ↔ morning are neighbors.
export const TIME_ORDER: TimeOfDay[] = [
  "morning",
  "midday",
  "afternoon",
  "evening",
  "night",
  "late-night",
]

// Half-open hour ranges [start, end). late-night wraps past midnight.
const TIME_RANGES: Record<TimeOfDay, [number, number]> = {
  morning: [6, 11],
  midday: [11, 14],
  afternoon: [14, 17],
  evening: [17, 21],
  night: [21, 24],
  "late-night": [0, 6],
}

// Display metadata for pickers / chips.
export const TIME_META: Record<TimeOfDay, { label: string; emoji: string }> = {
  morning: { label: "Morning", emoji: "☀️" },
  midday: { label: "Midday", emoji: "🥪" },
  afternoon: { label: "Afternoon", emoji: "🌤️" },
  evening: { label: "Evening", emoji: "🌆" },
  night: { label: "Night", emoji: "🌙" },
  "late-night": { label: "Late Night", emoji: "🌌" },
}

const DAWN = 6 // "dawn" in hours text
const DUSK = 20 // "dusk" in hours text

/** Map a clock time to its bucket. */
export function timeOfDayFromDate(date = new Date()): TimeOfDay {
  return bucketForHour(date.getHours())
}

function bucketForHour(hour: number): TimeOfDay {
  const h = ((hour % 24) + 24) % 24
  for (const t of TIME_ORDER) {
    const [start, end] = TIME_RANGES[t]
    if (h >= start && h < end) return t
  }
  return "late-night"
}

/** Distance in buckets, wrapping around midnight. */
export function bucketDistance(a: TimeOfDay, b: TimeOfDay): number {
  const raw = Math.abs(TIME_ORDER.indexOf(a) - TIME_ORDER.indexOf(b))
  return Math.min(raw, TIME_ORDER.length - raw)
}

/** Every bucket an [startHour, endHour) interval touches (handles midnight wrap). */
function bucketsForHourRange(startHour: number, endHour: number): TimeOfDay[] {
  const span = endHour <= startHour ? endHour + 24 : endHour
  const hit = new Set<TimeOfDay>()
  for (let h = startHour; h < span; h++) hit.add(bucketForHour(h))
  return TIME_ORDER.filter((t) => hit.has(t))
}

// Pull the first "8am–10pm" / "10 pm - 1 am" style range out of a string.
function parseHourRange(text: string): [number, number] | null {
  const m = text.match(/(\d{1,2})\s*(am|pm)?\s*[–\-—to]+\s*(\d{1,2})\s*(am|pm)/i)
  if (!m) return null
  const end = to24(parseInt(m[3]), m[4])
  const start = to24(parseInt(m[1]), (m[2] ?? m[4]) as string)
  return [start, end]
}

function to24(h: number, period: string): number {
  const p = period?.toLowerCase()
  if (p === "am") return h === 12 ? 0 : h
  if (p === "pm") return h === 12 ? 12 : h + 12
  return h
}

// Keyword fallback for free-text bestTime like "Clear mornings" or "Weekend brunch".
const KEYWORDS: [RegExp, TimeOfDay[]][] = [
  [/sunrise|dawn|breakfast|morning/i, ["morning"]],
  [/brunch|lunch|noon|midday|daytime/i, ["midday"]],
  [/afternoon|matinee/i, ["afternoon"]],
  [/sunset|dusk|golden hour|dinner|evening|happy hour/i, ["evening"]],
  [/midnight|after.?hours|late.?night/i, ["night", "late-night"]],
  [/\bnight\b|bar|club/i, ["night"]],
]

/**
 * The time buckets an activity fits. Uses an explicit `timeOfDay` if the data
 * provides one; otherwise infers from hours / bestTime / lateNight so the time
 * dimension of scoring works across legacy entries without hand-editing them.
 */
export function resolveActivityTimes(activity: Activity): TimeOfDay[] {
  if (activity.timeOfDay?.length) return activity.timeOfDay

  const hits = new Set<TimeOfDay>()
  const hours = activity.hours?.toLowerCase() ?? ""
  const note = activity.bestTime ?? ""

  // Open or relevant at any hour → fits every bucket rather than none.
  if (hours.includes("always open") || /any.?time/i.test(note)) {
    TIME_ORDER.forEach((t) => hits.add(t))
  }

  for (const src of [activity.hours ?? "", note]) {
    const range = parseHourRange(src)
    if (range) bucketsForHourRange(range[0], range[1]).forEach((t) => hits.add(t))
  }

  // "Dawn – dusk" style daytime hours with no parseable clock times.
  if ((hours.includes("dawn") || hours.includes("dusk")) && hits.size === 0) {
    bucketsForHourRange(DAWN, DUSK).forEach((t) => hits.add(t))
  }

  for (const [re, buckets] of KEYWORDS) {
    if (re.test(note)) buckets.forEach((t) => hits.add(t))
  }

  if (activity.lateNight) {
    hits.add("night")
    hits.add("late-night")
  }

  return TIME_ORDER.filter((t) => hits.has(t))
}

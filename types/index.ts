export type Vibe =
  | "boys-night"
  | "date-night"
  | "solo-adventure"
  | "chill-hangout"
  | "420-friendly"
  | "late-night"
  | "adventure"
  | "creative"
  | "weird-and-wild"
  | "budget"
  | "party"

export type TimeOfDay =
  | "morning"     // 6–11   coffee, hikes, breakfast
  | "midday"      // 11–14  brunch, lunch, daytime outings
  | "afternoon"   // 14–17  shopping, activities, matinees
  | "evening"     // 17–21  dinner, golden hour, shows
  | "night"       // 21–24  bars, parties, date-night
  | "late-night"  // 0–6    after-hours, food runs, 420

export type Area =
  | "Sammamish"
  | "Issaquah"
  | "Seattle"
  | "Bellevue"
  | "Eastside"
  | "White Center"
  | "Renton"
  | "Redmond"

export interface Hours {
  mon?: string
  tue?: string
  wed?: string
  thu?: string
  fri?: string
  sat?: string
  sun?: string
  note?: string
}

export interface Activity {
  id: string
  name: string
  description: string
  tip: string
  location: string
  area: Area
  address: string
  cost: "Free" | "$" | "$$" | "$$$"
  costNote?: string
  vibes: Vibe[]
  timeOfDay?: TimeOfDay[]
  tags: string[]
  hours: string
  lateNight: boolean
  friendly420: boolean
  coordinates: { lat: number; lng: number }
  emoji: string
  redditSource?: string
  distanceFromSammamish: string
  bestTime?: string
}

export interface VibeConfig {
  id: Vibe
  label: string
  emoji: string
  color: string
  bgGradient: string
  description: string
}

export interface RedditPost {
  id: string
  title: string
  url: string
  permalink: string
  score: number
  subreddit: string
  selftext?: string
  created_utc: number
}

export type EventSource = "ticketmaster" | "seatgeek" | "uw" | "songkick"

export type EventCategory =
  | "concert"
  | "festival"
  | "comedy"
  | "sports"
  | "theater"
  | "nightlife"
  | "other"

export interface LiveEvent {
  id: string
  name: string
  category: EventCategory
  genre?: string
  /** ISO date string, local to venue */
  date: string
  /** Human-readable date+time, e.g. "Sat, Aug 9 · 7:00 PM" */
  dateLabel: string
  venue: string
  city: string
  state: string
  /** Distance label from Sammamish if computable, else region note */
  distanceNote?: string
  url: string
  imageUrl?: string
  priceMin?: number
  priceMax?: number
  priceLabel?: string
  source: EventSource
  isFestival: boolean
  minAge?: 0 | 18 | 21
  ageLabel?: string
  accessType?: "public" | "uw-community" | "students" | "unknown"
  sideQuestHook?: string
  sourceLabel?: string
  /** Days from now (negative = past, 0 = today) */
  daysFromNow: number
}

export interface EventsResponse {
  events: LiveEvent[]
  sources: EventSource[]
  fetchedAt: string
  errors?: string[]
}

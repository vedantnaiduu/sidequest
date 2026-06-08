import { Activity, TimeOfDay } from "@/types"
import { timeOfDayFromDate } from "@/lib/time"

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ")
}

export function isOpenNow(activity: Activity): boolean {
  const hours = activity.hours.toLowerCase()
  if (hours === "always open") return true

  const now = new Date()
  const day = now.getDay() // 0 = Sunday, 1 = Monday, etc.
  const currentHour = now.getHours()
  const currentMinute = now.getMinutes()
  const currentTime = currentHour * 60 + currentMinute

  // Very rough open-now check based on common patterns
  if (hours.includes("dawn") || hours.includes("daily")) {
    // Parse something like "Daily 9am–10pm"
    const match = hours.match(/(\d+)(am|pm).*?(\d+)(am|pm)/)
    if (match) {
      const openH = toHour(parseInt(match[1]), match[2])
      const closeH = toHour(parseInt(match[3]), match[4])
      return currentTime >= openH && currentTime <= closeH
    }
  }

  // Check late-night specifically
  if (activity.lateNight) return currentHour >= 20 || currentHour < 3
  return currentHour >= 9 && currentHour < 22
}

function toHour(h: number, period: string): number {
  if (period === "am" && h === 12) return 0
  if (period === "pm" && h !== 12) return (h + 12) * 60
  return h * 60
}

export function getTimeOfDay(): TimeOfDay {
  return timeOfDayFromDate()
}

export function formatCost(cost: Activity["cost"], note?: string): string {
  if (cost === "Free") return "Free"
  const dollar = { "$": "$", "$$": "$$", "$$$": "$$$" }[cost] ?? cost
  return note ? `${dollar} · ${note}` : dollar
}

export function shuffleArray<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

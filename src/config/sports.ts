export const ACTIVE_SPORT = "Volleyball" as const

export const ACTIVE_SPORTS: ReadonlySet<string> = new Set([ACTIVE_SPORT])

export const SPORTS: string[] = [
  "Volleyball",
  "Basketball",
  "Soccer",
  "Tennis",
  "Boxing",
  "Swimming",
  "Track & Field",
  "Gymnastics",
  "Cycling",
  "Baseball",
]

export function isSportActive(sport: string): boolean {
  return ACTIVE_SPORTS.has(sport)
}

export function getSportStatusLabel(sport: string, lang: "en" | "ar" = "en"): string {
  if (isSportActive(sport)) {
    return lang === "ar" ? "نشط" : "Active"
  }
  return lang === "ar" ? "قريباً" : "Coming Soon"
}

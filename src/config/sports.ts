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
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem("scot_admin_sport_schemas")
      if (raw) {
        const schemas = JSON.parse(raw) as Array<{
          id?: string
          name?: string
          is_active?: boolean
        }>
        if (Array.isArray(schemas)) {
          const normSport = sport.trim().toLowerCase()
          const normId = normSport.replace(/[^a-z0-9]+/g, "_")
          const match = schemas.find(
            (s) =>
              (typeof s.name === "string" && s.name.trim().toLowerCase() === normSport) ||
              (typeof s.id === "string" && s.id.trim().toLowerCase() === normId),
          )
          if (match && typeof match.is_active === "boolean") {
            return match.is_active
          }
        }
      }
    } catch {
      // Fallback to static ACTIVE_SPORTS registry
    }
  }
  return ACTIVE_SPORTS.has(sport)
}

export function getSportStatusLabel(sport: string, lang: "en" | "ar" = "en"): string {
  if (isSportActive(sport)) {
    return lang === "ar" ? "نشط" : "Active"
  }
  return lang === "ar" ? "قريباً" : "Coming Soon"
}

export const VIEW_TO_PATH: Record<string, string> = {
  Dashboard: "/",
  FullDashboard: "/rankings",
  Explore: "/explore",
  Wearable: "/wearable",
  Profile: "/profile",
  Plans: "/plans",
  Support: "/support",
  Settings: "/settings",
  MediaCenter: "/media",
  PerformanceReport: "/report",
  Admin: "/admin",
}

export const VIEW_TITLES: Record<string, string> = {
  Dashboard: "SCOT — Athletic Performance Intelligence",
  FullDashboard: "Rankings & Leaderboard | SCOT",
  Explore: "Explore Intel & Reels | SCOT",
  Wearable: "Wearable Sensor Telemetry | SCOT",
  Profile: "Athlete Profile | SCOT",
  Plans: "Plans & Institutional Access | SCOT",
  Support: "Support & Feedback | SCOT",
  Settings: "Settings & Preferences | SCOT",
  MediaCenter: "Media Center | SCOT",
  PerformanceReport: "Biomechanical Performance Report | SCOT",
  Admin: "Admin Portal | SCOT",
  NotFound: "404 — Page Not Found | SCOT",
}

export function resolveViewFromPath(pathname: string): string {
  const cleanPath = (pathname || "/").split("?")[0].split("#")[0] || "/"
  const normalized = cleanPath.length > 1 ? cleanPath.replace(/\/+$/, "") : cleanPath
  const match = Object.entries(VIEW_TO_PATH).find(([, path]) => path === normalized)
  return match ? match[0] : "NotFound"
}

export function getPathForView(view: string): string {
  return VIEW_TO_PATH[view] ?? "/"
}

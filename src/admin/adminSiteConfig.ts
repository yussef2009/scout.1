import type { AdminAuditLogRow, ProfileRow, SportSchemaRow } from "../supabase"
import { STORAGE_KEYS } from "../services/storageKeys"

export type PlanTierId = "FREE" | "STARTER" | "PRO ACADEMY" | "ENTERPRISE"
export type BannerTone = "gold" | "obsidian" | "alert"
export type BannerCtaTarget = "Plans" | "Support" | "Explore" | "none"

export interface SiteAnnouncementBanner {
  enabled: boolean
  textEn: string
  textAr: string
  tone: BannerTone
  ctaLabelEn: string
  ctaLabelAr: string
  ctaTarget: BannerCtaTarget
}

export interface PlanOverride {
  id: PlanTierId
  enabled: boolean
  popular: boolean
  egpMonthly: number
  egpAnnual: number
  usdMonthly: number
  usdAnnual: number
}

export interface AdminSiteConfig {
  banner: SiteAnnouncementBanner
  maintenanceMode: boolean
  maintenanceMessageEn: string
  maintenanceMessageAr: string
  registrationsOpen: boolean
  requireClubScoutApproval: boolean
  enableCommunityPosting: boolean
  enableWearablesHub: boolean
  showPricingSection: boolean
  planOverrides: Record<PlanTierId, PlanOverride>
  updatedAt?: string
  updatedBy?: string
}

export interface SecurityEventEntry {
  id: string
  type: "admin_login_failed" | "admin_login_success" | "session_expired"
  email: string
  timestamp: string
}

export interface ModerationFeedPost {
  id: string
  author?: string
  user?: string
  role?: string
  sport?: string
  caption?: string
  content?: string
  text?: string
  headline?: string
  type?: string
  createdAt?: string
  time?: string
  [key: string]: unknown
}

export const SITE_CONFIG_EVENT = "scot-site-config-changed"
export const SUPPORT_UPDATED_EVENT = "scot-support-updated"
export const FEED_POSTS_EVENT = "scot-feed-posts-changed"

export const DEFAULT_PLAN_OVERRIDES: Record<PlanTierId, PlanOverride> = {
  FREE: {
    id: "FREE",
    enabled: true,
    popular: false,
    egpMonthly: 0,
    egpAnnual: 0,
    usdMonthly: 0,
    usdAnnual: 0,
  },
  STARTER: {
    id: "STARTER",
    enabled: true,
    popular: true,
    egpMonthly: 499,
    egpAnnual: 4990,
    usdMonthly: 15,
    usdAnnual: 144,
  },
  "PRO ACADEMY": {
    id: "PRO ACADEMY",
    enabled: true,
    popular: false,
    egpMonthly: 1999,
    egpAnnual: 19990,
    usdMonthly: 49,
    usdAnnual: 470,
  },
  ENTERPRISE: {
    id: "ENTERPRISE",
    enabled: true,
    popular: false,
    egpMonthly: 6999,
    egpAnnual: 69990,
    usdMonthly: 199,
    usdAnnual: 1910,
  },
}

export const DEFAULT_ADMIN_SITE_CONFIG: AdminSiteConfig = {
  banner: {
    enabled: false,
    textEn:
      "Volleyball beta analysis is live — upload match clips for 6-zone court breakdowns.",
    textAr:
      "تحليل الكرة الطائرة التجريبي متاح الآن — ارفع مقاطع المباريات للحصول على تحليل 6 مناطق.",
    tone: "gold",
    ctaLabelEn: "View Plans",
    ctaLabelAr: "عرض الباقات",
    ctaTarget: "Plans",
  },
  maintenanceMode: false,
  maintenanceMessageEn:
    "Scheduled calibration is underway. New uploads and community posts may be temporarily paused.",
  maintenanceMessageAr:
    "تجري أعمال معايرة مجدولة حالياً. قد تتوقف عمليات الرفع والنشر مؤقتاً.",
  registrationsOpen: true,
  requireClubScoutApproval: true,
  enableCommunityPosting: true,
  enableWearablesHub: true,
  showPricingSection: true,
  planOverrides: DEFAULT_PLAN_OVERRIDES,
}

function safeDispatch(eventName: string): void {
  if (typeof window === "undefined") return
  try {
    window.dispatchEvent(new CustomEvent(eventName))
  } catch {
    // Ignore dispatch errors in non-browser environments
  }
}

function mergePlanOverrides(
  raw?: Partial<Record<PlanTierId, Partial<PlanOverride>>>,
): Record<PlanTierId, PlanOverride> {
  const result: Record<PlanTierId, PlanOverride> = {
    FREE: { ...DEFAULT_PLAN_OVERRIDES.FREE },
    STARTER: { ...DEFAULT_PLAN_OVERRIDES.STARTER },
    "PRO ACADEMY": { ...DEFAULT_PLAN_OVERRIDES["PRO ACADEMY"] },
    ENTERPRISE: { ...DEFAULT_PLAN_OVERRIDES.ENTERPRISE },
  }
  if (!raw || typeof raw !== "object") return result
  for (const key of Object.keys(result) as PlanTierId[]) {
    const incoming = raw[key]
    if (!incoming || typeof incoming !== "object") continue
    result[key] = {
      ...result[key],
      ...incoming,
      id: key,
      egpMonthly:
        typeof incoming.egpMonthly === "number" && Number.isFinite(incoming.egpMonthly)
          ? Math.max(0, incoming.egpMonthly)
          : result[key].egpMonthly,
      egpAnnual:
        typeof incoming.egpAnnual === "number" && Number.isFinite(incoming.egpAnnual)
          ? Math.max(0, incoming.egpAnnual)
          : result[key].egpAnnual,
      usdMonthly:
        typeof incoming.usdMonthly === "number" && Number.isFinite(incoming.usdMonthly)
          ? Math.max(0, incoming.usdMonthly)
          : result[key].usdMonthly,
      usdAnnual:
        typeof incoming.usdAnnual === "number" && Number.isFinite(incoming.usdAnnual)
          ? Math.max(0, incoming.usdAnnual)
          : result[key].usdAnnual,
      enabled:
        typeof incoming.enabled === "boolean"
          ? incoming.enabled
          : result[key].enabled,
      popular:
        typeof incoming.popular === "boolean"
          ? incoming.popular
          : result[key].popular,
    }
  }
  return result
}

export function getAdminSiteConfig(): AdminSiteConfig {
  if (typeof window === "undefined") return DEFAULT_ADMIN_SITE_CONFIG
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.SITE_CONFIG)
    if (!raw) {
      const legacyBannerRaw = window.localStorage.getItem(STORAGE_KEYS.SITE_BANNER)
      if (!legacyBannerRaw) return DEFAULT_ADMIN_SITE_CONFIG
      const legacyBanner = JSON.parse(legacyBannerRaw) as Partial<SiteAnnouncementBanner>
      return {
        ...DEFAULT_ADMIN_SITE_CONFIG,
        banner: {
          ...DEFAULT_ADMIN_SITE_CONFIG.banner,
          ...legacyBanner,
        },
      }
    }
    const parsed = JSON.parse(raw) as Partial<AdminSiteConfig>
    return {
      ...DEFAULT_ADMIN_SITE_CONFIG,
      ...parsed,
      banner: {
        ...DEFAULT_ADMIN_SITE_CONFIG.banner,
        ...(parsed.banner || {}),
      },
      planOverrides: mergePlanOverrides(parsed.planOverrides),
    }
  } catch {
    return DEFAULT_ADMIN_SITE_CONFIG
  }
}

export function saveAdminSiteConfig(
  cfg: AdminSiteConfig,
  updatedBy?: string,
): AdminSiteConfig {
  const next: AdminSiteConfig = {
    ...DEFAULT_ADMIN_SITE_CONFIG,
    ...cfg,
    banner: {
      ...DEFAULT_ADMIN_SITE_CONFIG.banner,
      ...cfg.banner,
    },
    planOverrides: mergePlanOverrides(cfg.planOverrides),
    updatedAt: new Date().toISOString(),
    updatedBy: updatedBy || cfg.updatedBy || "admin@scot.io",
  }
  try {
    window.localStorage.setItem(STORAGE_KEYS.SITE_CONFIG, JSON.stringify(next))
    window.localStorage.setItem(STORAGE_KEYS.SITE_BANNER, JSON.stringify(next.banner))
  } catch {
    // Ignore storage quota errors
  }
  safeDispatch(SITE_CONFIG_EVENT)
  return next
}

export function resetAdminSiteConfig(): AdminSiteConfig {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.SITE_CONFIG)
    window.localStorage.removeItem(STORAGE_KEYS.SITE_BANNER)
  } catch {
    // Ignore errors
  }
  safeDispatch(SITE_CONFIG_EVENT)
  return DEFAULT_ADMIN_SITE_CONFIG
}

export function subscribeSiteConfig(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {}
  const onStorage = (e: StorageEvent) => {
    if (
      !e.key ||
      e.key === STORAGE_KEYS.SITE_CONFIG ||
      e.key === STORAGE_KEYS.SITE_BANNER ||
      e.key === STORAGE_KEYS.ADMIN_SPORT_SCHEMAS
    ) {
      cb()
    }
  }
  window.addEventListener(SITE_CONFIG_EVENT, cb)
  window.addEventListener("storage", onStorage)
  return () => {
    window.removeEventListener(SITE_CONFIG_EVENT, cb)
    window.removeEventListener("storage", onStorage)
  }
}

export function getEffectivePlanConfig(planId: string): PlanOverride {
  const cfg = getAdminSiteConfig()
  const key = planId.toUpperCase() as PlanTierId
  return cfg.planOverrides[key] || DEFAULT_PLAN_OVERRIDES.STARTER
}

// ==========================================
// Local Fallback Persistence Helpers
// ==========================================

export function getStoredSportSchemas(): SportSchemaRow[] | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.ADMIN_SPORT_SCHEMAS)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as SportSchemaRow[])
      : null
  } catch {
    return null
  }
}

export function saveStoredSportSchemas(schemas: SportSchemaRow[]): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.ADMIN_SPORT_SCHEMAS,
      JSON.stringify(schemas),
    )
  } catch {
    // Ignore quota errors
  }
  safeDispatch(SITE_CONFIG_EVENT)
}

export function getStoredLocalProfiles(): ProfileRow[] | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.ADMIN_PROFILES_LOCAL)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as ProfileRow[])
      : null
  } catch {
    return null
  }
}

export function saveStoredLocalProfiles(profiles: ProfileRow[]): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.ADMIN_PROFILES_LOCAL,
      JSON.stringify(profiles),
    )
  } catch {
    // Ignore quota errors
  }
}

export function getStoredAuditLogs(): AdminAuditLogRow[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.ADMIN_AUDIT_LOGS)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as AdminAuditLogRow[]) : []
  } catch {
    return []
  }
}

export function appendStoredAuditLog(row: AdminAuditLogRow): AdminAuditLogRow[] {
  const existing = getStoredAuditLogs()
  const deduped = existing.filter((item) => item.id !== row.id)
  const next = [row, ...deduped].slice(0, 200)
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.ADMIN_AUDIT_LOGS,
      JSON.stringify(next),
    )
  } catch {
    // Ignore quota errors
  }
  return next
}

export function recordFailedAdminLogin(email: string): SecurityEventEntry {
  const entry: SecurityEventEntry = {
    id: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: "admin_login_failed",
    email: (email || "unknown").trim().toLowerCase(),
    timestamp: new Date().toISOString(),
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.ADMIN_SECURITY_EVENTS)
    const parsed: SecurityEventEntry[] = raw ? JSON.parse(raw) : []
    const next = [entry, ...(Array.isArray(parsed) ? parsed : [])].slice(0, 100)
    window.localStorage.setItem(
      STORAGE_KEYS.ADMIN_SECURITY_EVENTS,
      JSON.stringify(next),
    )
  } catch {
    // Ignore errors
  }
  return entry
}

export function getSecurityTelemetry(): {
  failedToday: number
  totalEvents: number
  events: SecurityEventEntry[]
} {
  if (typeof window === "undefined") {
    return { failedToday: 0, totalEvents: 0, events: [] }
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.ADMIN_SECURITY_EVENTS)
    const events: SecurityEventEntry[] = raw ? JSON.parse(raw) : []
    if (!Array.isArray(events)) {
      return { failedToday: 0, totalEvents: 0, events: [] }
    }
    const todayPrefix = new Date().toISOString().slice(0, 10)
    const failedToday = events.filter(
      (ev) =>
        ev.type === "admin_login_failed" &&
        typeof ev.timestamp === "string" &&
        ev.timestamp.startsWith(todayPrefix),
    ).length
    return { failedToday, totalEvents: events.length, events }
  } catch {
    return { failedToday: 0, totalEvents: 0, events: [] }
  }
}

export function getModerationFeedPosts(): ModerationFeedPost[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.FEED_POSTS)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as ModerationFeedPost[]) : []
  } catch {
    return []
  }
}

export function removeModerationFeedPost(postId: string): ModerationFeedPost[] {
  const existing = getModerationFeedPosts()
  const next = existing.filter((post) => String(post.id) !== String(postId))
  try {
    window.localStorage.setItem(STORAGE_KEYS.FEED_POSTS, JSON.stringify(next))
  } catch {
    // Ignore errors
  }
  safeDispatch(FEED_POSTS_EVENT)
  return next
}

export function notifySupportInboxUpdated(): void {
  safeDispatch(SUPPORT_UPDATED_EVENT)
}

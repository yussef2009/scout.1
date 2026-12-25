import { useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import {
  type AdminRegistration,
  type SpecialCodeEntry,
  getAdminRegistrations,
  syncRegistrationsWithSource,
  verifyAndApproveRegistration,
  rejectRegistration,
  getSpecialCodes,
  addSpecialCode,
  revokeSpecialCode,
  generateSpecialCode,
} from "./adminStore"
import {
  supabase,
  type ProfileRow,
  type SportSchemaRow,
  type SportMetricDefinition,
  type AdminAuditLogRow,
  fetchAdminProfiles,
  updateAdminProfile,
  fetchAdminSportSchemas,
  upsertAdminSportSchema,
  fetchAdminAuditLogs,
  recordAdminAuditLog,
} from "../supabase"
import {
  type AdminAccount,
  getActiveAdminSession,
  isConfiguredAdminEmail,
  verifyAdminCredentials,
  saveAdminSession,
  clearActiveAdminSession,
} from "./adminInfo"
import {
  type AdminSiteConfig,
  type ModerationFeedPost,
  type PlanOverride,
  type PlanTierId,
  DEFAULT_PLAN_OVERRIDES,
  SUPPORT_UPDATED_EVENT,
  appendStoredAuditLog,
  getAdminSiteConfig,
  getModerationFeedPosts,
  getSecurityTelemetry,
  getStoredAuditLogs,
  getStoredLocalProfiles,
  getStoredSportSchemas,
  notifySupportInboxUpdated,
  recordFailedAdminLogin,
  removeModerationFeedPost,
  resetAdminSiteConfig,
  saveAdminSiteConfig,
  saveStoredLocalProfiles,
  saveStoredSportSchemas,
} from "./adminSiteConfig"
import { SPORTS, isSportActive } from "../config/sports"
import { VOLLEYBALL_ATHLETES } from "../config/athletes"
import { STORAGE_KEYS } from "../services/storageKeys"
import { AdminIcon, type AdminIconName } from "./AdminIcons"
import { SCOT_LOGO_CREST } from "../logo-data"
import { ADMIN_I18N, type AdminTabId } from "./adminI18n"
import { computeExpiryDateIso } from "./adminFormatters"
import {
  AdminLoadingView,
  AdminLoginView,
  AdminUnauthorizedView,
} from "./components/AdminAuthGateway"
import {
  AdminOverviewTab,
  type AdminTimeframe,
  type DataSourceMode,
  type WebGpuTelemetryInfo,
} from "./components/AdminOverviewTab"
import { AdminMembersTab } from "./components/AdminMembersTab"
import { AdminApprovalsTab } from "./components/AdminApprovalsTab"
import {
  AdminSupportTab,
  type AdminSupportTicket,
} from "./components/AdminSupportTab"
import { AdminMetricsTab } from "./components/AdminMetricsTab"
import { AdminTelemetryTab } from "./components/AdminTelemetryTab"
import { AdminCodesTab } from "./components/AdminCodesTab"
import { AdminAuditTab } from "./components/AdminAuditTab"
import { AdminWebsiteControlsTab } from "./components/AdminWebsiteControlsTab"
import { AdminStatusLegend } from "./components/AdminStatusLegend"
import { AdminModals, type ExpiryPreset } from "./components/AdminModals"
import "./admin.css"

interface AdminPortalProps {
  onExitAdmin: () => void
  currentTheme: string
  onThemeChange: (theme: string) => void
  lang?: "en" | "ar"
  onToggleLang?: () => void
  adminAccount?: AdminAccount | null
  appAuthenticated?: boolean
  appUserEmail?: string
  appUserRole?: string
  onAdminSignOut?: () => void
  currentUserPlan?: string
  onChangeUserPlan?: (plan: string) => void
  totalPostsCount?: number
  onModeratePost?: (postId: string) => void
}

const PRIMARY_NAV_ITEMS: { id: AdminTabId; icon: AdminIconName }[] = [
  { id: "overview", icon: "layoutGrid" },
  { id: "telemetry", icon: "chart" },
  { id: "members", icon: "users" },
  { id: "approvals", icon: "clipboard" },
  { id: "codes", icon: "layers" },
  { id: "support", icon: "headphones" },
  { id: "audit", icon: "shield" },
]

const SYSTEM_NAV_ITEMS: { id: AdminTabId; icon: AdminIconName }[] = [
  { id: "settings", icon: "settings" },
  { id: "metrics", icon: "sliders" },
]

function buildMetricsForSport(sportId: string): SportMetricDefinition[] {
  switch (sportId) {
    case "volleyball":
      return [
        { key: "spike_jump", label: "Approach / Spike Jump", unit: "cm", defaultValue: 81.2, minThreshold: 60.0, maxThreshold: 105.0, isVisible: true, isHighlighted: true, category: "Kinematics" },
        { key: "hang_time", label: "Hang Time", unit: "sec", defaultValue: 0.86, minThreshold: 0.65, maxThreshold: 1.05, isVisible: true, isHighlighted: true, category: "Kinematics" },
        { key: "ground_contact", label: "Ground Contact", unit: "ms", defaultValue: 192, minThreshold: 140, maxThreshold: 240, isVisible: true, isHighlighted: false, category: "Neuromuscular" },
        { key: "block_reach", label: "Block Reach Height", unit: "cm", defaultValue: 315, minThreshold: 280, maxThreshold: 345, isVisible: true, isHighlighted: false, category: "Reach" },
        { key: "arm_swing_speed", label: "Arm Swing Angular Speed", unit: "deg/s", defaultValue: 890, minThreshold: 650, maxThreshold: 1200, isVisible: true, isHighlighted: false, category: "Biomechanics" },
      ]
    case "basketball":
      return [
        { key: "vertical_jump", label: "Vertical Jump", unit: "cm", defaultValue: 78.4, minThreshold: 60.0, maxThreshold: 95.0, isVisible: true, isHighlighted: true, category: "Kinematics" },
        { key: "hang_time", label: "Hang Time", unit: "sec", defaultValue: 0.83, minThreshold: 0.65, maxThreshold: 1.05, isVisible: true, isHighlighted: true, category: "Kinematics" },
        { key: "takeoff_acceleration", label: "Takeoff Acceleration", unit: "m/s²", defaultValue: 3.84, minThreshold: 2.5, maxThreshold: 5.2, isVisible: true, isHighlighted: false, category: "Dynamics" },
      ]
    case "soccer":
      return [
        { key: "sprint_velocity", label: "Max Sprint Velocity", unit: "km/h", defaultValue: 34.8, minThreshold: 28.0, maxThreshold: 37.5, isVisible: true, isHighlighted: true, category: "Speed" },
        { key: "acceleration_burst", label: "10m Burst Acceleration", unit: "m/s²", defaultValue: 4.12, minThreshold: 3.0, maxThreshold: 5.5, isVisible: true, isHighlighted: true, category: "Speed" },
      ]
    case "tennis":
      return [
        { key: "serve_speed", label: "Serve Speed", unit: "km/h", defaultValue: 192.0, minThreshold: 140.0, maxThreshold: 230.0, isVisible: true, isHighlighted: true, category: "Power" },
        { key: "court_recovery", label: "Lateral Recovery Time", unit: "sec", defaultValue: 0.44, minThreshold: 0.35, maxThreshold: 0.7, isVisible: true, isHighlighted: true, category: "Agility" },
      ]
    default:
      return [
        { key: "peak_velocity", label: "Peak Velocity", unit: "km/h", defaultValue: 28.0, minThreshold: 18.0, maxThreshold: 40.0, isVisible: true, isHighlighted: true, category: "Speed" },
        { key: "reaction_latency", label: "Reaction Latency", unit: "ms", defaultValue: 210, minThreshold: 140, maxThreshold: 320, isVisible: true, isHighlighted: false, category: "Neuromuscular" },
      ]
  }
}

export const DEFAULT_SCHEMAS: SportSchemaRow[] = SPORTS.map((sportName) => {
  const id = sportName.toLowerCase().replace(/[^a-z0-9]+/g, "_")
  const nowIso = new Date().toISOString()
  return {
    id,
    name: sportName,
    icon: "activity",
    is_active: isSportActive(sportName),
    metrics: buildMetricsForSport(id),
    created_at: nowIso,
    updated_at: nowIso,
  }
})

export const FALLBACK_PROFILES: ProfileRow[] = [
  {
    id: "0b375a6c-ec66-4e0e-8027-9400fd568ae1",
    email: "yussef2009vollyball@gmail.com",
    full_name: "Yussef Essam",
    role: "admin",
    sport: "Volleyball",
    country: "Egypt",
    city: "Alexandria",
    is_verified: true,
    status: "active",
    preferences: {},
    created_at: new Date(Date.now() - 9 * 86400000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "037ab643-6188-4892-b963-8d1b73dfe928",
    email: "mohamedahussiennn@gmail.com",
    full_name: "Mohamed Hussein",
    role: "Scout",
    sport: "Volleyball",
    country: "Egypt",
    city: "Cairo",
    is_verified: true,
    status: "active",
    preferences: {},
    created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "06dcfeba-526d-4082-a5b2-8079fdb142f1",
    email: "yussef.essamabdallah@gmail.com",
    full_name: "Alexandria Falcons Sports Club",
    role: "Club",
    sport: "Volleyball",
    country: "Egypt",
    city: "Alexandria",
    is_verified: true,
    status: "active",
    preferences: {},
    created_at: new Date(Date.now() - 8 * 86400000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  ...VOLLEYBALL_ATHLETES.map((athlete, idx) => ({
    id: athlete.id,
    email: `${athlete.name.toLowerCase().replace(/[^a-z0-9]+/g, ".")}@scottech.tech`,
    full_name: athlete.name,
    role: "Player",
    sport: athlete.sport,
    country: athlete.country,
    city: athlete.town,
    is_verified: athlete.verified,
    status: "active",
    preferences: {},
    created_at: new Date(Date.now() - (12 + idx * 3) * 86400000).toISOString(),
    updated_at: new Date().toISOString(),
  })),
]

function loadSupportTickets(): AdminSupportTicket[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.SUPPORT_FEEDBACK)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is AdminSupportTicket =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as AdminSupportTicket).id === "string" &&
        typeof (item as AdminSupportTicket).subject === "string",
    )
  } catch {
    return []
  }
}

function saveSupportTickets(tickets: AdminSupportTicket[]): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.SUPPORT_FEEDBACK,
      JSON.stringify(tickets),
    )
    notifySupportInboxUpdated()
  } catch {
    // Ignore storage quota errors
  }
}

function countStorageArray(key: string): number {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return 0
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed.length
    if (parsed && typeof parsed === "object") return Object.keys(parsed).length
    return 0
  } catch {
    return 0
  }
}

function countStoredLocalClips(): number {
  return (
    countStorageArray(STORAGE_KEYS.MEDIA_CLIPS) +
    countStorageArray(STORAGE_KEYS.PLAYER_VAULT)
  )
}

export default function AdminPortalPage({
  onExitAdmin,
  currentTheme,
  onThemeChange,
  lang = "en",
  onToggleLang,
  adminAccount,
  appAuthenticated = false,
  appUserEmail = "",
  appUserRole = "Player",
  onAdminSignOut,
  currentUserPlan,
  onChangeUserPlan,
}: AdminPortalProps) {
  const isAr = lang === "ar"
  const t = ADMIN_I18N[lang]
  const isOled = currentTheme === "OLED"
  const adminSurfaceClass = isOled ? "admin-oled" : ""

  const [activeTab, setActiveTab] = useState<AdminTabId>("overview")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [timeframe, setTimeframe] = useState<AdminTimeframe>("12m")
  const [globalSearch, setGlobalSearch] = useState("")
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Auth State
  const [authLoading, setAuthLoading] = useState(true)
  const [currentAdminUser, setCurrentAdminUser] = useState<any>(null)
  const [currentAdminProfile, setCurrentAdminProfile] =
    useState<ProfileRow | null>(null)
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false)
  const [adminAuthEmail, setAdminAuthEmail] = useState(
    adminAccount?.email || "yussefessam21@gmail.com",
  )
  const [adminAuthPassword, setAdminAuthPassword] = useState("")
  const [authError, setAuthError] = useState<string | null>(null)
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false)

  // Data Source Tracking
  const [profilesSource, setProfilesSource] =
    useState<DataSourceMode>("local_fallback")
  const [schemasSource, setSchemasSource] =
    useState<DataSourceMode>("local_fallback")
  const [registrationsSource, setRegistrationsSource] =
    useState<DataSourceMode>("local_fallback")
  const [auditSource, setAuditSource] =
    useState<DataSourceMode>("local_fallback")
  const [isWebGpuBenchmarked, setIsWebGpuBenchmarked] = useState(false)
  const [totalClipsStored, setTotalClipsStored] = useState<number>(() =>
    countStoredLocalClips(),
  )

  // Site Controls & Moderation
  const [siteConfig, setSiteConfig] = useState<AdminSiteConfig>(() =>
    getAdminSiteConfig(),
  )
  const [feedPosts, setFeedPosts] = useState<ModerationFeedPost[]>(() =>
    getModerationFeedPosts(),
  )
  const [securityStats, setSecurityStats] = useState(() =>
    getSecurityTelemetry(),
  )

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const showToast = (msg: string) => {
    setToastMessage(msg)
    window.setTimeout(() => setToastMessage(null), 3800)
  }

  // Data State
  const [profiles, setProfiles] = useState<ProfileRow[]>(
    () => getStoredLocalProfiles() || FALLBACK_PROFILES,
  )
  const [memberSearch, setMemberSearch] = useState("")
  const [memberRoleFilter, setMemberRoleFilter] = useState<string>("all")
  const [memberStatusFilter, setMemberStatusFilter] = useState<string>("all")
  const [memberCurrentPage, setMemberCurrentPage] = useState(1)
  const MEMBERS_PER_PAGE = 7

  const [showAddMemberModal, setShowAddMemberModal] = useState(false)
  const [roleChangeTarget, setRoleChangeTarget] = useState<ProfileRow | null>(
    null,
  )
  const [newSelectedRole, setNewSelectedRole] = useState<string>("Player")
  const [banModalTarget, setBanModalTarget] = useState<ProfileRow | null>(null)
  const [banActionType, setBanActionType] = useState<"suspended" | "banned">(
    "suspended",
  )
  const [banReasonText, setBanReasonText] = useState("")

  const [registrations, setRegistrations] = useState<AdminRegistration[]>([])
  const [filterRole, setFilterRole] = useState<
    "all" | "pending" | "verified" | "Club" | "Scout"
  >("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [docViewerModalApp, setDocViewerModalApp] =
    useState<AdminRegistration | null>(null)
  const [rejectModalTarget, setRejectModalTarget] =
    useState<AdminRegistration | null>(null)
  const [rejectReasonInput, setRejectReasonInput] = useState("")

  const [supportTickets, setSupportTickets] = useState<AdminSupportTicket[]>(
    () => loadSupportTickets(),
  )

  const [sportSchemas, setSportSchemas] = useState<SportSchemaRow[]>(
    () => getStoredSportSchemas() || DEFAULT_SCHEMAS,
  )
  const [selectedSportId, setSelectedSportId] = useState<string>("volleyball")
  const [showAddSportModal, setShowAddSportModal] = useState(false)
  const [newSportName, setNewSportName] = useState("")
  const [newSportId, setNewSportId] = useState("")
  const [showAddMetricModal, setShowAddMetricModal] = useState(false)
  const [newMetricKey, setNewMetricKey] = useState("")
  const [newMetricLabel, setNewMetricLabel] = useState("")
  const [newMetricUnit, setNewMetricUnit] = useState("cm")
  const [newMetricDefault, setNewMetricDefault] = useState<number>(75)
  const [newMetricCategory, setNewMetricCategory] = useState("Kinematics")

  const [codes, setCodes] = useState<SpecialCodeEntry[]>(() =>
    getSpecialCodes(),
  )
  const [showCodeModal, setShowCodeModal] = useState(false)
  const [newCodeRole, setNewCodeRole] = useState<"Club" | "Scout">("Club")
  const [newCodeEntity, setNewCodeEntity] = useState("")
  const [newCodeExpiry, setNewCodeExpiry] = useState<ExpiryPreset>("90d")
  const [generatedCodeResult, setGeneratedCodeResult] = useState<string | null>(
    null,
  )
  const [revokeTargetCode, setRevokeTargetCode] = useState<string | null>(null)

  const [auditLogs, setAuditLogs] = useState<AdminAuditLogRow[]>(() =>
    getStoredAuditLogs(),
  )

  const [webGpuInfo, setWebGpuInfo] = useState<WebGpuTelemetryInfo>({
    supported: false,
    adapterName: "Detecting Hardware...",
    vendor: "Generic Engine",
    latencyMs: 0,
    fps: 0,
    pipelineStatus: "Idle — awaiting benchmark",
  })
  const [latencyHistory, setLatencyHistory] = useState<number[]>([
    12.4, 11.8, 11.2, 12.1, 10.9, 11.4, 11.3, 11.6, 10.8, 11.4,
  ])
  const [isBenchmarking, setIsBenchmarking] = useState(false)

  // Cmd/Ctrl+K shortcut for global search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        searchInputRef.current?.focus()
        setGlobalSearchOpen(true)
      }
      if (e.key === "Escape") {
        setGlobalSearchOpen(false)
        setNotificationsOpen(false)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  // Keep Support Inbox synced when tickets arrive from SupportModal/SupportPage
  useEffect(() => {
    const refreshTickets = () => setSupportTickets(loadSupportTickets())
    window.addEventListener(SUPPORT_UPDATED_EVENT, refreshTickets)
    return () => window.removeEventListener(SUPPORT_UPDATED_EVENT, refreshTickets)
  }, [])

  const appendLocalAudit = (entry: {
    action: string
    target_type: string
    target_id: string
    details?: Record<string, any>
  }) => {
    const newRow: AdminAuditLogRow = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      admin_email: currentAdminProfile?.email || "admin@scottech.tech",
      action: entry.action,
      target_type: entry.target_type,
      target_id: entry.target_id,
      details: entry.details || {},
      created_at: new Date().toISOString(),
    }
    const next = appendStoredAuditLog(newRow)
    setAuditLogs((prev) => {
      const merged = [newRow, ...prev.filter((r) => r.id !== newRow.id)]
      return merged.length >= next.length ? merged.slice(0, 200) : next
    })
    void recordAdminAuditLog({
      ...entry,
      admin_email: newRow.admin_email || undefined,
    })
  }

  const buildAdminProfile = (acct: AdminAccount): ProfileRow => ({
    id: acct.id,
    email: acct.email,
    full_name: acct.name,
    role: "admin",
    sport: acct.sport || "Volleyball",
    country: acct.country || "Egypt",
    city: acct.city || "Alexandria",
    is_verified: true,
    status: "active",
    preferences: {},
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  })

  const evaluateAdminClearance = async (user: any) => {
    const activeStoredAdmin = adminAccount || getActiveAdminSession()
    if (activeStoredAdmin) {
      setIsAuthorizedAdmin(true)
      setCurrentAdminUser({
        id: activeStoredAdmin.id,
        email: activeStoredAdmin.email,
        role: "admin",
      })
      setCurrentAdminProfile(buildAdminProfile(activeStoredAdmin))
      setAuthLoading(false)
      return
    }

    if (!user) {
      setIsAuthorizedAdmin(false)
      setCurrentAdminUser(null)
      setCurrentAdminProfile(null)
      setAuthLoading(false)
      return
    }

    try {
      const userEmail = (user.email || "").toLowerCase()
      const isConfiguredAdmin = isConfiguredAdminEmail(userEmail)
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle()

      if (error || !data) {
        if (isConfiguredAdmin) {
          setIsAuthorizedAdmin(true)
          setCurrentAdminUser(user)
          setCurrentAdminProfile(
            buildAdminProfile({
              id: user.id,
              email: userEmail,
              name: user.user_metadata?.full_name || "Yussef Essam",
              role: "admin",
            }),
          )
          setAuthLoading(false)
          return
        }
        setIsAuthorizedAdmin(false)
        setCurrentAdminUser(user)
        setAuthLoading(false)
        return
      }

      const roleLower = (data.role || "").toLowerCase()
      const isAdmin =
        (roleLower === "admin" || isConfiguredAdmin) &&
        data.status !== "banned" &&
        data.status !== "suspended"

      setCurrentAdminUser(user)
      setCurrentAdminProfile(data as ProfileRow)
      setIsAuthorizedAdmin(isAdmin)
    } catch {
      setIsAuthorizedAdmin(false)
    } finally {
      setAuthLoading(false)
    }
  }

  useEffect(() => {
    let mounted = true
    const initAuth = async () => {
      const activeStoredAdmin = adminAccount || getActiveAdminSession()
      if (activeStoredAdmin) {
        if (mounted) {
          setIsAuthorizedAdmin(true)
          setCurrentAdminUser({
            id: activeStoredAdmin.id,
            email: activeStoredAdmin.email,
            role: "admin",
          })
          setCurrentAdminProfile(buildAdminProfile(activeStoredAdmin))
          setAuthLoading(false)
        }
        return
      }

      try {
        const { data } = await supabase.auth.getUser()
        if (mounted) {
          await evaluateAdminClearance(data.user)
        }
      } catch {
        if (mounted) setAuthLoading(false)
      }
    }

    initAuth()
    const { data: authSub } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (mounted) {
          await evaluateAdminClearance(session?.user || null)
        }
      },
    )
    return () => {
      mounted = false
      authSub.subscription.unsubscribe()
    }
  }, [])

  const loadAllAdminData = async () => {
    const regResult = await syncRegistrationsWithSource()
    setRegistrations(regResult.registrations)
    setRegistrationsSource(regResult.source)
    setCodes(getSpecialCodes())
    setSupportTickets(loadSupportTickets())
    setSiteConfig(getAdminSiteConfig())
    setFeedPosts(getModerationFeedPosts())
    setSecurityStats(getSecurityTelemetry())
    setTotalClipsStored(countStoredLocalClips())

    const profs = await fetchAdminProfiles()
    if (profs && profs.length > 0) {
      setProfiles(profs)
      setProfilesSource("supabase")
    } else {
      setProfiles(getStoredLocalProfiles() || FALLBACK_PROFILES)
      setProfilesSource("local_fallback")
    }

    const schemas = await fetchAdminSportSchemas()
    if (schemas && schemas.length > 0) {
      setSportSchemas(schemas)
      setSchemasSource("supabase")
      if (!schemas.some((s) => s.id === selectedSportId)) {
        setSelectedSportId(
          schemas.some((s) => s.id === "volleyball")
            ? "volleyball"
            : schemas[0].id,
        )
      }
    } else {
      setSportSchemas(getStoredSportSchemas() || DEFAULT_SCHEMAS)
      setSchemasSource("local_fallback")
    }

    const logs = await fetchAdminAuditLogs()
    const localLogs = getStoredAuditLogs()
    if (logs && logs.length > 0) {
      setAuditSource("supabase")
      const merged = [...logs]
      for (const local of localLogs) {
        if (!merged.some((m) => m.id === local.id)) merged.push(local)
      }
      setAuditLogs(merged.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)))
    } else {
      setAuditSource("local_fallback")
      setAuditLogs(localLogs)
    }

    if (typeof navigator !== "undefined" && "gpu" in navigator) {
      try {
        const adapter = await (navigator as any).gpu.requestAdapter()
        if (adapter) {
          const info = adapter.info || {}
          setWebGpuInfo((prev) => ({
            ...prev,
            supported: true,
            adapterName:
              info.description ||
              info.device ||
              "Dedicated WebGPU Hardware Adapter",
            vendor: info.vendor || "Hardware GPU",
            pipelineStatus: "WebGPU adapter ready — run benchmark to measure",
          }))
        } else {
          setWebGpuInfo((prev) => ({
            ...prev,
            supported: false,
            adapterName: "Software Fallback (CPU / Wasm)",
            pipelineStatus: "No hardware GPU adapter returned",
          }))
        }
      } catch {
        setWebGpuInfo((prev) => ({
          ...prev,
          supported: false,
          adapterName: "Software Fallback (CPU / Wasm)",
          pipelineStatus: "WebGPU adapter request unavailable",
        }))
      }
    } else {
      setWebGpuInfo((prev) => ({
        ...prev,
        supported: false,
        adapterName: "Software Fallback (CPU / Wasm)",
        pipelineStatus: "Browser does not expose WebGPU",
      }))
    }
  }

  useEffect(() => {
    if (isAuthorizedAdmin) {
      void loadAllAdminData()
    }
  }, [isAuthorizedAdmin])

  const handleAdminSignIn = async (e: FormEvent) => {
    e.preventDefault()
    setAuthError(null)
    setIsAuthSubmitting(true)
    try {
      const matched = verifyAdminCredentials(adminAuthEmail, adminAuthPassword)
      if (matched) {
        saveAdminSession(matched)
        setCurrentAdminProfile(buildAdminProfile(matched))
        setCurrentAdminUser({
          id: matched.id,
          email: matched.email,
          role: "admin",
        })
        setIsAuthorizedAdmin(true)
        showToast(
          isAr
            ? `مرحباً ${matched.name} — تم التحقق من الصلاحية`
            : `Clearance verified: Welcome ${matched.name}`,
        )
        return
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: adminAuthEmail.trim(),
        password: adminAuthPassword,
      })

      if (error) {
        recordFailedAdminLogin(adminAuthEmail)
        setSecurityStats(getSecurityTelemetry())
        appendStoredAuditLog({
          id: `sec-fail-${Date.now()}`,
          admin_email: adminAuthEmail.trim().toLowerCase(),
          action: "ADMIN_LOGIN_FAILED",
          target_type: "auth_gateway",
          target_id: "login",
          details: { email: adminAuthEmail.trim().toLowerCase(), source: "local" },
          created_at: new Date().toISOString(),
        })
        setAuthError(
          isAr
            ? `فشل تسجيل الدخول: ${error.message}`
            : `Authentication failed: ${error.message}`,
        )
        return
      }
      if (data.user) {
        await evaluateAdminClearance(data.user)
      }
    } catch (err: any) {
      recordFailedAdminLogin(adminAuthEmail)
      setSecurityStats(getSecurityTelemetry())
      setAuthError(
        err?.message ||
          (isAr
            ? "حدث خطأ غير متوقع أثناء تسجيل الدخول."
            : "An unexpected error occurred during admin sign-in."),
      )
    } finally {
      setIsAuthSubmitting(false)
    }
  }

  const handleBypassAdminLogin = () => {
    if (!import.meta.env.DEV) return
    const demoAdmin: AdminAccount = {
      id: "0b375a6c-ec66-4e0e-8027-9400fd568ae1",
      email: "yussefessam21@gmail.com",
      name: "Yussef Essam (Admin — Yussef only)",
      role: "admin",
      sport: "Volleyball",
      country: "Egypt",
      city: "Alexandria",
    }
    saveAdminSession(demoAdmin)
    setCurrentAdminProfile(buildAdminProfile(demoAdmin))
    setCurrentAdminUser({
      id: demoAdmin.id,
      email: demoAdmin.email,
      role: "authenticated",
    })
    setIsAuthorizedAdmin(true)
    showToast(
      isAr ? "تم منح صلاحية المدير الرئيسي" : "Admin developer session active",
    )
  }

  const handleSignOutAdmin = async () => {
    clearActiveAdminSession()
    onAdminSignOut?.()
    try {
      await supabase.auth.signOut()
    } catch {}
    setIsAuthorizedAdmin(false)
    setCurrentAdminUser(null)
    setCurrentAdminProfile(null)
    showToast(
      isAr ? "تم تسجيل الخروج من لوحة الإدارة" : "Signed out of SCOT Admin",
    )
    onExitAdmin()
  }

  const persistProfiles = (next: ProfileRow[]) => {
    setProfiles(next)
    saveStoredLocalProfiles(next)
  }

  // Member Actions (with durable local fallback)
  const handleAddMember = (member: {
    full_name: string
    email: string
    role: string
    sport: string
    city: string
    country: string
    is_verified: boolean
  }) => {
    const newProfile: ProfileRow = {
      id: `local-member-${Date.now()}`,
      email: member.email,
      full_name: member.full_name,
      role: member.role,
      sport: member.sport,
      country: member.country,
      city: member.city,
      is_verified: member.is_verified,
      status: "active",
      preferences: {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    const next = [newProfile, ...profiles]
    persistProfiles(next)
    setShowAddMemberModal(false)
    setMemberCurrentPage(1)
    appendLocalAudit({
      action: "ADD_MEMBER",
      target_type: "profile",
      target_id: newProfile.id,
      details: {
        target_name: newProfile.full_name,
        role: newProfile.role,
        sport: newProfile.sport,
        source: "Local Browser Store",
      },
    })
    showToast(
      isAr
        ? `تمت إضافة ${newProfile.full_name} (محلي)`
        : `Added ${newProfile.full_name} (Local)`,
    )
  }

  const handleToggleMemberVerification = async (profile: ProfileRow) => {
    const newStatus = !profile.is_verified
    const res =
      profilesSource === "supabase"
        ? await updateAdminProfile(profile.id, { is_verified: newStatus })
        : { success: false }
    const next = profiles.map((p) =>
      p.id === profile.id ? { ...p, is_verified: newStatus } : p,
    )
    persistProfiles(next)
    const modeLabel = res.success ? "Live" : "Local"
    showToast(
      isAr
        ? `${profile.full_name} أصبح ${newStatus ? "موثقاً" : "غير موثق"} (${modeLabel})`
        : `${profile.full_name} is now ${newStatus ? "Verified" : "Unverified"} (${modeLabel})`,
    )
    appendLocalAudit({
      action: newStatus ? "VERIFY_USER" : "UNVERIFY_USER",
      target_type: "profile",
      target_id: profile.id,
      details: {
        target_name: profile.full_name,
        previous: profile.is_verified,
        updated: newStatus,
        source: modeLabel,
      },
    })
  }

  const handleExecuteRoleChange = async () => {
    if (!roleChangeTarget) return
    const res =
      profilesSource === "supabase"
        ? await updateAdminProfile(roleChangeTarget.id, { role: newSelectedRole })
        : { success: false }
    const next = profiles.map((p) =>
      p.id === roleChangeTarget.id ? { ...p, role: newSelectedRole } : p,
    )
    persistProfiles(next)
    const modeLabel = res.success ? "Live" : "Local"
    showToast(
      isAr
        ? `تم تحديث دور ${roleChangeTarget.full_name} إلى ${newSelectedRole} (${modeLabel})`
        : `Updated role for ${roleChangeTarget.full_name} to ${newSelectedRole} (${modeLabel})`,
    )
    appendLocalAudit({
      action: "UPDATE_ROLE",
      target_type: "profile",
      target_id: roleChangeTarget.id,
      details: {
        target_name: roleChangeTarget.full_name,
        old_role: roleChangeTarget.role,
        new_role: newSelectedRole,
        source: modeLabel,
      },
    })
    setRoleChangeTarget(null)
  }

  const handleExecuteBanOrSuspend = async () => {
    if (!banModalTarget) return
    const reason =
      banReasonText.trim() ||
      "Violation of athletic conduct and verification integrity policy."
    const res =
      profilesSource === "supabase"
        ? await updateAdminProfile(banModalTarget.id, {
            status: banActionType,
            ban_reason: reason,
          })
        : { success: false }
    const next = profiles.map((p) =>
      p.id === banModalTarget.id
        ? { ...p, status: banActionType, ban_reason: reason }
        : p,
    )
    persistProfiles(next)
    const modeLabel = res.success ? "Live" : "Local"
    showToast(
      isAr
        ? `تم تطبيق ${banActionType === "banned" ? "الحظر" : "التعليق"} على ${banModalTarget.full_name} (${modeLabel})`
        : `${banModalTarget.full_name} is now ${banActionType.toUpperCase()} (${modeLabel})`,
    )
    appendLocalAudit({
      action: banActionType === "banned" ? "BAN_USER" : "SUSPEND_USER",
      target_type: "profile",
      target_id: banModalTarget.id,
      details: {
        target_name: banModalTarget.full_name,
        action: banActionType,
        reason,
        source: modeLabel,
      },
    })
    setBanModalTarget(null)
    setBanReasonText("")
  }

  const handleReactivateUser = async (profile: ProfileRow) => {
    const res =
      profilesSource === "supabase"
        ? await updateAdminProfile(profile.id, {
            status: "active",
            ban_reason: null,
          })
        : { success: false }
    const next = profiles.map((p) =>
      p.id === profile.id ? { ...p, status: "active", ban_reason: null } : p,
    )
    persistProfiles(next)
    const modeLabel = res.success ? "Live" : "Local"
    showToast(
      isAr
        ? `تمت استعادة حساب ${profile.full_name} (${modeLabel})`
        : `${profile.full_name} reactivated to Active (${modeLabel})`,
    )
    appendLocalAudit({
      action: "REACTIVATE_USER",
      target_type: "profile",
      target_id: profile.id,
      details: { target_name: profile.full_name, source: modeLabel },
    })
  }

  // Support Inbox Actions
  const handleToggleSupportTicketStatus = (ticketId: string) => {
    let updatedTicket: AdminSupportTicket | undefined
    setSupportTickets((prev) => {
      const next = prev.map((ticket) => {
        if (ticket.id !== ticketId) return ticket
        const nextStatus: "Open" | "Reviewed" =
          ticket.status === "Open" ? "Reviewed" : "Open"
        updatedTicket = { ...ticket, status: nextStatus }
        return updatedTicket
      })
      saveSupportTickets(next)
      return next
    })
    if (updatedTicket) {
      appendLocalAudit({
        action: "RESOLVE_SUPPORT_TICKET",
        target_type: "support_ticket",
        target_id: ticketId,
        details: {
          subject: updatedTicket.subject,
          status: updatedTicket.status,
          source: "Local",
        },
      })
      showToast(
        isAr
          ? `تم تحديث حالة التذكرة إلى ${updatedTicket.status === "Reviewed" ? "تمت المراجعة" : "مفتوح"}`
          : `Ticket marked as ${updatedTicket.status}`,
      )
    }
  }

  const handleReplySupportTicket = (ticketId: string, reply: string) => {
    let subject = ""
    setSupportTickets((prev) => {
      const next = prev.map((ticket) => {
        if (ticket.id !== ticketId) return ticket
        subject = ticket.subject
        return {
          ...ticket,
          status: "Reviewed" as const,
          adminReply: reply,
          repliedAt: new Date().toISOString(),
        }
      })
      saveSupportTickets(next)
      return next
    })
    appendLocalAudit({
      action: "REPLY_SUPPORT_TICKET",
      target_type: "support_ticket",
      target_id: ticketId,
      details: { subject, reply, source: "Local" },
    })
    showToast(
      isAr ? "تم حفظ رد الإدارة محلياً" : "Admin reply saved (Local)",
    )
  }

  const handleDeleteSupportTicket = (ticketId: string) => {
    setSupportTickets((prev) => {
      const next = prev.filter((tk) => tk.id !== ticketId)
      saveSupportTickets(next)
      return next
    })
    appendLocalAudit({
      action: "DELETE_SUPPORT_TICKET",
      target_type: "support_ticket",
      target_id: ticketId,
      details: { source: "Local" },
    })
    showToast(isAr ? "تم حذف التذكرة" : "Support ticket deleted")
  }

  // Accreditation Actions
  const pendingCount = registrations.filter((r) => r.status === "pending").length
  const verifiedCount = registrations.filter(
    (r) => r.status === "verified",
  ).length
  const openTicketsCount = supportTickets.filter(
    (tk) => tk.status === "Open",
  ).length

  const handleApprove = (id: string) => {
    const res = verifyAndApproveRegistration(
      id,
      undefined,
      currentAdminProfile?.email || undefined,
    )
    if (res.success && res.code) {
      setRegistrations(getAdminRegistrations())
      setCodes(getSpecialCodes())
      // Sync approved organization into local profiles if not already present
      if (res.reg) {
        const exists = profiles.some(
          (p) => (p.email || "").toLowerCase() === res.reg!.email.toLowerCase(),
        )
        if (!exists) {
          const added: ProfileRow = {
            id: `reg-approved-${Date.now()}`,
            email: res.reg.email,
            full_name: res.reg.name,
            role: res.reg.role,
            sport: res.reg.sport,
            country: res.reg.country,
            city: res.reg.city,
            is_verified: true,
            status: "active",
            preferences: {},
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }
          persistProfiles([added, ...profiles])
        }
      }
      appendLocalAudit({
        action: "APPROVE_ACCREDITATION",
        target_type: "verification_request",
        target_id: id,
        details: {
          organization: res.reg?.name,
          role: res.reg?.role,
          issuedCode: res.code,
        },
      })
      showToast(
        isAr
          ? "تم الاعتماد وإصدار كود الدخول"
          : "Accreditation approved and access code issued.",
      )
    }
  }

  const handleConfirmReject = () => {
    if (!rejectModalTarget) return
    rejectRegistration(
      rejectModalTarget.id,
      rejectReasonInput,
      currentAdminProfile?.email || undefined,
    )
    setRegistrations(getAdminRegistrations())
    appendLocalAudit({
      action: "REJECT_ACCREDITATION",
      target_type: "verification_request",
      target_id: rejectModalTarget.id,
      details: {
        organization: rejectModalTarget.name,
        reason: rejectReasonInput,
      },
    })
    showToast(
      isAr
        ? `تم رفض طلب ${rejectModalTarget.name}`
        : `Accreditation declined for ${rejectModalTarget.name}`,
    )
    setRejectModalTarget(null)
  }

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code)
    showToast(isAr ? "تم نسخ الكود إلى الحافظة" : "Access code copied to clipboard")
  }

  const handleGenerateManualCode = () => {
    if (!newCodeEntity.trim()) return false
    const generated = generateSpecialCode(newCodeRole, newCodeEntity.trim())
    const expiresAt = computeExpiryDateIso(newCodeExpiry)
    addSpecialCode({
      code: generated,
      role: newCodeRole,
      issuedTo: newCodeEntity.trim(),
      issuedAt: "Just now",
      status: "active",
      expiryPreset: newCodeExpiry,
      expiresAt,
    })
    setGeneratedCodeResult(generated)
    setCodes(getSpecialCodes())
    showToast(
      isAr
        ? `تم إصدار كود جديد للجهة ${newCodeEntity.trim()}`
        : `Access code issued for ${newCodeEntity.trim()}`,
    )
    appendLocalAudit({
      action: "GENERATE_SPECIAL_CODE",
      target_type: "special_code",
      target_id: "key-issued",
      details: {
        role: newCodeRole,
        issuedTo: newCodeEntity.trim(),
        issuedCode: generated,
        expiresAt: expiresAt || "No expiry",
      },
    })
    return true
  }

  const handleConfirmRevokeCode = (code: string) => {
    revokeSpecialCode(code)
    setCodes(getSpecialCodes())
    setRevokeTargetCode(null)
    showToast(isAr ? "تم إلغاء الكود بنجاح" : "Access code revoked")
    appendLocalAudit({
      action: "REVOKE_SPECIAL_CODE",
      target_type: "special_code",
      target_id: "key-revoked",
      details: { issuedCode: code },
    })
  }

  // Site Config & Plan Overrides
  const handleSaveSiteConfig = (next: AdminSiteConfig) => {
    const saved = saveAdminSiteConfig(
      next,
      currentAdminProfile?.email || "admin@scottech.tech",
    )
    setSiteConfig(saved)
    appendLocalAudit({
      action: "UPDATE_SITE_CONFIG",
      target_type: "site_config",
      target_id: "scot_site_config_v1",
      details: {
        bannerEnabled: saved.banner.enabled,
        maintenanceMode: saved.maintenanceMode,
        registrationsOpen: saved.registrationsOpen,
        storage_key: STORAGE_KEYS.SITE_CONFIG,
      },
    })
    showToast(
      isAr
        ? "تم حفظ وتطبيق إعدادات الموقع فوراً (محلي)"
        : "Website controls applied immediately (Local)",
    )
  }

  const handleResetSiteConfig = () => {
    const reset = resetAdminSiteConfig()
    setSiteConfig(reset)
    appendLocalAudit({
      action: "UPDATE_SITE_CONFIG",
      target_type: "site_config",
      target_id: "reset",
      details: { message: "Restored default website controls", source: "Local" },
    })
    showToast(isAr ? "تمت استعادة الإعدادات الافتراضية" : "Website controls reset to defaults")
  }

  const handleSavePlanOverrides = (
    overrides: Record<PlanTierId, PlanOverride>,
  ) => {
    const saved = saveAdminSiteConfig(
      { ...siteConfig, planOverrides: overrides },
      currentAdminProfile?.email || "admin@scottech.tech",
    )
    setSiteConfig(saved)
    appendLocalAudit({
      action: "UPDATE_PLAN_CONFIG",
      target_type: "plan_config",
      target_id: "pricing",
      details: { message: "Updated subscription plan pricing", source: "Local" },
    })
    showToast(
      isAr
        ? "تم حفظ أسعار الباقات وتطبيقها على الموقع (محلي)"
        : "Plan pricing updated across Landing & Plans (Local)",
    )
  }

  const handleResetPlanOverrides = () => {
    const saved = saveAdminSiteConfig(
      { ...siteConfig, planOverrides: DEFAULT_PLAN_OVERRIDES },
      currentAdminProfile?.email || "admin@scottech.tech",
    )
    setSiteConfig(saved)
    showToast(isAr ? "تمت استعادة أسعار الباقات الافتراضية" : "Plan pricing reset to defaults")
  }

  const handleModeratePost = (postId: string) => {
    const next = removeModerationFeedPost(postId)
    setFeedPosts(next)
    appendLocalAudit({
      action: "MODERATE_POST",
      target_type: "feed_post",
      target_id: postId,
      details: { post_id: postId, source: "Local" },
    })
    showToast(isAr ? "تمت إزالة المنشور من المجتمع" : "Post removed from community feed")
  }

  // Sport Schema Actions (immediately persist locally so isSportActive() reflects changes site-wide)
  const activeSportSchema = useMemo(
    () =>
      sportSchemas.find((s) => s.id === selectedSportId) || sportSchemas[0],
    [sportSchemas, selectedSportId],
  )

  const handleToggleSportActive = (sportId: string) => {
    setSportSchemas((prev) =>
      prev.map((s) => (s.id === sportId ? { ...s, is_active: !s.is_active } : s)),
    )
  }

  const handleToggleSportAndPersist = (sportId: string) => {
    const next = sportSchemas.map((s) =>
      s.id === sportId ? { ...s, is_active: !s.is_active } : s,
    )
    setSportSchemas(next)
    saveStoredSportSchemas(next)
    const changed = next.find((s) => s.id === sportId)
    if (changed) {
      void upsertAdminSportSchema(changed)
      appendLocalAudit({
        action: "UPDATE_METRIC_SCHEMA",
        target_type: "sport_schema",
        target_id: changed.id,
        details: { sport: changed.name, updated: changed.is_active, source: "Local" },
      })
      showToast(
        isAr
          ? `${changed.name}: ${changed.is_active ? "نشطة الآن" : "قريباً"}`
          : `${changed.name} set to ${changed.is_active ? "Active" : "Coming Soon"} (Applied to site)`,
      )
    }
  }

  const handleToggleMetricVisibility = (metricKey: string) => {
    if (!activeSportSchema) return
    const updated = {
      ...activeSportSchema,
      metrics: activeSportSchema.metrics.map((m) =>
        m.key === metricKey ? { ...m, isVisible: !m.isVisible } : m,
      ),
    }
    setSportSchemas((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s)),
    )
  }

  const handleToggleMetricHighlight = (metricKey: string) => {
    if (!activeSportSchema) return
    const updated = {
      ...activeSportSchema,
      metrics: activeSportSchema.metrics.map((m) =>
        m.key === metricKey ? { ...m, isHighlighted: !m.isHighlighted } : m,
      ),
    }
    setSportSchemas((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s)),
    )
  }

  const handleThresholdChange = (
    metricKey: string,
    field: "minThreshold" | "maxThreshold" | "defaultValue",
    value: number,
  ) => {
    if (!activeSportSchema) return
    const updated = {
      ...activeSportSchema,
      metrics: activeSportSchema.metrics.map((m) =>
        m.key === metricKey ? { ...m, [field]: value } : m,
      ),
    }
    setSportSchemas((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s)),
    )
  }

  const handleSaveActiveSportSchema = async () => {
    if (!activeSportSchema) return
    saveStoredSportSchemas(sportSchemas)
    const res =
      schemasSource === "supabase"
        ? await upsertAdminSportSchema(activeSportSchema)
        : { success: false }
    const modeLabel = res.success ? "Live" : "Local"
    showToast(
      isAr
        ? `تم حفظ إعدادات ${activeSportSchema.name} وتطبيقها على الموقع (${modeLabel})`
        : `Saved schema for ${activeSportSchema.name} (${modeLabel} — active sports updated)`,
    )
    appendLocalAudit({
      action: "UPDATE_METRIC_SCHEMA",
      target_type: "sport_schema",
      target_id: activeSportSchema.id,
      details: {
        sport: activeSportSchema.name,
        metricCount: activeSportSchema.metrics.length,
        source: modeLabel,
      },
    })
  }

  const handleAddNewSport = () => {
    if (!newSportName.trim()) return false
    const cleanId =
      newSportId.trim() ||
      newSportName.trim().toLowerCase().replace(/\s+/g, "_")
    const newSchema: SportSchemaRow = {
      id: cleanId,
      name: newSportName.trim(),
      icon: "activity",
      is_active: true,
      metrics: buildMetricsForSport(cleanId),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    const next = [...sportSchemas.filter((s) => s.id !== cleanId), newSchema]
    setSportSchemas(next)
    saveStoredSportSchemas(next)
    void upsertAdminSportSchema(newSchema)
    setSelectedSportId(cleanId)
    setShowAddSportModal(false)
    setNewSportName("")
    setNewSportId("")
    showToast(
      isAr
        ? `تمت إضافة رياضة ${newSchema.name}`
        : `Sport "${newSchema.name}" added`,
    )
    return true
  }

  const handleAddNewMetricToSport = () => {
    if (!newMetricLabel.trim() || !activeSportSchema) return false
    const key =
      newMetricKey.trim() ||
      newMetricLabel
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
    const newMetric: SportMetricDefinition = {
      key,
      label: newMetricLabel.trim(),
      unit: newMetricUnit.trim(),
      defaultValue: newMetricDefault,
      minThreshold: Number((newMetricDefault * 0.75).toFixed(1)),
      maxThreshold: Number((newMetricDefault * 1.35).toFixed(1)),
      isVisible: true,
      isHighlighted: false,
      category: newMetricCategory,
    }
    const updated = {
      ...activeSportSchema,
      metrics: [
        ...activeSportSchema.metrics.filter((m) => m.key !== key),
        newMetric,
      ],
    }
    const next = sportSchemas.map((s) => (s.id === updated.id ? updated : s))
    setSportSchemas(next)
    saveStoredSportSchemas(next)
    setShowAddMetricModal(false)
    setNewMetricLabel("")
    setNewMetricKey("")
    showToast(
      isAr
        ? `تمت إضافة المؤشر "${newMetric.label}"`
        : `Added metric "${newMetric.label}" to ${activeSportSchema.name}`,
    )
    return true
  }

  // Real deterministic browser compute pass benchmark using performance.now()
  const runGpuBenchmark = () => {
    setIsBenchmarking(true)
    const buffer = new Float32Array(250000)
    for (let i = 0; i < buffer.length; i++) buffer[i] = (i % 127) * 0.013
    const samples: number[] = []
    let pass = 0
    const step = () => {
      const start = performance.now()
      let acc = 0
      for (let i = 0; i < buffer.length; i++) {
        acc += Math.sqrt(buffer[i] * buffer[i] + 1.0)
      }
      if (acc < 0) buffer[0] = acc
      const elapsed = Number(Math.max(0.4, performance.now() - start).toFixed(2))
      samples.push(elapsed)
      pass++
      setLatencyHistory((prev) => [...prev.slice(1), elapsed])
      setWebGpuInfo((prev) => ({
        ...prev,
        latencyMs: elapsed,
        fps: Number(Math.min(240, 1000 / Math.max(4.16, elapsed)).toFixed(1)),
      }))
      if (pass < 10) {
        window.setTimeout(step, 50)
      } else {
        setIsBenchmarking(false)
        setIsWebGpuBenchmarked(true)
        const avg = (
          samples.reduce((sum, n) => sum + n, 0) / Math.max(1, samples.length)
        ).toFixed(2)
        showToast(
          isAr
            ? `اكتمل اختبار الأداء المحلي (متوسط ${avg} م.ث)`
            : `Local compute benchmark completed (avg ${avg} ms)`,
        )
      }
    }
    window.setTimeout(step, 30)
  }

  // Filters & Aggregations
  const filteredProfiles = useMemo(() => {
    return profiles.filter((p) => {
      if (
        memberRoleFilter !== "all" &&
        p.role?.toLowerCase() !== memberRoleFilter.toLowerCase()
      ) {
        return false
      }
      if (memberStatusFilter === "verified" && !p.is_verified) return false
      if (memberStatusFilter === "suspended" && p.status !== "suspended")
        return false
      if (memberStatusFilter === "banned" && p.status !== "banned") return false
      if (memberSearch.trim()) {
        const q = memberSearch.toLowerCase()
        return (
          (p.full_name || "").toLowerCase().includes(q) ||
          (p.email || "").toLowerCase().includes(q) ||
          (p.city || "").toLowerCase().includes(q) ||
          (p.sport || "").toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [profiles, memberSearch, memberRoleFilter, memberStatusFilter])

  const totalMemberPages = Math.max(
    1,
    Math.ceil(filteredProfiles.length / MEMBERS_PER_PAGE),
  )
  const paginatedProfiles = useMemo(() => {
    const start = (memberCurrentPage - 1) * MEMBERS_PER_PAGE
    return filteredProfiles.slice(start, start + MEMBERS_PER_PAGE)
  }, [filteredProfiles, memberCurrentPage])

  const filteredRegistrations = useMemo(() => {
    return registrations.filter((reg) => {
      if (filterRole === "pending" && reg.status !== "pending") return false
      if (filterRole === "verified" && reg.status !== "verified") return false
      if (filterRole === "Club" && reg.role !== "Club") return false
      if (filterRole === "Scout" && reg.role !== "Scout") return false
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        return (
          reg.name.toLowerCase().includes(q) ||
          reg.email.toLowerCase().includes(q) ||
          reg.country.toLowerCase().includes(q) ||
          reg.sport.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [registrations, filterRole, searchQuery])

  const globalSearchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase()
    if (!q) return []
    const hits: Array<{
      id: string
      type: string
      title: string
      sub: string
      tab: AdminTabId
    }> = []
    profiles.forEach((p) => {
      if (
        (p.full_name || "").toLowerCase().includes(q) ||
        (p.email || "").toLowerCase().includes(q)
      ) {
        hits.push({
          id: `m-${p.id}`,
          type: isAr ? "عضو" : "Member",
          title: p.full_name || p.email || "Member",
          sub: p.role,
          tab: "members",
        })
      }
    })
    registrations.forEach((r) => {
      if (r.name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q)) {
        hits.push({
          id: `r-${r.id}`,
          type: isAr ? "طلب" : "Registration",
          title: r.name,
          sub: r.status,
          tab: "approvals",
        })
      }
    })
    supportTickets.forEach((tk) => {
      if (
        tk.subject.toLowerCase().includes(q) ||
        tk.message.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `t-${tk.id}`,
          type: isAr ? "دعم" : "Ticket",
          title: tk.subject,
          sub: tk.status,
          tab: "support",
        })
      }
    })
    return hits.slice(0, 6)
  }, [globalSearch, profiles, registrations, supportTickets, isAr])

  const telemetryStats = useMemo(() => {
    const total = profiles.length
    const players = profiles.filter(
      (p) => (p.role || "").toLowerCase() === "player",
    ).length
    const clubs = profiles.filter(
      (p) => (p.role || "").toLowerCase() === "club",
    ).length
    const scouts = profiles.filter(
      (p) => (p.role || "").toLowerCase() === "scout",
    ).length
    const admins = profiles.filter(
      (p) => (p.role || "").toLowerCase() === "admin",
    ).length
    const verified = profiles.filter((p) => p.is_verified).length

    const citiesMap: Record<string, number> = {}
    profiles.forEach((p) => {
      const c = (p.city || "").trim()
      if (!c) return
      const capitalized = c.charAt(0).toUpperCase() + c.slice(1).toLowerCase()
      citiesMap[capitalized] = (citiesMap[capitalized] || 0) + 1
    })

    const topCities = Object.entries(citiesMap)
      .map(([name, count]) => ({
        name,
        count,
        percent: Math.round((count / Math.max(1, total)) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    const activeSportsCount = sportSchemas.filter((s) => s.is_active).length
    const totalSportsCount = sportSchemas.length

    return {
      total,
      players,
      clubs,
      scouts,
      admins,
      verified,
      verifiedPercent: total > 0 ? Math.round((verified / total) * 100) : 0,
      activeSportsCount,
      totalSportsCount,
      topCities,
      totalAnalyses: totalClipsStored,
    }
  }, [profiles, sportSchemas, totalClipsStored])

  const activeCodesCount = codes.filter((c) => c.status === "active").length
  const revokedCodesCount = codes.filter((c) => c.status === "revoked").length
  const isLocalFallback =
    profilesSource === "local_fallback" || schemasSource === "local_fallback"
  const notificationCount = pendingCount + openTicketsCount
  const sessionSignatureValid = Boolean(
    adminAccount || getActiveAdminSession() || currentAdminUser,
  )

  const storageSummary = useMemo(
    () => ({
      clips: countStorageArray(STORAGE_KEYS.MEDIA_CLIPS),
      vault: countStorageArray(STORAGE_KEYS.PLAYER_VAULT),
      posts: feedPosts.length,
      tickets: supportTickets.length,
      codes: codes.length,
      auditLogs: auditLogs.length,
    }),
    [feedPosts.length, supportTickets.length, codes.length, auditLogs.length],
  )

  const adminInitials = (currentAdminProfile?.full_name || "AD")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const adminFirstName =
    (currentAdminProfile?.full_name || "Admin").split(" ")[0] || "Admin"

  if (authLoading) {
    return <AdminLoadingView currentTheme={currentTheme} lang={lang} />
  }

  if (currentAdminUser && !isAuthorizedAdmin) {
    return (
      <AdminUnauthorizedView
        currentTheme={currentTheme}
        lang={lang}
        userEmail={currentAdminUser.email}
        assignedRole={currentAdminProfile?.role}
        onSignOut={handleSignOutAdmin}
        onBypass={import.meta.env.DEV ? handleBypassAdminLogin : undefined}
        onExit={onExitAdmin}
      />
    )
  }

  if (!isAuthorizedAdmin && appAuthenticated) {
    return (
      <AdminUnauthorizedView
        currentTheme={currentTheme}
        lang={lang}
        userEmail={appUserEmail || (lang === "ar" ? "حساب مستخدم عادي" : "Signed-in Member")}
        assignedRole={appUserRole || "Player"}
        onSignOut={onExitAdmin}
        onBypass={import.meta.env.DEV ? handleBypassAdminLogin : undefined}
        onExit={onExitAdmin}
      />
    )
  }

  if (!isAuthorizedAdmin) {
    return (
      <AdminLoginView
        currentTheme={currentTheme}
        lang={lang}
        email={adminAuthEmail}
        password={adminAuthPassword}
        error={authError}
        isSubmitting={isAuthSubmitting}
        onEmailChange={setAdminAuthEmail}
        onPasswordChange={setAdminAuthPassword}
        onSubmit={handleAdminSignIn}
        onBypass={import.meta.env.DEV ? handleBypassAdminLogin : undefined}
        onExit={onExitAdmin}
      />
    )
  }

  const getTabBadge = (tabId: AdminTabId) => {
    if (tabId === "approvals" && pendingCount > 0)
      return (
        <span className="admin-count-pill alert admin-num">{pendingCount}</span>
      )
    if (tabId === "support" && openTicketsCount > 0)
      return (
        <span className="admin-count-pill alert admin-num">
          {openTicketsCount}
        </span>
      )
    return null
  }

  const renderNavButton = (item: { id: AdminTabId; icon: AdminIconName }) => {
    const isActive = activeTab === item.id
    return (
      <button
        key={item.id}
        type="button"
        className={`admin-nav-item ${isActive ? "active" : ""}`}
        data-testid={`admin-nav-${item.id}`}
        onClick={() => {
          setActiveTab(item.id)
          setSidebarOpen(false)
        }}
      >
        <span className="admin-nav-icon">
          <AdminIcon name={item.icon} size={17} />
        </span>
        <span className="admin-nav-title">{t.tabs[item.id].title}</span>
        {getTabBadge(item.id)}
        {isActive && !getTabBadge(item.id) && (
          <span className="admin-nav-active-dot" aria-hidden="true" />
        )}
      </button>
    )
  }

  return (
    <div
      className={`admin-portal-root ${adminSurfaceClass}`}
      data-theme={isOled ? "oled" : "obsidian"}
      dir={isAr ? "rtl" : "ltr"}
      data-testid="admin-portal-root"
    >
      {toastMessage && (
        <div className="admin-toast-banner" role="alert">
          <span className="admin-toast-dot" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="admin-shell">
        {sidebarOpen && (
          <div
            className="admin-sidebar-backdrop"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Full-Height Left Sidebar matching Black & Gold Mockup */}
        <aside
          className={`admin-sidebar ${sidebarOpen ? "is-open" : ""}`}
          aria-label="Admin Navigation"
        >
          <div className="admin-sidebar-brand">
            <img
              src={SCOT_LOGO_CREST}
              alt=""
              className="admin-sidebar-crest"
            />
            <div className="admin-sidebar-brand-text">
              <strong>{t.brandTitle}</strong>
              <span className="admin-sidebar-brand-sub">— {t.brandBadge} —</span>
            </div>
          </div>

          <nav className="admin-nav-list">
            <div className="admin-nav-group-label">{t.sidebarHeading}</div>
            {PRIMARY_NAV_ITEMS.map(renderNavButton)}

            <div className="admin-nav-divider" />
            <div className="admin-nav-group-label">{t.systemHeading}</div>
            {SYSTEM_NAV_ITEMS.map(renderNavButton)}
          </nav>

          {/* Bottom Control Center Card (matching mockup Premium Access box) */}
          <div className="admin-sidebar-status-card">
            <span className="admin-status-crown" aria-hidden="true">
              <AdminIcon name="crown" size={18} />
            </span>
            <strong>{t.sidebarStatusTitle}</strong>
            <small>
              {isLocalFallback
                ? t.sidebarStatusFallback
                : t.sidebarStatusLive}
            </small>
            <small>{isAr ? "الإدارة: يوسف فقط" : "Admin access: Yussef only"}</small>
            <button
              type="button"
              className="admin-primary-btn admin-btn-full"
              onClick={() => setActiveTab("telemetry")}
            >
              <span>{t.sidebarStatusBtn}</span>
              <AdminIcon name={isAr ? "arrowLeft" : "arrowRight"} size={14} />
            </button>
            <div className="admin-sidebar-status-line">
              <i
                className={`admin-sem-dot ${isLocalFallback ? "is-warn" : "is-ok"}`}
                aria-hidden="true"
              />
              <span data-testid="admin-topbar-source">
                {isLocalFallback ? t.sourceFallback : t.sourceLive}
              </span>
            </div>
          </div>

          {/* Admin Profile Footer */}
          <div
            className="admin-sidebar-footer"
            data-testid="admin-sidebar-account"
          >
            <div className="admin-session-box">
              <span className="admin-session-avatar" aria-hidden="true">
                {adminInitials}
              </span>
              <div className="admin-session-info">
                <strong>
                  {currentAdminProfile?.full_name || "Yussef Essam"}
                </strong>
                <small dir="ltr">
                  {currentAdminProfile?.email || "admin@scottech.tech"}
                </small>
              </div>
              <button
                type="button"
                className="admin-icon-inline-btn"
                onClick={handleSignOutAdmin}
                title={t.signOut}
                aria-label={t.signOut}
              >
                <AdminIcon name="logOut" size={15} />
              </button>
            </div>
          </div>
        </aside>

        {/* Right Main Column */}
        <div className="admin-main-column">
          <header className="admin-topbar">
            <div className="admin-topbar-left">
              <button
                type="button"
                className="admin-mobile-menu-btn"
                aria-label={sidebarOpen ? t.closeMenu : t.openMenu}
                aria-expanded={sidebarOpen}
                onClick={() => setSidebarOpen((prev) => !prev)}
              >
                <AdminIcon name={sidebarOpen ? "x" : "menu"} size={18} />
              </button>

              <div className="admin-topbar-heading">
                <h1>{t.tabs[activeTab].title}</h1>
                <p>
                  {t.welcomePrefix} {adminFirstName} {t.welcomeSuffix}
                </p>
              </div>
            </div>

            <div className="admin-topbar-right">
              {/* Global Search (Cmd+K) */}
              <div className="admin-global-search-wrap">
                <AdminIcon name="search" size={14} />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={globalSearch}
                  placeholder={t.globalSearchPlaceholder}
                  aria-label={t.globalSearchPlaceholder}
                  onFocus={() => setGlobalSearchOpen(true)}
                  onChange={(e) => {
                    setGlobalSearch(e.target.value)
                    setGlobalSearchOpen(true)
                  }}
                />
                <kbd className="admin-kbd">⌘K</kbd>
                {globalSearchOpen && globalSearch.trim() && (
                  <div className="admin-global-search-popover" role="listbox">
                    {globalSearchResults.length === 0 ? (
                      <div className="admin-popover-empty">
                        {isAr ? "لا توجد نتائج" : "No matches found"}
                      </div>
                    ) : (
                      globalSearchResults.map((hit) => (
                        <button
                          key={hit.id}
                          type="button"
                          className="admin-popover-item"
                          onClick={() => {
                            setActiveTab(hit.tab)
                            setGlobalSearchOpen(false)
                            setGlobalSearch("")
                          }}
                        >
                          <span className="admin-gold-chip">{hit.type}</span>
                          <div>
                            <strong>{hit.title}</strong>
                            <small>{hit.sub}</small>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              <select
                className="admin-compact-select desktop-only"
                aria-label={isAr ? "الفترة الزمنية" : "Timeframe"}
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value as AdminTimeframe)}
              >
                <option value="7d">{t.timeframeLabels["7d"]}</option>
                <option value="30d">{t.timeframeLabels["30d"]}</option>
                <option value="12m">{t.timeframeLabels["12m"]}</option>
              </select>

              <button
                type="button"
                className="admin-primary-btn"
                data-testid="admin-topbar-add-member-btn"
                onClick={() => setShowAddMemberModal(true)}
              >
                <AdminIcon name="plus" size={14} />
                <span>{t.addMemberBtn}</span>
              </button>

              {/* Notification Bell */}
              <div className="admin-notif-wrap">
                <button
                  type="button"
                  className="admin-icon-chip-btn"
                  aria-label={t.notificationsLabel}
                  aria-expanded={notificationsOpen}
                  onClick={() => setNotificationsOpen((prev) => !prev)}
                >
                  <AdminIcon name="bell" size={15} />
                  {notificationCount > 0 && (
                    <span className="admin-notif-badge admin-num">
                      {notificationCount}
                    </span>
                  )}
                </button>
                {notificationsOpen && (
                  <div className="admin-notif-popover" role="menu">
                    <div className="admin-notif-head">
                      <strong>{t.notificationsLabel}</strong>
                    </div>
                    {notificationCount === 0 ? (
                      <div className="admin-popover-empty">
                        {t.noNotifications}
                      </div>
                    ) : (
                      <>
                        {pendingCount > 0 && (
                          <button
                            type="button"
                            className="admin-popover-item"
                            onClick={() => {
                              setActiveTab("approvals")
                              setNotificationsOpen(false)
                            }}
                          >
                            <i className="admin-sem-dot is-warn" aria-hidden="true" />
                            <div>
                              <strong>
                                {pendingCount}{" "}
                                {isAr
                                  ? "طلبات اعتماد بانتظار المراجعة"
                                  : "pending registrations"}
                              </strong>
                              <small>
                                {isAr ? "اضغط للمراجعة" : "Click to review"}
                              </small>
                            </div>
                          </button>
                        )}
                        {openTicketsCount > 0 && (
                          <button
                            type="button"
                            className="admin-popover-item"
                            onClick={() => {
                              setActiveTab("support")
                              setNotificationsOpen(false)
                            }}
                          >
                            <i className="admin-sem-dot is-warn" aria-hidden="true" />
                            <div>
                              <strong>
                                {openTicketsCount}{" "}
                                {isAr ? "تذاكر دعم مفتوحة" : "open support tickets"}
                              </strong>
                              <small>
                                {isAr ? "اضغط للفتح" : "Click to open inbox"}
                              </small>
                            </div>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>

              {onToggleLang && (
                <button
                  type="button"
                  className="admin-icon-chip-btn"
                  data-testid="admin-lang-toggle"
                  onClick={onToggleLang}
                  title={isAr ? "Switch to English" : "التبديل إلى العربية"}
                >
                  <AdminIcon name="globe" size={14} />
                  <span>{isAr ? "عربي" : "EN"}</span>
                </button>
              )}

              <button
                type="button"
                className="admin-icon-chip-btn"
                data-testid="admin-theme-toggle"
                aria-pressed={isOled}
                onClick={() => onThemeChange(isOled ? "Dark" : "OLED")}
                title={
                  isAr
                    ? "تبديل سطح الأسود (أوبسيديان / OLED)"
                    : "Toggle black surface (Obsidian / OLED Black)"
                }
              >
                <AdminIcon name="moon" size={14} />
                <span>{isOled ? t.oledMode : t.obsidianMode}</span>
              </button>

              <button
                type="button"
                className="admin-exit-btn"
                onClick={onExitAdmin}
              >
                <AdminIcon name="arrowLeft" size={14} />
                <span>{t.returnToApp}</span>
              </button>
            </div>
          </header>

          <main className="admin-content-view">
            {isLocalFallback && (
              <div
                className="admin-fallback-banner"
                role="status"
                data-testid="admin-fallback-banner"
              >
                <div className="admin-fallback-banner-body">
                  <span className="admin-kpi-icon-well" aria-hidden="true">
                    <AdminIcon name="database" size={16} />
                  </span>
                  <div>
                    <div className="admin-fallback-banner-title">
                      <i className="admin-sem-dot is-warn" aria-hidden="true" />
                      <strong>{t.fallbackBannerTitle}</strong>
                    </div>
                    <p>{t.fallbackBannerDesc}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="admin-secondary-btn"
                  onClick={() => {
                    void loadAllAdminData()
                    showToast(
                      isAr
                        ? "تمت إعادة محاولة الاتصال بقاعدة البيانات"
                        : "Retried database connection",
                    )
                  }}
                >
                  <AdminIcon name="refresh" size={14} />
                  <span>{t.retrySync}</span>
                </button>
              </div>
            )}

            <AdminStatusLegend lang={lang} />

            {activeTab === "overview" && (
              <AdminOverviewTab
                lang={lang}
                stats={telemetryStats}
                webGpuInfo={webGpuInfo}
                isBenchmarking={isBenchmarking}
                isLocalFallback={isLocalFallback}
                profilesSource={profilesSource}
                schemasSource={schemasSource}
                registrationsSource={registrationsSource}
                isWebGpuBenchmarked={isWebGpuBenchmarked}
                timeframe={timeframe}
                onTimeframeChange={setTimeframe}
                registrations={registrations}
                supportTickets={supportTickets}
                failedLoginsToday={securityStats.failedToday}
                activeCodesCount={activeCodesCount}
                revokedCodesCount={revokedCodesCount}
                sessionSignatureValid={sessionSignatureValid}
                onRefresh={() => {
                  void loadAllAdminData()
                  showToast(
                    isLocalFallback
                      ? isAr
                        ? "تمت إعادة قراءة البيانات المحلية"
                        : "Retried sync — still using local fallback data"
                      : isAr
                        ? "تم تحديث بيانات قاعدة البيانات"
                        : "Database records refreshed",
                  )
                }}
                onRunBenchmark={runGpuBenchmark}
                onNavigateTab={setActiveTab}
                onInspectRegistration={setDocViewerModalApp}
                onApproveRegistration={handleApprove}
              />
            )}

            {activeTab === "members" && (
              <AdminMembersTab
                lang={lang}
                paginatedProfiles={paginatedProfiles}
                filteredCount={filteredProfiles.length}
                currentPage={memberCurrentPage}
                totalPages={totalMemberPages}
                pageSize={MEMBERS_PER_PAGE}
                memberSearch={memberSearch}
                memberRoleFilter={memberRoleFilter}
                memberStatusFilter={memberStatusFilter}
                isLocalFallback={isLocalFallback}
                onSearchChange={(val) => {
                  setMemberSearch(val)
                  setMemberCurrentPage(1)
                }}
                onRoleFilterChange={(val) => {
                  setMemberRoleFilter(val)
                  setMemberCurrentPage(1)
                }}
                onStatusFilterChange={(val) => {
                  setMemberStatusFilter(val)
                  setMemberCurrentPage(1)
                }}
                onPageChange={setMemberCurrentPage}
                onOpenAddMember={() => setShowAddMemberModal(true)}
                onSyncRoster={async () => {
                  const p = await fetchAdminProfiles()
                  if (p && p.length > 0) {
                    setProfiles(p)
                    setProfilesSource("supabase")
                    showToast(
                      isAr ? "تم تحديث قائمة الأعضاء" : "Member roster refreshed",
                    )
                  } else {
                    setProfiles(getStoredLocalProfiles() || FALLBACK_PROFILES)
                    setProfilesSource("local_fallback")
                    showToast(
                      isAr
                        ? "تعذر الاتصال — تم عرض القائمة المحلية"
                        : "Database unreachable — keeping local fallback roster",
                    )
                  }
                }}
                onToggleVerification={handleToggleMemberVerification}
                onOpenRoleModal={(p) => {
                  setRoleChangeTarget(p)
                  setNewSelectedRole(p.role || "Player")
                }}
                onRestoreUser={handleReactivateUser}
                onOpenBanModal={(p) => {
                  setBanModalTarget(p)
                  setBanActionType("suspended")
                  setBanReasonText("")
                }}
              />
            )}

            {activeTab === "approvals" && (
              <AdminApprovalsTab
                lang={lang}
                registrations={registrations}
                filteredRegistrations={filteredRegistrations}
                pendingCount={pendingCount}
                verifiedCount={verifiedCount}
                filterRole={filterRole}
                searchQuery={searchQuery}
                registrationsSource={registrationsSource}
                onFilterChange={setFilterRole}
                onSearchChange={setSearchQuery}
                onOpenCodeModal={() => {
                  setNewCodeEntity("")
                  setNewCodeExpiry("90d")
                  setGeneratedCodeResult(null)
                  setShowCodeModal(true)
                }}
                onInspectDoc={setDocViewerModalApp}
                onCopyCode={handleCopyCode}
                onApprove={handleApprove}
                onReject={(app) => {
                  setRejectModalTarget(app)
                  setRejectReasonInput(
                    "Federation credentials could not be verified with sporting regulatory body.",
                  )
                }}
                onReissue={(app) => {
                  const newCode = generateSpecialCode(app.role, app.name)
                  verifyAndApproveRegistration(
                    app.id,
                    `Re-issued new special access credentials: ${newCode}`,
                    currentAdminProfile?.email || undefined,
                  )
                  setRegistrations(getAdminRegistrations())
                  setCodes(getSpecialCodes())
                  showToast(
                    isAr
                      ? "تم إصدار كود دخول جديد"
                      : `New access code issued for ${app.name}`,
                  )
                }}
              />
            )}

            {activeTab === "support" && (
              <AdminSupportTab
                lang={lang}
                tickets={supportTickets}
                onRefresh={() => {
                  setSupportTickets(loadSupportTickets())
                  showToast(
                    isAr ? "تم تحديث صندوق الدعم" : "Support inbox refreshed",
                  )
                }}
                onToggleStatus={handleToggleSupportTicketStatus}
                onReplyTicket={handleReplySupportTicket}
                onDeleteTicket={handleDeleteSupportTicket}
                onOpenMembers={() => setActiveTab("members")}
              />
            )}

            {activeTab === "settings" && (
              <AdminWebsiteControlsTab
                lang={lang}
                siteConfig={siteConfig}
                sportSchemas={sportSchemas}
                feedPosts={feedPosts}
                onSaveSiteConfig={handleSaveSiteConfig}
                onResetSiteConfig={handleResetSiteConfig}
                onToggleSportAndPersist={handleToggleSportAndPersist}
                onModeratePost={handleModeratePost}
                onRefreshPosts={() => {
                  setFeedPosts(getModerationFeedPosts())
                  showToast(
                    isAr ? "تم تحديث المنشورات" : "Community posts refreshed",
                  )
                }}
              />
            )}

            {activeTab === "metrics" && (
              <AdminMetricsTab
                lang={lang}
                sportSchemas={sportSchemas}
                selectedSportId={selectedSportId}
                activeSportSchema={activeSportSchema}
                schemasSource={schemasSource}
                onSelectSport={setSelectedSportId}
                onToggleSportActive={handleToggleSportActive}
                onOpenAddSport={() => setShowAddSportModal(true)}
                onOpenAddMetric={() => setShowAddMetricModal(true)}
                onSaveSchema={handleSaveActiveSportSchema}
                onToggleVisibility={handleToggleMetricVisibility}
                onToggleHighlight={handleToggleMetricHighlight}
                onThresholdChange={handleThresholdChange}
              />
            )}

            {activeTab === "telemetry" && (
              <AdminTelemetryTab
                lang={lang}
                webGpuInfo={webGpuInfo}
                latencyHistory={latencyHistory}
                isBenchmarking={isBenchmarking}
                isLocalFallback={isLocalFallback}
                isWebGpuBenchmarked={isWebGpuBenchmarked}
                totalClipsStored={totalClipsStored}
                roleCounts={{
                  players: telemetryStats.players,
                  clubs: telemetryStats.clubs,
                  scouts: telemetryStats.scouts,
                  admins: telemetryStats.admins,
                }}
                storageSummary={storageSummary}
                onRunBenchmark={runGpuBenchmark}
              />
            )}

            {activeTab === "codes" && (
              <AdminCodesTab
                lang={lang}
                codes={codes}
                planOverrides={siteConfig.planOverrides}
                currentUserPlan={currentUserPlan}
                onChangeUserPlan={onChangeUserPlan}
                onSavePlanOverrides={handleSavePlanOverrides}
                onResetPlanOverrides={handleResetPlanOverrides}
                onOpenCodeModal={() => {
                  setNewCodeEntity("")
                  setNewCodeExpiry("90d")
                  setGeneratedCodeResult(null)
                  setShowCodeModal(true)
                }}
                onCopyCode={handleCopyCode}
                onRequestRevoke={setRevokeTargetCode}
              />
            )}

            {activeTab === "audit" && (
              <AdminAuditTab
                lang={lang}
                auditLogs={auditLogs}
                auditSource={auditSource}
                failedLoginsToday={securityStats.failedToday}
                activeCodesCount={activeCodesCount}
                revokedCodesCount={revokedCodesCount}
                sessionSignatureValid={sessionSignatureValid}
                onRefresh={async () => {
                  const logs = await fetchAdminAuditLogs()
                  const localLogs = getStoredAuditLogs()
                  if (logs && logs.length > 0) {
                    setAuditSource("supabase")
                    const merged = [...logs]
                    for (const l of localLogs) {
                      if (!merged.some((m) => m.id === l.id)) merged.push(l)
                    }
                    setAuditLogs(merged)
                  } else {
                    setAuditSource("local_fallback")
                    setAuditLogs(localLogs)
                  }
                  setSecurityStats(getSecurityTelemetry())
                  showToast(
                    isAr
                      ? "تم تحديث سجل الأمان"
                      : "Security & audit log refreshed",
                  )
                }}
                onOpenApprovals={() => setActiveTab("approvals")}
              />
            )}
          </main>
        </div>
      </div>

      <AdminModals
        lang={lang}
        docViewerModalApp={docViewerModalApp}
        onCloseDocViewer={() => setDocViewerModalApp(null)}
        onApproveFromDoc={handleApprove}
        rejectModalTarget={rejectModalTarget}
        rejectReasonInput={rejectReasonInput}
        onRejectReasonChange={setRejectReasonInput}
        onCloseReject={() => setRejectModalTarget(null)}
        onConfirmReject={handleConfirmReject}
        roleChangeTarget={roleChangeTarget}
        newSelectedRole={newSelectedRole}
        onNewRoleChange={setNewSelectedRole}
        onCloseRoleModal={() => setRoleChangeTarget(null)}
        onConfirmRoleChange={handleExecuteRoleChange}
        banModalTarget={banModalTarget}
        banActionType={banActionType}
        banReasonText={banReasonText}
        onBanActionTypeChange={setBanActionType}
        onBanReasonChange={setBanReasonText}
        onCloseBanModal={() => setBanModalTarget(null)}
        onConfirmBan={handleExecuteBanOrSuspend}
        showAddSportModal={showAddSportModal}
        newSportName={newSportName}
        newSportId={newSportId}
        onNewSportNameChange={setNewSportName}
        onNewSportIdChange={setNewSportId}
        onCloseAddSport={() => setShowAddSportModal(false)}
        onConfirmAddSport={handleAddNewSport}
        showAddMetricModal={showAddMetricModal}
        activeSportSchema={activeSportSchema}
        newMetricLabel={newMetricLabel}
        newMetricCategory={newMetricCategory}
        newMetricUnit={newMetricUnit}
        newMetricDefault={newMetricDefault}
        onNewMetricLabelChange={setNewMetricLabel}
        onNewMetricCategoryChange={setNewMetricCategory}
        onNewMetricUnitChange={setNewMetricUnit}
        onNewMetricDefaultChange={setNewMetricDefault}
        onCloseAddMetric={() => setShowAddMetricModal(false)}
        onConfirmAddMetric={handleAddNewMetricToSport}
        showCodeModal={showCodeModal}
        newCodeEntity={newCodeEntity}
        newCodeRole={newCodeRole}
        newCodeExpiry={newCodeExpiry}
        generatedCodeResult={generatedCodeResult}
        onNewCodeEntityChange={setNewCodeEntity}
        onNewCodeRoleChange={setNewCodeRole}
        onNewCodeExpiryChange={setNewCodeExpiry}
        onCloseCodeModal={() => setShowCodeModal(false)}
        onConfirmGenerateCode={handleGenerateManualCode}
        onCopyCode={handleCopyCode}
        revokeTargetCode={revokeTargetCode}
        onCloseRevokeModal={() => setRevokeTargetCode(null)}
        onConfirmRevokeCode={handleConfirmRevokeCode}
        showAddMemberModal={showAddMemberModal}
        onCloseAddMemberModal={() => setShowAddMemberModal(false)}
        onConfirmAddMember={handleAddMember}
      />
    </div>
  )
}

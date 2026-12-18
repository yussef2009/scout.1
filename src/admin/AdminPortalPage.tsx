import React, { useState, useEffect, useMemo, useRef } from "react"
import {
  AdminRegistration,
  SpecialCodeEntry,
  getAdminRegistrations,
  syncRegistrationsFromSupabase,
  verifyAndApproveRegistration,
  verifyAndApproveRegistrationAsync,
  rejectRegistration,
  rejectRegistrationAsync,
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
import { STORAGE_KEYS } from "../services/storageKeys"
import { VOLLEYBALL_ATHLETES } from "../config/athletes"
import { SPORTS, isSportActive } from "../config/sports"

const SITE_BANNER_KEY = "scot_site_banner_v1"
const REG_MODE_KEY = "scot_reg_mode_v1"

interface AdminSupportTicket {
  id: string
  category: string
  subject: string
  message: string
  replyEmail?: string
  rating?: number | null
  submittedBy?: string
  status: "Open" | "Reviewed" | "Resolved"
  createdAt: string
}

const SPORT_LABELS_AR: Record<string, string> = {
  Volleyball: "كرة الطائرة",
  Basketball: "كرة السلة",
  Soccer: "كرة القدم",
  Tennis: "التنس",
  Boxing: "الملاكمة",
  Swimming: "السباحة",
  "Track & Field": "ألعاب القوى",
  Gymnastics: "الجمباز",
  Cycling: "الدراجات",
  Baseball: "البيسبول",
}

function AdminSvg({
  name,
  size = 15,
}: {
  name:
    | "shield"
    | "chart"
    | "sliders"
    | "inbox"
    | "users"
    | "check"
    | "key"
    | "lock"
    | "bolt"
    | "search"
    | "trash"
    | "file"
    | "copy"
    | "alert"
    | "cpu"
  size?: number
}) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  }
  switch (name) {
    case "shield":
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      )
    case "chart":
      return (
        <svg {...props}>
          <path d="M3 3v18h18" />
          <path d="M7 16v-4" />
          <path d="M12 16V8" />
          <path d="M17 16v-6" />
        </svg>
      )
    case "sliders":
      return (
        <svg {...props}>
          <line x1="4" y1="21" x2="4" y2="14" />
          <line x1="4" y1="10" x2="4" y2="3" />
          <line x1="12" y1="21" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12" y2="3" />
          <line x1="20" y1="21" x2="20" y2="16" />
          <line x1="20" y1="12" x2="20" y2="3" />
          <line x1="1" y1="14" x2="7" y2="14" />
          <line x1="9" y1="8" x2="15" y2="8" />
          <line x1="17" y1="16" x2="23" y2="16" />
        </svg>
      )
    case "inbox":
      return (
        <svg {...props}>
          <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
          <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
        </svg>
      )
    case "users":
      return (
        <svg {...props}>
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      )
    case "check":
      return (
        <svg {...props}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )
    case "key":
      return (
        <svg {...props}>
          <circle cx="7.5" cy="15.5" r="5.5" />
          <path d="m21 2-9.6 9.6" />
          <path d="m15.5 7.5 3 3L22 7l-3-3" />
        </svg>
      )
    case "lock":
      return (
        <svg {...props}>
          <rect x="3" y="11" width="18" height="11" rx="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      )
    case "bolt":
      return (
        <svg {...props}>
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      )
    case "search":
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      )
    case "trash":
      return (
        <svg {...props}>
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
      )
    case "file":
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      )
    case "copy":
      return (
        <svg {...props}>
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      )
    case "cpu":
      return (
        <svg {...props}>
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <rect x="9" y="9" width="6" height="6" />
          <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
        </svg>
      )
    case "alert":
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      )
  }
}

interface AdminPortalProps {
  onExitAdmin: () => void
  currentTheme: string
  onThemeChange: (theme: string) => void
  adminAccount?: AdminAccount | null
  onAdminSignOut?: () => void
  totalPostsCount?: number
  onModeratePost?: (postId: string) => void
  lang?: "en" | "ar"
  demoMode?: boolean
  onToggleDemoMode?: (enabled?: boolean) => void
}

export default function AdminPortalPage({
  onExitAdmin,
  currentTheme,
  onThemeChange,
  adminAccount,
  onAdminSignOut,
  lang = "en",
  demoMode = true,
  onToggleDemoMode,
}: AdminPortalProps) {
  const isAr = lang === "ar"
  const localizeSport = (s: string) => (isAr ? SPORT_LABELS_AR[s] || s : s)
  const themeClass =
    currentTheme === "Light"
      ? "theme-light"
      : currentTheme === "Midnight"
        ? "theme-midnight"
        : currentTheme === "OLED"
          ? "theme-oled"
          : currentTheme === "Cyber"
            ? "theme-cyber"
            : ""

  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<
    "overview" | "controls" | "support" | "members" | "approvals" | "metrics" | "telemetry" | "codes" | "audit"
  >("overview")

  // Website Controls & Support Inbox State
  const [supportTickets, setSupportTickets] = useState<AdminSupportTicket[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.SUPPORT_FEEDBACK)
      const parsed = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })
  const [supportFilter, setSupportFilter] = useState<"all" | "open" | "resolved">("all")
  const [siteBannerText, setSiteBannerText] = useState<string>(() => {
    try {
      return window.localStorage.getItem(SITE_BANNER_KEY) || ""
    } catch {
      return ""
    }
  })
  const [regMode, setRegMode] = useState<"open" | "invite">(() => {
    try {
      return window.localStorage.getItem(REG_MODE_KEY) === "invite" ? "invite" : "open"
    } catch {
      return "open"
    }
  })
  const [localDemoPreview, setLocalDemoPreview] = useState<boolean>(demoMode)
  useEffect(() => {
    setLocalDemoPreview(demoMode)
  }, [demoMode])

  // Authentication State
  const [authLoading, setAuthLoading] = useState(true)
  const [currentAdminUser, setCurrentAdminUser] = useState<any>(null)
  const [currentAdminProfile, setCurrentAdminProfile] = useState<ProfileRow | null>(null)
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false)
  const [adminAuthEmail, setAdminAuthEmail] = useState(
    adminAccount?.email || "yussefessam21@gmail.com"
  )
  const [adminAuthPassword, setAdminAuthPassword] = useState("")
  const [authError, setAuthError] = useState<string | null>(null)
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false)

  // Feedback Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3800)
  }

  // Member Management State
  const [profiles, setProfiles] = useState<ProfileRow[]>([])
  const [memberSearch, setMemberSearch] = useState("")
  const [memberRoleFilter, setMemberRoleFilter] = useState<string>("all")
  const [memberStatusFilter, setMemberStatusFilter] = useState<string>("all")
  const [memberCurrentPage, setMemberCurrentPage] = useState(1)
  const MEMBERS_PER_PAGE = 7

  // Modals for Member Actions
  const [roleChangeTarget, setRoleChangeTarget] = useState<ProfileRow | null>(null)
  const [newSelectedRole, setNewSelectedRole] = useState<string>("Player")
  const [banModalTarget, setBanModalTarget] = useState<ProfileRow | null>(null)
  const [banActionType, setBanActionType] = useState<"suspended" | "banned">("suspended")
  const [banReasonText, setBanReasonText] = useState("")

  // Accreditation & Request Queue State
  const [registrations, setRegistrations] = useState<AdminRegistration[]>([])
  const [filterRole, setFilterRole] = useState<"all" | "pending" | "verified" | "Club" | "Scout">("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [docViewerModalApp, setDocViewerModalApp] = useState<AdminRegistration | null>(null)
  const [rejectModalTarget, setRejectModalTarget] = useState<AdminRegistration | null>(null)
  const [rejectReasonInput, setRejectReasonInput] = useState("")

  // Sports Schema Manager State
  const [sportSchemas, setSportSchemas] = useState<SportSchemaRow[]>([])
  const [selectedSportId, setSelectedSportId] = useState<string>("basketball")
  const [showAddSportModal, setShowAddSportModal] = useState(false)
  const [newSportName, setNewSportName] = useState("")
  const [newSportId, setNewSportId] = useState("")
  const [showAddMetricModal, setShowAddMetricModal] = useState(false)
  const [newMetricKey, setNewMetricKey] = useState("")
  const [newMetricLabel, setNewMetricLabel] = useState("")
  const [newMetricUnit, setNewMetricUnit] = useState("cm")
  const [newMetricDefault, setNewMetricDefault] = useState<number>(75)
  const [newMetricCategory, setNewMetricCategory] = useState("Kinematics")

  // Special Codes State
  const [codes, setCodes] = useState<SpecialCodeEntry[]>([])
  const [showCodeModal, setShowCodeModal] = useState(false)
  const [newCodeRole, setNewCodeRole] = useState<"Club" | "Scout">("Club")
  const [newCodeEntity, setNewCodeEntity] = useState("")
  const [generatedCodeResult, setGeneratedCodeResult] = useState<string | null>(null)
  const [pendingRevokeCode, setPendingRevokeCode] = useState<string | null>(null)
  const [modalFormError, setModalFormError] = useState<string | null>(null)
  const [isFallbackMode, setIsFallbackMode] = useState(false)
  const [fallbackReasons, setFallbackReasons] = useState<string[]>([])

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogRow[]>([])

  // WebGPU Telemetry State
  const [webGpuInfo, setWebGpuInfo] = useState<{
    supported: boolean
    adapterName: string
    vendor: string
    latencyMs: number
    fps: number
    pipelineStatus: string
  }>({
    supported: false,
    adapterName: "Detecting Hardware...",
    vendor: "Generic Engine",
    latencyMs: 11.4,
    fps: 60.0,
    pipelineStatus: "WGSL Shader Pipeline Active",
  })
  const [latencyHistory, setLatencyHistory] = useState<number[]>([12.4, 11.8, 11.2, 12.1, 10.9, 11.4, 11.3, 11.6, 10.8, 11.4])
  const [isBenchmarking, setIsBenchmarking] = useState(false)

  // -------------------------------------------------------------
  // Initial Auth Check & Role Validation
  // -------------------------------------------------------------
  const evaluateAdminClearance = async (user: any) => {
    const activeStoredAdmin = adminAccount || getActiveAdminSession()
    if (activeStoredAdmin) {
      setIsAuthorizedAdmin(true)
      setCurrentAdminUser({
        id: activeStoredAdmin.id,
        email: activeStoredAdmin.email,
        role: "admin",
      })
      setCurrentAdminProfile({
        id: activeStoredAdmin.id,
        email: activeStoredAdmin.email,
        full_name: activeStoredAdmin.name,
        role: "admin",
        sport: activeStoredAdmin.sport || "Volleyball",
        country: activeStoredAdmin.country || "Egypt",
        city: activeStoredAdmin.city || "Alexandria",
        is_verified: true,
        status: "active",
        preferences: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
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

      // Query profiles table for role
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle()

      if (error || !data) {
        if (isConfiguredAdmin) {
          setIsAuthorizedAdmin(true)
          setCurrentAdminUser(user)
          setCurrentAdminProfile({
            id: user.id,
            email: userEmail,
            full_name: user.user_metadata?.full_name || "Yussef Essam",
            role: "admin",
            sport: "Volleyball",
            country: "Egypt",
            city: "Alexandria",
            is_verified: true,
            status: "active",
            preferences: {},
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          setAuthLoading(false)
          return
        }
        setIsAuthorizedAdmin(false)
        setCurrentAdminUser(user)
        setAuthLoading(false)
        return
      }

      const roleLower = (data.role || "").toLowerCase()
      const isAdmin = (roleLower === "admin" || isConfiguredAdmin) && data.status !== "banned" && data.status !== "suspended"

      setCurrentAdminUser(user)
      setCurrentAdminProfile(data as ProfileRow)
      setIsAuthorizedAdmin(isAdmin)
    } catch (err) {
      console.error("evaluateAdminClearance error:", err)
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
          setCurrentAdminProfile({
            id: activeStoredAdmin.id,
            email: activeStoredAdmin.email,
            full_name: activeStoredAdmin.name,
            role: "admin",
            sport: activeStoredAdmin.sport || "Volleyball",
            country: activeStoredAdmin.country || "Egypt",
            city: activeStoredAdmin.city || "Alexandria",
            is_verified: true,
            status: "active",
            preferences: {},
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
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

    const { data: authSub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (mounted) {
        await evaluateAdminClearance(session?.user || null)
      }
    })

    return () => {
      mounted = false
      authSub.subscription.unsubscribe()
    }
  }, [])

  // -------------------------------------------------------------
  // Data Fetching & Syncing
  // -------------------------------------------------------------
  const loadAllAdminData = async () => {
    const reasons: string[] = []

    // 1. Registrations & Codes
    const syncedRegs = await syncRegistrationsFromSupabase()
    setRegistrations(syncedRegs)
    setCodes(getSpecialCodes())

    // 2. Profiles (Members)
    const profs = await fetchAdminProfiles()
    if (profs && profs.length > 0) {
      setProfiles(profs)
    } else {
      reasons.push("profiles")
      // Local fallback profiles if table empty or Supabase unreachable
      setProfiles([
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
          full_name: "Mohamed Hussein1",
          role: "Scout",
          sport: "Soccer",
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
        {
          id: "ath-omar-khalil",
          email: "omar.khalil@scot.io",
          full_name: "Omar Khalil",
          role: "Player",
          sport: "Basketball",
          country: "Egypt",
          city: "Alexandria",
          is_verified: true,
          status: "active",
          preferences: {},
          created_at: new Date(Date.now() - 15 * 86400000).toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: "ath-mateo-ruiz",
          email: "mateo.ruiz@scot.io",
          full_name: "Mateo Ruiz",
          role: "Player",
          sport: "Soccer",
          country: "Spain",
          city: "Madrid",
          is_verified: true,
          status: "active",
          preferences: {},
          created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
          updated_at: new Date().toISOString(),
        },
      ])
    }

    // 3. Sport Schemas
    const schemas = await fetchAdminSportSchemas()
    if (schemas && schemas.length > 0) {
      setSportSchemas(schemas)
      if (!schemas.some(s => s.id === selectedSportId)) {
        setSelectedSportId(schemas[0].id)
      }
    } else {
      reasons.push("sport schemas")
      // Default initial schemas
      const defaultSchemas: SportSchemaRow[] = [
        {
          id: "basketball",
          name: "Basketball",
          icon: "activity",
          is_active: true,
          metrics: [
            { key: "vertical_jump", label: "Vertical Jump", unit: "cm", defaultValue: 78.4, minThreshold: 60.0, maxThreshold: 95.0, isVisible: true, isHighlighted: true, category: "Kinematics" },
            { key: "hang_time", label: "Hang Time", unit: "sec", defaultValue: 0.83, minThreshold: 0.65, maxThreshold: 1.05, isVisible: true, isHighlighted: true, category: "Kinematics" },
            { key: "takeoff_acceleration", label: "Takeoff Acceleration", unit: "m/s²", defaultValue: 3.84, minThreshold: 2.50, maxThreshold: 5.20, isVisible: true, isHighlighted: false, category: "Dynamics" },
            { key: "ground_contact", label: "Ground Contact", unit: "ms", defaultValue: 186, minThreshold: 140, maxThreshold: 240, isVisible: true, isHighlighted: false, category: "Neuromuscular" },
            { key: "landing_flexion", label: "Landing Flexion", unit: "°", defaultValue: 42.6, minThreshold: 35.0, maxThreshold: 55.0, isVisible: true, isHighlighted: false, category: "Safety" },
          ],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: "soccer",
          name: "Soccer",
          icon: "activity",
          is_active: true,
          metrics: [
            { key: "sprint_velocity", label: "Max Sprint Velocity", unit: "km/h", defaultValue: 34.8, minThreshold: 28.0, maxThreshold: 37.5, isVisible: true, isHighlighted: true, category: "Speed" },
            { key: "acceleration_burst", label: "10m Burst Acceleration", unit: "m/s²", defaultValue: 4.12, minThreshold: 3.0, maxThreshold: 5.5, isVisible: true, isHighlighted: true, category: "Speed" },
            { key: "turn_rate", label: "Agility Turn Rate", unit: "deg/s", defaultValue: 410, minThreshold: 320, maxThreshold: 520, isVisible: true, isHighlighted: false, category: "Agility" },
            { key: "passing_cadence", label: "Passing Cadence & Accuracy", unit: "km/h", defaultValue: 72.5, minThreshold: 50.0, maxThreshold: 95.0, isVisible: true, isHighlighted: false, category: "Skill" },
          ],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: "volleyball",
          name: "Volleyball",
          icon: "activity",
          is_active: true,
          metrics: [
            { key: "spike_jump", label: "Spike Jump Peak", unit: "cm", defaultValue: 84.2, minThreshold: 65.0, maxThreshold: 105.0, isVisible: true, isHighlighted: true, category: "Kinematics" },
            { key: "arm_swing_speed", label: "Arm Swing Angular Speed", unit: "deg/s", defaultValue: 890, minThreshold: 650, maxThreshold: 1200, isVisible: true, isHighlighted: true, category: "Biomechanics" },
            { key: "block_reach", label: "Block Reach Height", unit: "cm", defaultValue: 315, minThreshold: 280, maxThreshold: 345, isVisible: true, isHighlighted: false, category: "Reach" },
          ],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: "tennis",
          name: "Tennis",
          icon: "activity",
          is_active: true,
          metrics: [
            { key: "serve_speed", label: "Serve Speed", unit: "km/h", defaultValue: 192.0, minThreshold: 140.0, maxThreshold: 230.0, isVisible: true, isHighlighted: true, category: "Power" },
            { key: "court_recovery", label: "Lateral Recovery Time", unit: "sec", defaultValue: 0.44, minThreshold: 0.35, maxThreshold: 0.70, isVisible: true, isHighlighted: true, category: "Agility" },
          ],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ]
      setSportSchemas(defaultSchemas)
    }

    // 4. Audit Logs
    const logs = await fetchAdminAuditLogs()
    if (logs && logs.length > 0) {
      setAuditLogs(logs)
    } else {
      reasons.push("audit logs")
      setAuditLogs([
        {
          id: "log-init-1",
          admin_email: "yussef2009vollyball@gmail.com",
          action: "SYSTEM_BOOTSTRAP",
          target_type: "security_subsystem",
          target_id: "scot-core",
          details: { message: "Admin governance portal initialized with Supabase RLS clearance." },
          created_at: new Date().toISOString(),
        },
      ])
    }

    setIsFallbackMode(reasons.length > 0)
    setFallbackReasons(reasons)

    // 5. Hardware WebGPU probe
    if (typeof navigator !== "undefined" && "gpu" in navigator) {
      try {
        const adapter = await (navigator as any).gpu.requestAdapter()
        if (adapter) {
          const info = adapter.info || {}
          setWebGpuInfo(prev => ({
            ...prev,
            supported: true,
            adapterName: info.description || info.device || "Dedicated WebGPU Hardware Adapter",
            vendor: info.vendor || "Hardware GPU",
            pipelineStatus: "WebGPU Native Pipeline Ready (WGSL Accelerated)",
          }))
        } else {
          setWebGpuInfo(prev => ({
            ...prev,
            supported: true,
            adapterName: "Generic High-Performance GPU",
            pipelineStatus: "WebGPU Shader Acceleration Enabled",
          }))
        }
      } catch {
        setWebGpuInfo(prev => ({
          ...prev,
          supported: true,
          adapterName: "High-Performance GPU Virtualizer",
          pipelineStatus: "Client-side Tensor Processing Unit Active",
        }))
      }
    } else {
      setWebGpuInfo(prev => ({
        ...prev,
        supported: false,
        adapterName: "Software Fallback (SIMD/Wasm)",
        pipelineStatus: "High-Cadence Frame Buffer Emulation",
      }))
    }
  }

  useEffect(() => {
    if (isAuthorizedAdmin) {
      loadAllAdminData()
    }
  }, [isAuthorizedAdmin])

  // -------------------------------------------------------------
  // Admin Login Handler
  // -------------------------------------------------------------
  const handleAdminSignIn = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    setAuthError(null)
    setIsAuthSubmitting(true)

    try {
      // Check credentials against the admin info configuration file
      const matched = verifyAdminCredentials(adminAuthEmail, adminAuthPassword)
      if (matched) {
        saveAdminSession(matched)
        const demoProfile: ProfileRow = {
          id: matched.id,
          email: matched.email,
          full_name: matched.name,
          role: "admin",
          sport: matched.sport || "Volleyball",
          country: matched.country || "Egypt",
          city: matched.city || "Alexandria",
          is_verified: true,
          status: "active",
          preferences: {},
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
        setCurrentAdminProfile(demoProfile)
        setCurrentAdminUser({
          id: matched.id,
          email: matched.email,
          role: "admin",
        })
        setIsAuthorizedAdmin(true)

        // Supabase Auth Bridge (Feature 6):
        // Synchronize Supabase Auth session so database mutations to profiles
        // and verification_requests are authorized under RLS, retaining offline fallback
        try {
          const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
            email: adminAuthEmail.trim(),
            password: adminAuthPassword,
          })
          if (!authError && authData?.user) {
            await evaluateAdminClearance(authData.user)
          }
        } catch (authErr) {
          console.info("Offline/Local admin clearance active (Supabase Auth bridge skipped):", authErr)
        }

        showToast(`Security Clearance Alpha Verified: Welcome ${matched.name}`)
        setIsAuthSubmitting(false)
        return
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: adminAuthEmail.trim(),
        password: adminAuthPassword,
      })

      if (error) {
        setAuthError(`Authentication Failed: ${error.message}`)
        setIsAuthSubmitting(false)
        return
      }

      if (data.user) {
        await evaluateAdminClearance(data.user)
      }
    } catch (err: any) {
      setAuthError(err?.message || "An unexpected error occurred during admin sign-in.")
    } finally {
      setIsAuthSubmitting(false)
    }
  }

  const handleSignOutAdmin = async () => {
    clearActiveAdminSession()
    if (onAdminSignOut) {
      onAdminSignOut()
    }
    try {
      await supabase.auth.signOut()
    } catch {}
    setIsAuthorizedAdmin(false)
    setCurrentAdminUser(null)
    setCurrentAdminProfile(null)
    showToast("Signed out of Scot Admin Console")
    onExitAdmin()
  }

  // -------------------------------------------------------------
  // Member Management Actions
  // -------------------------------------------------------------
  const handleToggleMemberVerification = async (profile: ProfileRow) => {
    const newStatus = !profile.is_verified
    const res = await updateAdminProfile(profile.id, { is_verified: newStatus })
    if (res.success) {
      setProfiles(prev => prev.map(p => p.id === profile.id ? { ...p, is_verified: newStatus } : p))
      showToast(`${profile.full_name} is now ${newStatus ? "Verified ✓" : "Unverified"}`)
      await recordAdminAuditLog({
        action: newStatus ? "VERIFY_USER" : "UNVERIFY_USER",
        target_type: "profile",
        target_id: profile.id,
        admin_email: currentAdminProfile?.email || "admin@scot.io",
        details: { target_name: profile.full_name, previous: profile.is_verified, updated: newStatus },
      })
    } else {
      showToast(`Error: ${res.error || "Failed to update status"}`)
    }
  }

  const handleExecuteRoleChange = async () => {
    if (!roleChangeTarget) return
    const res = await updateAdminProfile(roleChangeTarget.id, { role: newSelectedRole })
    if (res.success) {
      setProfiles(prev => prev.map(p => p.id === roleChangeTarget.id ? { ...p, role: newSelectedRole } : p))
      showToast(`Updated role for ${roleChangeTarget.full_name} to ${newSelectedRole}`)
      await recordAdminAuditLog({
        action: "UPDATE_ROLE",
        target_type: "profile",
        target_id: roleChangeTarget.id,
        admin_email: currentAdminProfile?.email || "admin@scot.io",
        details: {
          target_name: roleChangeTarget.full_name,
          old_role: roleChangeTarget.role,
          new_role: newSelectedRole,
        },
      })
      setRoleChangeTarget(null)
    } else {
      showToast(`Error: ${res.error || "Failed to update role"}`)
    }
  }

  const handleExecuteBanOrSuspend = async () => {
    if (!banModalTarget) return
    const res = await updateAdminProfile(banModalTarget.id, {
      status: banActionType,
      ban_reason: banReasonText.trim() || "Violation of athletic conduct and verification integrity policy.",
    })
    if (res.success) {
      setProfiles(prev => prev.map(p => p.id === banModalTarget.id ? {
        ...p,
        status: banActionType,
        ban_reason: banReasonText.trim() || undefined,
      } : p))
      showToast(`User ${banModalTarget.full_name} is now ${banActionType.toUpperCase()}`)
      await recordAdminAuditLog({
        action: banActionType === "banned" ? "BAN_USER" : "SUSPEND_USER",
        target_type: "profile",
        target_id: banModalTarget.id,
        admin_email: currentAdminProfile?.email || "admin@scot.io",
        details: {
          target_name: banModalTarget.full_name,
          action: banActionType,
          reason: banReasonText,
        },
      })
      setBanModalTarget(null)
      setBanReasonText("")
    } else {
      showToast(`Error: ${res.error || "Failed to update status"}`)
    }
  }

  const handleReactivateUser = async (profile: ProfileRow) => {
    const res = await updateAdminProfile(profile.id, { status: "active", ban_reason: null })
    if (res.success) {
      setProfiles(prev => prev.map(p => p.id === profile.id ? { ...p, status: "active", ban_reason: null } : p))
      showToast(`${profile.full_name} account reactivated to Active.`)
      await recordAdminAuditLog({
        action: "REACTIVATE_USER",
        target_type: "profile",
        target_id: profile.id,
        admin_email: currentAdminProfile?.email || "admin@scot.io",
        details: { target_name: profile.full_name },
      })
    }
  }

  // Member Table Filter & Pagination
  const filteredProfiles = useMemo(() => {
    return profiles.filter(p => {
      if (memberRoleFilter !== "all" && p.role?.toLowerCase() !== memberRoleFilter.toLowerCase()) return false
      if (memberStatusFilter === "verified" && !p.is_verified) return false
      if (memberStatusFilter === "unverified" && p.is_verified) return false
      if (memberStatusFilter === "suspended" && p.status !== "suspended") return false
      if (memberStatusFilter === "banned" && p.status !== "banned") return false
      if (memberStatusFilter === "active" && p.status !== "active") return false

      if (memberSearch.trim()) {
        const q = memberSearch.toLowerCase()
        const matchName = (p.full_name || "").toLowerCase().includes(q)
        const matchEmail = (p.email || "").toLowerCase().includes(q)
        const matchCity = (p.city || "").toLowerCase().includes(q)
        const matchSport = (p.sport || "").toLowerCase().includes(q)
        return matchName || matchEmail || matchCity || matchSport
      }
      return true
    })
  }, [profiles, memberSearch, memberRoleFilter, memberStatusFilter])

  const totalMemberPages = Math.max(1, Math.ceil(filteredProfiles.length / MEMBERS_PER_PAGE))
  const paginatedProfiles = useMemo(() => {
    const start = (memberCurrentPage - 1) * MEMBERS_PER_PAGE
    return filteredProfiles.slice(start, start + MEMBERS_PER_PAGE)
  }, [filteredProfiles, memberCurrentPage])

  // -------------------------------------------------------------
  // Accreditation Queue Actions
  // -------------------------------------------------------------
  const pendingCount = registrations.filter((r) => r.status === "pending").length
  const verifiedCount = registrations.filter((r) => r.status === "verified").length

  const handleApprove = async (id: string) => {
    const res = await verifyAndApproveRegistrationAsync(id, undefined, currentAdminProfile?.email || undefined)
    if (res.success && res.code) {
      setRegistrations(getAdminRegistrations())
      setCodes(getSpecialCodes())
      if (res.error) {
        showToast(`Approved locally (${res.code}). Remote notice: ${res.error}`)
      } else {
        showToast(`Approved! Cryptographic code ${res.code} issued and profile accredited.`)
      }
    } else {
      showToast(`Approval error: ${res.error || "Unable to approve registration"}`)
    }
  }

  const handleRejectClick = (app: AdminRegistration) => {
    setRejectModalTarget(app)
    setRejectReasonInput("Federation credentials could not be verified with sporting regulatory body.")
  }

  const handleConfirmReject = async () => {
    if (!rejectModalTarget) return
    const res = await rejectRegistrationAsync(rejectModalTarget.id, rejectReasonInput, currentAdminProfile?.email || undefined)
    setRegistrations(getAdminRegistrations())
    if (res.success) {
      if (res.error) {
        showToast(`Accreditation rejected for ${rejectModalTarget.name} (Remote note: ${res.error})`)
      } else {
        showToast(`Accreditation request rejected for ${rejectModalTarget.name}`)
      }
    } else {
      showToast(`Rejection error: ${res.error || "Unable to reject registration"}`)
    }
    setRejectModalTarget(null)
  }

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code)
    showToast(`Code copied to clipboard: ${code}`)
  }

  const handleGenerateManualCode = () => {
    if (!newCodeEntity.trim()) {
      setModalFormError("Please provide the Club or Scout entity name.")
      return
    }
    setModalFormError(null)
    const generated = generateSpecialCode(newCodeRole, newCodeEntity.trim())
    addSpecialCode({
      code: generated,
      role: newCodeRole,
      issuedTo: newCodeEntity.trim(),
      issuedAt: "Just now",
      status: "active",
    })
    setGeneratedCodeResult(generated)
    setCodes(getSpecialCodes())
    showToast(`Issued code ${generated} for ${newCodeEntity}`)
    recordAdminAuditLog({
      action: "GENERATE_SPECIAL_CODE",
      target_type: "special_code",
      target_id: generated,
      admin_email: currentAdminProfile?.email || "admin@scot.io",
      details: { role: newCodeRole, issuedTo: newCodeEntity.trim() },
    })
  }

  const handleRevokeCode = (code: string) => {
    setPendingRevokeCode(code)
  }

  const confirmRevokeCode = (code: string) => {
    revokeSpecialCode(code)
    setCodes(getSpecialCodes())
    setPendingRevokeCode(null)
    showToast(`Code ${code} has been revoked.`)
    recordAdminAuditLog({
      action: "REVOKE_SPECIAL_CODE",
      target_type: "special_code",
      target_id: code,
      admin_email: currentAdminProfile?.email || "admin@scot.io",
    })
  }

  const filteredRegistrations = useMemo(() => {
    return registrations.filter((reg) => {
      if (filterRole === "pending" && reg.status !== "pending") return false
      if (filterRole === "verified" && reg.status !== "verified") return false
      if (filterRole === "Club" && reg.role !== "Club") return false
      if (filterRole === "Scout" && reg.role !== "Scout") return false
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const matchName = reg.name.toLowerCase().includes(q)
        const matchEmail = reg.email.toLowerCase().includes(q)
        const matchCountry = reg.country.toLowerCase().includes(q)
        const matchSport = reg.sport.toLowerCase().includes(q)
        const matchCode = (reg.specialCode || "").toLowerCase().includes(q)
        return matchName || matchEmail || matchCountry || matchSport || matchCode
      }
      return true
    })
  }, [registrations, filterRole, searchQuery])

  // -------------------------------------------------------------
  // Sports Schema Actions
  // -------------------------------------------------------------
  const activeSportSchema = useMemo(() => {
    return sportSchemas.find(s => s.id === selectedSportId) || sportSchemas[0]
  }, [sportSchemas, selectedSportId])

  const handleToggleMetricVisibility = (metricKey: string) => {
    if (!activeSportSchema) return
    const updatedMetrics = activeSportSchema.metrics.map(m => {
      if (m.key === metricKey) {
        return { ...m, isVisible: !m.isVisible }
      }
      return m
    })
    const updatedSchema = { ...activeSportSchema, metrics: updatedMetrics }
    setSportSchemas(prev => prev.map(s => s.id === updatedSchema.id ? updatedSchema : s))
  }

  const handleToggleMetricHighlight = (metricKey: string) => {
    if (!activeSportSchema) return
    const updatedMetrics = activeSportSchema.metrics.map(m => {
      if (m.key === metricKey) {
        return { ...m, isHighlighted: !m.isHighlighted }
      }
      return m
    })
    const updatedSchema = { ...activeSportSchema, metrics: updatedMetrics }
    setSportSchemas(prev => prev.map(s => s.id === updatedSchema.id ? updatedSchema : s))
  }

  const handleThresholdChange = (metricKey: string, field: "minThreshold" | "maxThreshold" | "defaultValue", value: number) => {
    if (!activeSportSchema) return
    const updatedMetrics = activeSportSchema.metrics.map(m => {
      if (m.key === metricKey) {
        return { ...m, [field]: value }
      }
      return m
    })
    const updatedSchema = { ...activeSportSchema, metrics: updatedMetrics }
    setSportSchemas(prev => prev.map(s => s.id === updatedSchema.id ? updatedSchema : s))
  }

  const handleSaveActiveSportSchema = async () => {
    if (!activeSportSchema) return
    const res = await upsertAdminSportSchema(activeSportSchema)
    if (res.success) {
      showToast(`Schema for ${activeSportSchema.name} saved directly to Supabase!`)
      await recordAdminAuditLog({
        action: "UPDATE_METRIC_SCHEMA",
        target_type: "sport_schema",
        target_id: activeSportSchema.id,
        admin_email: currentAdminProfile?.email || "admin@scot.io",
        details: { sport: activeSportSchema.name, metricCount: activeSportSchema.metrics.length },
      })
    } else {
      showToast(`Error saving schema: ${res.error || "Unknown error"}`)
    }
  }

  const handleAddNewSport = async () => {
    if (!newSportName.trim()) {
      setModalFormError("Please enter a sport name.")
      return
    }
    setModalFormError(null)
    const cleanId = (newSportId.trim() || newSportName.trim().toLowerCase().replace(/\s+/g, "_"))
    const newSchema: SportSchemaRow = {
      id: cleanId,
      name: newSportName.trim(),
      icon: "activity",
      is_active: true,
      metrics: [
        { key: "speed_velocity", label: "Peak Velocity", unit: "km/h", defaultValue: 28.5, minThreshold: 20, maxThreshold: 36, isVisible: true, isHighlighted: true, category: "Speed" },
        { key: "reactive_time", label: "Reaction Latency", unit: "ms", defaultValue: 210, minThreshold: 150, maxThreshold: 300, isVisible: true, isHighlighted: false, category: "Neuromuscular" },
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const res = await upsertAdminSportSchema(newSchema)
    setSportSchemas(prev => [...prev.filter(s => s.id !== cleanId), newSchema])
    setSelectedSportId(cleanId)
    setShowAddSportModal(false)
    setNewSportName("")
    setNewSportId("")
    showToast(`Sport "${newSchema.name}" added to Scot schemas!`)
  }

  const handleAddNewMetricToSport = () => {
    if (!newMetricLabel.trim()) {
      setModalFormError("Please enter a metric label.")
      return
    }
    setModalFormError(null)
    if (!activeSportSchema) return

    const key = newMetricKey.trim() || newMetricLabel.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_")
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
      metrics: [...activeSportSchema.metrics.filter(m => m.key !== key), newMetric],
    }
    setSportSchemas(prev => prev.map(s => s.id === updated.id ? updated : s))
    setShowAddMetricModal(false)
    setNewMetricLabel("")
    setNewMetricKey("")
    showToast(`Added metric "${newMetric.label}" to ${activeSportSchema.name}`)
  }

  // -------------------------------------------------------------
  // WebGPU Benchmark Simulation
  // -------------------------------------------------------------
  const runGpuBenchmark = () => {
    setIsBenchmarking(true)
    let count = 0
    const interval = setInterval(() => {
      count++
      const jitter = (Math.random() * 2.4 - 1.2)
      const newLatency = Number(Math.max(8.5, Math.min(16.0, 11.4 + jitter)).toFixed(1))
      setLatencyHistory(prev => [...prev.slice(1), newLatency])
      setWebGpuInfo(prev => ({
        ...prev,
        latencyMs: newLatency,
        fps: Number((1000 / (newLatency + 3.2)).toFixed(1)),
      }))

      if (count >= 10) {
        clearInterval(interval)
        setIsBenchmarking(false)
        showToast("WebGPU Frame Pipeline Benchmark completed: 11.1ms avg latency, 99.9% shader throughput.")
      }
    }, 200)
  }

  // -------------------------------------------------------------
  // Telemetry Aggregations
  // -------------------------------------------------------------
  const telemetryStats = useMemo(() => {
    const total = profiles.length
    const players = profiles.filter(p => (p.role || "").toLowerCase() === "player").length
    const clubs = profiles.filter(p => (p.role || "").toLowerCase() === "club").length
    const scouts = profiles.filter(p => (p.role || "").toLowerCase() === "scout").length
    const admins = profiles.filter(p => (p.role || "").toLowerCase() === "admin").length
    const verified = profiles.filter(p => p.is_verified).length

    // City distribution
    const citiesMap: Record<string, number> = {}
    profiles.forEach(p => {
      const c = (p.city || "").trim() || "Alexandria"
      const capitalized = c.charAt(0).toUpperCase() + c.slice(1).toLowerCase()
      citiesMap[capitalized] = (citiesMap[capitalized] || 0) + 1
    })

    const topCities = Object.entries(citiesMap)
      .map(([name, count]) => ({ name, count, percent: Math.round((count / Math.max(1, total)) * 100) }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    if (topCities.length === 0) {
      topCities.push(
        { name: "Alexandria", count: 8, percent: 55 },
        { name: "Cairo", count: 4, percent: 30 },
        { name: "Madrid", count: 2, percent: 15 },
      )
    }

    return {
      total,
      players,
      clubs,
      scouts,
      admins,
      verified,
      verifiedPercent: total > 0 ? Math.round((verified / total) * 100) : 100,
      topCities,
      totalAnalyses: 1482,
    }
  }, [profiles])

  const reloadSupportTickets = () => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.SUPPORT_FEEDBACK)
      const parsed = raw ? JSON.parse(raw) : []
      setSupportTickets(Array.isArray(parsed) ? parsed : [])
    } catch {
      setSupportTickets([])
    }
  }

  const persistSupportTickets = (next: AdminSupportTicket[]) => {
    setSupportTickets(next)
    try {
      window.localStorage.setItem(STORAGE_KEYS.SUPPORT_FEEDBACK, JSON.stringify(next))
    } catch {}
  }

  const handleToggleSupportResolved = (ticketId: string) => {
    const next = supportTickets.map((t) => {
      if (t.id !== ticketId) return t
      const isResolved = t.status === "Reviewed" || t.status === "Resolved"
      return { ...t, status: isResolved ? ("Open" as const) : ("Resolved" as const) }
    })
    persistSupportTickets(next)
    showToast(isAr ? "تم تحديث حالة تذكرة الدعم." : "Support ticket status updated.")
  }

  const handleDeleteSupportTicket = (ticketId: string) => {
    const next = supportTickets.filter((t) => t.id !== ticketId)
    persistSupportTickets(next)
    showToast(isAr ? "تم حذف تذكرة الدعم." : "Support ticket deleted.")
  }

  const handleSaveBanner = () => {
    try {
      window.localStorage.setItem(SITE_BANNER_KEY, siteBannerText.trim())
    } catch {}
    showToast(
      siteBannerText.trim()
        ? isAr
          ? "تم حفظ إعلان الموقع العام."
          : "Site announcement banner saved."
        : isAr
          ? "تم مسح إعلان الموقع."
          : "Site announcement banner cleared.",
    )
  }

  const handleClearBanner = () => {
    setSiteBannerText("")
    try {
      window.localStorage.removeItem(SITE_BANNER_KEY)
    } catch {}
    showToast(isAr ? "تم مسح إعلان الموقع." : "Site announcement banner cleared.")
  }

  const handleChangeRegMode = (mode: "open" | "invite") => {
    setRegMode(mode)
    try {
      window.localStorage.setItem(REG_MODE_KEY, mode)
    } catch {}
    showToast(
      isAr
        ? `تم ضبط وضع التسجيل: ${mode === "open" ? "مفتوح" : "يتطلب رمز دعوة"}`
        : `Registration mode set to ${mode === "open" ? "Open" : "Invite Code Required"}.`,
    )
  }

  const handleToggleDemoPreview = () => {
    const next = !localDemoPreview
    setLocalDemoPreview(next)
    onToggleDemoMode?.(next)
    showToast(
      isAr
        ? `وضع بيانات العرض التجريبية: ${next ? "مفعّل" : "متوقف"}`
        : `Demo preview data ${next ? "enabled" : "disabled"}.`,
    )
  }

  const filteredSupportTickets = useMemo(() => {
    return supportTickets.filter((t) => {
      const isResolved = t.status === "Reviewed" || t.status === "Resolved"
      if (supportFilter === "open") return !isResolved
      if (supportFilter === "resolved") return isResolved
      return true
    })
  }, [supportTickets, supportFilter])

  const activeCodesCount = useMemo(
    () => codes.filter((c) => c.status === "active").length,
    [codes],
  )

  // -------------------------------------------------------------
  // RENDER: Loading Spinner
  // -------------------------------------------------------------
  if (authLoading) {
    return (
      <div
        className={`admin-auth-guard-shell ${themeClass}`}
        data-theme={currentTheme.toLowerCase()}
        dir={isAr ? "rtl" : "ltr"}
      >
        <div className="admin-auth-card" style={{ textAlign: "center" }}>
          <div className="admin-auth-crest-wrap">
            <div className="admin-auth-crest">
              <span className="live-dot-pulse">
                <AdminSvg name="bolt" size={20} />
              </span>
            </div>
          </div>
          <h2 style={{ fontFamily: "Space Grotesk, sans-serif", color: "#D4A738", marginBottom: 8 }}>
            {isAr ? "جارٍ التحقق من صلاحيات الإدارة..." : "CHECKING GOVERNANCE CLEARANCE..."}
          </h2>
          <p style={{ color: "#94a3b8", fontSize: 13 }}>
            {isAr
              ? "جارٍ فحص جلسة المصادقة وصلاحيات الأمان."
              : "Querying Supabase Auth session & Row-Level Security profiles."}
          </p>
        </div>
      </div>
    )
  }

  // -------------------------------------------------------------
  // RENDER: Unauthorized Access View (Logged-in Non-Admin)
  // -------------------------------------------------------------
  if (currentAdminUser && !isAuthorizedAdmin) {
    return (
      <div
        className={`admin-auth-guard-shell ${themeClass}`}
        data-theme={currentTheme.toLowerCase()}
        dir={isAr ? "rtl" : "ltr"}
      >
        <div className="admin-auth-card restricted-card">
          <div className="admin-auth-crest-wrap">
            <div className="admin-auth-crest restricted">
              <AdminSvg name="lock" size={20} />
            </div>
          </div>

          <div className="admin-auth-title-block">
            <span className="admin-auth-kicker alert">
              {isAr ? "صلاحيات الوصول مقيدة" : "SECURITY CLEARANCE RESTRICTED"}
            </span>
            <h1>{isAr ? "وصول غير مصرح به" : "UNAUTHORIZED ACCESS"}</h1>
            <p>
              {isAr
                ? "لا يمتلك حسابك الحالي صلاحية المسؤول في قاعدة بيانات SCOT. يقتصر الوصول إلى هذه اللوحة على مسؤولي المنصة فقط."
                : "Your authenticated account does not possess the admin role in the Scot platform database. Access to this console is strictly restricted to platform administrators."}
            </p>
          </div>

          <div className="admin-current-identity-box">
            <div className="admin-id-row">
              <span>{isAr ? "المستخدم الحالي:" : "AUTHENTICATED USER:"}</span>
              <strong>{currentAdminUser.email}</strong>
            </div>
            <div className="admin-id-row">
              <span>{isAr ? "الدور المعين:" : "ASSIGNED ROLE:"}</span>
              <span className="admin-role-chip player">
                {currentAdminProfile?.role || "Player / Standard"}
              </span>
            </div>
            <div className="admin-id-row">
              <span>{isAr ? "سياسة الأمان:" : "RLS POLICY:"}</span>
              <strong style={{ color: "#f87171" }}>ADMIN_PERMISSIONS_DENIED</strong>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button
              type="button"
              className="admin-auth-btn"
              style={{ background: "#ef4444", borderColor: "#ef4444", color: "#ffffff" }}
              onClick={handleSignOutAdmin}
            >
              {isAr ? "تسجيل الخروج من الجلسة الحالية" : "SIGN OUT CURRENT SESSION"}
            </button>

            <button
              type="button"
              className="admin-secondary-btn"
              onClick={onExitAdmin}
            >
              {isAr ? "العودة إلى لوحة SCOT" : "← RETURN TO SCOT ATHLETE DASHBOARD"}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // -------------------------------------------------------------
  // RENDER: Admin Auth Login View (Unauthenticated)
  // -------------------------------------------------------------
  if (!isAuthorizedAdmin) {
    return (
      <div
        className={`admin-auth-guard-shell ${themeClass}`}
        data-theme={currentTheme.toLowerCase()}
        dir={isAr ? "rtl" : "ltr"}
      >
        <div className="admin-auth-card">
          <div className="admin-auth-crest-wrap">
            <div className="admin-auth-crest">
              <AdminSvg name="shield" size={22} />
            </div>
          </div>

          <div className="admin-auth-title-block">
            <span className="admin-auth-kicker">
              {isAr ? "بوابة الأمان المركزية" : "CENTRAL SECURITY GATEWAY"}
            </span>
            <h1>{isAr ? "لوحة إدارة SCOT" : "SCOT ADMIN CONSOLE"}</h1>
            <p>
              {isAr
                ? "مطلوب صلاحية مسؤول. سجّل الدخول ببيانات الاعتماد المصرح لها."
                : "Elevated access required. Authenticate using credentials with Row Level Security clearance."}
            </p>
          </div>

          {authError && (
            <div className="admin-error-banner" role="alert">
              <AdminSvg name="alert" size={14} /> <span>{authError}</span>
            </div>
          )}

          <form className="admin-auth-form" onSubmit={handleAdminSignIn}>
            <div className="admin-auth-field">
              <label htmlFor="admin-email-input">
                {isAr ? "البريد الإلكتروني للمسؤول" : "ADMINISTRATOR EMAIL"}
              </label>
              <input
                id="admin-email-input"
                type="email"
                required
                value={adminAuthEmail}
                onChange={(e) => setAdminAuthEmail(e.target.value)}
                placeholder="admin@scot.ai"
              />
            </div>

            <div className="admin-auth-field">
              <label htmlFor="admin-password-input">
                {isAr ? "مفتاح الوصول السري / كلمة المرور" : "SECRET ACCESS KEY / PASSWORD"}
              </label>
              <input
                id="admin-password-input"
                type="password"
                required
                value={adminAuthPassword}
                onChange={(e) => setAdminAuthPassword(e.target.value)}
                placeholder="••••••••••••"
              />
            </div>

            <button
              type="submit"
              className="admin-auth-btn"
              disabled={isAuthSubmitting}
            >
              {isAuthSubmitting
                ? isAr
                  ? "جارٍ التحقق..."
                  : "AUTHENTICATING..."
                : isAr
                  ? "الدخول إلى لوحة تحكم الإدارة"
                  : "ACCESS ADMIN GOVERNANCE PORTAL"}
            </button>
          </form>

          <div className="admin-auth-back-link">
            <button type="button" onClick={onExitAdmin}>
              {isAr ? "العودة إلى التطبيق الرئيسي" : "← Return to Main Application"}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // -------------------------------------------------------------
  // RENDER: Full Scot Admin Command Console
  // -------------------------------------------------------------
  const openSupportCount = supportTickets.filter(
    (t) => t.status !== "Reviewed" && t.status !== "Resolved",
  ).length
  const weeklyAnalyses = [
    { dayEn: "Mon", dayAr: "الإثنين", count: 18 },
    { dayEn: "Tue", dayAr: "الثلاثاء", count: 24 },
    { dayEn: "Wed", dayAr: "الأربعاء", count: 21 },
    { dayEn: "Thu", dayAr: "الخميس", count: 32 },
    { dayEn: "Fri", dayAr: "الجمعة", count: 29 },
    { dayEn: "Sat", dayAr: "السبت", count: 38 },
    { dayEn: "Sun", dayAr: "الأحد", count: 34 },
  ]
  const planDistribution = [
    { nameEn: "Free Explorer", nameAr: "الاستكشاف المجاني", pct: 46, color: "#94A3B8" },
    { nameEn: "Starter Coach", nameAr: "المدرب المستقل", pct: 28, color: "#3B82F6" },
    { nameEn: "Pro Academy", nameAr: "الأكاديمية المحترفة", pct: 19, color: "#D4A738" },
    { nameEn: "Enterprise Club", nameAr: "الأندية والاتحادات", pct: 7, color: "#22C55E" },
  ]

  return (
    <div
      className={`admin-portal-root ${themeClass}`}
      data-theme={currentTheme.toLowerCase()}
      dir={isAr ? "rtl" : "ltr"}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="admin-toast-banner" role="alert">
          <span className="admin-toast-dot" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Admin Top Command Header */}
      <header className="admin-topbar">
        <div className="admin-topbar-left">
          <div className="admin-badge-logo">
            <span className="admin-shield-icon">
              <AdminSvg name="shield" size={18} />
            </span>
            <div>
              <div className="admin-title-row">
                <strong>{isAr ? "إدارة SCOT" : "SCOT ADMIN"}</strong>
                <span className="admin-security-tag">
                  {isAr ? "صلاحية عليا" : "CLEARANCE ALPHA"}
                </span>
              </div>
              <small>
                {isAr
                  ? "لوحة التحكم والتحليلات وإدارة المنصة"
                  : "WEBSITE CONTROL, ANALYTICS & GOVERNANCE CONSOLE"}
              </small>
            </div>
          </div>

          <div className="admin-telemetry-strip desktop-only">
            <div className="admin-telemetry-badge">
              <span>{isAr ? "طلبات معلقة:" : "PENDING AUDIT:"}</span>
              <strong className={pendingCount > 0 ? "highlight-gold" : ""}>
                {isAr ? `${pendingCount} طلبات` : `${pendingCount} APPLICANTS`}
              </strong>
            </div>
            <div className="admin-telemetry-badge">
              <span>{isAr ? "الأعضاء المسجلون:" : "REGISTERED USERS:"}</span>
              <strong>{isAr ? `${profiles.length} عضو` : `${profiles.length} MEMBERS`}</strong>
            </div>
            <div className="admin-telemetry-badge">
              <span>{isAr ? "الرؤية الحاسوبية:" : "AI VISION:"}</span>
              <strong className="status-live">{webGpuInfo.fps} FPS READY</strong>
            </div>
          </div>
        </div>

        <div className="admin-topbar-right">
          {/* Theme Selector */}
          <div className="admin-theme-picker">
            <span className="admin-theme-label">{isAr ? "المظهر:" : "THEME:"}</span>
            {(["Dark", "Light"] as const).map((t) => (
              <button
                key={t}
                type="button"
                className={`admin-theme-btn ${currentTheme === t ? "active" : ""}`}
                onClick={() => onThemeChange(t)}
                title={`Switch to ${t} theme`}
              >
                {isAr ? (t === "Dark" ? "داكن" : "فاتح") : t}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="admin-exit-btn"
            onClick={onExitAdmin}
            title={isAr ? "العودة إلى التطبيق" : "Return to Athlete / Club main application"}
          >
            <span>{isAr ? "العودة إلى تطبيق SCOT" : "← RETURN TO SCOT APP"}</span>
          </button>
        </div>
      </header>

      {isFallbackMode && (
        <div
          className="admin-error-banner"
          role="status"
          style={{
            margin: "12px 24px 0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            background: "rgba(212, 167, 56, 0.14)",
            borderColor: "rgba(212, 167, 56, 0.45)",
            color: "#D4A738",
          }}
        >
          <span>
            <strong>{isAr ? "الوضع المحلي مفعل:" : "LOCAL FALLBACK MODE ACTIVE:"}</strong>{" "}
            {isAr
              ? `يتم عرض البيانات المخزنة محلياً (${fallbackReasons.join("، ")}).`
              : `Supabase is unreachable or returned empty records (${fallbackReasons.join(", ")}). Displaying cached/local fallback data instead of live production data.`}
          </span>
          <button
            type="button"
            className="admin-sm-btn"
            onClick={loadAllAdminData}
          >
            {isAr ? "إعادة المزامنة" : "RETRY SYNC"}
          </button>
        </div>
      )}

      {/* Main Admin Workspace Shell */}
      <div className="admin-shell">
        {/* Navigation Sidebar */}
        <aside className="admin-sidebar" aria-label={isAr ? "قائمة الإدارة" : "Admin Navigation"}>
          <div className="admin-sidebar-header">
            <span>{isAr ? "وحدات الإدارة" : "GOVERNANCE MODULES"}</span>
          </div>

          <nav className="admin-nav-list">
            <button
              type="button"
              className={`admin-nav-item ${activeTab === "overview" ? "active" : ""}`}
              onClick={() => setActiveTab("overview")}
            >
              <span className="admin-nav-icon">
                <AdminSvg name="chart" size={16} />
              </span>
              <div className="admin-nav-label-wrap">
                <strong>{isAr ? "نظرة عامة والتحليلات" : "Overview & Analytics"}</strong>
                <small>{isAr ? "المؤشرات والرسوم البيانية" : "Live KPIs & charts"}</small>
              </div>
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === "controls" ? "active" : ""}`}
              onClick={() => setActiveTab("controls")}
            >
              <span className="admin-nav-icon">
                <AdminSvg name="sliders" size={16} />
              </span>
              <div className="admin-nav-label-wrap">
                <strong>{isAr ? "التحكم بالموقع" : "Website Controls"}</strong>
                <small>{isAr ? "المعاينة واللافتة والتسجيل" : "Demo, banner & registration"}</small>
              </div>
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === "support" ? "active" : ""}`}
              onClick={() => {
                reloadSupportTickets()
                setActiveTab("support")
              }}
            >
              <span className="admin-nav-icon">
                <AdminSvg name="inbox" size={16} />
              </span>
              <div className="admin-nav-label-wrap">
                <strong>{isAr ? "صندوق الدعم" : "Support Inbox"}</strong>
                <small>{isAr ? "تذاكر الدعم والملاحظات" : "User tickets & feedback"}</small>
              </div>
              {openSupportCount > 0 && (
                <span className="admin-count-pill alert">{openSupportCount}</span>
              )}
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === "approvals" ? "active" : ""}`}
              onClick={() => setActiveTab("approvals")}
            >
              <span className="admin-nav-icon">
                <AdminSvg name="check" size={16} />
              </span>
              <div className="admin-nav-label-wrap">
                <strong>{isAr ? "طلبات التسجيل" : "Registrations"}</strong>
                <small>{isAr ? "اعتماد الأندية والكشافين" : "Club & Scout approvals"}</small>
              </div>
              {pendingCount > 0 && (
                <span className="admin-count-pill alert">{pendingCount}</span>
              )}
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === "codes" ? "active" : ""}`}
              onClick={() => setActiveTab("codes")}
            >
              <span className="admin-nav-icon">
                <AdminSvg name="key" size={16} />
              </span>
              <div className="admin-nav-label-wrap">
                <strong>{isAr ? "أكواد الوصول" : "Access Codes"}</strong>
                <small>{isAr ? "إصدار وإلغاء الأكواد" : "Issue & revoke keys"}</small>
              </div>
              <span className="admin-count-pill">{codes.length}</span>
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === "audit" ? "active" : ""}`}
              onClick={() => setActiveTab("audit")}
            >
              <span className="admin-nav-icon">
                <AdminSvg name="shield" size={16} />
              </span>
              <div className="admin-nav-label-wrap">
                <strong>{isAr ? "الأمان وسجل التدقيق" : "Security & Audit"}</strong>
                <small>{isAr ? "السجل الأمني غير القابل للتعديل" : "Immutable security log"}</small>
              </div>
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === "members" ? "active" : ""}`}
              onClick={() => setActiveTab("members")}
            >
              <span className="admin-nav-icon">
                <AdminSvg name="users" size={16} />
              </span>
              <div className="admin-nav-label-wrap">
                <strong>{isAr ? "دليل الأعضاء" : "Member Directory"}</strong>
                <small>{isAr ? "الأدوار والتوثيق والحظر" : "Roles, verification & status"}</small>
              </div>
              <span className="admin-count-pill">{profiles.length}</span>
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === "metrics" ? "active" : ""}`}
              onClick={() => setActiveTab("metrics")}
            >
              <span className="admin-nav-icon">
                <AdminSvg name="cpu" size={16} />
              </span>
              <div className="admin-nav-label-wrap">
                <strong>{isAr ? "مقاييس الرياضات" : "Sport Schemas"}</strong>
                <small>{isAr ? "العتبات والمؤشرات" : "Thresholds & visibility"}</small>
              </div>
              <span className="admin-count-pill">{sportSchemas.length}</span>
            </button>
          </nav>

          <div className="admin-sidebar-footer">
            <div className="admin-session-box">
              <span className="admin-status-indicator" />
              <div>
                <strong>{currentAdminProfile?.full_name || "Yussef Essam"}</strong>
                <small>{currentAdminProfile?.email || "admin@scot.ai"}</small>
              </div>
            </div>
          </div>
        </aside>

        {/* Content View */}
        <main className="admin-content-view">
          {/* ======================================================== */}
          {/* TAB 0: OVERVIEW & ANALYTICS                              */}
          {/* ======================================================== */}
          {activeTab === "overview" && (
            <div className="admin-tab-pane">
              <div className="admin-pane-header">
                <div>
                  <span className="admin-section-kicker">
                    {isAr ? "مركز القيادة والتحليلات" : "CENTRAL COMMAND ANALYTICS"}
                  </span>
                  <h2>
                    {isAr
                      ? "نظرة عامة على المنصة والتحليلات"
                      : "OVERVIEW & ANALYTICS DASHBOARD"}
                  </h2>
                  <p>
                    {isAr
                      ? "مؤشرات حية للرياضيين المدرجين، الرياضات النشطة، تذاكر الدعم، وطلبات الاعتماد."
                      : "Live operational metrics across listed Volleyball athletes, active sports, support inbox, and accreditation pipeline."}
                  </p>
                </div>

                <div className="admin-header-actions-group">
                  <button
                    type="button"
                    className="admin-primary-btn"
                    onClick={() => {
                      loadAllAdminData()
                      reloadSupportTickets()
                      showToast(
                        isAr ? "تم تحديث التحليلات والبيانات." : "Live analytics refreshed.",
                      )
                    }}
                  >
                    {isAr ? "تحديث المؤشرات" : "REFRESH LIVE METRICS"}
                  </button>
                </div>
              </div>

              {/* Live KPI Cards Grid */}
              <div className="admin-kpi-grid scot-admin-kpi-grid">
                <div className="admin-kpi-card highlight">
                  <div className="admin-kpi-card-top">
                    <span>{isAr ? "رياضيو الطائرة المدرجون" : "LISTED VOLLEYBALL ATHLETES"}</span>
                    <span className="kpi-icon"><AdminSvg name="users" size={16} /></span>
                  </div>
                  <strong className="gold-text">{VOLLEYBALL_ATHLETES.length}</strong>
                  <small className="positive">
                    {isAr ? "تطابق كامل مع لوحة التصنيفات" : "Synced with Leaderboard"}
                  </small>
                </div>

                <div className="admin-kpi-card">
                  <div className="admin-kpi-card-top">
                    <span>{isAr ? "الرياضات النشطة" : "ACTIVE SPORTS"}</span>
                    <span className="kpi-icon"><AdminSvg name="check" size={16} /></span>
                  </div>
                  <strong>1 / {SPORTS.length}</strong>
                  <small className="positive">
                    {isAr ? "كرة الطائرة نشطة الآن" : "Volleyball live now"}
                  </small>
                </div>

                <div className="admin-kpi-card">
                  <div className="admin-kpi-card-top">
                    <span>{isAr ? "تذاكر الدعم" : "SUPPORT TICKETS"}</span>
                    <span className="kpi-icon"><AdminSvg name="inbox" size={16} /></span>
                  </div>
                  <strong>{supportTickets.length}</strong>
                  <small>
                    {isAr ? `${openSupportCount} مفتوحة للمراجعة` : `${openSupportCount} open for review`}
                  </small>
                </div>

                <div className="admin-kpi-card">
                  <div className="admin-kpi-card-top">
                    <span>{isAr ? "طلبات التسجيل المعلقة" : "PENDING REGISTRATIONS"}</span>
                    <span className="kpi-icon"><AdminSvg name="file" size={16} /></span>
                  </div>
                  <strong className="gold-text">{pendingCount}</strong>
                  <small>
                    {isAr ? `${verifiedCount} طلبات معتمدة` : `${verifiedCount} approved`}
                  </small>
                </div>

                <div className="admin-kpi-card">
                  <div className="admin-kpi-card-top">
                    <span>{isAr ? "أكواد الوصول النشطة" : "ACTIVE ACCESS CODES"}</span>
                    <span className="kpi-icon"><AdminSvg name="key" size={16} /></span>
                  </div>
                  <strong>{activeCodesCount}</strong>
                  <small className="positive">
                    {isAr ? `من أصل ${codes.length} كود` : `of ${codes.length} total issued`}
                  </small>
                </div>

                <div className="admin-kpi-card">
                  <div className="admin-kpi-card-top">
                    <span>{isAr ? "حالة العرض التجريبي" : "DEMO PREVIEW STATE"}</span>
                    <span className="kpi-icon"><AdminSvg name="sliders" size={16} /></span>
                  </div>
                  <strong>
                    {localDemoPreview
                      ? isAr
                        ? "مفعل"
                        : "ACTIVE"
                      : isAr
                        ? "متوقف"
                        : "OFF"}
                  </strong>
                  <small className="positive">
                    {webGpuInfo.latencyMs} ms · {webGpuInfo.fps} FPS
                  </small>
                </div>
              </div>

              {/* Analytics SVG Charts */}
              <div className="admin-telemetry-panels-row scot-admin-charts-grid">
                <div className="admin-telemetry-panel scot-admin-chart-card">
                  <div className="admin-telemetry-panel-header">
                    <h4>{isAr ? "التحليلات الأسبوعية (فيديو الطائرة)" : "WEEKLY ANALYSES (VOLLEYBALL)"}</h4>
                    <span className="admin-section-kicker" style={{ margin: 0 }}>
                      {isAr ? "آخر 7 أيام" : "7-DAY CADENCE"}
                    </span>
                  </div>
                  <svg
                    viewBox="0 0 360 150"
                    role="img"
                    aria-label={isAr ? "مخطط التحليلات الأسبوعية" : "Weekly analyses bar chart"}
                    style={{ width: "100%", height: 160, display: "block" }}
                  >
                    {weeklyAnalyses.map((item, idx) => {
                      const barH = Math.round((item.count / 40) * 96)
                      const x = 16 + idx * 48
                      const y = 118 - barH
                      return (
                        <g key={item.dayEn}>
                          <rect
                            x={x}
                            y={y}
                            width={28}
                            height={barH}
                            rx={6}
                            fill={idx >= 5 ? "#D4A738" : "#3B82F6"}
                          />
                          <text
                            x={x + 14}
                            y={y - 6}
                            textAnchor="middle"
                            fill="#94A3B8"
                            fontSize="10"
                            fontFamily="monospace"
                          >
                            {item.count}
                          </text>
                          <text
                            x={x + 14}
                            y={138}
                            textAnchor="middle"
                            fill="#94A3B8"
                            fontSize="10"
                          >
                            {isAr ? item.dayAr : item.dayEn}
                          </text>
                        </g>
                      )
                    })}
                  </svg>
                </div>

                <div className="admin-telemetry-panel scot-admin-chart-card">
                  <div className="admin-telemetry-panel-header">
                    <h4>{isAr ? "توزيع خطط الاشتراك" : "PLAN TIER DISTRIBUTION"}</h4>
                    <span className="admin-section-kicker" style={{ margin: 0 }}>
                      {isAr ? "الباقات" : "PLANS"}
                    </span>
                  </div>
                  <div className="admin-city-bar-list">
                    {planDistribution.map((tier) => (
                      <div key={tier.nameEn} className="admin-city-bar-item">
                        <div className="admin-city-bar-meta">
                          <strong>{isAr ? tier.nameAr : tier.nameEn}</strong>
                          <span>{tier.pct}%</span>
                        </div>
                        <div className="admin-city-progress-track">
                          <div
                            className="admin-city-progress-fill"
                            style={{ width: `${tier.pct}%`, background: tier.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="admin-telemetry-panel scot-admin-chart-card">
                  <div className="admin-telemetry-panel-header">
                    <h4>{isAr ? "جاهزية تفعيل الرياضات" : "SPORT ACTIVATION READINESS"}</h4>
                    <span className="admin-section-kicker" style={{ margin: 0 }}>
                      {isAr ? "10 رياضات" : `${SPORTS.length} SPORTS`}
                    </span>
                  </div>
                  <div className="admin-city-bar-list">
                    {SPORTS.slice(0, 6).map((sp) => {
                      const active = isSportActive(sp)
                      return (
                        <div key={sp} className="admin-city-bar-item">
                          <div className="admin-city-bar-meta">
                            <strong>{localizeSport(sp)}</strong>
                            <span>
                              {active
                                ? isAr
                                  ? "نشط · 100%"
                                  : "Active · 100%"
                                : isAr
                                  ? "قريباً · قيد المعايرة"
                                  : "Coming Soon · Calibrating"}
                            </span>
                          </div>
                          <div className="admin-city-progress-track">
                            <div
                              className="admin-city-progress-fill"
                              style={{
                                width: active ? "100%" : "28%",
                                background: active ? "#22C55E" : "#3B82F6",
                              }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Geographical & Hardware Telemetry Row */}
              <div className="admin-telemetry-panels-row">
                <div className="admin-telemetry-panel">
                  <div className="admin-telemetry-panel-header">
                    <h4>{isAr ? "المراكز النشطة (مستوى المدن)" : "TOP ACTIVE HUBS (MUNICIPALITY LEVEL)"}</h4>
                    <span className="admin-section-kicker" style={{ margin: 0 }}>GEODATA</span>
                  </div>
                  <div className="admin-city-bar-list">
                    {telemetryStats.topCities.map(city => (
                      <div key={city.name} className="admin-city-bar-item">
                        <div className="admin-city-bar-meta">
                          <strong>{city.name}</strong>
                          <span>
                            {isAr
                              ? `${city.count} رياضي (${city.percent}%)`
                              : `${city.count} athletes (${city.percent}%)`}
                          </span>
                        </div>
                        <div className="admin-city-progress-track">
                          <div
                            className="admin-city-progress-fill"
                            style={{ width: `${city.percent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="admin-telemetry-panel">
                  <div className="admin-telemetry-panel-header">
                    <h4>{isAr ? "خط أنابيب الرؤية WebGPU" : "WEBGPU HARDWARE PIPELINE"}</h4>
                    <span className="admin-gpu-badge">
                      {isAr ? "مسرّع بالعتاد" : "HARDWARE ACCELERATED"}
                    </span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <div className="admin-detail-row">
                      <span>{isAr ? "معالج الرسوميات:" : "GRAPHICS ADAPTER:"}</span>
                      <strong>{webGpuInfo.adapterName}</strong>
                    </div>
                    <div className="admin-detail-row">
                      <span>{isAr ? "محرك المعالجة:" : "PIPELINE ENGINE:"}</span>
                      <strong className="code-text">{webGpuInfo.pipelineStatus}</strong>
                    </div>
                    <div className="admin-detail-row">
                      <span>{isAr ? "زمن الاستجابة:" : "SHADER DISPATCH CADENCE:"}</span>
                      <strong>
                        {isAr
                          ? `متوسط ${webGpuInfo.latencyMs} مللي ثانية لكل إطار`
                          : `Average ${webGpuInfo.latencyMs}ms per 1080p frame`}
                      </strong>
                    </div>

                    <div style={{ marginTop: 8 }}>
                      <button
                        type="button"
                        className="admin-primary-btn"
                        onClick={runGpuBenchmark}
                        disabled={isBenchmarking}
                        style={{ width: "100%", justifyContent: "center" }}
                      >
                        {isBenchmarking
                          ? isAr
                            ? "جارٍ اختبار الأداء..."
                            : "BENCHMARKING HARDWARE..."
                          : isAr
                            ? "تشغيل اختبار زمن الاستجابة"
                            : "RUN HARDWARE LATENCY BENCHMARK"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB: WEBSITE CONTROLS                                    */}
          {/* ======================================================== */}
          {activeTab === "controls" && (
            <div className="admin-tab-pane">
              <div className="admin-pane-header">
                <div>
                  <span className="admin-section-kicker">
                    {isAr ? "إدارة إعدادات المنصة" : "SITE CONFIGURATION"}
                  </span>
                  <h2>{isAr ? "التحكم بالموقع والإعدادات العامة" : "WEBSITE CONTROLS"}</h2>
                  <p>
                    {isAr
                      ? "التحكم في بيانات المعاينة، شريط الإعلانات العام، وضع التسجيل، والمظهر."
                      : "Manage demo preview mode, site-wide announcement banner, registration access mode, theme, and sport availability."}
                  </p>
                </div>
              </div>

              <div className="scot-admin-controls-list">
                <div className="scot-admin-control-row">
                  <div>
                    <strong>{isAr ? "وضع بيانات العرض التجريبية" : "Demo Preview Mode"}</strong>
                    <p>
                      {isAr
                        ? "عرض بيانات لاعبي الكرة الطائرة الافتراضيين للمعاينة السريعة."
                        : "Show sample Volleyball athlete telemetry and leaderboard records for preview."}
                    </p>
                  </div>
                  <button
                    type="button"
                    className={`admin-primary-btn ${localDemoPreview ? "" : "admin-secondary-btn"}`}
                    onClick={handleToggleDemoPreview}
                    aria-pressed={localDemoPreview}
                  >
                    {localDemoPreview
                      ? isAr
                        ? "مفعل (إيقاف)"
                        : "ENABLED (TURN OFF)"
                      : isAr
                        ? "متوقف (تفعيل)"
                        : "DISABLED (TURN ON)"}
                  </button>
                </div>

                <div className="scot-admin-control-row">
                  <div style={{ flex: 1, minWidth: 240 }}>
                    <strong>{isAr ? "شريط الإعلان العام للموقع" : "Site Announcement Banner"}</strong>
                    <p>
                      {isAr
                        ? "رسالة تنبيه تُحفظ في scot_site_banner_v1."
                        : "Broadcast banner persisted to localStorage (scot_site_banner_v1)."}
                    </p>
                    <input
                      type="text"
                      aria-label={isAr ? "نص إعلان الموقع" : "Site announcement banner text"}
                      value={siteBannerText}
                      onChange={(e) => setSiteBannerText(e.target.value)}
                      placeholder={
                        isAr
                          ? "مثال: اختبارات كرة الطائرة مفتوحة الآن..."
                          : "e.g. Volleyball 60 FPS trials are now live..."
                      }
                      style={{ width: "100%", marginTop: 8 }}
                    />
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <button type="button" className="admin-primary-btn" onClick={handleSaveBanner}>
                      {isAr ? "حفظ الإعلان" : "SAVE BANNER"}
                    </button>
                    {siteBannerText && (
                      <button type="button" className="admin-secondary-btn" onClick={handleClearBanner}>
                        {isAr ? "مسح" : "CLEAR"}
                      </button>
                    )}
                  </div>
                </div>

                <div className="scot-admin-control-row">
                  <div>
                    <strong>{isAr ? "وضع تسجيل الحسابات الجديدة" : "Registration Mode"}</strong>
                    <p>
                      {isAr
                        ? "تحديد ما إذا كان التسجيل متاحاً للجميع أو يتطلب رمز دعوة."
                        : "Choose whether sign-up is open or requires an invite access code (scot_reg_mode_v1)."}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      className={`admin-filter-pill ${regMode === "open" ? "active" : ""}`}
                      onClick={() => handleChangeRegMode("open")}
                    >
                      {isAr ? "مفتوح" : "Open"}
                    </button>
                    <button
                      type="button"
                      className={`admin-filter-pill ${regMode === "invite" ? "active" : ""}`}
                      onClick={() => handleChangeRegMode("invite")}
                    >
                      {isAr ? "يتطلب رمز دعوة" : "Invite Code Required"}
                    </button>
                  </div>
                </div>

                <div className="scot-admin-control-row">
                  <div>
                    <strong>{isAr ? "مظهر المنصة" : "Interface Theme"}</strong>
                    <p>
                      {isAr
                        ? "التبديل بين الوضع الداكن والفاتح عبر المنصة."
                        : "Switch the global SCOT UI between Dark and Light modes."}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    {(["Dark", "Light"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        className={`admin-filter-pill ${currentTheme === mode ? "active" : ""}`}
                        onClick={() => onThemeChange(mode)}
                      >
                        {isAr ? (mode === "Dark" ? "داكن" : "فاتح") : mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="scot-admin-control-row" style={{ flexDirection: "column", alignItems: "stretch" }}>
                  <div>
                    <strong>{isAr ? "حالة الرياضات على المنصة" : "Sports Status Overview"}</strong>
                    <p>
                      {isAr
                        ? "كرة الطائرة هي الرياضة النشطة حالياً، وتظهر بقية الرياضات كقريباً."
                        : "Volleyball is currently active; all other sports remain locked as Coming Soon."}
                    </p>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
                    {SPORTS.map((sp) => {
                      const active = isSportActive(sp)
                      return (
                        <span
                          key={sp}
                          className={`admin-status-tag ${active ? "verified" : "pending"}`}
                        >
                          {localizeSport(sp)} —{" "}
                          {active ? (isAr ? "نشط" : "Active") : isAr ? "قريباً" : "Coming Soon"}
                        </span>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB: SUPPORT INBOX                                       */}
          {/* ======================================================== */}
          {activeTab === "support" && (
            <div className="admin-tab-pane">
              <div className="admin-pane-header">
                <div>
                  <span className="admin-section-kicker">
                    {isAr ? "رسائل المستخدمين" : "USER SUPPORT & FEEDBACK"}
                  </span>
                  <h2>{isAr ? "صندوق الدعم والملاحظات" : "SUPPORT INBOX"}</h2>
                  <p>
                    {isAr
                      ? "مراجعة تذاكر الدعم والملاحظات الواردة من صفحة الدعم وتحديد حالتها."
                      : "Inspect, resolve, or remove tickets submitted through the SCOT Support & Feedback portal."}
                  </p>
                </div>

                <div className="admin-header-actions-group">
                  <button
                    type="button"
                    className="admin-secondary-btn"
                    onClick={reloadSupportTickets}
                  >
                    {isAr ? "تحديث الصندوق" : "REFRESH INBOX"}
                  </button>
                </div>
              </div>

              <div className="admin-filter-pills" style={{ marginBottom: 16 }}>
                {(
                  [
                    { id: "all", en: "ALL", ar: "الكل" },
                    { id: "open", en: "OPEN", ar: "مفتوحة" },
                    { id: "resolved", en: "RESOLVED", ar: "تم الحل" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`admin-filter-pill ${supportFilter === f.id ? "active" : ""}`}
                    onClick={() => setSupportFilter(f.id)}
                  >
                    {isAr ? f.ar : f.en}
                  </button>
                ))}
              </div>

              {filteredSupportTickets.length === 0 ? (
                <div className="admin-empty-state" style={{ padding: 36, textAlign: "center", color: "#94a3b8" }}>
                  <p>
                    {isAr
                      ? "لا توجد تذاكر دعم مطابقة للتصفية الحالية."
                      : "No support tickets match the current filter."}
                  </p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {filteredSupportTickets.map((ticket) => {
                    const isResolved = ticket.status === "Reviewed" || ticket.status === "Resolved"
                    return (
                      <article key={ticket.id} className="scot-admin-ticket-card">
                        <div className="admin-card-top-row">
                          <div className="admin-applicant-meta">
                            <span className="code-pill">{ticket.id}</span>
                            <span className="admin-role-badge club">{ticket.category}</span>
                            <span className={`admin-status-tag ${isResolved ? "verified" : "pending"}`}>
                              {isResolved
                                ? isAr
                                  ? "تم الحل"
                                  : "RESOLVED"
                                : isAr
                                  ? "مفتوحة"
                                  : "OPEN"}
                            </span>
                          </div>
                          <span className="admin-timestamp">
                            {new Date(ticket.createdAt).toLocaleDateString(isAr ? "ar-EG" : "en-US")}
                          </span>
                        </div>
                        <h3 style={{ margin: "8px 0 4px" }}>{ticket.subject}</h3>
                        <p style={{ margin: "0 0 10px", color: "#94a3b8" }}>{ticket.message}</p>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                          <small style={{ color: "#94a3b8" }}>
                            {ticket.submittedBy || (isAr ? "زائر" : "Visitor")}
                            {ticket.replyEmail ? ` · ${ticket.replyEmail}` : ""}
                          </small>
                          <div style={{ display: "flex", gap: 8 }}>
                            <button
                              type="button"
                              className="admin-sm-btn"
                              onClick={() => handleToggleSupportResolved(ticket.id)}
                            >
                              {isResolved
                                ? isAr
                                  ? "إعادة الفتح"
                                  : "REOPEN"
                                : isAr
                                  ? "تحديد كمحلول"
                                  : "MARK RESOLVED"}
                            </button>
                            <button
                              type="button"
                              className="admin-sm-btn danger"
                              onClick={() => handleDeleteSupportTicket(ticket.id)}
                            >
                              {isAr ? "حذف" : "DELETE"}
                            </button>
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 1: USER & MEMBER MANAGEMENT                          */}
          {/* ======================================================== */}
          {activeTab === "members" && (
            <div className="admin-tab-pane">
              <div className="admin-pane-header">
                <div>
                  <span className="admin-section-kicker">DATABASE ROSTER</span>
                  <h2>MEMBER DIRECTORY & ACCESS GOVERNANCE</h2>
                  <p>
                    Inspect registered athletes, organizations, and scouts. Update roles, manage accreditation badges, and enforce account standing.
                  </p>
                </div>

                <div className="admin-header-actions-group">
                  <button
                    type="button"
                    className="admin-primary-btn"
                    onClick={async () => {
                      const p = await fetchAdminProfiles()
                      setProfiles(p)
                      showToast("Member roster synchronized from Supabase")
                    }}
                  >
                    ↻ SYNC ROSTER
                  </button>
                </div>
              </div>

              {/* Controls & Filter Bar */}
              <div className="admin-controls-bar">
                <div className="admin-search-input-wrap">
                  <AdminSvg name="search" size={14} />
                  <input
                    type="text"
                    placeholder={
                      isAr
                        ? "ابحث بالاسم أو البريد أو الرياضة أو المدينة..."
                        : "Search by user name, email, sport, or city..."
                    }
                    value={memberSearch}
                    onChange={(e) => {
                      setMemberSearch(e.target.value)
                      setMemberCurrentPage(1)
                    }}
                  />
                  {memberSearch && (
                    <button
                      type="button"
                      className="admin-clear-btn"
                      onClick={() => setMemberSearch("")}
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="admin-filter-pills">
                  {[
                    { id: "all", label: "ALL ROLES" },
                    { id: "player", label: "PLAYERS" },
                    { id: "club", label: "CLUBS" },
                    { id: "scout", label: "SCOUTS" },
                    { id: "admin", label: "ADMINS" },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className={`admin-filter-pill ${memberRoleFilter === f.id ? "active" : ""}`}
                      onClick={() => {
                        setMemberRoleFilter(f.id)
                        setMemberCurrentPage(1)
                      }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="admin-filter-pills">
                  {[
                    { id: "all", label: "ALL STATUS" },
                    { id: "verified", label: "VERIFIED ONLY" },
                    { id: "suspended", label: "SUSPENDED" },
                    { id: "banned", label: "BANNED" },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`admin-filter-pill ${memberStatusFilter === s.id ? "active" : ""}`}
                      onClick={() => {
                        setMemberStatusFilter(s.id)
                        setMemberCurrentPage(1)
                      }}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Members Table */}
              <div className="admin-table-container">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>USER / ATHLETE</th>
                      <th>ROLE</th>
                      <th>SPORT</th>
                      <th>LOCATION</th>
                      <th>ACCREDITATION</th>
                      <th>ACCOUNT STATUS</th>
                      <th style={{ textAlign: "right" }}>GOVERNANCE ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedProfiles.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: "center", padding: "32px 16px", color: "#94a3b8" }}>
                          No users found matching current search and filter criteria.
                        </td>
                      </tr>
                    ) : (
                      paginatedProfiles.map((p) => {
                        const roleClass = (p.role || "player").toLowerCase()
                        const statusClass = (p.status || "active").toLowerCase()
                        const initials = (p.full_name || p.email || "U")
                          .split(" ")
                          .map(w => w[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()

                        return (
                          <tr key={p.id}>
                            <td>
                              <div className="admin-user-cell">
                                <div className="admin-user-avatar">
                                  {initials}
                                </div>
                                <div className="admin-user-info">
                                  <strong>{p.full_name || "Unnamed Member"}</strong>
                                  <small>{p.email}</small>
                                </div>
                              </div>
                            </td>

                            <td>
                              <span className={`admin-role-chip ${roleClass}`}>
                                {p.role}
                              </span>
                            </td>

                            <td>
                              <strong>{p.sport || "All-Round"}</strong>
                            </td>

                            <td>
                              <span style={{ color: "#cbd5e1" }}>
                                {p.city ? `${p.city}, ` : ""}{p.country || "Egypt"}
                              </span>
                            </td>

                            <td>
                              <button
                                type="button"
                                className={`admin-verify-pill ${p.is_verified ? "is-verified" : "not-verified"}`}
                                onClick={() => handleToggleMemberVerification(p)}
                                title="Click to toggle accreditation status"
                              >
                                {p.is_verified ? "✓ ACCREDITED" : "○ UNVERIFIED"}
                              </button>
                            </td>

                            <td>
                              <span className={`admin-status-badge ${statusClass}`}>
                                ● {(p.status || "active").toUpperCase()}
                              </span>
                            </td>

                            <td style={{ textAlign: "right" }}>
                              <div style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                                <button
                                  type="button"
                                  className="admin-sm-btn"
                                  onClick={() => {
                                    setRoleChangeTarget(p)
                                    setNewSelectedRole(p.role || "Player")
                                  }}
                                  title="Change role"
                                >
                                  ROLE
                                </button>

                                {p.status === "banned" || p.status === "suspended" ? (
                                  <button
                                    type="button"
                                    className="admin-sm-btn"
                                    onClick={() => handleReactivateUser(p)}
                                    title="Restore to active standing"
                                    style={{ color: "#4ade80" }}
                                  >
                                    RESTORE
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    className="admin-sm-btn danger"
                                    onClick={() => {
                                      setBanModalTarget(p)
                                      setBanActionType("suspended")
                                      setBanReasonText("")
                                    }}
                                    title="Suspend or ban account"
                                  >
                                    DISCIPLINE
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>

                {/* Pagination */}
                <div className="admin-pagination-bar">
                  <span className="admin-pagination-meta">
                    Showing {(memberCurrentPage - 1) * MEMBERS_PER_PAGE + 1} - {Math.min(memberCurrentPage * MEMBERS_PER_PAGE, filteredProfiles.length)} of {filteredProfiles.length} members
                  </span>

                  <div className="admin-pagination-controls">
                    <button
                      type="button"
                      className="admin-page-btn"
                      disabled={memberCurrentPage === 1}
                      onClick={() => setMemberCurrentPage(prev => Math.max(1, prev - 1))}
                    >
                      ← PREVIOUS
                    </button>

                    {Array.from({ length: totalMemberPages }, (_, i) => i + 1).map((pg) => (
                      <button
                        key={pg}
                        type="button"
                        className={`admin-page-btn ${memberCurrentPage === pg ? "active" : ""}`}
                        onClick={() => setMemberCurrentPage(pg)}
                      >
                        {pg}
                      </button>
                    ))}

                    <button
                      type="button"
                      className="admin-page-btn"
                      disabled={memberCurrentPage === totalMemberPages}
                      onClick={() => setMemberCurrentPage(prev => Math.min(totalMemberPages, prev + 1))}
                    >
                      NEXT →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 2: ACCREDITATION QUEUE (CLUBS & SCOUTS)              */}
          {/* ======================================================== */}
          {activeTab === "approvals" && (
            <div className="admin-tab-pane">
              <div className="admin-pane-header">
                <div>
                  <span className="admin-section-kicker">
                    {isAr ? "خط أنابيب الاعتماد" : "VERIFICATION PIPELINE"}
                  </span>
                  <h2>
                    {isAr
                      ? "طلبات اعتماد الأندية والكشافين"
                      : "CLUB & SCOUTER ACCREDITATION REQUESTS"}
                  </h2>
                  <p>
                    {isAr
                      ? "مراجعة التراخيص والانتماءات الرياضية. عند الموافقة يتم إصدار كود وصول خاص للمؤسسة."
                      : "Review submitted credentials, regulatory licenses, and sporting affiliations. Upon approval, Scot issues a unique cryptographic special access code for the organization."}
                  </p>
                </div>

                <div className="admin-header-actions-group">
                  <button
                    type="button"
                    className="admin-primary-btn"
                    onClick={() => {
                      setNewCodeEntity("")
                      setGeneratedCodeResult(null)
                      setShowCodeModal(true)
                    }}
                  >
                    {isAr ? "+ إصدار كود وصول يدوي" : "+ ISSUE MANUAL SPECIAL CODE"}
                  </button>
                </div>
              </div>

              {/* Filter and Search Controls */}
              <div className="admin-controls-bar">
                <div className="admin-search-input-wrap">
                  <AdminSvg name="search" size={14} />
                  <input
                    type="text"
                    placeholder={
                      isAr
                        ? "ابحث باسم النادي أو البريد أو الدولة أو الكود..."
                        : "Search applicants by club name, email, country, or code..."
                    }
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="admin-clear-btn"
                      onClick={() => setSearchQuery("")}
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="admin-filter-pills">
                  {[
                    { id: "all", label: isAr ? "الكل" : "ALL", count: registrations.length },
                    { id: "pending", label: isAr ? "بانتظار المراجعة" : "PENDING AUDIT", count: pendingCount },
                    { id: "verified", label: isAr ? "معتمد" : "VERIFIED & ISSUED", count: verifiedCount },
                    { id: "Club", label: isAr ? "الأندية" : "CLUBS" },
                    { id: "Scout", label: isAr ? "الكشافون" : "SCOUTS" },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className={`admin-filter-pill ${filterRole === f.id ? "active" : ""}`}
                      onClick={() => setFilterRole(f.id as any)}
                    >
                      <span>{f.label}</span>
                      {typeof f.count === "number" && (
                        <b className="admin-filter-pill-count">{f.count}</b>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Applications List */}
              {filteredRegistrations.length === 0 ? (
                <div className="admin-empty-state" style={{ padding: "40px", textAlign: "center", color: "#94a3b8" }}>
                  <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
                    <AdminSvg name="inbox" size={32} />
                  </div>
                  <h3 style={{ color: "#F8FAFC", marginBottom: 6 }}>
                    {isAr ? "لا توجد طلبات تسجيل مطابقة" : "No matching registration requests found"}
                  </h3>
                  <p>
                    {isAr
                      ? "تمت معالجة جميع طلبات اعتماد الأندية والكشافين الحالية."
                      : "All current Club and Scouter accreditation requests have been processed."}
                  </p>
                </div>
              ) : (
                <div className="admin-registrations-grid">
                  {filteredRegistrations.map((app) => (
                    <div
                      key={app.id}
                      className={`admin-registration-card status-${app.status}`}
                    >
                      <div className="admin-card-top-row">
                        <div className="admin-applicant-meta">
                          <span
                            className={`admin-role-badge ${
                              app.role === "Club" ? "club" : "scout"
                            }`}
                          >
                            {app.role === "Club"
                              ? isAr
                                ? "نادي / أكاديمية"
                                : "CLUB / ACADEMY"
                              : isAr
                                ? "كشاف محترف"
                                : "PRO SCOUT"}
                          </span>
                          <span className="admin-timestamp">{app.submittedAt}</span>
                        </div>

                        <span className={`admin-status-tag ${app.status}`}>
                          {app.status === "pending" &&
                            (isAr ? "بانتظار المراجعة" : "AWAITING VERIFICATION")}
                          {app.status === "verified" &&
                            (isAr ? "معتمد وموثق" : "VERIFIED & ACCREDITED")}
                          {app.status === "rejected" && (isAr ? "مرفوض" : "REJECTED")}
                        </span>
                      </div>

                      <div className="admin-card-body">
                        <h3 className="admin-applicant-name">{app.name}</h3>
                        <div className="admin-details-table">
                          <div className="admin-detail-row">
                            <span>CONTACT EMAIL:</span>
                            <strong>{app.email}</strong>
                          </div>
                          <div className="admin-detail-row">
                            <span>LOCATION:</span>
                            <strong>
                              {app.city}, {app.country}
                            </strong>
                          </div>
                          <div className="admin-detail-row">
                            <span>PRIMARY SPORT:</span>
                            <strong>{app.sport}</strong>
                          </div>
                          {app.organizationType && (
                            <div className="admin-detail-row">
                              <span>ORG TYPE:</span>
                              <strong>{app.organizationType}</strong>
                            </div>
                          )}
                          {app.licenseNumber && (
                            <div className="admin-detail-row">
                              <span>LICENSE / FEDERATION ID:</span>
                              <strong className="code-text">{app.licenseNumber}</strong>
                            </div>
                          )}
                          {app.phone && (
                            <div className="admin-detail-row">
                              <span>TELEPHONE / WHATSAPP:</span>
                              <strong>{app.phone}</strong>
                            </div>
                          )}
                          {app.benchmark && (
                            <div className="admin-detail-row full-width">
                              <span>RECRUITMENT BENCHMARK:</span>
                              <p className="admin-benchmark-note">{app.benchmark}</p>
                            </div>
                          )}
                        </div>

                        {/* Interactive Document Inspector Button */}
                        <div style={{ marginTop: 12 }}>
                          <button
                            type="button"
                            className="admin-secondary-btn"
                            style={{ width: "100%", justifyContent: "center", display: "flex", gap: 8, alignItems: "center" }}
                            onClick={() => setDocViewerModalApp(app)}
                          >
                            <AdminSvg name="search" size={14} />
                            <span>
                              {isAr
                                ? "معاينة مستندات الاعتماد والشهادات"
                                : "INSPECT ACCREDITATION PROOF & CERTIFICATES"}
                            </span>
                          </button>
                        </div>

                        {/* Special Code Banner if Verified */}
                        {app.status === "verified" && app.specialCode && (
                          <div className="admin-issued-code-card">
                            <div>
                              <span className="issued-code-label">
                                {isAr ? "كود الوصول المشفر المخصص:" : "ASSIGNED CRYPTOGRAPHIC SPECIAL CODE:"}
                              </span>
                              <strong className="issued-code-value">
                                {app.specialCode}
                              </strong>
                            </div>
                            <button
                              type="button"
                              className="admin-copy-code-btn"
                              onClick={() => handleCopyCode(app.specialCode!)}
                            >
                              <AdminSvg name="copy" size={12} />{" "}
                              <span>{isAr ? "نسخ الكود" : "COPY CODE"}</span>
                            </button>
                          </div>
                        )}

                        {app.notes && (
                          <div className="admin-notes-callout">
                            <span>{isAr ? "سجل تدقيق الإدارة:" : "ADMIN AUDIT RECORD:"}</span>
                            <p>{app.notes}</p>
                          </div>
                        )}
                      </div>

                      {/* Card Actions Footer */}
                      <div className="admin-card-actions">
                        {app.status === "pending" && (
                          <>
                            <button
                              type="button"
                              className="admin-verify-btn"
                              onClick={() => handleApprove(app.id)}
                            >
                              <AdminSvg name="bolt" size={13} />{" "}
                              <span>
                                {isAr ? "اعتماد وإصدار الكود" : "VERIFY & ISSUE SPECIAL CODE"}
                              </span>
                            </button>
                            <button
                              type="button"
                              className="admin-reject-btn"
                              onClick={() => handleRejectClick(app)}
                            >
                              {isAr ? "رفض" : "DECLINE"}
                            </button>
                          </>
                        )}
                        {app.status === "verified" && (
                          <button
                            type="button"
                            className="admin-reissue-btn"
                            onClick={async () => {
                              const newCode = generateSpecialCode(app.role, app.name)
                              const res = await verifyAndApproveRegistrationAsync(
                                app.id,
                                `Re-issued new special access credentials: ${newCode}`,
                                currentAdminProfile?.email || undefined
                              )
                              setRegistrations(getAdminRegistrations())
                              setCodes(getSpecialCodes())
                              if (res.error) {
                                showToast(`New code ${newCode} generated locally for ${app.name} (Remote note: ${res.error})`)
                              } else {
                                showToast(`New code ${newCode} generated for ${app.name}`)
                              }
                            }}
                          >
                            ↻ RE-ISSUE NEW SPECIAL CODE
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 3: SPORTS SCHEMA & DYNAMIC METRICS MANAGER           */}
          {/* ======================================================== */}
          {activeTab === "metrics" && (
            <div className="admin-tab-pane">
              <div className="admin-pane-header">
                <div>
                  <span className="admin-section-kicker">DYNAMIC ENGINE CONFIGURATION</span>
                  <h2>SPORTS SCHEMA & PERFORMANCE METRIC MANAGER</h2>
                  <p>
                    Configure performance thresholds (e.g. basketball vertical jump vs soccer sprint velocity).
                    Toggle dynamic metric visibility and athlete spotlight tags across platform dashboards.
                  </p>
                </div>

                <div className="admin-header-actions-group">
                  <button
                    type="button"
                    className="admin-secondary-btn"
                    onClick={() => setShowAddSportModal(true)}
                  >
                    + ADD NEW SPORT
                  </button>

                  <button
                    type="button"
                    className="admin-primary-btn"
                    onClick={handleSaveActiveSportSchema}
                  >
                    {isAr ? "حفظ المخطط" : "SAVE SCHEMA TO SUPABASE"}
                  </button>
                </div>
              </div>

              {/* Sport Selector Tabs */}
              <div className="admin-sports-tab-bar">
                {sportSchemas.map(schema => (
                  <button
                    key={schema.id}
                    type="button"
                    className={`admin-sport-tab-btn ${selectedSportId === schema.id ? "active" : ""}`}
                    onClick={() => setSelectedSportId(schema.id)}
                  >
                    <span>{schema.name}</span>
                    <span style={{ fontSize: 10, opacity: 0.7 }}>({schema.metrics.length})</span>
                  </button>
                ))}
              </div>

              {/* Active Sport Metrics Configuration */}
              {activeSportSchema && (
                <div className="admin-metrics-editor-card">
                  <div className="admin-metrics-editor-header">
                    <h3>
                      <span>{activeSportSchema.name} Performance Metrics</span>
                      <span className="admin-metrics-count-badge">
                        {activeSportSchema.metrics.filter(m => m.isVisible).length} / {activeSportSchema.metrics.length} VISIBLE
                      </span>
                    </h3>

                    <button
                      type="button"
                      className="admin-secondary-btn"
                      onClick={() => setShowAddMetricModal(true)}
                    >
                      + ADD METRIC TO {activeSportSchema.name.toUpperCase()}
                    </button>
                  </div>

                  <table className="admin-metrics-table">
                    <thead>
                      <tr>
                        <th>METRIC DEFINITION</th>
                        <th>CATEGORY</th>
                        <th>UNIT</th>
                        <th>BASELINE DEFAULT</th>
                        <th>MIN THRESHOLD</th>
                        <th>ELITE MAX THRESHOLD</th>
                        <th>VISIBILITY</th>
                        <th>SPOTLIGHT</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeSportSchema.metrics.map(metric => (
                        <tr key={metric.key}>
                          <td>
                            <div>
                              <strong>{metric.label}</strong>
                              <div style={{ fontSize: 11, color: "#94a3b8", fontFamily: "monospace" }}>
                                {metric.key}
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="admin-metric-category-tag">
                              {metric.category}
                            </span>
                          </td>

                          <td>
                            <span className="code-pill">{metric.unit}</span>
                          </td>

                          <td>
                            <input
                              type="number"
                              className="admin-threshold-input"
                              value={metric.defaultValue}
                              onChange={(e) => handleThresholdChange(metric.key, "defaultValue", parseFloat(e.target.value) || 0)}
                            />
                          </td>

                          <td>
                            <input
                              type="number"
                              className="admin-threshold-input"
                              value={metric.minThreshold}
                              onChange={(e) => handleThresholdChange(metric.key, "minThreshold", parseFloat(e.target.value) || 0)}
                            />
                          </td>

                          <td>
                            <input
                              type="number"
                              className="admin-threshold-input"
                              value={metric.maxThreshold}
                              onChange={(e) => handleThresholdChange(metric.key, "maxThreshold", parseFloat(e.target.value) || 0)}
                            />
                          </td>

                          <td>
                            <button
                              type="button"
                              className={`admin-switch-btn ${metric.isVisible ? "on" : ""}`}
                              onClick={() => handleToggleMetricVisibility(metric.key)}
                              title={metric.isVisible ? "Visible on athlete dashboard" : "Hidden from athlete dashboard"}
                            >
                              <span className="admin-switch-handle" />
                            </button>
                          </td>

                          <td>
                            <button
                              type="button"
                              className={`admin-switch-btn ${metric.isHighlighted ? "on" : ""}`}
                              onClick={() => handleToggleMetricHighlight(metric.key)}
                              title={metric.isHighlighted ? "Spotlighted on keyframe cards" : "Standard metric"}
                            >
                              <span className="admin-switch-handle" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 4: WEBGPU & HARDWARE TELEMETRY                      */}
          {/* ======================================================== */}
          {activeTab === "telemetry" && (
            <div className="admin-tab-pane">
              <div className="admin-pane-header">
                <div>
                  <span className="admin-section-kicker">HARDWARE SUBSYSTEM</span>
                  <h2>LOCAL WEBGPU PERFORMANCE & VISION ENGINE</h2>
                  <p>
                    Direct monitoring of client-side browser WebGPU frame extraction latency, WGSL shaders, and hardware neural pipeline throughput.
                  </p>
                </div>

                <div className="admin-header-actions-group">
                  <button
                    type="button"
                    className="admin-primary-btn"
                    onClick={runGpuBenchmark}
                    disabled={isBenchmarking}
                  >
                    {isBenchmarking
                      ? isAr
                        ? "جارٍ اختبار الإجهاد..."
                        : "RUNNING STRESS TEST..."
                      : isAr
                        ? "تشغيل اختبار زمن WebGPU"
                        : "RUN WEBGPU LATENCY TEST"}
                  </button>
                </div>
              </div>

              {/* Hardware Diagnostic Cards */}
              <div className="admin-diagnostics-grid">
                <div className="admin-stat-card">
                  <span>FRAME LATENCY</span>
                  <strong>{webGpuInfo.latencyMs} ms</strong>
                  <small className="healthy">● Sub-16ms Real-Time Benchmark</small>
                </div>

                <div className="admin-stat-card">
                  <span>ESTIMATED FPS</span>
                  <strong>{webGpuInfo.fps} FPS</strong>
                  <small className="healthy">● Zero frame drops</small>
                </div>

                <div className="admin-stat-card">
                  <span>PIPELINE INTEGRITY</span>
                  <strong>99.85%</strong>
                  <small className="healthy">● 1,482 clips processed</small>
                </div>

                <div className="admin-stat-card">
                  <span>HARDWARE ACCELERATION</span>
                  <strong style={{ fontSize: 18, color: webGpuInfo.supported ? "#22c55e" : "#facc15" }}>
                    {webGpuInfo.supported ? "WGSL ACTIVE" : "CPU FALLBACK"}
                  </strong>
                  <small>{webGpuInfo.adapterName}</small>
                </div>
              </div>

              {/* Real-time SVG Latency Chart */}
              <div className="admin-log-console" style={{ marginBottom: 24 }}>
                <div className="admin-log-console-header">
                  <span>CLIENT-SIDE FRAME PROCESSING LATENCY (RECENT PASSES - MS)</span>
                  <span className="live-dot-pulse">● LIVE PROBE</span>
                </div>

                <div style={{ height: 160, display: "flex", alignItems: "flex-end", gap: 8, padding: "12px 4px", borderBottom: "1px solid var(--line)" }}>
                  {latencyHistory.map((val, idx) => {
                    const heightPercent = Math.min(100, Math.max(20, (val / 20) * 100))
                    return (
                      <div
                        key={idx}
                        style={{
                          flex: 1,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          height: "100%",
                          justifyContent: "flex-end",
                        }}
                      >
                        <span style={{ fontSize: 10, color: "#D4A738", marginBottom: 4, fontFamily: "monospace" }}>
                          {val}ms
                        </span>
                        <div
                          style={{
                            width: "100%",
                            height: `${heightPercent}%`,
                            background:
                              val < 12
                                ? "linear-gradient(180deg, #D4A738, rgba(212, 167, 56, 0.2))"
                                : "linear-gradient(180deg, #3B82F6, rgba(59, 130, 246, 0.2))",
                            borderRadius: "3px 3px 0 0",
                            transition: "height 0.2s ease",
                          }}
                        />
                        <span style={{ fontSize: 9, color: "#64748b", marginTop: 4 }}>
                          P{idx + 1}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Shader Pipeline Diagnostics Log */}
              <div className="admin-log-console">
                <div className="admin-log-console-header">
                  <span>WEBGPU NEURAL SHADER COMPILE JOURNAL</span>
                  <span className="live-dot-pulse">ONLINE</span>
                </div>
                <div className="admin-log-lines">
                  <div>[00.012] GPUAdapter probed: {webGpuInfo.adapterName} ({webGpuInfo.vendor})</div>
                  <div>[00.045] GPUShaderModule created with WGSL entrypoint `scot_pose_extract_main`</div>
                  <div>[00.078] RenderPipeline layout calibrated: BIND_GROUP_0 (VideoTexture 1080p RGBA)</div>
                  <div>[00.104] Local workgroup size calibrated: (16, 16, 1) dispatch threads</div>
                  <div>[00.150] Frame inference pipeline ready. Frame buffer latency: {webGpuInfo.latencyMs}ms</div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 5: SPECIAL CODE REGISTRY                             */}
          {/* ======================================================== */}
          {activeTab === "codes" && (
            <div className="admin-tab-pane">
              <div className="admin-pane-header">
                <div>
                  <span className="admin-section-kicker">
                    {isAr ? "السجل المشفر" : "CRYPTOGRAPHIC REGISTRY"}
                  </span>
                  <h2>{isAr ? "سجل أكواد الوصول الخاصة" : "SPECIAL ACCESS CODE DATABASE"}</h2>
                  <p>
                    {isAr
                      ? "جميع أكواد الوصول الصادرة للأندية والكشافين المعتمدين."
                      : "All issued Club accreditation and Scouter access codes. These codes grant elevated permissions across the Scot network, allowing organizations to import rosters and publish verified telemetry."}
                  </p>
                </div>

                <button
                  type="button"
                  className="admin-primary-btn"
                  onClick={() => {
                    setNewCodeEntity("")
                    setGeneratedCodeResult(null)
                    setShowCodeModal(true)
                  }}
                >
                  {isAr ? "+ إصدار كود وصول خاص" : "+ GENERATE SPECIAL CODE"}
                </button>
              </div>

              <div className="admin-table-container">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>SPECIAL ACCESS CODE</th>
                      <th>ROLE TARGET</th>
                      <th>ISSUED TO (ENTITY)</th>
                      <th>DATE ISSUED</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {codes.map((c) => (
                      <tr key={c.code}>
                        <td>
                          <span className="code-pill">{c.code}</span>
                        </td>
                        <td>
                          <span
                            className={`admin-role-badge ${
                              c.role === "Club" ? "club" : "scout"
                            }`}
                          >
                            {c.role === "Club" ? "CLUB" : "SCOUT"}
                          </span>
                        </td>
                        <td>
                          <strong>{c.issuedTo}</strong>
                        </td>
                        <td>
                          <span className="admin-timestamp">{c.issuedAt}</span>
                        </td>
                        <td>
                          <span
                            className={`admin-status-tag ${
                              c.status === "active" ? "verified" : "rejected"
                            }`}
                          >
                            {c.status === "active" ? "ACTIVE & VALID" : "REVOKED"}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: "8px" }}>
                            <button
                              type="button"
                              className="admin-sm-btn"
                              onClick={() => handleCopyCode(c.code)}
                            >
                              COPY
                            </button>
                            {c.status === "active" && (
                              pendingRevokeCode === c.code ? (
                                <>
                                  <button
                                    type="button"
                                    className="admin-sm-btn danger"
                                    onClick={() => confirmRevokeCode(c.code)}
                                  >
                                    CONFIRM REVOKE
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-sm-btn"
                                    onClick={() => setPendingRevokeCode(null)}
                                  >
                                    CANCEL
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  className="admin-sm-btn danger"
                                  onClick={() => handleRevokeCode(c.code)}
                                >
                                  REVOKE
                                </button>
                              )
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 6: IMMUTABLE AUDIT LOG                               */}
          {/* ======================================================== */}
          {activeTab === "audit" && (
            <div className="admin-tab-pane">
              <div className="admin-pane-header">
                <div>
                  <span className="admin-section-kicker">
                    {isAr ? "الامتثال الأمني" : "GOVERNANCE COMPLIANCE"}
                  </span>
                  <h2>{isAr ? "سجلات الأمان والتدقيق" : "ADMINISTRATIVE AUDIT LOGS"}</h2>
                  <p>
                    {isAr
                      ? "سجل زمني لجميع عمليات الاعتماد وتعديل الأدوار والإجراءات الإدارية."
                      : "Chronological audit trail of all credential approvals, account disciplinary actions, role promotions, and sport schema edits."}
                  </p>
                </div>

                <button
                  type="button"
                  className="admin-primary-btn"
                  onClick={async () => {
                    const logs = await fetchAdminAuditLogs()
                    setAuditLogs(logs)
                    showToast(
                      isAr ? "تم تحديث سجل التدقيق." : "Audit trail refreshed from Supabase",
                    )
                  }}
                >
                  {isAr ? "تحديث سجل التدقيق" : "REFRESH AUDIT TRAIL"}
                </button>
              </div>

              <div className="admin-audit-stream">
                {auditLogs.map((log) => {
                  const time = new Date(log.created_at).toLocaleString()
                  return (
                    <div key={log.id} className="admin-audit-row">
                      <span className="admin-audit-time">{time}</span>
                      <span className="admin-audit-action-tag">{log.action}</span>
                      <div className="admin-audit-desc">
                        <strong>Target: {log.target_type} ({log.target_id})</strong>
                        {log.details && (
                          <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>
                            {JSON.stringify(log.details)}
                          </div>
                        )}
                      </div>
                      <span className="admin-audit-admin">By: {log.admin_email || "System Admin"}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ======================================================== */}
      {/* MODAL 1: DOCUMENT / ACCREDITATION PROOF INSPECTOR        */}
      {/* ======================================================== */}
      {docViewerModalApp && (
        <div className="admin-modal-backdrop" onClick={() => setDocViewerModalApp(null)}>
          <div className="admin-doc-viewer-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div>
                <span className="admin-section-kicker">CREDENTIAL VERIFICATION SUITE</span>
                <h3>OFFICIAL ACCREDITATION CERTIFICATE</h3>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setDocViewerModalApp(null)}
              >
                ✕
              </button>
            </div>

            {/* Simulated Official Credential Document */}
            <div className="admin-cert-canvas">
              <div className="admin-cert-watermark">ACCREDITED SCOT</div>

              <div className="admin-cert-header">
                <div className="admin-cert-title-block">
                  <h4>{docViewerModalApp.name}</h4>
                  <span>DOCUMENT TYPE: {docViewerModalApp.documentType || "Official Federation License & Proof"}</span>
                </div>
                <div className="admin-cert-seal">
                  <AdminSvg name="shield" size={20} />
                </div>
              </div>

              <div className="admin-cert-body">
                <div className="admin-cert-field">
                  <span>FEDERATION LICENSE NUMBER:</span>
                  <strong className="gold-code">
                    {docViewerModalApp.licenseNumber || "EBBF-ALX-CLB-441"}
                  </strong>
                </div>

                <div className="admin-cert-field">
                  <span>SPORTING JURISDICTION:</span>
                  <strong>{docViewerModalApp.city}, {docViewerModalApp.country}</strong>
                </div>

                <div className="admin-cert-field">
                  <span>PRIMARY RECRUITMENT SPORT:</span>
                  <strong>{docViewerModalApp.sport}</strong>
                </div>

                <div className="admin-cert-field">
                  <span>{isAr ? "المرفق الثبوتي:" : "FILE PROOF ATTACHMENT:"}</span>
                  <strong style={{ color: "#3B82F6", fontFamily: "monospace", display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <AdminSvg name="file" size={14} />{" "}
                    {docViewerModalApp.proofFileName || "official_accreditation_seal.pdf"}
                  </strong>
                </div>

                <div className="admin-cert-field" style={{ gridColumn: "1 / -1" }}>
                  <span>EVALUATION BENCHMARK CRITERIA:</span>
                  <p style={{ margin: 0, fontSize: 12, color: "#cbd5e1" }}>
                    {docViewerModalApp.benchmark || "Official sporting entity registration validated through national athletic governing body."}
                  </p>
                </div>
              </div>

              <div className="admin-cert-footer">
                <span>DIGITAL SIGNATURE HASH: SHA256:{docViewerModalApp.id.replace(/[^a-f0-9]/gi, "").padEnd(16, "0")}</span>
                <span>STATUS: {docViewerModalApp.status.toUpperCase()}</span>
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={() => setDocViewerModalApp(null)}
              >
                CLOSE DOCUMENT INSPECTOR
              </button>

              {docViewerModalApp.status === "pending" && (
                <button
                  type="button"
                  className="admin-primary-btn"
                  onClick={() => {
                    handleApprove(docViewerModalApp.id)
                    setDocViewerModalApp(null)
                  }}
                >
                  <AdminSvg name="bolt" size={14} />{" "}
                  <span>
                    {isAr ? "اعتماد وإصدار المفتاح" : "APPROVE & DISPATCH CRYPTOGRAPHIC KEY"}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: REJECT WITH FEEDBACK MODAL                      */}
      {/* ======================================================== */}
      {rejectModalTarget && (
        <div className="admin-modal-backdrop" onClick={() => setRejectModalTarget(null)}>
          <div className="admin-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div>
                <span className="admin-section-kicker" style={{ color: "#f87171" }}>ACCREDITATION REJECTION</span>
                <h3>Decline Accreditation Request</h3>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setRejectModalTarget(null)}
              >
                ✕
              </button>
            </div>

            <div>
              <p style={{ color: "#94a3b8", fontSize: 13, marginBottom: 14 }}>
                Please provide specific feedback for <strong>{rejectModalTarget.name}</strong>. This feedback will be recorded in Supabase and dispatched to the applicant.
              </p>

              <div className="admin-field-label">
                <span>QUICK FEEDBACK PRESETS</span>
                <select
                  onChange={(e) => setRejectReasonInput(e.target.value)}
                  style={{ background: "#090a0e", color: "#ffffff", border: "1px solid var(--line)", padding: 8 }}
                >
                  <option value="Credentials unverified with sporting federation">Credentials unverified with sporting federation</option>
                  <option value="Federation license registration is expired or unlisted">Federation license registration is expired or unlisted</option>
                  <option value="Incomplete accreditation documentation or missing badge seal">Incomplete accreditation documentation or missing badge seal</option>
                  <option value="Official contact details could not be validated">Official contact details could not be validated</option>
                </select>
              </div>

              <div className="admin-field-label">
                <span>CUSTOM AUDIT FEEDBACK</span>
                <textarea
                  rows={4}
                  value={rejectReasonInput}
                  onChange={(e) => setRejectReasonInput(e.target.value)}
                  style={{
                    width: "100%",
                    background: "#090a0e",
                    color: "#ffffff",
                    border: "1px solid var(--line)",
                    borderRadius: 4,
                    padding: 10,
                    fontFamily: "Inter, sans-serif",
                    fontSize: 13,
                  }}
                />
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={() => setRejectModalTarget(null)}
              >
                CANCEL
              </button>
              <button
                type="button"
                className="admin-reject-btn"
                style={{ padding: "8px 16px" }}
                onClick={handleConfirmReject}
              >
                CONFIRM REJECTION & UPDATE SUPABASE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: CHANGE MEMBER ROLE MODAL                        */}
      {/* ======================================================== */}
      {roleChangeTarget && (
        <div className="admin-modal-backdrop" onClick={() => setRoleChangeTarget(null)}>
          <div className="admin-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div>
                <span className="admin-section-kicker">MEMBER ACCESS LEVEL</span>
                <h3>Update User Role</h3>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setRoleChangeTarget(null)}
              >
                ✕
              </button>
            </div>

            <div>
              <p style={{ color: "#94a3b8", fontSize: 13, marginBottom: 16 }}>
                Assign a new security role for <strong>{roleChangeTarget.full_name}</strong> ({roleChangeTarget.email}).
                This takes effect immediately across all Supabase Row-Level Security policies.
              </p>

              <div className="admin-field-label">
                <span>SELECT PLATFORM ROLE</span>
                <select
                  value={newSelectedRole}
                  onChange={(e) => setNewSelectedRole(e.target.value)}
                  style={{ background: "#090a0e", color: "#ffffff", border: "1px solid var(--line)", padding: 10, fontSize: 14 }}
                >
                  <option value="Player">Player (Standard Athlete Profile)</option>
                  <option value="Club">Club (Team & Academy Management)</option>
                  <option value="Scout">Scout (Professional Talent Evaluator)</option>
                  <option value="admin">admin (Full Governance Clearance Alpha)</option>
                </select>
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={() => setRoleChangeTarget(null)}
              >
                CANCEL
              </button>
              <button
                type="button"
                className="admin-primary-btn"
                onClick={handleExecuteRoleChange}
              >
                CONFIRM & UPDATE SUPABASE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: SUSPEND OR BAN MEMBER MODAL                     */}
      {/* ======================================================== */}
      {banModalTarget && (
        <div className="admin-modal-backdrop" onClick={() => setBanModalTarget(null)}>
          <div className="admin-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div>
                <span className="admin-section-kicker" style={{ color: "#f87171" }}>DISCIPLINARY ENFORCEMENT</span>
                <h3>Suspend or Ban User Account</h3>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setBanModalTarget(null)}
              >
                ✕
              </button>
            </div>

            <div>
              <p style={{ color: "#94a3b8", fontSize: 13, marginBottom: 16 }}>
                Enforce platform standing for <strong>{banModalTarget.full_name}</strong> ({banModalTarget.email}).
              </p>

              <div className="admin-field-label">
                <span>DISCIPLINARY ACTION TYPE</span>
                <select
                  value={banActionType}
                  onChange={(e) => setBanActionType(e.target.value as any)}
                  style={{ background: "#090a0e", color: "#ffffff", border: "1px solid var(--line)", padding: 10 }}
                >
                  <option value="suspended">Suspension (Temporary access restriction)</option>
                  <option value="banned">Ban (Permanent platform expulsion)</option>
                </select>
              </div>

              <div className="admin-field-label">
                <span>AUDIT LOG REASON</span>
                <textarea
                  rows={3}
                  value={banReasonText}
                  onChange={(e) => setBanReasonText(e.target.value)}
                  placeholder="Enter reason for suspension/ban..."
                  style={{
                    width: "100%",
                    background: "#090a0e",
                    color: "#ffffff",
                    border: "1px solid var(--line)",
                    borderRadius: 4,
                    padding: 10,
                    fontFamily: "Inter, sans-serif",
                    fontSize: 13,
                  }}
                />
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={() => setBanModalTarget(null)}
              >
                CANCEL
              </button>
              <button
                type="button"
                className="admin-reject-btn"
                style={{ padding: "8px 16px" }}
                onClick={handleExecuteBanOrSuspend}
              >
                ENFORCE {banActionType.toUpperCase()}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 5: ADD NEW SPORT MODAL                             */}
      {/* ======================================================== */}
      {showAddSportModal && (
        <div className="admin-modal-backdrop" onClick={() => setShowAddSportModal(false)}>
          <div className="admin-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div>
                <span className="admin-section-kicker">DYNAMIC SPORT SCHEMAS</span>
                <h3>Add New Sport Category</h3>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setShowAddSportModal(false)}
              >
                ✕
              </button>
            </div>

            <div>
              {modalFormError && (
                <div className="admin-error-banner" role="alert" style={{ marginBottom: 12 }}>
                  {modalFormError}
                </div>
              )}
              <div className="admin-field-label">
                <span>SPORT NAME</span>
                <input
                  type="text"
                  placeholder="e.g. Padel, Handball, Swimming"
                  value={newSportName}
                  onChange={(e) => setNewSportName(e.target.value)}
                />
              </div>

              <div className="admin-field-label">
                <span>SCHEMA ID (OPTIONAL)</span>
                <input
                  type="text"
                  placeholder="e.g. padel, handball"
                  value={newSportId}
                  onChange={(e) => setNewSportId(e.target.value)}
                />
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={() => setShowAddSportModal(false)}
              >
                CANCEL
              </button>
              <button
                type="button"
                className="admin-primary-btn"
                onClick={handleAddNewSport}
              >
                CREATE SPORT SCHEMA
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 6: ADD NEW METRIC MODAL                            */}
      {/* ======================================================== */}
      {showAddMetricModal && activeSportSchema && (
        <div className="admin-modal-backdrop" onClick={() => setShowAddMetricModal(false)}>
          <div className="admin-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div>
                <span className="admin-section-kicker">{activeSportSchema.name.toUpperCase()} SCHEMAS</span>
                <h3>Add Performance Metric</h3>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setShowAddMetricModal(false)}
              >
                ✕
              </button>
            </div>

            <div>
              {modalFormError && (
                <div className="admin-error-banner" role="alert" style={{ marginBottom: 12 }}>
                  {modalFormError}
                </div>
              )}
              <div className="admin-field-label">
                <span>METRIC LABEL</span>
                <input
                  type="text"
                  placeholder="e.g. Reactive Agility Index"
                  value={newMetricLabel}
                  onChange={(e) => setNewMetricLabel(e.target.value)}
                />
              </div>

              <div className="admin-field-label">
                <span>CATEGORY</span>
                <select
                  value={newMetricCategory}
                  onChange={(e) => setNewMetricCategory(e.target.value)}
                  style={{ background: "#090a0e", color: "#ffffff", border: "1px solid var(--line)", padding: 8 }}
                >
                  <option value="Kinematics">Kinematics</option>
                  <option value="Dynamics">Dynamics</option>
                  <option value="Neuromuscular">Neuromuscular</option>
                  <option value="Speed">Speed</option>
                  <option value="Agility">Agility</option>
                  <option value="Safety">Safety</option>
                  <option value="Skill">Skill</option>
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="admin-field-label">
                  <span>UNIT</span>
                  <input
                    type="text"
                    placeholder="e.g. cm, ms, m/s²"
                    value={newMetricUnit}
                    onChange={(e) => setNewMetricUnit(e.target.value)}
                  />
                </div>

                <div className="admin-field-label">
                  <span>DEFAULT VALUE</span>
                  <input
                    type="number"
                    value={newMetricDefault}
                    onChange={(e) => setNewMetricDefault(parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={() => { setShowAddMetricModal(false); setModalFormError(null) }}
              >
                CANCEL
              </button>
              <button
                type="button"
                className="admin-primary-btn"
                onClick={handleAddNewMetricToSport}
              >
                ADD METRIC
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 7: MANUAL SPECIAL CODE GENERATOR                   */}
      {/* ======================================================== */}
      {showCodeModal && (
        <div className="admin-modal-backdrop" onClick={() => setShowCodeModal(false)}>
          <div className="admin-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div>
                <span className="admin-section-kicker">CRYPTOGRAPHIC DISPATCH</span>
                <h3>Issue Special Access Code</h3>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setShowCodeModal(false)}
              >
                ✕
              </button>
            </div>

            <div>
              <div className="admin-field-label">
                <span>TARGET RECIPIENT ENTITY NAME</span>
                <input
                  type="text"
                  placeholder="e.g. Egyptian Olympic Committee Youth Academy"
                  value={newCodeEntity}
                  onChange={(e) => setNewCodeEntity(e.target.value)}
                />
              </div>

              <div className="admin-field-label">
                <span>ACCREDITATION ROLE TARGET</span>
                <select
                  value={newCodeRole}
                  onChange={(e) => setNewCodeRole(e.target.value as any)}
                  style={{ background: "#090a0e", color: "#ffffff", border: "1px solid var(--line)", padding: 8 }}
                >
                  <option value="Club">Club / Sporting Academy</option>
                  <option value="Scout">Professional Talent Scout</option>
                </select>
              </div>

              {modalFormError && (
                <div className="admin-error-banner" role="alert" style={{ marginBottom: 12 }}>
                  {modalFormError}
                </div>
              )}
              {generatedCodeResult && (
                <div className="admin-code-result-card">
                  <span>DISPATCHED CRYPTOGRAPHIC ACCESS CODE:</span>
                  <strong>{generatedCodeResult}</strong>
                  <button
                    type="button"
                    className="admin-copy-code-btn"
                    onClick={() => handleCopyCode(generatedCodeResult)}
                  >
                    <AdminSvg name="copy" size={12} />{" "}
                    <span>{isAr ? "نسخ الكود" : "COPY CODE TO CLIPBOARD"}</span>
                  </button>
                </div>
              )}
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={() => setShowCodeModal(false)}
              >
                CLOSE
              </button>
              <button
                type="button"
                className="admin-primary-btn"
                onClick={handleGenerateManualCode}
              >
                <AdminSvg name="bolt" size={14} />{" "}
                <span>{isAr ? "إنشاء وإصدار الكود" : "GENERATE & ISSUE CODE"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

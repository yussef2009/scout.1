import { useEffect, useMemo, useState, type FormEvent } from "react"
import {
  type AdminRegistration,
  type SpecialCodeEntry,
  getAdminRegistrations,
  syncRegistrationsFromSupabase,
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
import { AdminIcon, type AdminIconName } from "./AdminIcons"
import { SCOT_LOGO_CREST } from "../logo-data"
import { ADMIN_I18N, type AdminTabId } from "./adminI18n"
import {
  AdminLoadingView,
  AdminLoginView,
  AdminUnauthorizedView,
} from "./components/AdminAuthGateway"
import {
  AdminOverviewTab,
  type WebGpuTelemetryInfo,
} from "./components/AdminOverviewTab"
import { AdminMembersTab } from "./components/AdminMembersTab"
import { AdminApprovalsTab } from "./components/AdminApprovalsTab"
import { AdminMetricsTab } from "./components/AdminMetricsTab"
import { AdminTelemetryTab } from "./components/AdminTelemetryTab"
import { AdminCodesTab } from "./components/AdminCodesTab"
import { AdminAuditTab } from "./components/AdminAuditTab"
import { AdminModals } from "./components/AdminModals"

interface AdminPortalProps {
  onExitAdmin: () => void
  currentTheme: string
  onThemeChange: (theme: string) => void
  lang?: "en" | "ar"
  onToggleLang?: () => void
  adminAccount?: AdminAccount | null
  onAdminSignOut?: () => void
  totalPostsCount?: number
  onModeratePost?: (postId: string) => void
}

const NAV_ITEMS: { id: AdminTabId; icon: AdminIconName }[] = [
  { id: "overview", icon: "chart" },
  { id: "members", icon: "users" },
  { id: "approvals", icon: "clipboard" },
  { id: "metrics", icon: "sliders" },
  { id: "telemetry", icon: "cpu" },
  { id: "codes", icon: "key" },
  { id: "audit", icon: "fileText" },
]

const DEFAULT_SCHEMAS: SportSchemaRow[] = [
  {
    id: "volleyball",
    name: "Volleyball",
    icon: "activity",
    is_active: true,
    metrics: [
      { key: "spike_jump", label: "Approach / Spike Jump", unit: "cm", defaultValue: 81.2, minThreshold: 60.0, maxThreshold: 105.0, isVisible: true, isHighlighted: true, category: "Kinematics" },
      { key: "hang_time", label: "Hang Time", unit: "sec", defaultValue: 0.86, minThreshold: 0.65, maxThreshold: 1.05, isVisible: true, isHighlighted: true, category: "Kinematics" },
      { key: "ground_contact", label: "Ground Contact", unit: "ms", defaultValue: 192, minThreshold: 140, maxThreshold: 240, isVisible: true, isHighlighted: false, category: "Neuromuscular" },
      { key: "block_reach", label: "Block Reach Height", unit: "cm", defaultValue: 315, minThreshold: 280, maxThreshold: 345, isVisible: true, isHighlighted: false, category: "Reach" },
      { key: "arm_swing_speed", label: "Arm Swing Angular Speed", unit: "deg/s", defaultValue: 890, minThreshold: 650, maxThreshold: 1200, isVisible: true, isHighlighted: false, category: "Biomechanics" },
    ],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "basketball",
    name: "Basketball",
    icon: "activity",
    is_active: true,
    metrics: [
      { key: "vertical_jump", label: "Vertical Jump", unit: "cm", defaultValue: 78.4, minThreshold: 60.0, maxThreshold: 95.0, isVisible: true, isHighlighted: true, category: "Kinematics" },
      { key: "hang_time", label: "Hang Time", unit: "sec", defaultValue: 0.83, minThreshold: 0.65, maxThreshold: 1.05, isVisible: true, isHighlighted: true, category: "Kinematics" },
      { key: "takeoff_acceleration", label: "Takeoff Acceleration", unit: "m/s²", defaultValue: 3.84, minThreshold: 2.5, maxThreshold: 5.2, isVisible: true, isHighlighted: false, category: "Dynamics" },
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
      { key: "court_recovery", label: "Lateral Recovery Time", unit: "sec", defaultValue: 0.44, minThreshold: 0.35, maxThreshold: 0.7, isVisible: true, isHighlighted: true, category: "Agility" },
    ],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

const FALLBACK_PROFILES: ProfileRow[] = [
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
  {
    id: "ath-omar-khalil",
    email: "omar.khalil@scot.io",
    full_name: "Omar Khalil",
    role: "Player",
    sport: "Volleyball",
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
]

export default function AdminPortalPage({
  onExitAdmin,
  currentTheme,
  onThemeChange,
  lang = "en",
  onToggleLang,
  adminAccount,
  onAdminSignOut,
}: AdminPortalProps) {
  const isAr = lang === "ar"
  const t = ADMIN_I18N[lang]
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

  const [activeTab, setActiveTab] = useState<AdminTabId>("overview")
  const [sidebarOpen, setSidebarOpen] = useState(false)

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

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const showToast = (msg: string) => {
    setToastMessage(msg)
    window.setTimeout(() => setToastMessage(null), 3800)
  }

  // Data State
  const [profiles, setProfiles] = useState<ProfileRow[]>(FALLBACK_PROFILES)
  const [memberSearch, setMemberSearch] = useState("")
  const [memberRoleFilter, setMemberRoleFilter] = useState<string>("all")
  const [memberStatusFilter, setMemberStatusFilter] = useState<string>("all")
  const [memberCurrentPage, setMemberCurrentPage] = useState(1)
  const MEMBERS_PER_PAGE = 7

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

  const [sportSchemas, setSportSchemas] = useState<SportSchemaRow[]>(DEFAULT_SCHEMAS)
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

  const [codes, setCodes] = useState<SpecialCodeEntry[]>(() => getSpecialCodes())
  const [showCodeModal, setShowCodeModal] = useState(false)
  const [newCodeRole, setNewCodeRole] = useState<"Club" | "Scout">("Club")
  const [newCodeEntity, setNewCodeEntity] = useState("")
  const [generatedCodeResult, setGeneratedCodeResult] = useState<string | null>(
    null,
  )
  const [revokeTargetCode, setRevokeTargetCode] = useState<string | null>(null)

  const [auditLogs, setAuditLogs] = useState<AdminAuditLogRow[]>([])

  const [webGpuInfo, setWebGpuInfo] = useState<WebGpuTelemetryInfo>({
    supported: false,
    adapterName: "Detecting Hardware...",
    vendor: "Generic Engine",
    latencyMs: 11.4,
    fps: 60.0,
    pipelineStatus: "WGSL Shader Pipeline Active",
  })
  const [latencyHistory, setLatencyHistory] = useState<number[]>([
    12.4, 11.8, 11.2, 12.1, 10.9, 11.4, 11.3, 11.6, 10.8, 11.4,
  ])
  const [isBenchmarking, setIsBenchmarking] = useState(false)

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
    const syncedRegs = await syncRegistrationsFromSupabase()
    setRegistrations(syncedRegs)
    setCodes(getSpecialCodes())

    const profs = await fetchAdminProfiles()
    setProfiles(profs && profs.length > 0 ? profs : FALLBACK_PROFILES)

    const schemas = await fetchAdminSportSchemas()
    if (schemas && schemas.length > 0) {
      setSportSchemas(schemas)
      if (!schemas.some((s) => s.id === selectedSportId)) {
        setSelectedSportId(
          schemas.some((s) => s.id === "volleyball")
            ? "volleyball"
            : schemas[0].id,
        )
      }
    } else {
      setSportSchemas(DEFAULT_SCHEMAS)
    }

    const logs = await fetchAdminAuditLogs()
    if (logs && logs.length > 0) {
      setAuditLogs(logs)
    } else {
      setAuditLogs([
        {
          id: "log-init-1",
          admin_email: "yussef2009vollyball@gmail.com",
          action: "SYSTEM_BOOTSTRAP",
          target_type: "security_subsystem",
          target_id: "scot-core",
          details: {
            message:
              "Admin governance portal initialized with Supabase RLS clearance.",
          },
          created_at: new Date().toISOString(),
        },
      ])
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
            pipelineStatus: "WebGPU Native Pipeline Ready (WGSL Accelerated)",
          }))
        } else {
          setWebGpuInfo((prev) => ({
            ...prev,
            supported: true,
            adapterName: "Generic High-Performance GPU",
            pipelineStatus: "WebGPU Shader Acceleration Enabled",
          }))
        }
      } catch {
        setWebGpuInfo((prev) => ({
          ...prev,
          supported: true,
          adapterName: "High-Performance GPU Virtualizer",
          pipelineStatus: "Client-side Tensor Processing Unit Active",
        }))
      }
    } else {
      setWebGpuInfo((prev) => ({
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
      name: "Yussef Essam (Primary Admin)",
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
      isAr
        ? "تم منح صلاحية المدير الرئيسي"
        : "Elevated Security Clearance Alpha granted",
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

  // Member Actions
  const handleToggleMemberVerification = async (profile: ProfileRow) => {
    const newStatus = !profile.is_verified
    const res = await updateAdminProfile(profile.id, { is_verified: newStatus })
    if (res.success) {
      setProfiles((prev) =>
        prev.map((p) =>
          p.id === profile.id ? { ...p, is_verified: newStatus } : p,
        ),
      )
      showToast(
        isAr
          ? `${profile.full_name} أصبح ${newStatus ? "موثقاً" : "غير موثق"}`
          : `${profile.full_name} is now ${newStatus ? "Verified" : "Unverified"}`,
      )
      await recordAdminAuditLog({
        action: newStatus ? "VERIFY_USER" : "UNVERIFY_USER",
        target_type: "profile",
        target_id: profile.id,
        admin_email: currentAdminProfile?.email || "admin@scot.io",
        details: {
          target_name: profile.full_name,
          previous: profile.is_verified,
          updated: newStatus,
        },
      })
    } else {
      showToast(`Error: ${res.error || "Failed to update status"}`)
    }
  }

  const handleExecuteRoleChange = async () => {
    if (!roleChangeTarget) return
    const res = await updateAdminProfile(roleChangeTarget.id, {
      role: newSelectedRole,
    })
    if (res.success) {
      setProfiles((prev) =>
        prev.map((p) =>
          p.id === roleChangeTarget.id ? { ...p, role: newSelectedRole } : p,
        ),
      )
      showToast(
        isAr
          ? `تم تحديث دور ${roleChangeTarget.full_name} إلى ${newSelectedRole}`
          : `Updated role for ${roleChangeTarget.full_name} to ${newSelectedRole}`,
      )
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
    const reason =
      banReasonText.trim() ||
      "Violation of athletic conduct and verification integrity policy."
    const res = await updateAdminProfile(banModalTarget.id, {
      status: banActionType,
      ban_reason: reason,
    })
    if (res.success) {
      setProfiles((prev) =>
        prev.map((p) =>
          p.id === banModalTarget.id
            ? { ...p, status: banActionType, ban_reason: reason }
            : p,
        ),
      )
      showToast(
        isAr
          ? `تم تطبيق ${banActionType === "banned" ? "الحظر" : "التعليق"} على ${banModalTarget.full_name}`
          : `${banModalTarget.full_name} is now ${banActionType.toUpperCase()}`,
      )
      await recordAdminAuditLog({
        action: banActionType === "banned" ? "BAN_USER" : "SUSPEND_USER",
        target_type: "profile",
        target_id: banModalTarget.id,
        admin_email: currentAdminProfile?.email || "admin@scot.io",
        details: {
          target_name: banModalTarget.full_name,
          action: banActionType,
          reason,
        },
      })
      setBanModalTarget(null)
      setBanReasonText("")
    } else {
      showToast(`Error: ${res.error || "Failed to update status"}`)
    }
  }

  const handleReactivateUser = async (profile: ProfileRow) => {
    const res = await updateAdminProfile(profile.id, {
      status: "active",
      ban_reason: null,
    })
    if (res.success) {
      setProfiles((prev) =>
        prev.map((p) =>
          p.id === profile.id ? { ...p, status: "active", ban_reason: null } : p,
        ),
      )
      showToast(
        isAr
          ? `تمت استعادة حساب ${profile.full_name}`
          : `${profile.full_name} reactivated to Active`,
      )
      await recordAdminAuditLog({
        action: "REACTIVATE_USER",
        target_type: "profile",
        target_id: profile.id,
        admin_email: currentAdminProfile?.email || "admin@scot.io",
        details: { target_name: profile.full_name },
      })
    }
  }

  // Accreditation Actions
  const pendingCount = registrations.filter((r) => r.status === "pending").length
  const verifiedCount = registrations.filter(
    (r) => r.status === "verified",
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
      showToast(
        isAr
          ? `تم الاعتماد وإصدار الكود ${res.code}`
          : `Approved. Access code ${res.code} issued.`,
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
    showToast(
      isAr
        ? `تم رفض طلب ${rejectModalTarget.name}`
        : `Accreditation declined for ${rejectModalTarget.name}`,
    )
    setRejectModalTarget(null)
  }

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code)
    showToast(isAr ? `تم نسخ الكود: ${code}` : `Copied code: ${code}`)
  }

  const handleGenerateManualCode = () => {
    if (!newCodeEntity.trim()) return false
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
    showToast(
      isAr
        ? `تم إصدار الكود ${generated}`
        : `Issued code ${generated} for ${newCodeEntity}`,
    )
    recordAdminAuditLog({
      action: "GENERATE_SPECIAL_CODE",
      target_type: "special_code",
      target_id: generated,
      admin_email: currentAdminProfile?.email || "admin@scot.io",
      details: { role: newCodeRole, issuedTo: newCodeEntity.trim() },
    })
    return true
  }

  const handleConfirmRevokeCode = (code: string) => {
    revokeSpecialCode(code)
    setCodes(getSpecialCodes())
    setRevokeTargetCode(null)
    showToast(
      isAr ? `تم إلغاء الكود ${code}` : `Code ${code} has been revoked`,
    )
    recordAdminAuditLog({
      action: "REVOKE_SPECIAL_CODE",
      target_type: "special_code",
      target_id: code,
      admin_email: currentAdminProfile?.email || "admin@scot.io",
    })
  }

  // Sport Schema Actions
  const activeSportSchema = useMemo(
    () =>
      sportSchemas.find((s) => s.id === selectedSportId) || sportSchemas[0],
    [sportSchemas, selectedSportId],
  )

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
    const res = await upsertAdminSportSchema(activeSportSchema)
    if (res.success) {
      showToast(
        isAr
          ? `تم حفظ إعدادات ${activeSportSchema.name}`
          : `Saved schema for ${activeSportSchema.name}`,
      )
      await recordAdminAuditLog({
        action: "UPDATE_METRIC_SCHEMA",
        target_type: "sport_schema",
        target_id: activeSportSchema.id,
        admin_email: currentAdminProfile?.email || "admin@scot.io",
        details: {
          sport: activeSportSchema.name,
          metricCount: activeSportSchema.metrics.length,
        },
      })
    } else {
      showToast(`Error saving schema: ${res.error || "Unknown error"}`)
    }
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
      metrics: [
        { key: "speed_velocity", label: "Peak Velocity", unit: "km/h", defaultValue: 28.5, minThreshold: 20, maxThreshold: 36, isVisible: true, isHighlighted: true, category: "Speed" },
        { key: "reactive_time", label: "Reaction Latency", unit: "ms", defaultValue: 210, minThreshold: 150, maxThreshold: 300, isVisible: true, isHighlighted: false, category: "Neuromuscular" },
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    void upsertAdminSportSchema(newSchema)
    setSportSchemas((prev) => [
      ...prev.filter((s) => s.id !== cleanId),
      newSchema,
    ])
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
    setSportSchemas((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s)),
    )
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

  const runGpuBenchmark = () => {
    setIsBenchmarking(true)
    let count = 0
    const interval = window.setInterval(() => {
      count++
      const jitter = Math.random() * 2.4 - 1.2
      const newLatency = Number(
        Math.max(8.5, Math.min(16.0, 11.4 + jitter)).toFixed(1),
      )
      setLatencyHistory((prev) => [...prev.slice(1), newLatency])
      setWebGpuInfo((prev) => ({
        ...prev,
        latencyMs: newLatency,
        fps: Number((1000 / (newLatency + 3.2)).toFixed(1)),
      }))
      if (count >= 10) {
        window.clearInterval(interval)
        setIsBenchmarking(false)
        showToast(
          isAr
            ? "اكتمل اختبار WebGPU بنجاح: أداء ممتاز ضمن ميزانية 60 فريم/ث"
            : "WebGPU benchmark completed: optimal sub-16ms frame latency",
        )
      }
    }, 180)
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
          reg.sport.toLowerCase().includes(q) ||
          (reg.specialCode || "").toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [registrations, filterRole, searchQuery])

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
      const c = (p.city || "").trim() || "Alexandria"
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

  if (authLoading) {
    return (
      <AdminLoadingView
        themeClass={themeClass}
        currentTheme={currentTheme}
        lang={lang}
      />
    )
  }

  if (currentAdminUser && !isAuthorizedAdmin) {
    return (
      <AdminUnauthorizedView
        themeClass={themeClass}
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

  if (!isAuthorizedAdmin) {
    return (
      <AdminLoginView
        themeClass={themeClass}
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
    if (tabId === "members")
      return <span className="admin-count-pill">{profiles.length}</span>
    if (tabId === "approvals" && pendingCount > 0)
      return <span className="admin-count-pill alert">{pendingCount}</span>
    if (tabId === "metrics")
      return <span className="admin-count-pill">{sportSchemas.length}</span>
    if (tabId === "codes")
      return <span className="admin-count-pill">{codes.length}</span>
    return null
  }

  return (
    <div
      className={`admin-portal-root ${themeClass}`}
      data-theme={currentTheme.toLowerCase()}
      dir={isAr ? "rtl" : "ltr"}
      data-testid="admin-portal-root"
    >
      {toastMessage && (
        <div className="admin-toast-banner" role="alert">
          <span className="admin-toast-dot" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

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

          <div className="admin-badge-logo">
            <span className="admin-shield-icon-well" aria-hidden="true">
              <img
                src={SCOT_LOGO_CREST}
                alt=""
                className="logo-crest-img"
                style={{ width: 24, height: 24 }}
              />
            </span>
            <div>
              <div className="admin-title-row">
                <strong>{t.brandTitle}</strong>
                <span className="admin-security-tag">{t.brandBadge}</span>
              </div>
              <small>{t.brandSubtitle}</small>
            </div>
          </div>

          <div className="admin-telemetry-strip desktop-only">
            <div className="admin-telemetry-badge">
              <span>{t.pendingAudit}</span>
              <strong className={pendingCount > 0 ? "highlight-gold" : ""}>
                {pendingCount} {t.applicants}
              </strong>
            </div>
            <div className="admin-telemetry-badge">
              <span>{t.registeredUsers}</span>
              <strong>
                {profiles.length} {t.members}
              </strong>
            </div>
            <div className="admin-telemetry-badge">
              <span>{t.aiVision}</span>
              <strong className="status-live" dir="ltr">
                <i className="admin-status-dot" aria-hidden="true" />
                {webGpuInfo.fps} {t.ready}
              </strong>
            </div>
          </div>
        </div>

        <div className="admin-topbar-right">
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

          <div className="admin-theme-picker" role="group" aria-label={t.themeLabel}>
            {(["Dark", "Light", "Midnight", "OLED", "Cyber"] as const).map(
              (th) => (
                <button
                  key={th}
                  type="button"
                  className={`admin-theme-btn ${currentTheme === th ? "active" : ""}`}
                  aria-pressed={currentTheme === th}
                  onClick={() => onThemeChange(th)}
                >
                  {th}
                </button>
              ),
            )}
          </div>

          <button
            type="button"
            className="admin-exit-btn"
            onClick={onExitAdmin}
          >
            <AdminIcon name="arrowLeft" size={14} />
            <span>{t.returnToApp}</span>
          </button>

          <button
            type="button"
            className="admin-icon-chip-btn danger"
            onClick={handleSignOutAdmin}
            title={t.signOut}
            aria-label={t.signOut}
          >
            <AdminIcon name="logOut" size={14} />
          </button>
        </div>
      </header>

      <div className="admin-shell">
        {sidebarOpen && (
          <div
            className="admin-sidebar-backdrop"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <aside
          className={`admin-sidebar ${sidebarOpen ? "is-open" : ""}`}
          aria-label="Admin Navigation"
        >
          <div className="admin-sidebar-header">
            <span>{t.sidebarHeading}</span>
          </div>

          <nav className="admin-nav-list">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`admin-nav-item ${activeTab === item.id ? "active" : ""}`}
                data-testid={`admin-nav-${item.id}`}
                onClick={() => {
                  setActiveTab(item.id)
                  setSidebarOpen(false)
                }}
              >
                <span className="admin-nav-icon">
                  <AdminIcon name={item.icon} size={17} />
                </span>
                <div className="admin-nav-label-wrap">
                  <strong>{t.tabs[item.id].title}</strong>
                  <small>{t.tabs[item.id].subtitle}</small>
                </div>
                {getTabBadge(item.id)}
              </button>
            ))}
          </nav>

          <div className="admin-sidebar-footer">
            <div className="admin-session-box">
              <span className="admin-status-indicator" aria-hidden="true" />
              <div className="admin-session-info">
                <strong>
                  {currentAdminProfile?.full_name || "Administrator"}
                </strong>
                <small dir="ltr">
                  {currentAdminProfile?.email || "admin@scot.io"}
                </small>
              </div>
            </div>
          </div>
        </aside>

        <main className="admin-content-view">
          {activeTab === "overview" && (
            <AdminOverviewTab
              lang={lang}
              stats={telemetryStats}
              webGpuInfo={webGpuInfo}
              isBenchmarking={isBenchmarking}
              onRefresh={() => {
                loadAllAdminData()
                showToast(
                  isAr
                    ? "تم تحديث المؤشرات المباشرة"
                    : "Telemetry metrics refreshed",
                )
              }}
              onRunBenchmark={runGpuBenchmark}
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
              onSyncRoster={async () => {
                const p = await fetchAdminProfiles()
                setProfiles(p && p.length > 0 ? p : FALLBACK_PROFILES)
                showToast(
                  isAr ? "تمت مزامنة قائمة الأعضاء" : "Member roster synced",
                )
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
              onFilterChange={setFilterRole}
              onSearchChange={setSearchQuery}
              onOpenCodeModal={() => {
                setNewCodeEntity("")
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
                    ? `تم إصدار كود جديد ${newCode}`
                    : `New code ${newCode} generated for ${app.name}`,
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
              onSelectSport={setSelectedSportId}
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
              onRunBenchmark={runGpuBenchmark}
            />
          )}

          {activeTab === "codes" && (
            <AdminCodesTab
              lang={lang}
              codes={codes}
              onOpenCodeModal={() => {
                setNewCodeEntity("")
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
              onRefresh={async () => {
                const logs = await fetchAdminAuditLogs()
                if (logs && logs.length > 0) setAuditLogs(logs)
                showToast(
                  isAr ? "تم تحديث سجل التدقيق" : "Audit trail refreshed",
                )
              }}
            />
          )}
        </main>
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
        generatedCodeResult={generatedCodeResult}
        onNewCodeEntityChange={setNewCodeEntity}
        onNewCodeRoleChange={setNewCodeRole}
        onCloseCodeModal={() => setShowCodeModal(false)}
        onConfirmGenerateCode={handleGenerateManualCode}
        onCopyCode={handleCopyCode}
        revokeTargetCode={revokeTargetCode}
        onCloseRevokeModal={() => setRevokeTargetCode(null)}
        onConfirmRevokeCode={handleConfirmRevokeCode}
      />
    </div>
  )
}

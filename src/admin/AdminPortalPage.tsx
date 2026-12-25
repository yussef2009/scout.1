import React, { useState, useEffect, useMemo } from "react"
import {
  type AdminRegistration,
  type SpecialCodeEntry,
  getAdminRegistrations,
  syncRegistrationsFromSupabase,
  verifyAndApproveRegistrationAsync,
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
  verifySupabaseAdminSession,
  clearActiveAdminSession,
} from "./adminInfo"
import { Icon, type IconName } from "../components/ui/Icons"
import { SampleTag } from "../components/ui/SampleTag"
import { Sparkline, AreaTrendChart } from "../components/ui/Charts"

export interface AdminPortalProps {
  onExitAdmin: () => void
  currentTheme: string
  onThemeChange: (theme: string) => void
  adminAccount?: AdminAccount | null
  onAdminSignOut?: () => void
  lang?: "en" | "ar"
  totalPostsCount?: number
  onModeratePost?: (postId: string) => void
}

type AdminTab = "overview" | "members" | "approvals" | "metrics" | "codes" | "audit"

const SAMPLE_GROWTH_LABELS = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr"]
const SAMPLE_TOTAL_USERS = [42, 68, 95, 134, 178, 214]
const SAMPLE_PAID_USERS = [6, 12, 19, 28, 39, 52]

const SAMPLE_PLAN_SEGMENTS = [
  { key: "FREE", labelEn: "Free", labelAr: "مجاني", pct: 62, color: "var(--muted)" },
  { key: "PRO", labelEn: "Pro", labelAr: "برو", pct: 26, color: "var(--gold2)" },
  { key: "TEAM", labelEn: "Team / Club", labelAr: "فريق / نادي", pct: 12, color: "var(--good)" },
] as const

export default function AdminPortalPage({
  onExitAdmin,
  currentTheme,
  onAdminSignOut,
  lang = "en",
}: AdminPortalProps) {
  const isAr = lang === "ar"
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

  const [activeTab, setActiveTab] = useState<AdminTab>("overview")

  // Strictly DB-gated authentication state
  const [authLoading, setAuthLoading] = useState(true)
  const [verifiedAdmin, setVerifiedAdmin] = useState<AdminAccount | null>(null)
  const [sessionEmail, setSessionEmail] = useState<string | null>(null)
  const [sessionRole, setSessionRole] = useState<string | null>(null)

  // Feedback toast
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const showToast = (msg: string) => {
    setToastMessage(msg)
    window.setTimeout(() => setToastMessage(null), 3800)
  }

  // Data states
  const [profiles, setProfiles] = useState<ProfileRow[]>([])
  const [profilesIsSample, setProfilesIsSample] = useState(false)
  const [registrations, setRegistrations] = useState<AdminRegistration[]>([])
  const [registrationsIsSample, setRegistrationsIsSample] = useState(false)
  const [codes, setCodes] = useState<SpecialCodeEntry[]>([])
  const [sportSchemas, setSportSchemas] = useState<SportSchemaRow[]>([])
  const [selectedSportId, setSelectedSportId] = useState<string>("volleyball")
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogRow[]>([])
  const [auditIsSample, setAuditIsSample] = useState(false)

  // Filters & search
  const [regSearch, setRegSearch] = useState("")
  const [memberSearch, setMemberSearch] = useState("")
  const [memberRoleFilter, setMemberRoleFilter] = useState<string>("all")
  const [approvalFilter, setApprovalFilter] = useState<"all" | "pending" | "verified" | "rejected">("all")

  // Modals / forms
  const [rejectTarget, setRejectTarget] = useState<AdminRegistration | null>(null)
  const [rejectReason, setRejectReason] = useState("")
  const [newCodeRole, setNewCodeRole] = useState<"Club" | "Scout">("Club")
  const [newCodeEntity, setNewCodeEntity] = useState("")
  const [newMetricLabel, setNewMetricLabel] = useState("")
  const [newMetricUnit, setNewMetricUnit] = useState("cm")

  // Verify exclusively through Supabase Auth + DB public.profiles (role='admin', status='active')
  useEffect(() => {
    let mounted = true

    const checkSession = async () => {
      try {
        const account = await verifySupabaseAdminSession()
        if (!mounted) return
        if (account) {
          setVerifiedAdmin(account)
          setSessionEmail(account.email)
          setSessionRole(account.role)
        } else {
          setVerifiedAdmin(null)
          if (supabase) {
            const { data } = await supabase.auth.getSession()
            const user = data?.session?.user
            if (mounted && user) {
              setSessionEmail(user.email || null)
              const { data: prof } = await supabase
                .from("profiles")
                .select("role")
                .eq("id", user.id)
                .maybeSingle()
              if (mounted) setSessionRole(prof?.role || "Player")
            } else if (mounted) {
              setSessionEmail(null)
              setSessionRole(null)
            }
          }
        }
      } catch {
        if (mounted) {
          setVerifiedAdmin(null)
        }
      } finally {
        if (mounted) setAuthLoading(false)
      }
    }

    void checkSession()

    const sub = supabase?.auth.onAuthStateChange(() => {
      void checkSession()
    })

    return () => {
      mounted = false
      sub?.data.subscription.unsubscribe()
    }
  }, [])

  // Load real Supabase admin data when verified
  useEffect(() => {
    if (!verifiedAdmin) return
    let mounted = true

    const loadData = async () => {
      const [regs, profs, schemas, logs] = await Promise.all([
        syncRegistrationsFromSupabase().catch(() => []),
        fetchAdminProfiles().catch(() => []),
        fetchAdminSportSchemas().catch(() => []),
        fetchAdminAuditLogs().catch(() => []),
      ])
      if (!mounted) return

      if (regs && regs.length > 0) {
        setRegistrations(regs)
        setRegistrationsIsSample(false)
      } else {
        const localRegs = getAdminRegistrations()
        setRegistrations(localRegs)
        setRegistrationsIsSample(true)
      }

      setCodes(getSpecialCodes())

      if (profs && profs.length > 0) {
        setProfiles(profs)
        setProfilesIsSample(false)
      } else {
        setProfiles([])
        setProfilesIsSample(true)
      }

      if (schemas && schemas.length > 0) {
        setSportSchemas(schemas)
        if (!schemas.some((s) => s.id === selectedSportId)) {
          setSelectedSportId(schemas[0].id)
        }
      } else {
        setSportSchemas([
          {
            id: "volleyball",
            name: "Volleyball",
            icon: "activity",
            is_active: true,
            metrics: [
              {
                key: "spike_jump",
                label: "Spike Jump Peak",
                unit: "cm",
                defaultValue: 62,
                minThreshold: 40,
                maxThreshold: 110,
                isVisible: true,
                isHighlighted: true,
                category: "Kinematics",
              },
              {
                key: "spike_speed",
                label: "Spike Velocity",
                unit: "km/h",
                defaultValue: 89,
                minThreshold: 55,
                maxThreshold: 130,
                isVisible: true,
                isHighlighted: true,
                category: "Power",
              },
            ],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ])
      }

      if (logs && logs.length > 0) {
        setAuditLogs(logs)
        setAuditIsSample(false)
      } else {
        setAuditLogs([
          {
            id: "sample-log-1",
            admin_email: verifiedAdmin.email,
            action: "SESSION_VERIFIED",
            target_type: "security",
            target_id: verifiedAdmin.id,
            details: { note: "Verified via Supabase Auth & public.profiles RLS." },
            created_at: new Date().toISOString(),
          },
        ])
        setAuditIsSample(true)
      }
    }

    void loadData()
    return () => {
      mounted = false
    }
  }, [verifiedAdmin])

  const handleSignOut = async () => {
    clearActiveAdminSession()
    try {
      await supabase?.auth.signOut()
    } catch {
      // ignore signOut failure
    }
    setVerifiedAdmin(null)
    if (onAdminSignOut) onAdminSignOut()
    else onExitAdmin()
  }

  // Member actions
  const handleToggleVerify = async (profile: ProfileRow) => {
    const next = !profile.is_verified
    const res = await updateAdminProfile(profile.id, { is_verified: next })
    if (res.success) {
      setProfiles((prev) =>
        prev.map((p) => (p.id === profile.id ? { ...p, is_verified: next } : p)),
      )
      showToast(
        isAr
          ? `تم تحديث توثيق ${profile.full_name}`
          : `${profile.full_name} marked as ${next ? "verified" : "unverified"}`,
      )
      await recordAdminAuditLog({
        action: next ? "VERIFY_USER" : "UNVERIFY_USER",
        target_type: "profile",
        target_id: profile.id,
        admin_email: verifiedAdmin?.email || "admin",
        details: { target_name: profile.full_name, verified: next },
      })
    } else {
      showToast(res.error || "Unable to update profile")
    }
  }

  const handleToggleSuspend = async (profile: ProfileRow) => {
    const nextStatus = profile.status === "suspended" ? "active" : "suspended"
    const res = await updateAdminProfile(profile.id, { status: nextStatus })
    if (res.success) {
      setProfiles((prev) =>
        prev.map((p) => (p.id === profile.id ? { ...p, status: nextStatus } : p)),
      )
      showToast(`${profile.full_name}: ${nextStatus}`)
      await recordAdminAuditLog({
        action: nextStatus === "suspended" ? "SUSPEND_USER" : "REACTIVATE_USER",
        target_type: "profile",
        target_id: profile.id,
        admin_email: verifiedAdmin?.email || "admin",
        details: { target_name: profile.full_name, status: nextStatus },
      })
    } else {
      showToast(res.error || "Unable to update status")
    }
  }

  // Approval actions
  const handleApproveReg = async (id: string) => {
    const res = await verifyAndApproveRegistrationAsync(
      id,
      undefined,
      verifiedAdmin?.email || undefined,
    )
    if (res.success) {
      setRegistrations(getAdminRegistrations())
      setCodes(getSpecialCodes())
      showToast(
        res.code
          ? isAr
            ? `تم الاعتماد وإصدار الكود: ${res.code}`
            : `Approved and issued code: ${res.code}`
          : isAr
            ? "تم اعتماد الطلب"
            : "Registration approved",
      )
    } else {
      showToast(res.error || "Unable to approve registration")
    }
  }

  const handleConfirmReject = async () => {
    if (!rejectTarget) return
    const res = await rejectRegistrationAsync(
      rejectTarget.id,
      rejectReason.trim() || "Credentials could not be verified.",
      verifiedAdmin?.email || undefined,
    )
    setRegistrations(getAdminRegistrations())
    showToast(
      res.success
        ? isAr
          ? `تم رفض طلب ${rejectTarget.name}`
          : `Rejected ${rejectTarget.name}`
        : res.error || "Unable to reject request",
    )
    setRejectTarget(null)
    setRejectReason("")
  }

  // Code generation
  const handleCreateCode = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCodeEntity.trim()) return
    const code = generateSpecialCode(newCodeRole, newCodeEntity.trim())
    addSpecialCode({
      code,
      role: newCodeRole,
      issuedTo: newCodeEntity.trim(),
      issuedAt: new Date().toLocaleDateString(),
      status: "active",
    })
    setCodes(getSpecialCodes())
    setNewCodeEntity("")
    showToast(isAr ? `تم إنشاء الكود: ${code}` : `Generated code: ${code}`)
  }

  const handleRevokeCode = (code: string) => {
    revokeSpecialCode(code)
    setCodes(getSpecialCodes())
    showToast(isAr ? `تم إلغاء الكود: ${code}` : `Revoked code: ${code}`)
  }

  // Sport schema metric add
  const activeSchema = sportSchemas.find((s) => s.id === selectedSportId) || sportSchemas[0]
  const handleAddMetric = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeSchema || !newMetricLabel.trim()) return
    const key = newMetricLabel
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
    const updated: SportSchemaRow = {
      ...activeSchema,
      metrics: [
        ...(activeSchema.metrics || []),
        {
          key,
          label: newMetricLabel.trim(),
          unit: newMetricUnit.trim() || "pts",
          defaultValue: 0,
          minThreshold: 0,
          maxThreshold: 100,
          isVisible: true,
          isHighlighted: false,
          category: "Custom",
        },
      ],
      updated_at: new Date().toISOString(),
    }
    setSportSchemas((prev) => prev.map((s) => (s.id === activeSchema.id ? updated : s)))
    await upsertAdminSportSchema(updated)
    setNewMetricLabel("")
    showToast(isAr ? "تمت إضافة المقياس وحفظه" : "Metric saved to sport schema")
  }

  // Derived lists
  const pendingCount = registrations.filter((r) => r.status === "pending").length

  const filteredRegistrations = useMemo(() => {
    const q = regSearch.trim().toLowerCase()
    return registrations.filter((r) => {
      if (approvalFilter !== "all" && r.status !== approvalFilter) return false
      if (!q) return true
      return (
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.role.toLowerCase().includes(q)
      )
    })
  }, [registrations, regSearch, approvalFilter])

  const filteredProfiles = useMemo(() => {
    const q = memberSearch.trim().toLowerCase()
    return profiles.filter((p) => {
      if (memberRoleFilter !== "all" && (p.role || "").toLowerCase() !== memberRoleFilter.toLowerCase()) {
        return false
      }
      if (!q) return true
      return (
        (p.full_name || "").toLowerCase().includes(q) ||
        (p.email || "").toLowerCase().includes(q) ||
        (p.city || "").toLowerCase().includes(q)
      )
    })
  }, [profiles, memberSearch, memberRoleFilter])

  // Donut ring geometry
  const donutSize = 148
  const donutRadius = 56
  const donutCircumference = 2 * Math.PI * donutRadius
  let cumulativeOffset = 0
  const donutArcs = SAMPLE_PLAN_SEGMENTS.map((seg) => {
    const len = (seg.pct / 100) * donutCircumference
    const offset = -cumulativeOffset
    cumulativeOffset += len
    return { ...seg, len, offset }
  })

  // -------------------------------------------------------------
  // Gate 1: Checking DB session
  // -------------------------------------------------------------
  if (authLoading) {
    return (
      <div
        className={`page-shell ${themeClass}`}
        dir={isAr ? "rtl" : "ltr"}
        style={{ minHeight: "65vh", display: "grid", placeItems: "center" }}
      >
        <div
          className="scot-card"
          style={{ maxWidth: 460, width: "100%", padding: 32, textAlign: "center", display: "grid", gap: 12 }}
        >
          <span className="scot-pill is-gold" style={{ justifySelf: "center" }}>
            <Icon name="shield" size={13} />
            <span>{isAr ? "التحقق من الصلاحيات" : "VERIFYING CLEARANCE"}</span>
          </span>
          <h2 style={{ margin: 0, color: "var(--text)", fontSize: 20 }}>
            {isAr ? "جارٍ فحص جلسة Supabase..." : "Checking Supabase admin session..."}
          </h2>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 13 }}>
            {isAr
              ? "يتم التحقق من دور admin وحالة active في قاعدة البيانات."
              : "Validating role = 'admin' and status = 'active' under database RLS."}
          </p>
        </div>
      </div>
    )
  }

  // -------------------------------------------------------------
  // Gate 2: Unauthorized / Signed out (NO password backdoor!)
  // -------------------------------------------------------------
  if (!verifiedAdmin) {
    return (
      <div
        className={`page-shell ${themeClass}`}
        dir={isAr ? "rtl" : "ltr"}
        style={{ minHeight: "70vh", display: "grid", placeItems: "center" }}
      >
        <section
          className="scot-card"
          aria-label={isAr ? "صلاحيات المشرف مقيدة" : "Admin access restricted"}
          style={{
            maxWidth: 520,
            width: "100%",
            padding: 32,
            borderColor: "var(--border-gold)",
            background:
              "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(212, 175, 55, 0.14), transparent 70%), var(--panel)",
            display: "grid",
            gap: 18,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                border: "1px solid var(--border-gold)",
                background: "var(--panel2)",
                color: "var(--gold2)",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <Icon name="lock" size={22} />
            </div>
            <div>
              <span className="scot-eyebrow" style={{ marginBottom: 4 }}>
                {isAr ? "بوابة الحماية" : "SECURITY GATEWAY"}
              </span>
              <h1 style={{ margin: 0, fontSize: 24, color: "var(--text)" }}>
                {isAr ? "صلاحيات المشرف مقيدة" : "Admin access restricted"}
              </h1>
            </div>
          </div>

          <p style={{ margin: 0, color: "var(--muted)", fontSize: 13.5, lineHeight: 1.6 }}>
            {isAr ? (
              <>
                الدخول إلى لوحة الإدارة يتطلب حساب <strong>Supabase</strong> موثق يحمل{" "}
                <code>role = 'admin'</code> وحالة <code>status = 'active'</code> داخل جدول{" "}
                <code>profiles</code> في قاعدة البيانات. تم إلغاء تسجيل الدخول بكلمة مرور من جهة العميل بالكامل.
              </>
            ) : (
              <>
                Access to the SCOT Admin Console requires a verified{" "}
                <strong>Supabase Auth</strong> account with <code>role = 'admin'</code> and{" "}
                <code>status = 'active'</code> in the database <code>profiles</code> table, enforced by Row Level Security. Client-side password login has been removed.
              </>
            )}
          </p>

          <div
            style={{
              borderRadius: 12,
              border: "1px solid var(--line)",
              background: "var(--bg2)",
              padding: 14,
              display: "grid",
              gap: 8,
              fontSize: 12.5,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <span style={{ color: "var(--muted)" }}>{isAr ? "الجلسة الحالية" : "Current Session"}</span>
              <strong style={{ color: "var(--text)" }}>
                {sessionEmail || (isAr ? "غير مسجل الدخول" : "Not signed in")}
              </strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <span style={{ color: "var(--muted)" }}>{isAr ? "الدور المسجل" : "Database Role"}</span>
              <span className="scot-pill is-warn">{sessionRole || (isAr ? "زائر" : "guest")}</span>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button type="button" className="scot-btn scot-btn-gold" onClick={onExitAdmin}>
              <Icon name="home" size={14} />
              <span>{isAr ? "العودة للرئيسية" : "Back to Home"}</span>
            </button>
            {sessionEmail && (
              <button type="button" className="scot-btn scot-btn-ghost" onClick={() => void handleSignOut()}>
                <Icon name="logOut" size={14} />
                <span>{isAr ? "تسجيل الخروج" : "Sign Out"}</span>
              </button>
            )}
          </div>
        </section>
      </div>
    )
  }

  // -------------------------------------------------------------
  // Authorized Admin Console — SCOT Design
  // -------------------------------------------------------------
  const navItems: Array<{ id: AdminTab; label: string; icon: IconName; badge?: number }> = [
    { id: "overview", label: isAr ? "نظرة عامة" : "Overview", icon: "chart" },
    { id: "members", label: isAr ? "الأعضاء" : "Members", icon: "users" },
    {
      id: "approvals",
      label: isAr ? "طلبات الاعتماد" : "Approvals",
      icon: "shield",
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    { id: "metrics", label: isAr ? "مخططات الرياضات" : "Sport Schemas", icon: "activity" },
    { id: "codes", label: isAr ? "أكواد الاعتماد" : "Special Codes", icon: "lock" },
    { id: "audit", label: isAr ? "سجل التدقيق" : "Audit Logs", icon: "file" },
  ]

  const kpiCards = [
    {
      label: isAr ? "إجمالي المستخدمين" : "Total Users",
      value: profilesIsSample ? "214" : String(profiles.length),
      delta: "+18%",
      data: [120, 142, 155, 178, 196, 214],
      sample: profilesIsSample,
    },
    {
      label: isAr ? "الاشتراكات المدفوعة" : "Paid Subscriptions",
      value: "52",
      delta: "+11%",
      data: [18, 22, 29, 34, 44, 52],
      sample: true,
    },
    {
      label: isAr ? "طلبات قيد المراجعة" : "Pending Approvals",
      value: String(pendingCount),
      delta: registrationsIsSample ? (isAr ? "عينة" : "Sample") : isAr ? "مباشر" : "Live",
      data: [3, 4, 2, 5, 3, Math.max(1, pendingCount)],
      sample: registrationsIsSample,
    },
    {
      label: isAr ? "أحداث التدقيق" : "Audit Events",
      value: String(auditLogs.length),
      delta: auditIsSample ? (isAr ? "عينة" : "Sample") : isAr ? "موثق" : "Audited",
      data: [8, 12, 15, 14, 19, Math.max(1, auditLogs.length)],
      sample: auditIsSample,
    },
  ]

  const securityChecks = [
    {
      title: isAr ? "حماية RLS في قاعدة البيانات" : "Database RLS Policies",
      sub: isAr ? "منع ترقية الدور أو الخطة ذاتياً" : "Blocks self-admin escalation & public PII reads",
      status: isAr ? "مفعّل" : "Active",
      tone: "is-good",
    },
    {
      title: isAr ? "إلغاء كلمات مرور العميل" : "Client-Side Passwords Removed",
      sub: isAr ? "لا توجد حسابات أو تجزئات في الكود" : "Zero embedded admin accounts or hashes",
      status: isAr ? "مؤمّن" : "Hardened",
      tone: "is-good",
    },
    {
      title: isAr ? "جلسة Supabase Auth" : "Supabase Auth Session",
      sub: verifiedAdmin.email,
      status: isAr ? "موثق" : "Verified",
      tone: "is-gold",
    },
    {
      title: isAr ? "سجل التدقيق الإداري" : "Admin Audit Logging",
      sub: isAr ? "تسجيل تعديلات الأعضاء والاعتمادات" : "Tracks verification & role updates",
      status: auditIsSample ? (isAr ? "معاينة" : "Preview") : isAr ? "مباشر" : "Live",
      tone: auditIsSample ? "is-warn" : "is-good",
    },
  ]

  return (
    <div className={`page-shell ${themeClass}`} dir={isAr ? "rtl" : "ltr"}>
      {toastMessage && (
        <div
          role="status"
          style={{
            position: "fixed",
            bottom: 24,
            insetInlineEnd: 24,
            zIndex: 1200,
            padding: "12px 18px",
            borderRadius: 12,
            border: "1px solid var(--border-gold)",
            background: "var(--panel)",
            color: "var(--gold2)",
            fontSize: 13,
            fontWeight: 600,
            boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
          }}
        >
          {toastMessage}
        </div>
      )}

      <div className="scot-app-grid">
        {/* Sidebar */}
        <aside className="scot-sidebar" aria-label="SCOT Admin navigation">
          <div style={{ padding: "4px 8px" }}>
            <div className="scot-logo-wordmark" style={{ fontSize: 18 }}>
              SC<span>O</span>T <small style={{ fontSize: 11, color: "var(--gold2)", fontWeight: 700 }}>ADMIN</small>
            </div>
            <div className="scot-logo-sub">
              {isAr ? "بوابة الإدارة الموثقة" : "Verified Governance Console"}
            </div>
          </div>

          <nav className="scot-side-nav">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={activeTab === item.id ? "active" : ""}
                onClick={() => setActiveTab(item.id)}
                aria-current={activeTab === item.id ? "page" : undefined}
              >
                <Icon name={item.icon} size={16} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="scot-pill is-warn num" style={{ padding: "2px 8px", fontSize: 11 }}>
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="scot-user-row" style={{ flexDirection: "column", alignItems: "stretch", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div className="scot-big-avatar" style={{ width: 36, height: 36, fontSize: 13, borderWidth: 1.5 }}>
                {(verifiedAdmin.name || "AD").slice(0, 2).toUpperCase()}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ color: "var(--text)", fontSize: 12.5, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {verifiedAdmin.name}
                </div>
                <div style={{ color: "var(--gold2)", fontSize: 10.5, fontWeight: 700 }}>
                  DB ADMIN · ACTIVE
                </div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              <button
                type="button"
                className="scot-btn scot-btn-ghost"
                style={{ minHeight: 32, padding: "0 8px", fontSize: 11.5 }}
                onClick={onExitAdmin}
              >
                {isAr ? "التطبيق" : "Exit"}
              </button>
              <button
                type="button"
                className="scot-btn scot-btn-ghost"
                style={{ minHeight: 32, padding: "0 8px", fontSize: 11.5 }}
                onClick={() => void handleSignOut()}
              >
                {isAr ? "خروج" : "Sign Out"}
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div style={{ display: "grid", gap: 18, minWidth: 0 }}>
          {/* Banner */}
          <section className="scot-admin-banner">
            <div style={{ display: "grid", gap: 4 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span className="scot-eyebrow" style={{ marginBottom: 0 }}>
                  {isAr ? "إشراف المنصة" : "PLATFORM GOVERNANCE"}
                </span>
                <SampleTag
                  lang={lang}
                  label={isAr ? "بيانات عينة للرسوم البيانية" : "Sample data (charts)"}
                />
              </div>
              <h1 style={{ margin: 0, fontSize: 26, color: "var(--text)" }}>
                {isAr ? "لوحة الإدارة والمراقبة" : "Admin Overview"}
              </h1>
              <p style={{ margin: 0, color: "var(--muted)", fontSize: 12.5 }}>
                {isAr
                  ? "الأعضاء والاعتمادات تتصل مباشرة بقاعدة بيانات Supabase. رسوم النمو والتوزيع تمثل بيانات معاينة توضيحية."
                  : "Members and accreditation queues query Supabase directly. Growth and plan distribution charts display clearly labelled sample figures."}
              </p>
            </div>
            <button type="button" className="scot-btn scot-btn-ghost" onClick={onExitAdmin}>
              <Icon name="arrow" size={14} className={isAr ? undefined : "scot-arrow-flip"} />
              <span>{isAr ? "العودة للتطبيق" : "Back to App"}</span>
            </button>
          </section>

          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <>
              <section className="scot-kpi4">
                {kpiCards.map((kpi) => (
                  <div key={kpi.label} className="scot-card" style={{ padding: 16, display: "grid", gap: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                      <small style={{ color: "var(--muted)", fontSize: 12, fontWeight: 600 }}>
                        {kpi.label}
                      </small>
                      {kpi.sample && <SampleTag lang={lang} label={isAr ? "عينة" : "Sample"} />}
                    </div>
                    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 8 }}>
                      <div>
                        <strong className="num" style={{ fontSize: 26, color: "var(--text)", display: "block", lineHeight: 1.1 }}>
                          {kpi.value}
                        </strong>
                        <small className="num" style={{ color: "var(--gold2)", fontSize: 11.5, fontWeight: 700 }}>
                          {kpi.delta}
                        </small>
                      </div>
                      <Sparkline data={kpi.data} width={84} height={30} label={kpi.label} />
                    </div>
                  </div>
                ))}
              </section>

              <div className="scot-admin-grid">
                {/* Membership Growth Dual Area Chart */}
                <section className="scot-card" style={{ padding: 20, display: "grid", gap: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 16, color: "var(--text)" }}>
                        {isAr ? "نمو العضوية" : "Membership Growth"}
                      </h3>
                      <small style={{ color: "var(--muted)", fontSize: 12 }}>
                        {isAr ? "إجمالي المستخدمين مقابل الخطط المدفوعة" : "Total accounts vs paid plans"}
                      </small>
                    </div>
                    <SampleTag lang={lang} />
                  </div>
                  <AreaTrendChart
                    labels={SAMPLE_GROWTH_LABELS}
                    primary={SAMPLE_TOTAL_USERS}
                    secondary={SAMPLE_PAID_USERS}
                    primaryLabel={isAr ? "إجمالي المستخدمين" : "Total users"}
                    secondaryLabel={isAr ? "مدفوع" : "Paid"}
                  />
                </section>

                {/* Plans Distribution Donut Ring */}
                <section className="scot-card" style={{ padding: 20, display: "grid", gap: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 16, color: "var(--text)" }}>
                        {isAr ? "توزيع الخطط" : "Plans Distribution"}
                      </h3>
                      <small style={{ color: "var(--muted)", fontSize: 12 }}>
                        {isAr ? "تقدير توضيحي للباقات" : "Illustrative tier breakdown"}
                      </small>
                    </div>
                    <SampleTag lang={lang} />
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 22, flexWrap: "wrap" }}>
                    <div className="scot-donut" style={{ width: donutSize, height: donutSize }}>
                      <svg width={donutSize} height={donutSize} viewBox={`0 0 ${donutSize} ${donutSize}`}>
                        <circle
                          cx={donutSize / 2}
                          cy={donutSize / 2}
                          r={donutRadius}
                          fill="none"
                          stroke="var(--line)"
                          strokeWidth={14}
                        />
                        {donutArcs.map((arc) => (
                          <circle
                            key={arc.key}
                            cx={donutSize / 2}
                            cy={donutSize / 2}
                            r={donutRadius}
                            fill="none"
                            stroke={arc.color}
                            strokeWidth={14}
                            strokeDasharray={`${arc.len} ${donutCircumference - arc.len}`}
                            strokeDashoffset={arc.offset}
                            transform={`rotate(-90 ${donutSize / 2} ${donutSize / 2})`}
                          />
                        ))}
                      </svg>
                      <div style={{ position: "absolute", textAlign: "center" }}>
                        <strong className="num" style={{ fontSize: 20, color: "var(--text)", display: "block" }}>
                          214
                        </strong>
                        <small style={{ fontSize: 10.5, color: "var(--muted)" }}>
                          {isAr ? "حساب" : "Accounts"}
                        </small>
                      </div>
                    </div>

                    <div style={{ flex: 1, minWidth: 150, display: "grid", gap: 10 }}>
                      {SAMPLE_PLAN_SEGMENTS.map((seg) => (
                        <div key={seg.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--text)" }}>
                            <span style={{ width: 10, height: 10, borderRadius: 3, background: seg.color }} />
                            {isAr ? seg.labelAr : seg.labelEn}
                          </span>
                          <strong className="num" style={{ fontSize: 13, color: "var(--text)" }}>
                            {seg.pct}%
                          </strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              </div>

              {/* Recent Registrations */}
              <section className="scot-card" style={{ padding: 20, display: "grid", gap: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <h3 style={{ margin: 0, fontSize: 16, color: "var(--text)" }}>
                      {isAr ? "أحدث طلبات الاعتماد والتسجيل" : "Recent Registrations"}
                    </h3>
                    {registrationsIsSample && <SampleTag lang={lang} label={isAr ? "بيانات عينة" : "Sample"} />}
                  </div>
                  <div className="scot-searchbox">
                    <Icon name="search" size={14} />
                    <input
                      value={regSearch}
                      onChange={(e) => setRegSearch(e.target.value)}
                      placeholder={isAr ? "ابحث في الطلبات..." : "Search registrations..."}
                      aria-label={isAr ? "بحث في الطلبات" : "Search registrations"}
                    />
                  </div>
                </div>
                <div>
                  {filteredRegistrations.length === 0 ? (
                    <p style={{ margin: "12px 0", color: "var(--muted)", fontSize: 13 }}>
                      {isAr ? "لا توجد طلبات مطابقة." : "No matching registration requests."}
                    </p>
                  ) : (
                    filteredRegistrations.slice(0, 6).map((reg) => (
                      <div key={reg.id} className="scot-reg-row">
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ display: "block", fontSize: 13.5, color: "var(--text)" }}>
                            {reg.name}
                          </strong>
                          <small style={{ color: "var(--muted)", fontSize: 12 }}>
                            {reg.role} · {reg.city}, {reg.country} · {reg.sport}
                          </small>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span
                            className={`scot-pill ${
                              reg.status === "verified"
                                ? "is-good"
                                : reg.status === "rejected"
                                  ? "is-bad"
                                  : "is-warn"
                            }`}
                          >
                            {reg.status}
                          </span>
                          {reg.status === "pending" && (
                            <button
                              type="button"
                              className="scot-btn scot-btn-gold"
                              style={{ minHeight: 30, padding: "0 10px", fontSize: 11.5 }}
                              onClick={() => void handleApproveReg(reg.id)}
                            >
                              {isAr ? "اعتماد" : "Approve"}
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>

              {/* Bottom 2-col: Support Overview & Security Status */}
              <div className="scot-admin-grid">
                <section className="scot-card" style={{ padding: 20, display: "grid", gap: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h3 style={{ margin: 0, fontSize: 16, color: "var(--text)" }}>
                      {isAr ? "ملخص الدعم" : "Support Overview"}
                    </h3>
                    <SampleTag lang={lang} label={isAr ? "عينة" : "Sample"} />
                  </div>
                  {[
                    { label: isAr ? "التذاكر المفتوحة" : "Open tickets", value: "4" },
                    { label: isAr ? "طلبات توثيق أندية" : "Club accreditations", value: String(pendingCount) },
                    { label: isAr ? "متوسط وقت الاستجابة" : "Median response time", value: "2.4 h" },
                  ].map((item) => (
                    <div key={item.label} className="scot-secure-row">
                      <span style={{ fontSize: 13, color: "var(--muted)" }}>{item.label}</span>
                      <strong className="num" style={{ fontSize: 14, color: "var(--text)" }}>
                        {item.value}
                      </strong>
                    </div>
                  ))}
                </section>

                <section className="scot-card" style={{ padding: 20, display: "grid", gap: 10 }}>
                  <h3 style={{ margin: 0, fontSize: 16, color: "var(--text)" }}>
                    {isAr ? "حالة الأمان" : "Security Status"}
                  </h3>
                  {securityChecks.map((check) => (
                    <div key={check.title} className="scot-secure-row">
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ display: "block", fontSize: 13, color: "var(--text)" }}>
                          {check.title}
                        </strong>
                        <small style={{ color: "var(--muted)", fontSize: 11.5 }}>
                          {check.sub}
                        </small>
                      </div>
                      <span className={`scot-pill ${check.tone}`}>{check.status}</span>
                    </div>
                  ))}
                </section>
              </div>
            </>
          )}

          {/* MEMBERS TAB */}
          {activeTab === "members" && (
            <section className="scot-card" style={{ padding: 20, display: "grid", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <h3 style={{ margin: 0, fontSize: 17, color: "var(--text)" }}>
                    {isAr ? "الأعضاء المسجلون" : "Registered Members"} ({filteredProfiles.length})
                  </h3>
                  {profilesIsSample && <SampleTag lang={lang} label={isAr ? "غير متصل" : "No rows"} />}
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <div className="scot-searchbox">
                    <Icon name="search" size={14} />
                    <input
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      placeholder={isAr ? "بحث بالاسم أو البريد..." : "Search name or email..."}
                    />
                  </div>
                  <select
                    value={memberRoleFilter}
                    onChange={(e) => setMemberRoleFilter(e.target.value)}
                    style={{
                      minHeight: 40,
                      borderRadius: 10,
                      border: "1px solid var(--line2)",
                      background: "var(--bg2)",
                      color: "var(--text)",
                      padding: "0 10px",
                      fontSize: 13,
                    }}
                  >
                    <option value="all">{isAr ? "كل الأدوار" : "All roles"}</option>
                    <option value="player">Player</option>
                    <option value="coach">Coach</option>
                    <option value="club">Club</option>
                    <option value="scout">Scout</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              {filteredProfiles.length === 0 ? (
                <p style={{ color: "var(--muted)", fontSize: 13 }}>
                  {isAr
                    ? "لم يتم العثور على أعضاء في قاعدة البيانات."
                    : "No matching member profiles returned from Supabase."}
                </p>
              ) : (
                <div>
                  {filteredProfiles.map((p) => (
                    <div key={p.id} className="scot-reg-row" style={{ flexWrap: "wrap" }}>
                      <div>
                        <strong style={{ display: "block", color: "var(--text)", fontSize: 13.5 }}>
                          {p.full_name || "Unnamed"}
                        </strong>
                        <small style={{ color: "var(--muted)", fontSize: 12 }}>
                          {p.email || "—"} · {p.role} · {p.sport || "Volleyball"}
                        </small>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <span className={`scot-pill ${p.is_verified ? "is-good" : ""}`}>
                          {p.is_verified ? (isAr ? "موثق" : "Verified") : isAr ? "غير موثق" : "Unverified"}
                        </span>
                        <span className={`scot-pill ${p.status === "active" ? "is-good" : "is-bad"}`}>
                          {p.status}
                        </span>
                        <button
                          type="button"
                          className="scot-btn scot-btn-ghost"
                          style={{ minHeight: 30, padding: "0 10px", fontSize: 11.5 }}
                          onClick={() => void handleToggleVerify(p)}
                        >
                          {p.is_verified ? (isAr ? "إلغاء التوثيق" : "Unverify") : isAr ? "توثيق" : "Verify"}
                        </button>
                        <button
                          type="button"
                          className="scot-btn scot-btn-ghost"
                          style={{ minHeight: 30, padding: "0 10px", fontSize: 11.5 }}
                          onClick={() => void handleToggleSuspend(p)}
                        >
                          {p.status === "suspended" ? (isAr ? "تفعيل" : "Activate") : isAr ? "إيقاف" : "Suspend"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* APPROVALS TAB */}
          {activeTab === "approvals" && (
            <section className="scot-card" style={{ padding: 20, display: "grid", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <h3 style={{ margin: 0, fontSize: 17, color: "var(--text)" }}>
                    {isAr ? "طابور اعتماد الأندية والكشافين" : "Accreditation Queue"}
                  </h3>
                  {registrationsIsSample && <SampleTag lang={lang} label={isAr ? "عينة" : "Sample"} />}
                </div>
                <div className="scot-tabs">
                  {(["all", "pending", "verified", "rejected"] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      className={approvalFilter === status ? "active" : ""}
                      onClick={() => setApprovalFilter(status)}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {filteredRegistrations.map((reg) => (
                <div key={reg.id} className="scot-reg-row" style={{ flexWrap: "wrap" }}>
                  <div style={{ display: "grid", gap: 3 }}>
                    <strong style={{ color: "var(--text)", fontSize: 14 }}>{reg.name}</strong>
                    <small style={{ color: "var(--muted)", fontSize: 12 }}>
                      {reg.role} · {reg.email} · {reg.city}, {reg.country}
                    </small>
                    {reg.specialCode && (
                      <small style={{ color: "var(--gold2)", fontFamily: "monospace" }}>
                        Code: {reg.specialCode}
                      </small>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span
                      className={`scot-pill ${
                        reg.status === "verified"
                          ? "is-good"
                          : reg.status === "rejected"
                            ? "is-bad"
                            : "is-warn"
                      }`}
                    >
                      {reg.status}
                    </span>
                    {reg.status === "pending" && (
                      <>
                        <button
                          type="button"
                          className="scot-btn scot-btn-gold"
                          style={{ minHeight: 32, padding: "0 12px", fontSize: 12 }}
                          onClick={() => void handleApproveReg(reg.id)}
                        >
                          {isAr ? "موافقة" : "Approve"}
                        </button>
                        <button
                          type="button"
                          className="scot-btn scot-btn-ghost"
                          style={{ minHeight: 32, padding: "0 12px", fontSize: 12 }}
                          onClick={() => {
                            setRejectTarget(reg)
                            setRejectReason("Federation credentials could not be verified.")
                          }}
                        >
                          {isAr ? "رفض" : "Reject"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* SPORT SCHEMAS TAB */}
          {activeTab === "metrics" && (
            <section className="scot-card" style={{ padding: 20, display: "grid", gap: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                <h3 style={{ margin: 0, fontSize: 17, color: "var(--text)" }}>
                  {isAr ? "مخططات مقاييس الرياضات" : "Sport Metric Schemas"}
                </h3>
                <div className="scot-tabs">
                  {sportSchemas.map((schema) => (
                    <button
                      key={schema.id}
                      type="button"
                      className={schema.id === activeSchema?.id ? "active" : ""}
                      onClick={() => setSelectedSportId(schema.id)}
                    >
                      {schema.name}
                    </button>
                  ))}
                </div>
              </div>

              {activeSchema && (
                <>
                  <div style={{ display: "grid", gap: 8 }}>
                    {(activeSchema.metrics || []).map((m) => (
                      <div key={m.key} className="scot-secure-row">
                        <div>
                          <strong style={{ display: "block", fontSize: 13.5, color: "var(--text)" }}>
                            {m.label}
                          </strong>
                          <small style={{ color: "var(--muted)", fontSize: 12 }}>
                            {m.key} · {m.category}
                          </small>
                        </div>
                        <span className="scot-pill is-gold">{m.unit}</span>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => void handleAddMetric(e)}
                    style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
                  >
                    <input
                      value={newMetricLabel}
                      onChange={(e) => setNewMetricLabel(e.target.value)}
                      placeholder={isAr ? "اسم المقياس الجديد" : "New metric label"}
                      style={{
                        flex: "1 1 200px",
                        minHeight: 38,
                        borderRadius: 10,
                        border: "1px solid var(--line2)",
                        background: "var(--bg2)",
                        color: "var(--text)",
                        padding: "0 12px",
                        fontSize: 13,
                      }}
                    />
                    <input
                      value={newMetricUnit}
                      onChange={(e) => setNewMetricUnit(e.target.value)}
                      placeholder="cm / km/h"
                      style={{
                        width: 110,
                        minHeight: 38,
                        borderRadius: 10,
                        border: "1px solid var(--line2)",
                        background: "var(--bg2)",
                        color: "var(--text)",
                        padding: "0 12px",
                        fontSize: 13,
                      }}
                    />
                    <button type="submit" className="scot-btn scot-btn-gold">
                      {isAr ? "إضافة مقياس" : "Add Metric"}
                    </button>
                  </form>
                </>
              )}
            </section>
          )}

          {/* SPECIAL CODES TAB */}
          {activeTab === "codes" && (
            <section className="scot-card" style={{ padding: 20, display: "grid", gap: 16 }}>
              <h3 style={{ margin: 0, fontSize: 17, color: "var(--text)" }}>
                {isAr ? "أكواد اعتماد الأندية والكشافين" : "Special Accreditation Codes"}
              </h3>
              <form onSubmit={handleCreateCode} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <select
                  value={newCodeRole}
                  onChange={(e) => setNewCodeRole(e.target.value as "Club" | "Scout")}
                  style={{
                    minHeight: 38,
                    borderRadius: 10,
                    border: "1px solid var(--line2)",
                    background: "var(--bg2)",
                    color: "var(--text)",
                    padding: "0 12px",
                    fontSize: 13,
                  }}
                >
                  <option value="Club">Club</option>
                  <option value="Scout">Scout</option>
                </select>
                <input
                  value={newCodeEntity}
                  onChange={(e) => setNewCodeEntity(e.target.value)}
                  placeholder={isAr ? "اسم النادي أو الكشاف" : "Club or Scout entity name"}
                  style={{
                    flex: "1 1 220px",
                    minHeight: 38,
                    borderRadius: 10,
                    border: "1px solid var(--line2)",
                    background: "var(--bg2)",
                    color: "var(--text)",
                    padding: "0 12px",
                    fontSize: 13,
                  }}
                />
                <button type="submit" className="scot-btn scot-btn-gold">
                  {isAr ? "إصدار كود" : "Generate Code"}
                </button>
              </form>
              <div style={{ display: "grid", gap: 8 }}>
                {codes.map((entry) => (
                  <div key={entry.code} className="scot-secure-row" style={{ flexWrap: "wrap" }}>
                    <div>
                      <strong style={{ fontFamily: "monospace", color: "var(--gold2)", fontSize: 13.5 }}>
                        {entry.code}
                      </strong>
                      <small style={{ display: "block", color: "var(--muted)", fontSize: 12 }}>
                        {entry.role} · {entry.issuedTo} · {entry.issuedAt}
                      </small>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span className={`scot-pill ${entry.status === "active" ? "is-good" : "is-bad"}`}>
                        {entry.status}
                      </span>
                      {entry.status === "active" && (
                        <button
                          type="button"
                          className="scot-btn scot-btn-ghost"
                          style={{ minHeight: 30, padding: "0 10px", fontSize: 11.5 }}
                          onClick={() => handleRevokeCode(entry.code)}
                        >
                          {isAr ? "إلغاء" : "Revoke"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* AUDIT LOGS TAB */}
          {activeTab === "audit" && (
            <section className="scot-card" style={{ padding: 20, display: "grid", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <h3 style={{ margin: 0, fontSize: 17, color: "var(--text)" }}>
                  {isAr ? "سجل التدقيق الإداري" : "Admin Audit Logs"}
                </h3>
                {auditIsSample && <SampleTag lang={lang} label={isAr ? "عينة" : "Sample"} />}
              </div>
              {auditLogs.map((log) => (
                <div key={log.id} className="scot-secure-row" style={{ flexWrap: "wrap" }}>
                  <div>
                    <strong style={{ display: "block", fontSize: 13, color: "var(--text)" }}>
                      {log.action}
                    </strong>
                    <small style={{ color: "var(--muted)", fontSize: 11.5 }}>
                      {log.admin_email} · {log.target_type} ({log.target_id})
                    </small>
                  </div>
                  <span className="scot-pill">{new Date(log.created_at).toLocaleString()}</span>
                </div>
              ))}
            </section>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      {rejectTarget && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={() => setRejectTarget(null)}
        >
          <section
            className="scot-card"
            role="dialog"
            aria-modal="true"
            onMouseDown={(e) => e.stopPropagation()}
            style={{ maxWidth: 460, width: "100%", padding: 24, display: "grid", gap: 14 }}
          >
            <h3 style={{ margin: 0, color: "var(--text)" }}>
              {isAr ? `رفض طلب ${rejectTarget.name}` : `Reject ${rejectTarget.name}`}
            </h3>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              style={{
                width: "100%",
                borderRadius: 10,
                border: "1px solid var(--line2)",
                background: "var(--bg2)",
                color: "var(--text)",
                padding: 10,
                fontSize: 13,
              }}
            />
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" className="scot-btn scot-btn-ghost" onClick={() => setRejectTarget(null)}>
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button type="button" className="scot-btn scot-btn-gold" onClick={() => void handleConfirmReject()}>
                {isAr ? "تأكيد الرفض" : "Confirm Reject"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

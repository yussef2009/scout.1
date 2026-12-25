import React, { useEffect, useMemo, useRef, useState } from "react"
import type { ProfileRecord } from "../App"
import type { MediaClip } from "../media/MediaCenterPage"
import type { DetectedPlayer, VideoAnalysisReport } from "../video-analysis"
import type { SavedScoutReport } from "../components/ScoutVaultModal"
import { STORAGE_KEYS } from "../services/storageKeys"
import { VOLLEYBALL_ATHLETES } from "../config/athletes"
import { SCOT_LOGO_CREST } from "../logo-data"
import ProfileIcon from "./ProfileIcons"
import ProfileVideoStudio from "./ProfileVideoStudio"
import {
  computeProfileStrength,
  getPlanMeta,
  getProfileCopy,
  loadProfileExtras,
  saveProfileExtras,
  type ProfileExtras,
  type ProfileTabId,
} from "./profileTranslations"
import "./profile.css"

export interface ProfilePageProps {
  sport: string
  role: string
  name: string
  email?: string
  emailVerified?: boolean
  authenticated?: boolean
  country?: string
  city?: string
  memberSince?: string
  lastSignInAt?: string
  avatarUrl?: string
  model: string
  frameCount: number
  apiKey: string
  onOpenSettings: () => void
  onModelChange: (model: string) => void
  demoMode?: boolean
  mediaClips?: MediaClip[]
  onAddMediaClip?: (clip: MediaClip) => void
  onOpenMediaCenter?: () => void
  onOpenPerformanceReport?: (report?: VideoAnalysisReport | null) => void
  profileRecords?: ProfileRecord[]
  onSaveProfileRecord?: (record: ProfileRecord) => void
  userPlan?: string
  onOpenPlans?: () => void
  lang?: "en" | "ar"
  theme?: string
  setTheme?: (theme: string) => void
  onNavigate?: (view: string) => void
  onOpenSupport?: () => void
  onSaveName?: (name: string) => void
  onSaveCity?: (city: string) => void
  onSaveCountry?: (country: string) => void
  onOpenAuth?: () => void
  onSignOut?: () => void
  onToggleLang?: () => void
  onToggleDemo?: (forced?: boolean) => void
  liveCamPanel?: React.ReactNode
  clubTeamsPanel?: React.ReactNode
  privacyPanel?: React.ReactNode
}

interface UnifiedReportRow {
  id: string
  title: string
  meta: string
  sport: string
  date: string
  status: "completed" | "in_progress"
  score?: number
  grade?: string
  thumbnail?: string
  isSample?: boolean
  rawReport?: VideoAnalysisReport | null
}

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "SC"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function formatDateLabel(isoOrDate: string | undefined, lang: "en" | "ar"): string | null {
  if (!isoOrDate) return null
  const parsed = new Date(isoOrDate)
  if (Number.isNaN(parsed.getTime())) return null
  return parsed.toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function formatMemberYear(isoOrDate: string | undefined, lang: "en" | "ar"): string | null {
  if (!isoOrDate) return null
  const parsed = new Date(isoOrDate)
  if (Number.isNaN(parsed.getTime())) return null
  return parsed.toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", {
    month: "short",
    year: "numeric",
  })
}

function buildSparklinePoints(values: number[]): string {
  const data = values.length >= 2 ? values : values.length === 1 ? [values[0] * 0.72, values[0]] : [18, 22, 19, 25, 21, 24]
  const min = Math.min(...data)
  const max = Math.max(...data)
  const span = Math.max(1, max - min)
  const w = 160
  const h = 24
  return data
    .map((v, i) => {
      const x = (i / Math.max(1, data.length - 1)) * w
      const y = h - ((v - min) / span) * (h - 6) - 3
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(" ")
}

function readStoredList(key: string): string[] {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : []
  } catch {
    return []
  }
}

function readVaultReports(): SavedScoutReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PLAYER_VAULT)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function ProfilePage({
  sport,
  role,
  name,
  email = "",
  emailVerified = false,
  authenticated = false,
  country = "",
  city = "",
  memberSince,
  lastSignInAt,
  avatarUrl,
  model,
  frameCount,
  apiKey,
  onOpenSettings,
  onModelChange,
  demoMode = true,
  mediaClips = [],
  onAddMediaClip,
  onOpenMediaCenter,
  onOpenPerformanceReport,
  profileRecords = [],
  onSaveProfileRecord,
  userPlan,
  onOpenPlans,
  lang = "en",
  theme = "Dark",
  setTheme,
  onNavigate,
  onOpenSupport,
  onSaveName,
  onSaveCity,
  onSaveCountry,
  onOpenAuth,
  onSignOut,
  onToggleLang,
  onToggleDemo,
  liveCamPanel,
  clubTeamsPanel,
  privacyPanel,
}: ProfilePageProps) {
  const isAr = lang === "ar"
  const copy = useMemo(() => getProfileCopy(lang), [lang])
  const effectivePlan = authenticated ? (userPlan || "FREE") : "FREE"
  const planMeta = useMemo(() => getPlanMeta(effectivePlan, lang), [effectivePlan, lang])

  const formatReportCount = (count: number) => {
    if (isAr) {
      if (count === 1) return copy.reports.reportCountSingular
      if (count === 2) return copy.reports.reportCountDual
      return copy.reports.reportCountLabel
    }
    return count === 1 ? copy.reports.reportCountSingular : copy.reports.reportCountLabel
  }
  const formatClipCount = (count: number) =>
    count === 1 ? copy.stats.clipSingular : copy.stats.clipsSuffix
  const formatFromReports = (count: number) =>
    count === 1 ? copy.stats.fromReportSingular : copy.stats.fromReportsSuffix

  const [activeTab, setActiveTab] = useState<ProfileTabId>("overview")
  const [extras, setExtras] = useState<ProfileExtras>(() => loadProfileExtras())
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [sessionReports, setSessionReports] = useState<
    { player?: DetectedPlayer; report: VideoAnalysisReport }[]
  >([])
  const [manualPlayersCount, setManualPlayersCount] = useState(0)
  const [toast, setToast] = useState("")
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const studioRef = useRef<HTMLDivElement | null>(null)

  const [editModalOpen, setEditModalOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [reportSearch, setReportSearch] = useState("")
  const [reportFilter, setReportFilter] = useState<"all" | "completed" | "in_progress">("all")
  const [followModal, setFollowModal] = useState<"followers" | "following" | null>(null)

  // Editable form draft (shared between Edit Modal & Personal Information tab)
  const [draftName, setDraftName] = useState(name)
  const [draftCity, setDraftCity] = useState(city)
  const [draftCountry, setDraftCountry] = useState(country)
  const [draftSpecialization, setDraftSpecialization] = useState(extras.specialization)
  const [draftPhone, setDraftPhone] = useState(extras.phone)
  const [draftDob, setDraftDob] = useState(extras.dateOfBirth)
  const [draftBio, setDraftBio] = useState(extras.bio)
  const [draftTags, setDraftTags] = useState(extras.tags.join(", "))

  useEffect(() => {
    setDraftName(name)
  }, [name])

  useEffect(() => {
    setDraftCity(city)
  }, [city])

  useEffect(() => {
    setDraftCountry(country)
  }, [country])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  // Escape closes modals & notifications popover
  useEffect(() => {
    if (!editModalOpen && !followModal && !notificationsOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setEditModalOpen(false)
        setFollowModal(null)
        setNotificationsOpen(false)
      }
    }
    document.addEventListener("keydown", handleKey)
    return () => document.removeEventListener("keydown", handleKey)
  }, [editModalOpen, followModal, notificationsOpen])

  const showToast = (message: string) => {
    setToast(message)
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setToast(""), 3200)
  }

  const syncDraftFromCurrent = () => {
    setDraftName(name)
    setDraftCity(city)
    setDraftCountry(country)
    setDraftSpecialization(extras.specialization)
    setDraftPhone(extras.phone)
    setDraftDob(extras.dateOfBirth)
    setDraftBio(extras.bio)
    setDraftTags(extras.tags.join(", "))
  }

  const handleSaveProfileForm = (e?: React.FormEvent) => {
    e?.preventDefault()
    const cleanName = draftName.trim()
    if (cleanName) onSaveName?.(cleanName)
    onSaveCity?.(draftCity.trim())
    onSaveCountry?.(draftCountry.trim())
    const nextExtras: ProfileExtras = {
      ...extras,
      specialization: draftSpecialization.trim(),
      phone: draftPhone.trim(),
      dateOfBirth: draftDob.trim(),
      bio: draftBio.trim(),
      tags: draftTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 8),
    }
    setExtras(nextExtras)
    saveProfileExtras(nextExtras)
    setEditModalOpen(false)
    showToast(copy.personalForm.savedToast)
  }

  const handleToggleTwoFactor = () => {
    showToast(copy.security.twoFactorOff)
  }

  const handleShareProfile = async () => {
    const locationText = [city, country].filter(Boolean).join(", ")
    const summary = `${name} — ${role} · ${sport}${locationText ? ` · ${locationText}` : ""} | SCOT (${planMeta.badgeLabel}) ${window.location.href}`
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summary)
        showToast(copy.hero.shareCopied)
        return
      }
      showToast(copy.hero.shareFailed)
    } catch {
      showToast(copy.hero.shareFailed)
    }
  }

  const followersList = useMemo(() => readStoredList(STORAGE_KEYS.FOLLOWERS), [])
  const followingList = useMemo(() => readStoredList(STORAGE_KEYS.FOLLOWING), [])
  const vaultReports = useMemo(() => readVaultReports(), [profileRecords, sessionReports, demoMode])

  // Real clips filtered honestly by demoMode
  const visibleClips = useMemo(() => {
    if (demoMode) return mediaClips
    return mediaClips.filter((clip) => !clip.id.startsWith("clip-demo-"))
  }, [mediaClips, demoMode])

  const hasOnlyDemoClips =
    demoMode &&
    visibleClips.length > 0 &&
    visibleClips.every((clip) => clip.id.startsWith("clip-demo-") || !clip.verified)

  // Unified saved reports built ONLY from real session reports, profileRecords, and ScoutVault
  const unifiedReports = useMemo<UnifiedReportRow[]>(() => {
    const rows: UnifiedReportRow[] = []
    const seen = new Set<string>()

    sessionReports.forEach((item, idx) => {
      const id = `session-${item.player?.id || idx}-${item.report.overallScore}`
      if (seen.has(id)) return
      seen.add(id)
      rows.push({
        id,
        title: `${sport}: ${item.player?.label || name}`,
        meta: `${isAr ? "تحليل مباشر" : "Live analysis"} · ${item.report.overallScore}/100 · ${isAr ? "الدرجة" : "Grade"} ${item.report.overallGrade}`,
        sport,
        date: formatDateLabel(new Date().toISOString(), lang) || "",
        status: "completed",
        score: item.report.overallScore,
        grade: item.report.overallGrade,
        thumbnail: visibleClips[0]?.image || VOLLEYBALL_ATHLETES[0]?.image,
        isSample: false,
        rawReport: item.report,
      })
    })

    profileRecords.forEach((rec, idx) => {
      const isSeedRecord = rec.id === "rec-initial-01"
      if (!demoMode && isSeedRecord) return
      if (seen.has(rec.id)) return
      seen.add(rec.id)
      const clipThumb = visibleClips[idx % Math.max(1, visibleClips.length)]?.image
      rows.push({
        id: rec.id,
        title: `${rec.sport}: ${rec.playerName}`,
        meta: `${rec.date} · ${rec.overallScore}/100 · ${isAr ? "الدرجة" : "Grade"} ${rec.overallGrade}`,
        sport: rec.sport,
        date: rec.date,
        status: rec.verified ? "completed" : "in_progress",
        score: rec.overallScore,
        grade: rec.overallGrade,
        thumbnail: clipThumb || VOLLEYBALL_ATHLETES[idx % VOLLEYBALL_ATHLETES.length]?.image,
        isSample: isSeedRecord,
      })
    })

    vaultReports.forEach((vr, idx) => {
      const isSeedVault = vr.id === "vault-1" || vr.id === "vault-2"
      if (!demoMode && isSeedVault) return
      if (seen.has(vr.id)) return
      seen.add(vr.id)
      rows.push({
        id: vr.id,
        title: `${vr.sport}: ${vr.athleteName}`,
        meta: `${vr.date} · ${vr.position} · ${vr.score}/100`,
        sport: vr.sport,
        date: vr.date,
        status: "completed",
        score: vr.score,
        grade: vr.grade,
        thumbnail: VOLLEYBALL_ATHLETES[(idx + 1) % VOLLEYBALL_ATHLETES.length]?.image,
        isSample: isSeedVault,
        rawReport: vr.report,
      })
    })

    // Include uploaded un-analyzed video clips as "in_progress"
    visibleClips
      .filter((c) => !c.verified && !c.id.startsWith("clip-demo-"))
      .forEach((clip) => {
        if (seen.has(clip.id)) return
        seen.add(clip.id)
        rows.push({
          id: clip.id,
          title: clip.title || clip.session,
          meta: `${clip.date || clip.session} · ${clip.duration || clip.sport}`,
          sport: clip.sport || sport,
          date: clip.date || "",
          status: "in_progress",
          thumbnail: clip.image,
          isSample: false,
        })
      })

    return rows
  }, [sessionReports, profileRecords, vaultReports, visibleClips, demoMode, sport, name, isAr, lang])

  const filteredReports = useMemo(() => {
    const q = reportSearch.trim().toLowerCase()
    return unifiedReports.filter((item) => {
      if (reportFilter !== "all" && item.status !== reportFilter) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.sport.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q)
      )
    })
  }, [unifiedReports, reportSearch, reportFilter])

  // Honest KPI metrics derived solely from real state
  const analyzedVideosCount = visibleClips.length + sessionReports.length
  const scoredReports = unifiedReports.filter((r) => typeof r.score === "number")
  const avgScore100 =
    scoredReports.length > 0
      ? Math.round(scoredReports.reduce((sum, r) => sum + (r.score ?? 0), 0) / scoredReports.length)
      : null
  const avgRating5 = avgScore100 !== null ? (avgScore100 / 20).toFixed(1) : null
  const hasOnlySampleScores =
    scoredReports.length > 0 && scoredReports.every((r) => r.isSample)

  const uniqueAthletesCount = useMemo(() => {
    const set = new Set<string>()
    sessionReports.forEach((s) => {
      if (s.player?.label) set.add(s.player.label.toLowerCase())
    })
    profileRecords.forEach((r) => {
      if (demoMode || r.id !== "rec-initial-01") {
        set.add(r.playerName.toLowerCase())
      }
    })
    followingList.forEach((f) => set.add(f.toLowerCase()))
    return Math.max(set.size, manualPlayersCount)
  }, [sessionReports, profileRecords, followingList, manualPlayersCount, demoMode])

  const totalReportsCount = unifiedReports.length
  const completedReportsCount = unifiedReports.filter((r) => r.status === "completed").length

  const sparklinePoints = useMemo(() => {
    const scores = scoredReports.map((r) => r.score ?? 75)
    return buildSparklinePoints(scores)
  }, [scoredReports])

  const profileStrength = useMemo(
    () =>
      computeProfileStrength({
        name,
        email,
        authenticated,
        city,
        country,
        bio: extras.bio,
        specialization: extras.specialization,
        phone: extras.phone,
        dateOfBirth: extras.dateOfBirth,
        hasApiKey: Boolean(apiKey),
        hasActivity: analyzedVideosCount > 0 || totalReportsCount > 0,
        lang,
      }),
    [name, email, authenticated, city, country, extras, apiKey, analyzedVideosCount, totalReportsCount, lang],
  )

  const locationLabel = [city, country].filter(Boolean).join(", ")
  const memberSinceLabel = formatMemberYear(memberSince, lang)
  const lastLoginLabel = formatDateLabel(lastSignInAt, lang)
  const displayTags =
    extras.tags.length > 0
      ? extras.tags
      : [sport, role, ...(extras.specialization ? [extras.specialization] : [])].filter(Boolean)

  const scrollToStudio = () => {
    setActiveTab("overview")
    requestAnimationFrame(() => {
      studioRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    })
  }

  const tabs: { id: ProfileTabId; label: string; badge?: number }[] = [
    { id: "overview", label: copy.tabs.overview },
    { id: "personal", label: copy.tabs.personal },
    { id: "reports", label: copy.tabs.reports, badge: totalReportsCount > 0 ? totalReportsCount : undefined },
    { id: "security", label: copy.tabs.security },
    { id: "preferences", label: copy.tabs.preferences },
    { id: "billing", label: copy.tabs.billing },
  ]

  const renderReportRow = (item: UnifiedReportRow) => (
    <div key={item.id} className="scot-prof-report-row">
      <div className="scot-prof-report-thumb">
        {item.thumbnail ? (
          <img src={item.thumbnail} alt="" loading="lazy" />
        ) : (
          <ProfileIcon name="video" size={20} />
        )}
      </div>
      <div className="scot-prof-report-info">
        <div className="scot-prof-report-title-row">
          <strong>{item.title}</strong>
          {item.isSample && (
            <span className="scot-prof-sample-pill">{copy.stats.sampleTag}</span>
          )}
        </div>
        <span className="scot-prof-report-meta">{item.meta}</span>
      </div>
      <span
        className={`scot-prof-status-pill ${
          item.status === "completed" ? "is-completed" : "is-progress"
        }`}
      >
        {item.status === "completed" ? copy.reports.completed : copy.reports.inProgress}
      </span>
      <div className="scot-prof-report-actions">
        <button
          type="button"
          className="scot-prof-icon-btn"
          title={copy.reports.downloadReport}
          aria-label={`${copy.reports.downloadReport}: ${item.title}`}
          onClick={() => onOpenPerformanceReport?.(item.rawReport ?? null)}
        >
          <ProfileIcon name="download" size={16} />
        </button>
        <button
          type="button"
          className="scot-prof-icon-btn"
          title={copy.reports.openReport}
          aria-label={`${copy.reports.openReport}: ${item.title}`}
          onClick={() => onOpenPerformanceReport?.(item.rawReport ?? null)}
        >
          <ProfileIcon name="moreHorizontal" size={16} />
        </button>
      </div>
    </div>
  )

  return (
    <div className={`scot-prof-shell${mobileNavOpen ? " is-mobile-nav-open" : ""}`} dir={isAr ? "rtl" : "ltr"}>
      {mobileNavOpen && (
        <div
          className="scot-drawer-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}
      {/* Left Navigation Sidebar (Mockup 3965acd6) */}
      <aside
        className={`scot-prof-sidebar${mobileNavOpen ? " is-open" : ""}`}
        aria-label={isAr ? "تنقّل الملف الشخصي" : "Profile workspace navigation"}
      >
        <button
          type="button"
          className="scot-prof-brand-btn"
          onClick={() => onNavigate?.("Home")}
          aria-label={isAr ? "SCOT – الرئيسية" : "SCOT – Home"}
        >
          <span className="logo-mark" aria-hidden="true">
            <img src={SCOT_LOGO_CREST} alt="SCOT Crest" className="logo-crest-img" />
          </span>
          <span className="scot-prof-brand-stack" dir="ltr">
            <strong>SCOT</strong>
            <small>{isAr ? "ذكاء الأداء الرياضي" : "SPORTS INTELLIGENCE"}</small>
          </span>
        </button>

        <nav className="scot-prof-sidebar-nav" aria-label={isAr ? "القائمة الرئيسية" : "Workspace menu"}>
          <button
            type="button"
            className="scot-prof-nav-item"
            onClick={() => onNavigate?.("Dashboard")}
          >
            <ProfileIcon name="grid" size={17} />
            <span>{copy.sidebar.dashboard}</span>
          </button>
          <button
            type="button"
            className="scot-prof-nav-item"
            onClick={scrollToStudio}
          >
            <ProfileIcon name="video" size={17} />
            <span>{copy.sidebar.videoAnalysis}</span>
          </button>
          <button
            type="button"
            className="scot-prof-nav-item"
            onClick={() => onNavigate?.("FullDashboard")}
          >
            <ProfileIcon name="users" size={17} />
            <span>{copy.sidebar.athletes}</span>
            {uniqueAthletesCount > 0 && (
              <span className="scot-prof-nav-count">{uniqueAthletesCount}</span>
            )}
          </button>
          <button
            type="button"
            className="scot-prof-nav-item"
            onClick={() => setActiveTab("reports")}
          >
            <ProfileIcon name="fileText" size={17} />
            <span>{copy.sidebar.reports}</span>
          </button>
          <button
            type="button"
            className="scot-prof-nav-item"
            onClick={() => (onOpenMediaCenter ? onOpenMediaCenter() : onNavigate?.("MediaCenter"))}
          >
            <ProfileIcon name="calendar" size={17} />
            <span>{copy.sidebar.calendar}</span>
          </button>
          <button
            type="button"
            className="scot-prof-nav-item"
            onClick={() => onNavigate?.("Explore")}
          >
            <ProfileIcon name="messageSquare" size={17} />
            <span>{copy.sidebar.messages}</span>
          </button>

          <span className="scot-prof-sidebar-divider">{copy.generalHeading}</span>

          <button
            type="button"
            className="scot-prof-nav-item is-active"
            aria-current="page"
            onClick={() => setActiveTab("overview")}
          >
            <ProfileIcon name="verified" size={17} />
            <span>{copy.sidebar.profile}</span>
          </button>
          <button
            type="button"
            className="scot-prof-nav-item"
            onClick={onOpenSettings}
          >
            <ProfileIcon name="settings" size={17} />
            <span>{copy.sidebar.settings}</span>
          </button>
          {onOpenSupport && (
            <button
              type="button"
              className="scot-prof-nav-item"
              onClick={onOpenSupport}
            >
              <ProfileIcon name="help" size={17} />
              <span>{copy.sidebar.help}</span>
            </button>
          )}
        </nav>

        <div className="scot-prof-sidebar-bottom">
          <div className="scot-prof-promo-card">
            <div className="scot-prof-promo-head">
              <ProfileIcon name="crown" size={16} />
              <span>{copy.sidebar.promoTitle}</span>
            </div>
            <p>{copy.sidebar.promoBody}</p>
            <button
              type="button"
              className="scot-prof-promo-btn"
              onClick={onOpenPlans}
            >
              <span>{copy.sidebar.upgradePlan}</span>
              <ProfileIcon name="chevronRight" size={14} className="scot-prof-flip-rtl" />
            </button>
          </div>

          <div className="scot-prof-sidebar-user">
            <div className="scot-prof-sidebar-avatar" aria-hidden="true">
              {avatarUrl ? (
                <img src={avatarUrl} alt="" />
              ) : (
                <span>{getInitials(name)}</span>
              )}
            </div>
            <div className="scot-prof-sidebar-user-meta">
              <strong>{name}</strong>
              <span>{role}</span>
            </div>
            <button
              type="button"
              className="scot-prof-icon-btn"
              aria-label={isAr ? "إعدادات الحساب" : "Account settings"}
              onClick={onOpenSettings}
            >
              <ProfileIcon name="moreHorizontal" size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Stage */}
      <div className="scot-prof-main">
        {/* Top Breadcrumb + Search + Bell + EN/Arabic Toggle + Avatar (Mockup 3965acd6) */}
        <div className="scot-prof-breadcrumb">
          <div className="scot-prof-crumb-trail">
            <button
              type="button"
              className="scot-mobile-drawer-btn"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={isAr ? "افتح قائمة الملف" : "Open profile menu"}
              aria-expanded={mobileNavOpen}
            >
              <ProfileIcon name={mobileNavOpen ? "close" : "menu"} size={18} />
            </button>
            <button
              type="button"
              className="scot-prof-crumb-btn"
              onClick={() => onNavigate?.("Home")}
            >
              {copy.breadcrumbHome}
            </button>
            <ProfileIcon name="chevronRight" size={13} className="scot-prof-flip-rtl" />
            <span className="scot-prof-crumb-current">{copy.breadcrumbProfile}</span>
            {demoMode && (
              <span className="scot-prof-sample-pill" style={{ marginInlineStart: 8 }}>
                <ProfileIcon name="sparkle" size={12} />
                <span>{copy.hero.sampleBadge}</span>
              </span>
            )}
          </div>

          <div className="scot-prof-top-controls">
            <form
              className="scot-prof-top-search"
              onSubmit={(e) => {
                e.preventDefault()
                setActiveTab("reports")
              }}
            >
              <ProfileIcon name="search" size={14} />
              <input
                type="search"
                value={reportSearch}
                onChange={(e) => setReportSearch(e.target.value)}
                placeholder={copy.sidebar.topSearchPlaceholder}
                aria-label={copy.sidebar.topSearchPlaceholder}
              />
            </form>

            <div className="scot-prof-notif-anchor">
              <button
                type="button"
                className="scot-prof-icon-btn"
                aria-label={isAr ? "الإشعارات" : "Notifications"}
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen((prev) => !prev)}
              >
                <ProfileIcon name="bell" size={16} />
              </button>
              {notificationsOpen && (
                <div
                  className="scot-prof-notif-popover"
                  role="region"
                  aria-label={isAr ? "لوحة الإشعارات" : "Notifications"}
                >
                  <div className="scot-prof-notif-head">
                    <strong>{isAr ? "الإشعارات" : "Notifications"}</strong>
                    <button
                      type="button"
                      className="scot-prof-icon-btn"
                      aria-label={isAr ? "إغلاق الإشعارات" : "Close notifications"}
                      onClick={() => setNotificationsOpen(false)}
                    >
                      <ProfileIcon name="close" size={14} />
                    </button>
                  </div>
                  <p>
                    {authenticated
                      ? isAr
                        ? "لا توجد إشعارات جديدة في هذه الجلسة."
                        : "No notifications yet."
                      : isAr
                        ? "سجّل الدخول لعرض إشعارات حسابك."
                        : "Sign in to view account notifications."}
                  </p>
                </div>
              )}
            </div>

            {onToggleLang && (
              <div className="scot-prof-lang-pill" role="group" aria-label={isAr ? "اختيار اللغة" : "Language switch"}>
                <button
                  type="button"
                  className={!isAr ? "is-active" : ""}
                  aria-pressed={!isAr}
                  onClick={() => {
                    if (isAr) onToggleLang()
                  }}
                >
                  <ProfileIcon name="globe" size={12} />
                  <span>EN</span>
                </button>
                <button
                  type="button"
                  className={isAr ? "is-active" : ""}
                  aria-pressed={isAr}
                  onClick={() => {
                    if (!isAr) onToggleLang()
                  }}
                >
                  <span>عربي</span>
                </button>
              </div>
            )}

            <button
              type="button"
              className="scot-prof-top-avatar"
              aria-label={isAr ? "بيانات الحساب" : "Profile account"}
              onClick={() => setActiveTab("personal")}
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt={name} />
              ) : (
                <span>{getInitials(name)}</span>
              )}
            </button>

            {authenticated ? (
              <button
                type="button"
                className="scot-prof-mini-btn"
                onClick={onSignOut}
              >
                <ProfileIcon name="logout" size={13} />
                <span> {copy.security.signOut}</span>
              </button>
            ) : (
              onOpenAuth && (
                <button
                  type="button"
                  className="scot-prof-mini-btn"
                  onClick={onOpenAuth}
                >
                  {copy.security.signIn}
                </button>
              )
            )}
          </div>
        </div>

        {/* Accessible Toast Feedback */}
        {toast && (
          <div className="scot-prof-status-toast" role="status" aria-live="polite">
            <ProfileIcon name="check" size={15} />
            <span>{toast}</span>
          </div>
        )}

        {/* Hero Identity Header */}
        <section
          className="scot-prof-hero"
          aria-label={isAr ? "ملخص هوية الحساب" : "Profile identity overview"}
        >
          <svg
            className="scot-prof-hero-rays"
            viewBox="0 0 1200 280"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="profRay" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="rgba(212,175,55,0)" />
                <stop offset="50%" stopColor="rgba(212,175,55,0.22)" />
                <stop offset="100%" stopColor="rgba(212,175,55,0)" />
              </linearGradient>
            </defs>
            <path d="M540 280 Q760 80 1060 -20" stroke="url(#profRay)" strokeWidth="1.5" fill="none" />
            <path d="M620 280 Q820 110 1160 40" stroke="url(#profRay)" strokeWidth="1" fill="none" />
            <path d="M470 280 Q720 130 980 20" stroke="url(#profRay)" strokeWidth="0.9" fill="none" />
          </svg>

          <div className="scot-prof-hero-left">
            <div className="scot-prof-avatar-wrap">
              <div className="scot-prof-avatar-inner">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={name} />
                ) : (
                  <span className="scot-prof-avatar-initials" aria-hidden="true">
                    {getInitials(name)}
                  </span>
                )}
              </div>

            </div>

            <div className="scot-prof-identity">
              <div className="scot-prof-name-row">
                <h1>{name}</h1>

              </div>

              <div className="scot-prof-pills-row">
                <button
                  type="button"
                  className="scot-prof-plan-pill"
                  onClick={onOpenPlans}
                  title={copy.hero.viewPlansTitle}
                >
                  <ProfileIcon name="crown" size={13} />
                  <span>{planMeta.badgeLabel}</span>
                </button>
                <span className="scot-prof-role-pill">
                  <span>{role}</span>
                  <span aria-hidden="true">·</span>
                  <span>{sport}</span>
                </span>
                {!authenticated && (
                  <span className="scot-prof-role-pill">{copy.hero.guestBadge}</span>
                )}
              </div>

              <div className="scot-prof-meta-row">
                {extras.specialization && (
                  <span className="scot-prof-meta-item">
                    <ProfileIcon name="briefcase" size={14} />
                    <span>{extras.specialization}</span>
                  </span>
                )}
                {locationLabel && (
                  <span className="scot-prof-meta-item">
                    <ProfileIcon name="mapPin" size={14} />
                    <span>{locationLabel}</span>
                  </span>
                )}
                <span className="scot-prof-meta-item">
                  <ProfileIcon name="calendar" size={14} />
                  <span>
                    {memberSinceLabel
                      ? `${copy.hero.memberSincePrefix} ${memberSinceLabel}`
                      : copy.hero.localSession}
                  </span>
                </span>
              </div>

              <p className={`scot-prof-bio${extras.bio ? "" : " is-empty"}`}>
                {extras.bio || copy.hero.defaultBioEmpty}
              </p>

              <div className="scot-prof-tags">
                {displayTags.map((tag) => (
                  <span key={tag} className="scot-prof-tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="scot-prof-hero-right">
            <div className="scot-prof-hero-actions">
              <button
                type="button"
                className="scot-prof-btn-primary"
                onClick={() => {
                  syncDraftFromCurrent()
                  setEditModalOpen(true)
                }}
              >
                <ProfileIcon name="edit" size={15} />
                <span>{copy.hero.editProfile}</span>
              </button>
              <button
                type="button"
                className="scot-prof-btn-secondary"
                onClick={handleShareProfile}
              >
                <ProfileIcon name="share" size={15} />
                <span>{copy.hero.shareProfile}</span>
              </button>
            </div>

            <div className="scot-prof-hero-cards">
              <div className="scot-prof-strength-card">
                <div className="scot-prof-strength-head">
                  <span>{copy.hero.profileStrength}</span>
                  <strong>
                    {profileStrength.percent}% {copy.hero.completeSuffix}
                  </strong>
                </div>
                <div
                  className="scot-prof-progress-track"
                  role="progressbar"
                  aria-valuenow={profileStrength.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={copy.hero.profileStrength}
                >
                  <div
                    className="scot-prof-progress-fill"
                    style={{ width: `${profileStrength.percent}%` }}
                  />
                </div>
                <p>{profileStrength.nextHint}</p>
              </div>

              <div className="scot-prof-plan-card">
                <div className="scot-prof-plan-card-title">
                  <ProfileIcon name="crown" size={15} />
                  <span>{planMeta.displayTitle}</span>
                </div>
                <span className="scot-prof-plan-card-meta">{planMeta.videoQuotaLabel}</span>
                <button
                  type="button"
                  className="scot-prof-link-gold"
                  onClick={onOpenPlans}
                >
                  <span>{copy.hero.managePlan}</span>
                  <ProfileIcon name="chevronRight" size={14} className="scot-prof-flip-rtl" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 4 KPI Stat Cards (100% real derived data) */}
        <section
          className="scot-prof-stats-grid"
          aria-label={isAr ? "مؤشرات الأداء الرئيسية" : "Key profile metrics"}
        >
          {/* 1. Analyzed Videos */}
          <article className="scot-prof-stat-card">
            <span className="scot-prof-stat-icon">
              <ProfileIcon name="playCircle" size={20} />
            </span>
            <div className="scot-prof-stat-body">
              <div className="scot-prof-stat-label-row">
                <span className="scot-prof-stat-label">{copy.stats.analyzedVideos}</span>
                {hasOnlyDemoClips && (
                  <span className="scot-prof-sample-pill">{copy.stats.sampleTag}</span>
                )}
              </div>
              <div className="scot-prof-stat-value-row">
                <strong className="scot-prof-stat-value" dir="ltr">
                  {analyzedVideosCount}
                </strong>
                <span className="scot-prof-stat-delta">
                  {sessionReports.length > 0
                    ? `+${sessionReports.length}`
                    : formatClipCount(analyzedVideosCount)}
                </span>
              </div>
              <svg
                className="scot-prof-sparkline"
                viewBox="0 0 160 28"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="profSparkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(212,175,55,0.34)" />
                    <stop offset="100%" stopColor="rgba(212,175,55,0)" />
                  </linearGradient>
                </defs>
                <polygon
                  points={`0,28 ${sparklinePoints} 160,28`}
                  fill="url(#profSparkFill)"
                />
                <polyline
                  points={sparklinePoints}
                  fill="none"
                  stroke="#e8c352"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </article>

          {/* 2. Average Rating */}
          <article className="scot-prof-stat-card">
            <span className="scot-prof-stat-icon">
              <ProfileIcon name="starFilled" size={20} />
            </span>
            <div className="scot-prof-stat-body">
              <div className="scot-prof-stat-label-row">
                <span className="scot-prof-stat-label">{copy.stats.averageRating}</span>
                {hasOnlySampleScores && (
                  <span className="scot-prof-sample-pill">{copy.stats.sampleTag}</span>
                )}
              </div>
              <div className="scot-prof-stat-value-row">
                <strong className="scot-prof-stat-value" dir="ltr">
                  {avgRating5 ?? "—"}
                </strong>
                {avgScore100 !== null && (
                  <span className="scot-prof-stat-sub" dir="ltr">
                    {avgScore100}/100
                  </span>
                )}
              </div>
              <div className="scot-prof-stat-stars" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((star) => (
                  <ProfileIcon
                    key={star}
                    name="starFilled"
                    size={13}
                    className={
                      avgRating5 && Number(avgRating5) >= star - 0.35 ? "" : "is-dim"
                    }
                  />
                ))}
                <span className="scot-prof-stat-sub" style={{ marginInlineStart: 6 }}>
                  {scoredReports.length > 0
                    ? `${scoredReports.length} ${formatFromReports(scoredReports.length)}`
                    : copy.stats.awaitingData}
                </span>
              </div>
            </div>
          </article>

          {/* 3. Athletes Coached / Tracked */}
          <article className="scot-prof-stat-card">
            <span className="scot-prof-stat-icon">
              <ProfileIcon name="users" size={20} />
            </span>
            <div className="scot-prof-stat-body">
              <span className="scot-prof-stat-label">{copy.stats.athletesCoached}</span>
              <div className="scot-prof-stat-value-row">
                <strong className="scot-prof-stat-value" dir="ltr">
                  {uniqueAthletesCount}
                </strong>
              </div>
              <button
                type="button"
                className="scot-prof-link-gold"
                onClick={() => setFollowModal("following")}
              >
                <span>{copy.stats.viewNetwork}</span>
                <ProfileIcon name="chevronRight" size={13} className="scot-prof-flip-rtl" />
              </button>
            </div>
          </article>

          {/* 4. Reports Generated */}
          <article className="scot-prof-stat-card">
            <span className="scot-prof-stat-icon">
              <ProfileIcon name="fileText" size={20} />
            </span>
            <div className="scot-prof-stat-body">
              <span className="scot-prof-stat-label">{copy.stats.reportsGenerated}</span>
              <div className="scot-prof-stat-value-row">
                <strong className="scot-prof-stat-value" dir="ltr">
                  {totalReportsCount}
                </strong>
              </div>
              <span className="scot-prof-stat-sub">
                {completedReportsCount} {copy.stats.savedSuffix}
              </span>
            </div>
          </article>
        </section>

        {/* Horizontal Tab Navigation */}
        <div
          className="scot-prof-tabs"
          role="tablist"
          aria-label={isAr ? "أقسام الملف الشخصي" : "Profile sections"}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`prof-tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`prof-panel-${tab.id}`}
                className={`scot-prof-tab${isActive ? " is-active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className="scot-prof-tab-badge">{tab.badge}</span>
                )}
              </button>
            )
          })}
        </div>

        {/* Tab 1: Overview (Mockup 2-col layout + preserved Video Studio) */}
        {activeTab === "overview" && (
          <div
            role="tabpanel"
            id="prof-panel-overview"
            aria-labelledby="prof-tab-overview"
            style={{ display: "flex", flexDirection: "column", gap: 18 }}
          >
            <div className="scot-prof-overview-grid">
              {/* Left Column Stack: Account Settings + Security */}
              <div className="scot-prof-col-stack">
                {/* Account Settings Panel */}
                <section className="scot-prof-card">
                  <div className="scot-prof-card-head">
                    <div className="scot-prof-card-title">
                      <ProfileIcon name="settings" size={19} />
                      <h2>{copy.accountSettings.title}</h2>
                    </div>
                    <button
                      type="button"
                      className="scot-prof-link-gold"
                      onClick={() => setActiveTab("personal")}
                    >
                      <span>{copy.accountSettings.viewAll}</span>
                      <ProfileIcon name="chevronRight" size={14} className="scot-prof-flip-rtl" />
                    </button>
                  </div>

                  <div className="scot-prof-settings-list">
                    <button
                      type="button"
                      className="scot-prof-setting-row"
                      onClick={() => setActiveTab("personal")}
                    >
                      <span className="scot-prof-row-icon">
                        <ProfileIcon name="grid" size={16} />
                      </span>
                      <span className="scot-prof-row-label">{copy.accountSettings.fullName}</span>
                      <span className="scot-prof-row-value">{name}</span>
                      <span className="scot-prof-row-chevron">
                        <ProfileIcon name="chevronRight" size={15} className="scot-prof-flip-rtl" />
                      </span>
                    </button>

                    <button
                      type="button"
                      className="scot-prof-setting-row"
                      onClick={() => (authenticated ? setActiveTab("personal") : onOpenAuth?.())}
                    >
                      <span className="scot-prof-row-icon">
                        <ProfileIcon name="mail" size={16} />
                      </span>
                      <span className="scot-prof-row-label">{copy.accountSettings.emailAddress}</span>
                      <span className={`scot-prof-row-value${authenticated && email ? "" : " is-muted"}`} dir="ltr">
                        {authenticated && email ? email : copy.accountSettings.notSignedIn}
                      </span>
                      {authenticated && email && (
                        emailVerified ? (
                          <span className="scot-prof-verified-pill">{copy.accountSettings.verified}</span>
                        ) : (
                          <span className="scot-prof-sample-pill">{copy.accountSettings.emailLinked}</span>
                        )
                      )}
                      <span className="scot-prof-row-chevron">
                        <ProfileIcon name="chevronRight" size={15} className="scot-prof-flip-rtl" />
                      </span>
                    </button>

                    <button
                      type="button"
                      className="scot-prof-setting-row"
                      onClick={() => setActiveTab("personal")}
                    >
                      <span className="scot-prof-row-icon">
                        <ProfileIcon name="phone" size={16} />
                      </span>
                      <span className="scot-prof-row-label">{copy.accountSettings.phoneNumber}</span>
                      <span className={`scot-prof-row-value${extras.phone ? "" : " is-muted"}`} dir="ltr">
                        {extras.phone || copy.accountSettings.notSet}
                      </span>
                      <span className="scot-prof-row-chevron">
                        <ProfileIcon name="chevronRight" size={15} className="scot-prof-flip-rtl" />
                      </span>
                    </button>

                    <button
                      type="button"
                      className="scot-prof-setting-row"
                      onClick={() => setActiveTab("personal")}
                    >
                      <span className="scot-prof-row-icon">
                        <ProfileIcon name="calendar" size={16} />
                      </span>
                      <span className="scot-prof-row-label">{copy.accountSettings.dateOfBirth}</span>
                      <span className={`scot-prof-row-value${extras.dateOfBirth ? "" : " is-muted"}`}>
                        {extras.dateOfBirth || copy.accountSettings.notSet}
                      </span>
                      <span className="scot-prof-row-chevron">
                        <ProfileIcon name="chevronRight" size={15} className="scot-prof-flip-rtl" />
                      </span>
                    </button>

                    <button
                      type="button"
                      className="scot-prof-setting-row"
                      onClick={() => setActiveTab("personal")}
                    >
                      <span className="scot-prof-row-icon">
                        <ProfileIcon name="briefcase" size={16} />
                      </span>
                      <span className="scot-prof-row-label">{copy.accountSettings.specialization}</span>
                      <span className="scot-prof-row-value">
                        {extras.specialization || `${sport} · ${role}`}
                      </span>
                      <span className="scot-prof-row-chevron">
                        <ProfileIcon name="chevronRight" size={15} className="scot-prof-flip-rtl" />
                      </span>
                    </button>
                  </div>
                </section>

                {/* Security Panel */}
                <section className="scot-prof-card">
                  <div className="scot-prof-card-head">
                    <div className="scot-prof-card-title">
                      <ProfileIcon name="shieldCheck" size={19} />
                      <div>
                        <h2>{copy.security.title}</h2>
                        <p className="scot-prof-card-sub">{copy.security.subtitle}</p>
                      </div>
                    </div>
                  </div>

                  <div className="scot-prof-security-list">
                    <div className="scot-prof-security-row">
                      <span className="scot-prof-row-icon">
                        <ProfileIcon name="lock" size={17} />
                      </span>
                      <div className="scot-prof-security-info">
                        <strong>{copy.security.password}</strong>
                        <small>
                          {authenticated
                            ? copy.security.passwordHintAuth
                            : copy.security.passwordHintGuest}
                        </small>
                      </div>
                      <button
                        type="button"
                        className="scot-prof-mini-btn"
                        onClick={() => (authenticated ? setActiveTab("security") : onOpenAuth?.())}
                      >
                        {authenticated ? copy.security.change : copy.security.signIn}
                      </button>
                    </div>

                    <div className="scot-prof-security-row">
                      <span className="scot-prof-row-icon">
                        <ProfileIcon name="fingerprint" size={17} />
                      </span>
                      <div className="scot-prof-security-info">
                        <strong>{copy.security.twoFactor}</strong>
                        <small>{copy.security.twoFactorHint}</small>
                      </div>
                      <span className="scot-prof-sample-pill">
                        {copy.security.twoFactorBadge}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={false}
                        aria-disabled={true}
                        disabled
                        aria-label={copy.security.twoFactor}
                        className="scot-prof-switch is-disabled"
                        onClick={handleToggleTwoFactor}
                      >
                        <span className="scot-prof-switch-thumb" />
                      </button>
                    </div>

                    <div className="scot-prof-security-row">
                      <span className="scot-prof-row-icon">
                        <ProfileIcon name="smartphone" size={17} />
                      </span>
                      <div className="scot-prof-security-info">
                        <strong>{copy.security.activeSessions}</strong>
                        <small>
                          {authenticated
                            ? copy.security.activeSessionsHintAuth
                            : copy.security.activeSessionsHintGuest}
                        </small>
                      </div>
                      <button
                        type="button"
                        className="scot-prof-link-gold"
                        onClick={() => setActiveTab("security")}
                      >
                        <span>{copy.security.manage}</span>
                        <ProfileIcon name="chevronRight" size={14} className="scot-prof-flip-rtl" />
                      </button>
                    </div>
                  </div>

                  <div className="scot-prof-session-foot">
                    <ProfileIcon name="shieldCheck" size={14} />
                    <span>
                      {copy.security.lastLogin}{" "}
                      {lastLoginLabel || copy.security.currentSession}
                      {locationLabel ? ` · ${locationLabel}` : ""}
                    </span>
                  </div>
                </section>
              </div>

              {/* Right Column: Saved Reports List Panel */}
              <section className="scot-prof-card">
                <div className="scot-prof-card-head">
                  <div className="scot-prof-card-title">
                    <ProfileIcon name="bookmark" size={19} />
                    <h2>{copy.reports.title}</h2>
                    <span className="scot-prof-count-meta">
                      {totalReportsCount} {formatReportCount(totalReportsCount)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="scot-prof-link-gold"
                    onClick={() => setActiveTab("reports")}
                  >
                    <span>{copy.reports.viewAll}</span>
                    <ProfileIcon name="chevronRight" size={14} className="scot-prof-flip-rtl" />
                  </button>
                </div>

                {unifiedReports.length > 0 ? (
                  <div className="scot-prof-reports-list">
                    {unifiedReports.slice(0, 4).map(renderReportRow)}
                  </div>
                ) : (
                  <div className="scot-prof-empty-state">
                    <ProfileIcon name="fileText" size={28} />
                    <strong>{copy.reports.emptyTitle}</strong>
                    <p>{copy.reports.emptyBody}</p>
                    <button
                      type="button"
                      className="scot-prof-btn-primary"
                      onClick={scrollToStudio}
                    >
                      {copy.reports.startAnalysis}
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  className="scot-prof-browse-btn"
                  onClick={() => setActiveTab("reports")}
                >
                  <ProfileIcon name="plusCircle" size={16} />
                  <span>{copy.reports.browseAll}</span>
                </button>
              </section>
            </div>

            {/* Preserved Video Analysis, Media Center & Performance Report Studio */}
            <div ref={studioRef}>
              <ProfileVideoStudio
                sport={sport}
                role={role}
                name={name}
                country={country}
                city={city}
                model={model}
                frameCount={frameCount}
                apiKey={apiKey}
                onOpenSettings={onOpenSettings}
                onModelChange={onModelChange}
                demoMode={demoMode}
                mediaClips={mediaClips}
                onAddMediaClip={onAddMediaClip}
                onOpenMediaCenter={onOpenMediaCenter}
                onOpenPerformanceReport={onOpenPerformanceReport}
                profileRecords={profileRecords}
                onSaveProfileRecord={onSaveProfileRecord}
                userPlan={effectivePlan}
                onOpenPlans={onOpenPlans}
                lang={lang}
                onNavigate={onNavigate}
                onSessionReportsChange={setSessionReports}
                onManualPlayersCountChange={setManualPlayersCount}
                liveCamPanel={liveCamPanel}
                clubTeamsPanel={clubTeamsPanel}
              />
            </div>
          </div>
        )}

        {/* Tab 2: Personal Information */}
        {activeTab === "personal" && (
          <section
            role="tabpanel"
            id="prof-panel-personal"
            aria-labelledby="prof-tab-personal"
            className="scot-prof-card"
          >
            <div className="scot-prof-card-head">
              <div className="scot-prof-card-title">
                <ProfileIcon name="edit" size={19} />
                <div>
                  <h2>{copy.personalForm.title}</h2>
                  <p className="scot-prof-card-sub">{copy.personalForm.subtitle}</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveProfileForm} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="scot-prof-form-grid">
                <div className="scot-prof-field">
                  <label htmlFor="prof-name">{copy.accountSettings.fullName}</label>
                  <input
                    id="prof-name"
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    required
                  />
                </div>
                <div className="scot-prof-field">
                  <label htmlFor="prof-email">{copy.accountSettings.emailAddress}</label>
                  <input
                    id="prof-email"
                    type="email"
                    value={authenticated ? email : ""}
                    placeholder={copy.accountSettings.notSignedIn}
                    disabled
                    dir="ltr"
                  />
                </div>
                <div className="scot-prof-field">
                  <label htmlFor="prof-spec">{copy.accountSettings.specialization}</label>
                  <input
                    id="prof-spec"
                    type="text"
                    value={draftSpecialization}
                    onChange={(e) => setDraftSpecialization(e.target.value)}
                    placeholder={copy.personalForm.specializationPlaceholder}
                  />
                </div>
                <div className="scot-prof-field">
                  <label htmlFor="prof-phone">{copy.accountSettings.phoneNumber}</label>
                  <input
                    id="prof-phone"
                    type="tel"
                    value={draftPhone}
                    onChange={(e) => setDraftPhone(e.target.value)}
                    placeholder={copy.personalForm.phonePlaceholder}
                    dir="ltr"
                  />
                </div>
                <div className="scot-prof-field">
                  <label htmlFor="prof-dob">{copy.accountSettings.dateOfBirth}</label>
                  <input
                    id="prof-dob"
                    type="date"
                    value={draftDob}
                    onChange={(e) => setDraftDob(e.target.value)}
                    dir="ltr"
                  />
                </div>
                <div className="scot-prof-field">
                  <label htmlFor="prof-city">{copy.personalForm.city}</label>
                  <input
                    id="prof-city"
                    type="text"
                    value={draftCity}
                    onChange={(e) => setDraftCity(e.target.value)}
                  />
                </div>
                <div className="scot-prof-field">
                  <label htmlFor="prof-country">{copy.personalForm.country}</label>
                  <input
                    id="prof-country"
                    type="text"
                    value={draftCountry}
                    onChange={(e) => setDraftCountry(e.target.value)}
                  />
                </div>
                <div className="scot-prof-field">
                  <label htmlFor="prof-tags">{copy.personalForm.tagsLabel}</label>
                  <input
                    id="prof-tags"
                    type="text"
                    value={draftTags}
                    onChange={(e) => setDraftTags(e.target.value)}
                    placeholder={copy.personalForm.tagsPlaceholder}
                  />
                </div>
                <div className="scot-prof-field is-wide">
                  <label htmlFor="prof-bio">{copy.personalForm.bio}</label>
                  <textarea
                    id="prof-bio"
                    value={draftBio}
                    onChange={(e) => setDraftBio(e.target.value)}
                    placeholder={copy.personalForm.bioPlaceholder}
                  />
                </div>
              </div>
              <div className="scot-prof-form-actions">
                <button type="submit" className="scot-prof-btn-primary">
                  <ProfileIcon name="check" size={15} />
                  <span>{copy.personalForm.saveBtn}</span>
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Tab 3: Saved Reports */}
        {activeTab === "reports" && (
          <section
            role="tabpanel"
            id="prof-panel-reports"
            aria-labelledby="prof-tab-reports"
            className="scot-prof-card"
          >
            <div className="scot-prof-card-head">
              <div className="scot-prof-card-title">
                <ProfileIcon name="bookmark" size={19} />
                <h2>{copy.reports.title}</h2>
                <span className="scot-prof-count-meta">
                  {filteredReports.length} / {totalReportsCount}
                </span>
              </div>
              <button
                type="button"
                className="scot-prof-btn-secondary"
                onClick={onOpenMediaCenter}
              >
                <ProfileIcon name="video" size={15} />
                <span>{copy.reports.openMediaCenter}</span>
              </button>
            </div>

            <div className="scot-prof-filter-bar">
              <label className="scot-prof-search-wrap" aria-label={copy.reports.searchPlaceholder}>
                <ProfileIcon name="search" size={15} />
                <input
                  type="search"
                  value={reportSearch}
                  onChange={(e) => setReportSearch(e.target.value)}
                  placeholder={copy.reports.searchPlaceholder}
                />
              </label>
              <div className="scot-prof-chip-group">
                {(
                  [
                    ["all", copy.reports.filterAll],
                    ["completed", copy.reports.filterCompleted],
                    ["in_progress", copy.reports.filterInProgress],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={reportFilter === key}
                    className={`scot-prof-filter-chip${reportFilter === key ? " is-active" : ""}`}
                    onClick={() => setReportFilter(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {filteredReports.length > 0 ? (
              <div className="scot-prof-reports-list">
                {filteredReports.map(renderReportRow)}
              </div>
            ) : (
              <div className="scot-prof-empty-state">
                <ProfileIcon name="fileText" size={28} />
                <strong>{copy.reports.emptyTitle}</strong>
                <p>{copy.reports.emptyBody}</p>
                <button
                  type="button"
                  className="scot-prof-btn-primary"
                  onClick={scrollToStudio}
                >
                  {copy.reports.startAnalysis}
                </button>
              </div>
            )}
          </section>
        )}

        {/* Tab 4: Security */}
        {activeTab === "security" && (
          <div
            role="tabpanel"
            id="prof-panel-security"
            aria-labelledby="prof-tab-security"
            className="scot-prof-col-stack"
          >
            <section className="scot-prof-card">
              <div className="scot-prof-card-head">
                <div className="scot-prof-card-title">
                  <ProfileIcon name="shieldCheck" size={19} />
                  <div>
                    <h2>{copy.security.title}</h2>
                    <p className="scot-prof-card-sub">{copy.security.subtitle}</p>
                  </div>
                </div>
                {authenticated ? (
                  <button type="button" className="scot-prof-btn-secondary" onClick={onSignOut}>
                    <ProfileIcon name="logout" size={15} />
                    <span>{copy.security.signOut}</span>
                  </button>
                ) : (
                  onOpenAuth && (
                    <button type="button" className="scot-prof-btn-primary" onClick={onOpenAuth}>
                      {copy.security.signIn}
                    </button>
                  )
                )}
              </div>

              <div className="scot-prof-security-list">
                <div className="scot-prof-security-row">
                  <span className="scot-prof-row-icon">
                    <ProfileIcon name="lock" size={17} />
                  </span>
                  <div className="scot-prof-security-info">
                    <strong>{copy.security.password}</strong>
                    <small>
                      {authenticated ? copy.security.passwordHintAuth : copy.security.passwordHintGuest}
                    </small>
                  </div>
                  <button
                    type="button"
                    className="scot-prof-mini-btn"
                    onClick={() => (authenticated ? onOpenSettings() : onOpenAuth?.())}
                  >
                    {authenticated ? copy.security.configure : copy.security.signIn}
                  </button>
                </div>

                <div className="scot-prof-security-row">
                  <span className="scot-prof-row-icon">
                    <ProfileIcon name="fingerprint" size={17} />
                  </span>
                  <div className="scot-prof-security-info">
                    <strong>{copy.security.twoFactor}</strong>
                    <small>{copy.security.twoFactorHint}</small>
                  </div>
                  <span className="scot-prof-sample-pill">
                    {copy.security.twoFactorBadge}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={false}
                    aria-disabled={true}
                    disabled
                    aria-label={copy.security.twoFactor}
                    className="scot-prof-switch is-disabled"
                    onClick={handleToggleTwoFactor}
                  >
                    <span className="scot-prof-switch-thumb" />
                  </button>
                </div>

                <div className="scot-prof-security-row">
                  <span className="scot-prof-row-icon">
                    <ProfileIcon name="sparkle" size={17} />
                  </span>
                  <div className="scot-prof-security-info">
                    <strong>{copy.security.apiKeyTitle}</strong>
                    <small>{copy.security.apiKeyHint}</small>
                  </div>
                  <span
                    className={`scot-prof-status-pill ${apiKey ? "is-completed" : "is-progress"}`}
                  >
                    {apiKey ? copy.security.apiKeyConnected : copy.security.apiKeyMissing}
                  </span>
                  <button type="button" className="scot-prof-mini-btn" onClick={onOpenSettings}>
                    {copy.security.configure}
                  </button>
                </div>
              </div>

              <div className="scot-prof-session-foot">
                <ProfileIcon name="smartphone" size={14} />
                <span>
                  {copy.security.lastLogin}{" "}
                  {lastLoginLabel || copy.security.currentSession}
                  {locationLabel ? ` · ${locationLabel}` : ""}
                </span>
              </div>
            </section>

            {privacyPanel && <section className="scot-prof-card">{privacyPanel}</section>}
          </div>
        )}

        {/* Tab 5: Preferences */}
        {activeTab === "preferences" && (
          <section
            role="tabpanel"
            id="prof-panel-preferences"
            aria-labelledby="prof-tab-preferences"
            className="scot-prof-card"
          >
            <div className="scot-prof-card-head">
              <div className="scot-prof-card-title">
                <ProfileIcon name="settings" size={19} />
                <h2>{copy.preferences.title}</h2>
              </div>
              <button type="button" className="scot-prof-btn-secondary" onClick={onOpenSettings}>
                {copy.preferences.openFullSettings}
              </button>
            </div>

            <div className="scot-prof-security-list">
              <div className="scot-prof-security-row">
                <span className="scot-prof-row-icon">
                  <ProfileIcon name="globe" size={17} />
                </span>
                <div className="scot-prof-security-info">
                  <strong>{copy.preferences.language}</strong>
                  <small>{copy.preferences.languageHint}</small>
                </div>
                <button
                  type="button"
                  className="scot-prof-mini-btn"
                  onClick={onToggleLang}
                >
                  {isAr ? "EN · English" : "AR · العربية"}
                </button>
              </div>

              {setTheme && (
                <div className="scot-prof-security-row">
                  <span className="scot-prof-row-icon">
                    <ProfileIcon name="sparkle" size={17} />
                  </span>
                  <div className="scot-prof-security-info">
                    <strong>{copy.preferences.theme}</strong>
                    <small>{copy.preferences.themeHint}</small>
                  </div>
                    <select
                    aria-label={copy.preferences.theme}
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                    style={{
                      minHeight: 34,
                      padding: "0 10px",
                      borderRadius: 8,
                      border: "1px solid #3d341f",
                      background: "#0c0a07",
                      color: "#f6f0dd",
                      fontSize: 12.5,
                    }}
                  >
                    <option value="Dark">Dark Obsidian</option>
                    <option value="OLED">OLED Pitch Black</option>
                  </select>
                </div>
              )}

              {onToggleDemo && (
                <div className="scot-prof-security-row">
                  <span className="scot-prof-row-icon">
                    <ProfileIcon name="award" size={17} />
                  </span>
                  <div className="scot-prof-security-info">
                    <strong>{copy.preferences.demoLabel}</strong>
                    <small>{copy.preferences.demoHint}</small>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={demoMode}
                    aria-label={copy.preferences.demoLabel}
                    className={`scot-prof-switch${demoMode ? " is-on" : ""}`}
                    onClick={() => onToggleDemo()}
                  >
                    <span className="scot-prof-switch-thumb" />
                  </button>
                </div>
              )}

              <div className="scot-prof-security-row">
                <span className="scot-prof-row-icon">
                  <ProfileIcon name="video" size={17} />
                </span>
                <div className="scot-prof-security-info">
                  <strong>{copy.preferences.aiModel}</strong>
                  <small>{isAr ? "وكيل SCOT للرؤية" : "SCOT Vision Agent"}</small>
                </div>
                <button type="button" className="scot-prof-mini-btn" onClick={onOpenSettings}>
                  {copy.security.change}
                </button>
              </div>

              <div className="scot-prof-security-row">
                <span className="scot-prof-row-icon">
                  <ProfileIcon name="users" size={17} />
                </span>
                <div className="scot-prof-security-info">
                  <strong>{copy.preferences.networkTitle}</strong>
                  <small>
                    {followersList.length} {copy.preferences.followers} · {followingList.length}{" "}
                    {copy.preferences.following}
                  </small>
                </div>
                <button
                  type="button"
                  className="scot-prof-mini-btn"
                  onClick={() => setFollowModal("followers")}
                >
                  {copy.stats.viewNetwork}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Tab 6: Billing & Plan */}
        {activeTab === "billing" && (
          <section
            role="tabpanel"
            id="prof-panel-billing"
            aria-labelledby="prof-tab-billing"
            className="scot-prof-card"
          >
            <div className="scot-prof-card-head">
              <div className="scot-prof-card-title">
                <ProfileIcon name="crown" size={20} />
                <div>
                  <h2>{planMeta.displayTitle}</h2>
                  <p className="scot-prof-card-sub">{copy.billing.noRenewalNote}</p>
                </div>
              </div>
              <button
                type="button"
                className="scot-prof-btn-primary"
                onClick={onOpenPlans}
              >
                <ProfileIcon name="crown" size={15} />
                <span>{copy.billing.changePlan}</span>
              </button>
            </div>

            <div className="scot-prof-usage-grid">
              <div className="scot-prof-usage-tile">
                <span>{copy.billing.videosUsed}</span>
                <strong dir="ltr">
                  {analyzedVideosCount} / {planMeta.videoQuotaMax}
                </strong>
                <div className="scot-prof-progress-track">
                  <div
                    className="scot-prof-progress-fill"
                    style={{
                      width: `${Math.min(100, Math.round((analyzedVideosCount / Math.max(1, planMeta.videoQuotaMax)) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              <div className="scot-prof-usage-tile">
                <span>{copy.billing.reportsUsed}</span>
                <strong dir="ltr">
                  {totalReportsCount} / {planMeta.reportsQuotaMax}
                </strong>
                <div className="scot-prof-progress-track">
                  <div
                    className="scot-prof-progress-fill"
                    style={{
                      width: `${Math.min(100, Math.round((totalReportsCount / Math.max(1, planMeta.reportsQuotaMax)) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              <div className="scot-prof-usage-tile">
                <span>{copy.billing.athletesUsed}</span>
                <strong dir="ltr">
                  {uniqueAthletesCount} / {planMeta.athletesQuotaMax}
                </strong>
                <div className="scot-prof-progress-track">
                  <div
                    className="scot-prof-progress-fill"
                    style={{
                      width: `${Math.min(100, Math.round((uniqueAthletesCount / Math.max(1, planMeta.athletesQuotaMax)) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 style={{ margin: "4px 0 12px", fontSize: 14, color: "#f5d87a", textTransform: "none" }}>
                {copy.billing.featuresTitle}
              </h3>
              <ul className="scot-prof-feature-list">
                {planMeta.features.map((feat) => (
                  <li key={feat}>
                    <ProfileIcon name="check" size={15} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>

      {/* Edit Profile Modal */}
      {editModalOpen && (
        <div
          className="scot-prof-modal-backdrop"
          onClick={() => setEditModalOpen(false)}
        >
          <div
            className="scot-prof-modal"
            role="dialog"
            aria-modal="true"
            aria-label={copy.hero.editProfile}
            dir={isAr ? "rtl" : "ltr"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="scot-prof-modal-head">
              <h2>{copy.hero.editProfile}</h2>
              <button
                type="button"
                className="scot-prof-icon-btn"
                aria-label={copy.personalForm.cancel}
                onClick={() => setEditModalOpen(false)}
              >
                <ProfileIcon name="close" size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveProfileForm} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="scot-prof-form-grid">
                <div className="scot-prof-field">
                  <label htmlFor="modal-prof-name">{copy.accountSettings.fullName}</label>
                  <input
                    id="modal-prof-name"
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    required
                  />
                </div>
                <div className="scot-prof-field">
                  <label htmlFor="modal-prof-spec">{copy.accountSettings.specialization}</label>
                  <input
                    id="modal-prof-spec"
                    type="text"
                    value={draftSpecialization}
                    onChange={(e) => setDraftSpecialization(e.target.value)}
                    placeholder={copy.personalForm.specializationPlaceholder}
                  />
                </div>
                <div className="scot-prof-field">
                  <label htmlFor="modal-prof-city">{copy.personalForm.city}</label>
                  <input
                    id="modal-prof-city"
                    type="text"
                    value={draftCity}
                    onChange={(e) => setDraftCity(e.target.value)}
                  />
                </div>
                <div className="scot-prof-field">
                  <label htmlFor="modal-prof-country">{copy.personalForm.country}</label>
                  <input
                    id="modal-prof-country"
                    type="text"
                    value={draftCountry}
                    onChange={(e) => setDraftCountry(e.target.value)}
                  />
                </div>
                <div className="scot-prof-field">
                  <label htmlFor="modal-prof-phone">{copy.accountSettings.phoneNumber}</label>
                  <input
                    id="modal-prof-phone"
                    type="tel"
                    value={draftPhone}
                    onChange={(e) => setDraftPhone(e.target.value)}
                    placeholder={copy.personalForm.phonePlaceholder}
                    dir="ltr"
                  />
                </div>
                <div className="scot-prof-field">
                  <label htmlFor="modal-prof-tags">{copy.personalForm.tagsLabel}</label>
                  <input
                    id="modal-prof-tags"
                    type="text"
                    value={draftTags}
                    onChange={(e) => setDraftTags(e.target.value)}
                    placeholder={copy.personalForm.tagsPlaceholder}
                  />
                </div>
                <div className="scot-prof-field is-wide">
                  <label htmlFor="modal-prof-bio">{copy.personalForm.bio}</label>
                  <textarea
                    id="modal-prof-bio"
                    value={draftBio}
                    onChange={(e) => setDraftBio(e.target.value)}
                    placeholder={copy.personalForm.bioPlaceholder}
                  />
                </div>
              </div>
              <div className="scot-prof-form-actions">
                <button
                  type="button"
                  className="scot-prof-btn-secondary"
                  onClick={() => setEditModalOpen(false)}
                >
                  {copy.personalForm.cancel}
                </button>
                <button type="submit" className="scot-prof-btn-primary">
                  <ProfileIcon name="check" size={15} />
                  <span>{copy.personalForm.saveBtn}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Followers / Following Modal */}
      {followModal && (
        <div
          className="scot-prof-modal-backdrop"
          onClick={() => setFollowModal(null)}
        >
          <div
            className="scot-prof-modal"
            role="dialog"
            aria-modal="true"
            aria-label={followModal === "followers" ? copy.preferences.followers : copy.preferences.following}
            dir={isAr ? "rtl" : "ltr"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="scot-prof-modal-head">
              <h2>
                {followModal === "followers"
                  ? copy.preferences.followers
                  : copy.preferences.following}
              </h2>
              <button
                type="button"
                className="scot-prof-icon-btn"
                aria-label={copy.personalForm.cancel}
                onClick={() => setFollowModal(null)}
              >
                <ProfileIcon name="close" size={18} />
              </button>
            </div>
            {(followModal === "followers" ? followersList : followingList).length > 0 ? (
              <div className="scot-prof-reports-list">
                {(followModal === "followers" ? followersList : followingList).map((member) => (
                  <div key={member} className="scot-prof-report-row">
                    <span className="scot-prof-sidebar-avatar" aria-hidden="true">
                      {getInitials(member)}
                    </span>
                    <div className="scot-prof-report-info">
                      <strong>{member}</strong>
                      <span className="scot-prof-report-meta">
                        {isAr ? "عضو في شبكتك المحلية" : "Saved network connection"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="scot-prof-empty-state">
                <ProfileIcon name="users" size={26} />
                <strong>{isAr ? "لا توجد اتصالات محفوظة بعد" : "No connections saved yet"}</strong>
                <p>
                  {isAr
                    ? "تصفح صفحة الاستكشاف أو لوحة التحكم لمتابعة اللاعبين والمدربين."
                    : "Visit Explore or Rankings to follow athletes and coaches."}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default ProfilePage

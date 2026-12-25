import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { SCOT_LOGO_CREST } from "../logo-data"
import { ACTIVE_SPORT, isSportActive } from "../config/sports"
import { VOLLEYBALL_ATHLETES } from "../config/athletes"
import { LandingIcon } from "../components/landing/LandingIcons"
import { usePrefersReducedMotion } from "../hooks/useScrollMotion"
import { sports } from "../App"
import type { MediaClip } from "../media/MediaCenterPage"

export interface AnalyzeDashboardViewProps {
  sport: string
  setSport: (sport: string) => void
  model: string
  userName: string
  role: string
  userPlan?: string
  avatarUrl?: string
  lang?: "en" | "ar"
  demoMode?: boolean
  mediaClips?: MediaClip[]
  onAddMediaClip?: (clip: MediaClip) => void
  onNavigate: (view: string) => void
  onOpenSettings: () => void
  onOpenSupport: () => void
  onOpenPlans: () => void
  onOpenPerformanceReport: () => void
  overviewPanel?: ReactNode
}

function getInitials(name: string): string {
  const parts = (name || "SC").trim().split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function formatTimecode(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00"
  const total = Math.floor(seconds)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

const TIMELINE_PHASES = ["Serve", "Receive", "Set", "Attack", "Recovery"] as const
const PHASE_POSITIONS: Record<(typeof TIMELINE_PHASES)[number], number> = {
  Serve: 8,
  Receive: 26,
  Set: 46,
  Attack: 70,
  Recovery: 90,
}
const SAMPLE_DURATION_SECONDS = 32

const ZONE_COVERAGE = [
  { zone: 1, pct: 68 },
  { zone: 2, pct: 54 },
  { zone: 3, pct: 41 },
  { zone: 4, pct: 36 },
  { zone: 5, pct: 28 },
  { zone: 6, pct: 33 },
]

export function AnalyzeDashboardView({
  sport,
  setSport,
  userName,
  role,
  avatarUrl,
  lang = "en",
  demoMode = true,
  mediaClips,
  onAddMediaClip,
  onNavigate,
  onOpenSettings,
  onOpenSupport,
  onOpenPerformanceReport,
  overviewPanel,
}: AnalyzeDashboardViewProps) {
  const isAr = lang === "ar"
  const reducedMotion = usePrefersReducedMotion()
  const [subMode, setSubMode] = useState<"analyze" | "overview">("analyze")
  const [teamMenuOpen, setTeamMenuOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [trackingOn, setTrackingOn] = useState(true)
  const [ballTrailOn, setBallTrailOn] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [timelinePct, setTimelinePct] = useState(46)
  const [videoCurrentTime, setVideoCurrentTime] = useState(0)
  const [videoDuration, setVideoDuration] = useState(0)
  const [activePhase, setActivePhase] = useState<(typeof TIMELINE_PHASES)[number]>("Set")
  const [notice, setNotice] = useState("")
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [videoUrl, setVideoUrl] = useState("")
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const hasUploadedVideo = Boolean(videoFile)

  useEffect(() => {
    if (videoUrl || !isPlaying || reducedMotion) return
    const timer = window.setInterval(() => {
      setTimelinePct((prev) => {
        const next = prev + 2 > 100 ? 0 : prev + 2
        if (next < 18) setActivePhase("Serve")
        else if (next < 36) setActivePhase("Receive")
        else if (next < 58) setActivePhase("Set")
        else if (next < 82) setActivePhase("Attack")
        else setActivePhase("Recovery")
        return next
      })
    }, 280)
    return () => window.clearInterval(timer)
  }, [videoUrl, isPlaying, reducedMotion])

  const handleTogglePlay = () => {
    if (videoUrl && videoRef.current) {
      if (videoRef.current.paused) {
        void videoRef.current.play().catch(() => {})
      } else {
        videoRef.current.pause()
      }
      return
    }
    setIsPlaying((prev) => !prev)
  }

  const handleScrub = (nextPct: number) => {
    setTimelinePct(nextPct)
    if (nextPct < 18) setActivePhase("Serve")
    else if (nextPct < 36) setActivePhase("Receive")
    else if (nextPct < 58) setActivePhase("Set")
    else if (nextPct < 82) setActivePhase("Attack")
    else setActivePhase("Recovery")
    if (videoUrl && videoRef.current && videoDuration > 0) {
      videoRef.current.currentTime = (nextPct / 100) * videoDuration
    }
  }

  const handleSelectPhase = (phase: (typeof TIMELINE_PHASES)[number]) => {
    setActivePhase(phase)
    const pct = PHASE_POSITIONS[phase]
    setTimelinePct(pct)
    if (videoUrl && videoRef.current && videoDuration > 0) {
      videoRef.current.currentTime = (pct / 100) * videoDuration
    }
  }

  const showSampleTelemetry = demoMode && !hasUploadedVideo
  const displayTimecode = videoUrl
    ? `${formatTimecode(videoCurrentTime)} / ${formatTimecode(videoDuration)}`
    : `${formatTimecode((timelinePct / 100) * SAMPLE_DURATION_SECONDS)} / ${formatTimecode(SAMPLE_DURATION_SECONDS)}`

  const showNotice = (msg: string) => {
    setNotice(msg)
    window.setTimeout(() => setNotice(""), 3200)
  }

  const handleAcceptFile = (file?: File) => {
    if (!file) return
    if (!file.type.startsWith("video/")) {
      showNotice(isAr ? "اختر ملف فيديو مدعوم (MP4, MOV, WebM)." : "Choose a supported video file (MP4, MOV, or WebM).")
      return
    }
    if (videoUrl) {
      try {
        URL.revokeObjectURL(videoUrl)
      } catch {}
    }
    const url = URL.createObjectURL(file)
    setVideoFile(file)
    setVideoUrl(url)
    setVideoCurrentTime(0)
    setVideoDuration(0)
    setTimelinePct(0)
    setIsPlaying(false)
    showNotice(
      isAr
        ? `تم تحميل الفيديو: ${file.name} — ابدأ تحديد اللمسات في الاستوديو لحساب التقييمات.`
        : `Loaded video: ${file.name} — label contacts in AI Studio to compute ratings.`,
    )

    if (onAddMediaClip) {
      onAddMediaClip({
        id: `clip-az-${Date.now()}`,
        session: `SESSION ${(mediaClips?.length ?? 0) + 1}`,
        title: file.name.replace(/\.[^/.]+$/, "") || "Match Clip",
        value: "Uploaded",
        label: "Ready for Analysis",
        image:
          "https://images.unsplash.com/photo-1762025884013-8a42741468e2?auto=format&fit=crop&w=800&q=80",
        videoUrl: url,
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        sport,
        duration: "0:32",
        verified: false,
      })
    }
  }

  const handleShare = async () => {
    const text = `SCOT Match Analysis — ${sport} (${videoFile ? videoFile.name : "Sample Set 3 • Rally 14"})`
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${text} ${window.location.href}`)
      }
      showNotice(isAr ? "تم نسخ ملخص التحليل" : "Analysis link & summary copied")
    } catch {
      showNotice(isAr ? "تعذر النسخ التلقائي" : "Copy link from browser address bar")
    }
  }

  const handleSelectSport = (item: string) => {
    setTeamMenuOpen(false)
    if (!isSportActive(item)) {
      showNotice(
        isAr
          ? `تحليلات ${item} قريباً. الكرة الطائرة مفعّلة حالياً.`
          : `${item} analytics are coming soon. ${ACTIVE_SPORT} is currently active.`,
      )
      return
    }
    setSport(item)
  }

  const filteredRatings = useMemo(() => {
    if (!demoMode && !videoFile) return []
    const q = searchQuery.trim().toLowerCase()
    return VOLLEYBALL_ATHLETES.filter((a) => {
      if (!q) return true
      return (
        a.name.toLowerCase().includes(q) ||
        a.position.toLowerCase().includes(q) ||
        a.team.toLowerCase().includes(q)
      )
    })
  }, [demoMode, videoFile, searchQuery])

  const jumpBars = useMemo(
    () => [
      { tag: "#7", val: 68.4, avg: 59.2, secondary: 42 },
      { tag: "#12", val: 62.1, avg: 56.4, secondary: 48 },
      { tag: "#10", val: 54.7, avg: 51.8, secondary: 36 },
      { tag: "#4", val: 58.9, avg: 54.2, secondary: 26 },
      { tag: "#9", val: 64.3, avg: 58.0, secondary: 40 },
      { tag: "#3", val: 49.8, avg: 47.0, secondary: 28 },
    ],
    [],
  )

  return (
    <div className={`scot-az-shell${mobileNavOpen ? " is-mobile-nav-open" : ""}`} dir={isAr ? "rtl" : "ltr"}>
      {mobileNavOpen && (
        <div
          className="scot-drawer-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}
      {/* LEFT NARROW SIDEBAR (Mockup ef312b6c) */}
      <aside className={`scot-az-sidebar${mobileNavOpen ? " is-open" : ""}`} aria-label={isAr ? "تنقل لوحة التحليل" : "Analyze workspace sidebar"}>
        <button
          type="button"
          className="scot-az-brand"
          onClick={() => onNavigate("Home")}
          aria-label={isAr ? "العودة للرئيسية" : "SCOT Home"}
        >
          <span className="logo-mark" aria-hidden="true">
            <img src={SCOT_LOGO_CREST} alt="SCOT Crest" className="logo-crest-img" />
          </span>
          <span className="scot-az-brand-text" dir="ltr">
            <strong>SCOT</strong>
            <small>ATHLETIC PERFORMANCE INTELLIGENCE</small>
          </span>
        </button>

        {/* Team / Sport Selector Dropdown */}
        <div className="scot-az-team-wrap">
          <button
            type="button"
            className="scot-az-team-btn"
            aria-expanded={teamMenuOpen}
            onClick={() => setTeamMenuOpen((prev) => !prev)}
          >
            <span className="scot-az-team-shield" aria-hidden="true">
              <LandingIcon name="shield" size={16} />
            </span>
            <span className="scot-az-team-meta">
              <strong>{sport}</strong>
              <small>{isAr ? `${role} • موسم 24/25` : `${role} • Season 24/25`}</small>
            </span>
            <LandingIcon name="chevron" size={14} />
          </button>

          {teamMenuOpen && (
            <div className="scot-az-team-menu" role="menu">
              {sports.map((s) => {
                const active = isSportActive(s)
                return (
                  <button
                    key={s}
                    type="button"
                    role="menuitem"
                    className={`scot-az-team-option${sport === s ? " is-selected" : ""}${!active ? " is-soon" : ""}`}
                    onClick={() => handleSelectSport(s)}
                  >
                    <span>{s}</span>
                    {!active && <small>{isAr ? "قريباً" : "Soon"}</small>}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Primary Navigation */}
        <nav className="scot-az-nav" aria-label={isAr ? "قائمة التحليل" : "Workspace navigation"}>
          <button
            type="button"
            className={`scot-az-nav-item${subMode === "overview" ? " is-active" : ""}`}
            aria-current={subMode === "overview" ? "page" : undefined}
            onClick={() => setSubMode("overview")}
          >
            <LandingIcon name="home" size={16} />
            <span>{isAr ? "لوحة التحكم" : "Dashboard"}</span>
          </button>
          <button
            type="button"
            className={`scot-az-nav-item${subMode === "analyze" ? " is-active" : ""}`}
            aria-current={subMode === "analyze" ? "page" : undefined}
            onClick={() => setSubMode("analyze")}
          >
            <LandingIcon name="barChart" size={16} />
            <span>{isAr ? "تحليل" : "Analyze"}</span>
          </button>
          <button
            type="button"
            className="scot-az-nav-item"
            onClick={() => {
              setMobileNavOpen(false)
              onNavigate("FullDashboard")
            }}
          >
            <LandingIcon name="user" size={16} />
            <span>{isAr ? "اللاعبون" : "Players"}</span>
            <span className="scot-az-nav-dot" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="scot-az-nav-item"
            onClick={() => {
              setMobileNavOpen(false)
              onNavigate("Explore")
            }}
          >
            <LandingIcon name="users" size={16} />
            <span>{isAr ? "استكشاف" : "Explore"}</span>
          </button>
          <button
            type="button"
            className="scot-az-nav-item"
            onClick={() => {
              setMobileNavOpen(false)
              onOpenPerformanceReport()
            }}
          >
            <LandingIcon name="dossier" size={16} />
            <span>{isAr ? "التقارير" : "Reports"}</span>
          </button>
          <button
            type="button"
            className="scot-az-nav-item"
            onClick={() => {
              setMobileNavOpen(false)
              onNavigate("Profile")
            }}
          >
            <LandingIcon name="award" size={16} />
            <span>{isAr ? "الملف الرياضي" : "Profile"}</span>
          </button>
        </nav>

        {/* Bottom Utility & AI Model Card */}
        <div className="scot-az-sidebar-foot">
          <button type="button" className="scot-az-nav-item" onClick={onOpenSettings}>
            <LandingIcon name="settings" size={16} />
            <span>{isAr ? "الإعدادات" : "Settings"}</span>
          </button>
          <button type="button" className="scot-az-nav-item" onClick={onOpenSupport}>
            <LandingIcon name="help" size={16} />
            <span>{isAr ? "الدعم والمساعدة" : "Help & Support"}</span>
          </button>

          <button
            type="button"
            className="scot-az-model-card"
            onClick={onOpenSettings}
            title={isAr ? "إعدادات نموذج الذكاء الاصطناعي" : "Configure AI model"}
          >
            <span className="scot-az-model-head">
              <span className="scot-az-model-icon" aria-hidden="true">
                <LandingIcon name="cpu" size={14} />
              </span>
              <span className="scot-az-model-copy">
                <strong>{isAr ? "نموذج الذكاء" : "AI Model"}</strong>
                <small>{isAr ? "وكيل التحليل" : "Analysis agent"}</small>
              </span>
            </span>
            <span className="scot-az-model-sub">
              {isAr ? "تتبع • قفز • سرعة" : "Tracking • Jump • Speed"}
            </span>
            <span className="scot-az-model-link">
              {isAr ? "ما الجديد ←" : "What's new →"}
            </span>
          </button>

          <button
            type="button"
            className="scot-az-user-row"
            onClick={() => onNavigate("Profile")}
            aria-label={isAr ? "افتح الملف الشخصي" : "Open Profile"}
          >
            <span className="scot-az-user-avatar" aria-hidden="true">
              {avatarUrl ? <img src={avatarUrl} alt="" /> : getInitials(userName)}
            </span>
            <span className="scot-az-user-meta">
              <strong>{userName}</strong>
              <small>{role}</small>
            </span>
            <span className="scot-az-user-more" aria-hidden="true">•••</span>
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="scot-az-main">
        {/* Top Bar Header */}
        <header className="scot-az-header">
          <div className="scot-az-header-left">
            <button
              type="button"
              className="scot-mobile-drawer-btn"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={isAr ? "افتح قائمة التحليل" : "Open workspace menu"}
              aria-expanded={mobileNavOpen}
            >
              <LandingIcon name={mobileNavOpen ? "close" : "menu"} size={18} />
            </button>
            <div className="scot-az-title-block">
            <span className="scot-az-breadcrumb">
              <span className="gold">
                {subMode === "analyze"
                  ? isAr ? "تحليل" : "Analyze"
                  : isAr ? "لوحة التحكم" : "Dashboard"}
              </span>{" "}
              / {subMode === "analyze"
                ? isAr ? "تحليل المباراة" : "Match Analysis"
                : isAr ? "نظرة عامة" : "League Overview"}
            </span>
            <h1>
              {subMode === "analyze"
                ? isAr ? "تحليل" : "Analyze"
                : isAr ? "لوحة التحكم" : "Dashboard"}
            </h1>
            <p>
              {videoFile
                ? videoFile.name
                : isAr
                  ? `${sport} • معاينة تجريبية • الشوط 3 — النقطة 14`
                  : `${sport} • Sample Match • Set 3 — Rally 14`}
            </p>
            </div>
          </div>

          <div className="scot-az-header-actions">
            <label className="scot-az-search">
              <LandingIcon name="scout" size={14} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isAr ? "ابحث عن لاعب، نقطة..." : "Search player, rally..."}
                aria-label={isAr ? "ابحث عن لاعب أو نقطة" : "Search player or rally"}
              />
            </label>

            <button
              type="button"
              className="scot-az-icon-btn"
              aria-label={isAr ? "التنبيهات" : "Notifications"}
              onClick={() =>
                showNotice(
                  isAr
                    ? "لا توجد تنبيهات جديدة في هذه الجلسة."
                    : "No new notifications in this session.",
                )
              }
            >
              <LandingIcon name="bolt" size={15} />
            </button>

            <button
              type="button"
              className="scot-az-outline-btn"
              onClick={handleShare}
            >
              <LandingIcon name="share" size={14} />
              <span>{isAr ? "مشاركة" : "Share"}</span>
            </button>

            <button
              type="button"
              className="scot-az-gold-btn"
              onClick={onOpenPerformanceReport}
            >
              <LandingIcon name="download" size={14} />
              <span>{isAr ? "تصدير التقرير" : "Export Report"}</span>
            </button>

            <button
              type="button"
              className="scot-az-top-avatar"
              onClick={() => onNavigate("Profile")}
              aria-label={isAr ? "الملف الشخصي" : "Open Profile"}
            >
              {avatarUrl ? <img src={avatarUrl} alt={userName} /> : getInitials(userName)}
            </button>
          </div>
        </header>

        {notice && (
          <div className="scot-az-toast" role="status">
            <LandingIcon name="check" size={14} />
            <span>{notice}</span>
          </div>
        )}

        {subMode === "overview" ? (
          <div className="scot-az-overview-wrap">{overviewPanel}</div>
        ) : (
          <div className="scot-az-grid">
            {/* LEFT COLUMN: Dropzone + Big Court Video + 3 Bottom Charts */}
            <div className="scot-az-left">
              {/* Compact Horizontal Dashed Dropzone */}
              <div
                className={`scot-az-dropzone${videoFile ? " has-file" : ""}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  handleAcceptFile(e.dataTransfer.files[0])
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/mp4,video/quicktime,video/webm"
                  className="sr-only"
                  onChange={(e) => handleAcceptFile(e.target.files?.[0])}
                />

                <div className="scot-az-dz-left">
                  <span className="scot-az-dz-icon" aria-hidden="true">
                    <LandingIcon name="upload" size={20} />
                  </span>
                  <div className="scot-az-dz-copy">
                    <strong>
                      {isAr ? "اسحب الفيديو للتحليل" : "Drop video to analyze"}{" "}
                      <span>{isAr ? "أو " : "or "}</span>
                      <button
                        type="button"
                        className="scot-az-dz-link"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {isAr ? "تصفح الملفات" : "Browse files"}
                      </button>
                    </strong>
                    <small>
                      {isAr
                        ? "MP4, MOV, WebM • تتبع تلقائي مفعّل"
                        : "MP4, MOV, WebM up to 2GB • Auto-tracking enabled"}
                    </small>
                  </div>
                </div>

                <div className="scot-az-dz-right">
                  {videoFile ? (
                    <div className="scot-az-file-chip">
                      <span className="scot-az-file-thumb" aria-hidden="true">
                        <LandingIcon name="film" size={14} />
                      </span>
                      <div className="scot-az-file-info">
                        <strong>{videoFile.name}</strong>
                        <small>
                          {(videoFile.size / (1024 * 1024)).toFixed(1)} MB •{" "}
                          <span className="ok">✓ Ready</span>
                        </small>
                      </div>
                      <button
                        type="button"
                        className="scot-az-mini-btn"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {isAr ? "استبدال" : "Replace"}
                      </button>
                    </div>
                  ) : (
                    <div className="scot-az-file-chip">
                      <span className="scot-az-file-thumb" aria-hidden="true">
                        <LandingIcon name="film" size={14} />
                      </span>
                      <div className="scot-az-file-info">
                        <strong>{isAr ? "عينة_الشوط3_نقطة14.mp4" : "sample_set3_rally14.mp4"}</strong>
                        <small>
                          1080p • <span className="ok">✓ Sample</span>
                        </small>
                      </div>
                      <button
                        type="button"
                        className="scot-az-mini-btn"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {isAr ? "استبدال" : "Replace"}
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    className="scot-az-upload-btn"
                    onClick={() =>
                      videoFile ? onNavigate("Profile") : fileInputRef.current?.click()
                    }
                  >
                    <LandingIcon name={videoFile ? "arrow" : "upload"} size={14} />
                    <span>
                      {videoFile
                        ? isAr ? "فتح الاستوديو الكامل" : "Open AI Studio"
                        : isAr ? "رفع فيديو" : "Upload Video"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Big Court Video Panel + Integrated Timeline */}
              <div className="scot-az-stage-card">
                <div className="scot-az-stage-media" dir="ltr">
                  <div className="scot-az-stage-hud-top">
                    <div className="scot-az-hud-group">
                      <span className="scot-showcase-live-pill">
                        <span className="scot-showcase-live-dot" aria-hidden="true" />
                        <span>{trackingOn ? "Tracking Active" : "Paused"}</span>
                      </span>
                      <span className="scot-az-hud-meta">
                        {videoFile ? "Live File Preview" : "Sample • 9 Players • Ball Tracked"}
                      </span>
                    </div>

                    <div className="scot-az-hud-group">
                      <span className="scot-az-hud-ai-badge">
                        <LandingIcon name="bolt" size={11} />
                        <span>{isAr ? "وكيل SCOT للرؤية" : "SCOT Vision"}</span>
                      </span>
                      <button
                        type="button"
                        className="scot-az-hud-expand"
                        aria-label="Open full analysis studio"
                        onClick={() => onNavigate("Profile")}
                      >
                        <LandingIcon name="maximize" size={13} />
                      </button>
                    </div>
                  </div>

                  {videoUrl ? (
                    <video
                      ref={videoRef}
                      src={videoUrl}
                      controls
                      playsInline
                      className="scot-az-video-el"
                      aria-label="Uploaded match video preview"
                      onLoadedMetadata={(e) => {
                        setVideoDuration(e.currentTarget.duration || 0)
                      }}
                      onTimeUpdate={(e) => {
                        const t = e.currentTarget.currentTime
                        const d = e.currentTarget.duration || 0
                        setVideoCurrentTime(t)
                        if (d > 0) setTimelinePct(Math.round((t / d) * 100))
                      }}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      onEnded={() => setIsPlaying(false)}
                    />
                  ) : (
                    <svg
                      viewBox="0 0 820 390"
                      className="scot-az-stage-svg"
                      role="img"
                      aria-label="Indoor volleyball court AI tracking preview"
                    >
                      <defs>
                        <linearGradient id="azArenaTop" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#040405" />
                          <stop offset="100%" stopColor="#0A0A0B" />
                        </linearGradient>
                        <linearGradient id="azBlueFloor" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#111114" />
                          <stop offset="100%" stopColor="#070708" />
                        </linearGradient>
                        <linearGradient id="azWoodCourt" x1="0" y1="0" x2="0.8" y2="1">
                          <stop offset="0%" stopColor="#302019" />
                          <stop offset="100%" stopColor="#18100c" />
                        </linearGradient>
                        <radialGradient id="azSpot" cx="52%" cy="8%" r="58%">
                          <stop offset="0%" stopColor="rgba(242,215,133,0.22)" />
                          <stop offset="100%" stopColor="transparent" />
                        </radialGradient>
                        <filter id="azArcGlow" x="-20%" y="-20%" width="140%" height="140%">
                          <feGaussianBlur stdDeviation="3" result="b" />
                          <feMerge>
                            <feMergeNode in="b" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>

                      <rect width="820" height="390" fill="url(#azArenaTop)" />
                      <ellipse cx="420" cy="24" rx="400" ry="150" fill="url(#azSpot)" />

                      {/* Stadium tiers */}
                      <g stroke="rgba(255,255,255,0.05)">
                        <line x1="0" y1="54" x2="820" y2="54" />
                        <line x1="0" y1="78" x2="820" y2="78" />
                        <line x1="0" y1="104" x2="820" y2="104" />
                        <line x1="0" y1="132" x2="820" y2="132" />
                      </g>
                      <rect x="0" y="138" width="820" height="22" fill="#0B0B0C" />

                      {/* Dark Obsidian Apron */}
                      <polygon points="0,160 820,160 820,390 0,390" fill="url(#azBlueFloor)" />

                      {/* Muted Dark Walnut Court */}
                      <polygon
                        points="96,174 724,174 804,368 16,368"
                        fill="url(#azWoodCourt)"
                        stroke="rgba(248,250,252,0.72)"
                        strokeWidth="2"
                      />
                      <line x1="56" y1="248" x2="764" y2="248" stroke="rgba(255,255,255,0.72)" strokeWidth="1.8" />
                      <line x1="36" y1="306" x2="784" y2="306" stroke="rgba(255,255,255,0.48)" strokeWidth="1.4" />
                      <line x1="410" y1="174" x2="410" y2="368" stroke="rgba(255,255,255,0.24)" strokeDasharray="6 6" />

                      {/* Net */}
                      <g>
                        <line x1="168" y1="72" x2="168" y2="220" stroke="#a8a8b3" strokeWidth="4.5" />
                        <line x1="652" y1="72" x2="652" y2="220" stroke="#a8a8b3" strokeWidth="4.5" />
                        <rect x="168" y="88" width="484" height="68" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.48)" />
                        <line x1="168" y1="88" x2="652" y2="88" stroke="#FFFFFF" strokeWidth="4" />
                        <g stroke="rgba(255,255,255,0.16)" strokeWidth="0.9">
                          <line x1="168" y1="106" x2="652" y2="106" />
                          <line x1="168" y1="124" x2="652" y2="124" />
                          <line x1="168" y1="142" x2="652" y2="142" />
                          {Array.from({ length: 23 }, (_, i) => {
                            const nx = 188 + i * 20
                            return <line key={nx} x1={nx} y1="88" x2={nx} y2="156" />
                          })}
                        </g>
                      </g>

                      {/* Glowing Dotted Gold Ball Arc */}
                      {ballTrailOn && demoMode && (
                        <g filter="url(#azArcGlow)">
                          <path
                            d="M270,180 Q412,-10 564,162"
                            fill="none"
                            stroke="#F2D785"
                            strokeWidth="3.2"
                            strokeDasharray="4 7"
                            className={isPlaying ? "scot-ball-arc-animated" : undefined}
                          />
                          <circle cx="412" cy="84" r="18" fill="rgba(242,215,133,0.18)" />
                          <circle cx="412" cy="84" r="10.5" fill="#F8FAFC" stroke="#DFB84B" strokeWidth="2" />
                        </g>
                      )}

                      {/* Player Tracking Boxes (Gold near team, Coral far team like ef312b6c) */}
                      {trackingOn && demoMode && (
                        <g>
                          {[
                            { id: "#7 OH", x: 162, y: 178, w: 66, h: 118, col: "#F2D785", kit: "#2B261C" },
                            { id: "#4 MB", x: 242, y: 204, w: 62, h: 120, col: "#F2D785", kit: "#23201A" },
                            { id: "#12 MB", x: 332, y: 212, w: 64, h: 118, col: "#F2D785", kit: "#2B261C" },
                            { id: "#3 L", x: 422, y: 204, w: 60, h: 114, col: "#F2D785", kit: "#1D1A15" },
                            { id: "#5 OH", x: 266, y: 114, w: 56, h: 102, col: "#E06C6C", kit: "#5C2020" },
                            { id: "#11 MB", x: 358, y: 118, w: 58, h: 100, col: "#E06C6C", kit: "#692323" },
                            { id: "#2 S", x: 446, y: 116, w: 54, h: 102, col: "#E06C6C", kit: "#5C2020" },
                            { id: "#8 OH", x: 528, y: 126, w: 60, h: 114, col: "#F2D785", kit: "#2B261C" },
                            { id: "#6 MB", x: 616, y: 138, w: 58, h: 108, col: "#E06C6C", kit: "#692323" },
                          ].map((b) => (
                            <g key={b.id}>
                              {/* Stylized player silhouette */}
                              <circle cx={b.x + b.w / 2} cy={b.y + 18} r="7.5" fill="#FDE68A" opacity="0.9" />
                              <rect x={b.x + b.w / 2 - 11} y={b.y + 27} width="22" height="36" rx="5" fill={b.kit} opacity="0.94" />
                              <path
                                d={`M${b.x + b.w / 2 - 6},${b.y + 63} L${b.x + b.w / 2 - 11},${b.y + b.h - 10} M${b.x + b.w / 2 + 6},${b.y + 63} L${b.x + b.w / 2 + 11},${b.y + b.h - 10}`}
                                stroke="#0C0C0D"
                                strokeWidth="7"
                                strokeLinecap="round"
                              />
                              {/* Bounding box */}
                              <rect
                                x={b.x}
                                y={b.y}
                                width={b.w}
                                height={b.h}
                                rx="3"
                                fill={b.col === "#F2D785" ? "rgba(223,184,75,0.06)" : "rgba(248,113,113,0.06)"}
                                stroke={b.col}
                                strokeWidth="1.4"
                              />
                              <rect
                                x={b.x}
                                y={b.y - 18}
                                width="48"
                                height="16"
                                rx="4"
                                fill="rgba(8,9,12,0.9)"
                                stroke={b.col}
                                strokeWidth="0.9"
                              />
                              <text
                                x={b.x + 6}
                                y={b.y - 6.5}
                                fill={b.col}
                                fontSize="9.5"
                                fontWeight="700"
                                fontFamily="Space Grotesk, sans-serif"
                              >
                                {b.id}
                              </text>
                            </g>
                          ))}
                        </g>
                      )}
                    </svg>
                  )}

                  <div className="scot-az-stage-hud-bottom">
                    <span className="scot-az-hud-pill">
                      {videoFile
                        ? isAr
                          ? "فيديو مرفوع • بانتظار تحديد اللمسات"
                          : "UPLOADED CLIP • AWAITING CONTACT LABELS"
                        : `SET 3 • SAMPLE • ${activePhase.toUpperCase()} • ${formatTimecode((timelinePct / 100) * SAMPLE_DURATION_SECONDS)}`}
                    </span>
                    <span className="scot-az-hud-pill">
                      {videoFile ? "LOCAL FILE" : "SAMPLE PREVIEW"}
                    </span>
                  </div>
                </div>

                {/* Integrated Timeline & Transport Bar */}
                <div className="scot-az-timeline-bar" dir="ltr">
                  <div className="scot-az-tl-row">
                    <button
                      type="button"
                      className="scot-az-play-btn"
                      onClick={handleTogglePlay}
                      aria-label={isPlaying ? "Pause timeline" : "Play timeline"}
                    >
                      <LandingIcon name={isPlaying ? "pause" : "play"} size={12} />
                    </button>

                    <span className="scot-az-timecode">
                      {displayTimecode}
                      {!videoUrl ? " (Sample)" : ""}
                    </span>

                    <div className="scot-az-scrubber-wrap">
                      <div className="scot-az-ticks" aria-hidden="true">
                        {[8, 26, 46, 70, 90].map((pos) => (
                          <i key={pos} style={{ left: `${pos}%` }} className={Math.abs(timelinePct - pos) < 8 ? "hot" : ""} />
                        ))}
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={timelinePct}
                        onChange={(e) => handleScrub(Number(e.target.value))}
                        className="scot-az-range"
                        aria-label="Match timeline scrubber"
                      />
                    </div>

                    <div className="scot-az-tl-controls">
                      <span className="scot-az-speed-tag">1x</span>
                      <button
                        type="button"
                        className={`scot-az-pill-toggle${trackingOn ? " is-on" : ""}`}
                        aria-pressed={trackingOn}
                        onClick={() => setTrackingOn((p) => !p)}
                      >
                        Tracking
                      </button>
                      <button
                        type="button"
                        className={`scot-az-pill-toggle${ballTrailOn ? " is-on" : ""}`}
                        aria-pressed={ballTrailOn}
                        onClick={() => setBallTrailOn((p) => !p)}
                      >
                        Ball Trail
                      </button>
                    </div>
                  </div>

                  <div className="scot-az-phases">
                    {TIMELINE_PHASES.map((phase) => (
                      <button
                        key={phase}
                        type="button"
                        className={activePhase === phase ? "is-active" : ""}
                        onClick={() => handleSelectPhase(phase)}
                      >
                        {phase}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3 Dense Bottom Analytics Charts */}
              <div className="scot-az-charts-3">
                {/* 1. Jump Performance */}
                <article className="scot-az-chart-card">
                  <div className="scot-az-chart-head">
                    <div>
                      <h3>{isAr ? "أداء القفز" : "Jump Performance"}</h3>
                      <span>{isAr ? "أقصى قفزة (عينة)" : "Max jump by player • Set 3 (Sample)"}</span>
                    </div>
                    <span className="scot-mini-tag">{isAr ? "الكل ⌄" : "All players"}</span>
                  </div>
                  {showSampleTelemetry ? (
                    <>
                      <svg viewBox="0 0 280 132" className="scot-mini-svg-chart" aria-hidden="true">
                        {[24, 52, 80, 108].map((gy) => (
                          <line key={gy} x1="20" y1={gy} x2="268" y2={gy} stroke="rgba(255,255,255,0.06)" />
                        ))}
                        {jumpBars.map((b, i) => {
                          const x = 28 + i * 40
                          const h1 = (b.val / 80) * 82
                          const h2 = (b.secondary / 80) * 82
                          return (
                            <g key={b.tag}>
                              <rect x={x} y={108 - h1} width="12" height={h1} rx="2" fill="#d4af37" />
                              <rect x={x + 13} y={108 - h2} width="10" height={h2} rx="2" fill="#f6f0dd" opacity="0.72" />
                              <text x={x + 10} y={102 - h1} textAnchor="middle" fill="#eccd72" fontSize="8.5" fontWeight="700">
                                {b.val.toFixed(0)}
                              </text>
                              <text x={x + 11} y="122" textAnchor="middle" fill="#b3a888" fontSize="8.5">
                                {b.tag}
                              </text>
                            </g>
                          )
                        })}
                        <polyline
                          points={jumpBars.map((b, i) => `${38 + i * 40},${108 - (b.avg / 80) * 82}`).join(" ")}
                          fill="none"
                          stroke="#eccd72"
                          strokeWidth="1.6"
                        />
                      </svg>
                      <div className="scot-az-chart-legend">
                        <span><i className="gold-dot" /> Jump height (cm) · Sample</span>
                        <span><i className="line-dot" /> Sample avg 59.2 cm</span>
                      </div>
                    </>
                  ) : (
                    <div className="scot-chart-empty">
                      {hasUploadedVideo
                        ? isAr
                          ? "بانتظار تحليل اللمسات لحساب ارتفاع القفز الفعلي."
                          : "Run contact analysis on uploaded clip to plot real jump telemetry."
                        : isAr
                          ? "ارفع فيديو لعرض القفز"
                          : "Upload clip to plot jump heights"}
                    </div>
                  )}
                </article>

                {/* 2. Speed & Movement */}
                <article className="scot-az-chart-card">
                  <div className="scot-az-chart-head">
                    <div>
                      <h3>{isAr ? "السرعة والحركة" : "Speed & Movement"}</h3>
                      <span>{isAr ? "أعلى سرعة ومسافة (عينة)" : "Top speed & distance • Rally 14"}</span>
                    </div>
                    <span className="scot-mini-tag">Rally 14</span>
                  </div>
                  {showSampleTelemetry ? (
                    <>
                      <svg viewBox="0 0 280 132" className="scot-mini-svg-chart" aria-hidden="true">
                        <defs>
                          <linearGradient id="azSpeedFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="rgba(212,175,55,0.34)" />
                            <stop offset="100%" stopColor="rgba(212,175,55,0)" />
                          </linearGradient>
                        </defs>
                        {[24, 52, 80, 108].map((gy) => (
                          <line key={gy} x1="16" y1={gy} x2="268" y2={gy} stroke="rgba(255,255,255,0.06)" />
                        ))}
                        <path d="M18,92 L58,64 L98,48 L138,34 L178,66 L218,56 L262,48 L262,108 L18,108 Z" fill="url(#azSpeedFill)" />
                        <path d="M18,92 L58,64 L98,48 L138,34 L178,66 L218,56 L262,48" fill="none" stroke="#eccd72" strokeWidth="2" />
                        <path d="M18,102 L58,86 L98,74 L138,60 L178,80 L218,76 L262,72" fill="none" stroke="#b3a888" strokeWidth="1.4" strokeDasharray="3 2" />
                        <circle cx="138" cy="34" r="4" fill="#eccd72" />
                        <rect x="148" y="12" width="76" height="36" rx="6" fill="rgba(18,16,11,0.94)" stroke="rgba(212,175,55,0.38)" />
                        <text x="156" y="25" fill="#eccd72" fontSize="8" fontWeight="700">#7 OH</text>
                        <text x="156" y="35" fill="#f6f0dd" fontSize="8.5" fontWeight="700">7.2 km/h</text>
                        <text x="156" y="44" fill="#b3a888" fontSize="7.5">12.4 m (Sample)</text>
                        <g fill="#b3a888" fontSize="8.5" textAnchor="middle">
                          <text x="20" y="122">0s</text>
                          <text x="100" y="122">2s</text>
                          <text x="180" y="122">4s</text>
                          <text x="260" y="122">6s</text>
                        </g>
                      </svg>
                      <div className="scot-az-chart-legend">
                        <span><i className="gold-dot" /> Top speed (Sample)</span>
                        <span><i className="line-dot" /> Distance (m)</span>
                      </div>
                    </>
                  ) : (
                    <div className="scot-chart-empty">
                      {hasUploadedVideo
                        ? isAr
                          ? "بانتظار تحليل اللمسات لحساب السرعة الفعلية."
                          : "Run contact analysis on uploaded clip to plot speed telemetry."
                        : isAr
                          ? "في انتظار بيانات السرعة"
                          : "Awaiting speed telemetry"}
                    </div>
                  )}
                </article>

                {/* 3. Movement Review Heatmap */}
                <article className="scot-az-chart-card">
                  <div className="scot-az-chart-head">
                    <div>
                      <h3>{isAr ? "خريطة الحركة" : "Movement Review"}</h3>
                      <span>{isAr ? "تغطية الملعب الحرارية" : "Court coverage heatmap"}</span>
                    </div>
                    <button
                      type="button"
                      className="scot-az-link-inline"
                      onClick={() => onNavigate("FullDashboard")}
                    >
                      {isAr ? "عرض الكل" : "View all"}
                    </button>
                  </div>
                  <svg viewBox="0 0 280 132" className="scot-mini-svg-chart" aria-hidden="true">
                    <defs>
                      <radialGradient id="azHmGold">
                        <stop offset="0%" stopColor="rgba(242,215,133,0.9)" />
                        <stop offset="55%" stopColor="rgba(223,184,75,0.34)" />
                        <stop offset="100%" stopColor="rgba(223,184,75,0)" />
                      </radialGradient>
                      <radialGradient id="azHmRed">
                        <stop offset="0%" stopColor="rgba(239,68,68,0.75)" />
                        <stop offset="55%" stopColor="rgba(245,158,11,0.28)" />
                        <stop offset="100%" stopColor="rgba(245,158,11,0)" />
                      </radialGradient>
                    </defs>
                    <rect x="14" y="10" width="252" height="106" rx="8" fill="#0B0B0C" stroke="rgba(212,175,55,0.26)" />
                    <line x1="140" y1="10" x2="140" y2="116" stroke="rgba(255,255,255,0.42)" strokeDasharray="3 3" />
                    <line x1="88" y1="10" x2="88" y2="116" stroke="rgba(255,255,255,0.14)" />
                    <line x1="192" y1="10" x2="192" y2="116" stroke="rgba(255,255,255,0.14)" />
                    <line x1="14" y1="63" x2="266" y2="63" stroke="rgba(255,255,255,0.12)" />
                    {showSampleTelemetry && (
                      <>
                        <circle cx="136" cy="56" r="34" fill="url(#azHmRed)" />
                        <circle cx="88" cy="76" r="24" fill="url(#azHmGold)" />
                        <circle cx="204" cy="48" r="26" fill="url(#azHmGold)" opacity="0.82" />
                        <text x="64" y="72" fill="#f6f0dd" fontSize="8.5" fontWeight="700">#4</text>
                        <text x="108" y="72" fill="#f6f0dd" fontSize="8.5" fontWeight="700">#5</text>
                      </>
                    )}
                  </svg>
                  <div className="scot-az-chart-legend">
                    <span>
                      {showSampleTelemetry
                        ? "Sample total distance: 184 m • Avg 13.1 m / player"
                        : hasUploadedVideo
                          ? isAr
                            ? "بانتظار تحليل اللمسات لرسم الخريطة الحرارية"
                            : "Label contacts in AI Studio to plot movement heatmap"
                          : "Pending video analysis"}
                    </span>
                  </div>
                </article>
              </div>
            </div>

            {/* RIGHT COLUMN: Player Ratings + Position Zones + KPI Strip */}
            <aside className="scot-az-right">
              {/* 1. Player Ratings List */}
              <section className="scot-az-panel">
                <div className="scot-az-panel-head">
                  <div>
                    <div className="scot-az-title-pill-row">
                      <h2>{isAr ? "تقييمات اللاعبين" : "Player Ratings"}</h2>
                      {hasUploadedVideo ? (
                        <span className="scot-sample-pill scot-sample-pill-xs">
                          {isAr ? "بانتظار تحديد اللمسات" : "AWAITING LABELS"}
                        </span>
                      ) : demoMode ? (
                        <span className="scot-sample-pill scot-sample-pill-xs">
                          {isAr ? "بيانات عينة" : "SAMPLE DATA"}
                        </span>
                      ) : null}
                    </div>
                    <span>
                      {hasUploadedVideo
                        ? isAr
                          ? "تم تحميل الفيديو — التقييمات تتطلب تحديد اللمسات أولاً"
                          : "Video loaded — ratings require labelled contacts in AI Studio."
                        : demoMode
                          ? isAr
                            ? "قائمة طائرة تجريبية — ارفع الفيديو للتحليل المباشر"
                            : "Sample Volleyball Roster — Upload video for live telemetry"
                          : isAr
                            ? "ارفع فيديو لعرض التقييمات"
                            : "Upload footage to generate ratings"}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="scot-az-link-inline"
                    onClick={() => onNavigate("FullDashboard")}
                  >
                    {isAr ? "عرض الكل" : "View all"}
                  </button>
                </div>

                {hasUploadedVideo ? (
                  <div className="scot-chart-empty scot-az-blocked-box">
                    <strong>
                      {isAr ? "التقييمات متوقفة حتى تحديد اللمسات" : "Ratings locked until contacts are labelled"}
                    </strong>
                    <p>
                      {isAr
                        ? "لن يعرض SCOT نسباً مشتقة أو تقييمات تجريبية فوق الفيديو الذي رفعته."
                        : "SCOT never shows fabricated JMP/SPD/MOV percentages or sample scores over your uploaded clip."}
                    </p>
                    <button
                      type="button"
                      className="scot-az-gold-btn"
                      onClick={() => onNavigate("Profile")}
                    >
                      <span>{isAr ? "فتح الاستوديو الكامل ←" : "Open AI Studio →"}</span>
                    </button>
                  </div>
                ) : filteredRatings.length > 0 ? (
                  <div className="scot-az-ratings-list">
                    {filteredRatings.map((ath) => (
                      <div key={ath.id} className="scot-az-rating-row">
                        <span className="scot-az-rating-avatar" aria-hidden="true">{getInitials(ath.name)}</span>
                        <div className="scot-az-rating-body">
                          <div className="scot-az-rating-top">
                            <strong>{ath.name}</strong>
                            <span className="scot-az-score" dir="ltr">
                              {ath.score}/100
                              <small>{isAr ? "عينة" : "Sample"}</small>
                            </span>
                          </div>
                          <span className="scot-az-rating-meta">
                            #{ath.rank} • {ath.position}
                          </span>
                          <div className="scot-az-mini-stats" dir="ltr">
                            <span>{ath.primaryLabel}: <strong>{ath.primaryMetric}</strong></span>
                            <span>{ath.secondaryLabel}: <strong>{ath.secondaryMetric}</strong></span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="scot-chart-empty">
                    {isAr ? "لا يوجد لاعبون مطابقون" : "No matching athletes found"}
                  </div>
                )}

                <button
                  type="button"
                  className="scot-az-compare-btn"
                  onClick={() => onNavigate("FullDashboard")}
                >
                  <span>{isAr ? "مقارنة اللاعبين" : "Compare players"}</span>
                  <LandingIcon name="arrow" size={14} />
                </button>
              </section>

              {/* 2. Position Zones Court + Bars */}
              <section className="scot-az-panel">
                <div className="scot-az-panel-head">
                  <div>
                    <div className="scot-az-title-pill-row">
                      <h2>{isAr ? "مناطق الملعب" : "Position Zones"}</h2>
                      {showSampleTelemetry && (
                        <span className="scot-sample-pill scot-sample-pill-xs">
                          {isAr ? "عينة" : "SAMPLE"}
                        </span>
                      )}
                    </div>
                    <span>
                      {hasUploadedVideo
                        ? isAr
                          ? "بانتظار تحديد اللمسات"
                          : "Pending contact labels"
                        : isAr
                          ? "التغطية • الشوط 3 (1 = خلف يمين) · عينة"
                          : "Coverage • Set 3 (1 = Back Right) · Sample"}
                    </span>
                  </div>
                </div>

                <div className="scot-az-zones-grid">
                  <svg viewBox="0 0 180 206" className="scot-mini-court-svg" role="img" aria-label="Position Zones 1 to 6">
                    <defs>
                      <radialGradient id="azZone1Glow">
                        <stop offset="0%" stopColor="rgba(236,205,114,0.88)" />
                        <stop offset="55%" stopColor="rgba(212,175,55,0.3)" />
                        <stop offset="100%" stopColor="rgba(212,175,55,0)" />
                      </radialGradient>
                    </defs>
                    <rect x="8" y="8" width="164" height="190" rx="8" fill="#0c0a07" stroke="rgba(212,175,55,0.34)" strokeWidth="1.4" />
                    {showSampleTelemetry && (
                      <>
                        <circle cx="144" cy="164" r="38" fill="url(#azZone1Glow)" />
                        <circle cx="90" cy="52" r="24" fill="url(#azZone1Glow)" opacity="0.45" />
                      </>
                    )}
                    <line x1="6" y1="103" x2="174" y2="103" stroke="#eccd72" strokeWidth="2.4" strokeDasharray="4 3" />
                    <line x1="62" y1="8" x2="62" y2="198" stroke="rgba(255,255,255,0.16)" />
                    <line x1="118" y1="8" x2="118" y2="198" stroke="rgba(255,255,255,0.16)" />
                    <line x1="8" y1="62" x2="172" y2="62" stroke="rgba(255,255,255,0.12)" />
                    <line x1="8" y1="144" x2="172" y2="144" stroke="rgba(255,255,255,0.12)" />
                    <g textAnchor="middle" fontFamily="Space Grotesk, sans-serif">
                      <text x="35" y="42" fill="#f6f0dd" fontSize="14" fontWeight="700">4</text>
                      <text x="35" y="55" fill="#b3a888" fontSize="9">#7</text>
                      <text x="90" y="42" fill="#f6f0dd" fontSize="14" fontWeight="700">3</text>
                      <text x="90" y="55" fill="#b3a888" fontSize="9">#12</text>
                      <text x="145" y="42" fill="#f6f0dd" fontSize="14" fontWeight="700">2</text>
                      <text x="145" y="55" fill="#b3a888" fontSize="9">#9</text>
                      <text x="35" y="170" fill="#f6f0dd" fontSize="14" fontWeight="700">5</text>
                      <text x="90" y="170" fill="#f6f0dd" fontSize="14" fontWeight="700">6</text>
                      <text x="145" y="170" fill={showSampleTelemetry ? "#070605" : "#f6f0dd"} fontSize="15" fontWeight="800">1</text>
                    </g>
                  </svg>

                  <div className="scot-az-zone-bars">
                    {ZONE_COVERAGE.map((z) => (
                      <div key={z.zone} className="scot-az-zone-row">
                        <span>{isAr ? `منطقة ${z.zone}` : `Zone ${z.zone}`}</span>
                        <i><em style={{ width: `${showSampleTelemetry ? z.pct : 0}%` }} /></i>
                        <strong dir="ltr">{showSampleTelemetry ? `${z.pct}%` : "—"}</strong>
                      </div>
                    ))}
                    <p className="scot-az-zone-note">
                      {showSampleTelemetry
                        ? isAr
                          ? "مثال تجريبي: تغطية عالية في المنطقة 1 — دفاع الخط الخلفي."
                          : "Sample note: strong coverage in Zone 1 — back row defense."
                        : hasUploadedVideo
                          ? isAr
                            ? "بانتظار تحديد اللمسات لحساب التغطية."
                            : "Pending contact labels to compute coverage."
                          : isAr
                            ? "في انتظار تحليل الفيديو."
                            : "Upload footage to compute coverage."}
                    </p>
                  </div>
                </div>
              </section>

              {/* 3. Bottom 3-Metric KPI Strip */}
              <div className="scot-az-kpi-strip" dir="ltr">
                <div>
                  <span>{showSampleTelemetry ? "Jump Avg (Sample)" : "Jump Avg"}</span>
                  <strong>{showSampleTelemetry ? "59.2 cm" : "—"}</strong>
                  <small>{showSampleTelemetry ? "Sample data" : "Pending contact labels"}</small>
                </div>
                <div>
                  <span>{showSampleTelemetry ? "Top Speed (Sample)" : "Top Speed"}</span>
                  <strong>{showSampleTelemetry ? "7.2 km/h" : "—"}</strong>
                  <small>{showSampleTelemetry ? "Sample data" : "Pending contact labels"}</small>
                </div>
                <div>
                  <span>{showSampleTelemetry ? "Movement (Sample)" : "Movement"}</span>
                  <strong>{showSampleTelemetry ? "92 / 100" : "—"}</strong>
                  <small>{showSampleTelemetry ? "Sample data" : "Pending contact labels"}</small>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}

export default AnalyzeDashboardView

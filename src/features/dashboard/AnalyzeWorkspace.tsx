import { useMemo, useRef, useState } from "react"
import { Icon, type IconName } from "../../components/ui/Icons"
import { SampleTag } from "../../components/ui/SampleTag"
import { VolleyballCourtSvg } from "../../components/ui/VolleyballCourtSvg"
import {
  extractVideoFrames,
  detectVideoPlayers,
  type DetectedPlayer,
} from "../../video-analysis"

export interface AnalyzeWorkspaceProps {
  lang: "en" | "ar"
  authenticated: boolean
  userName: string
  userPlan: string
  apiKey?: string
  model?: string
  onNavigate: (view: string) => void
  onOpenAuth: () => void
}

interface SampleRatingPlayer {
  id: string
  name: string
  number: string
  position: string
  positionAr: string
  jmp: number
  spd: number
  mov: number
  rallyNote: string
  rallyNoteAr: string
}

const SAMPLE_PLAYER_RATINGS: SampleRatingPlayer[] = [
  {
    id: "sr-1",
    name: "Maya Torres",
    number: "#12",
    position: "OH",
    positionAr: "ضاربة طرف",
    jmp: 92,
    spd: 89,
    mov: 94,
    rallyNote: "Rally 14 · Set 3",
    rallyNoteAr: "رالي 14 · شوط 3",
  },
  {
    id: "sr-2",
    name: "Sofia Laurent",
    number: "#7",
    position: "OH",
    positionAr: "ضاربة طرف",
    jmp: 90,
    spd: 91,
    mov: 91,
    rallyNote: "Rally 12 · Set 3",
    rallyNoteAr: "رالي 12 · شوط 3",
  },
  {
    id: "sr-3",
    name: "Ava Novak",
    number: "#11",
    position: "MB",
    positionAr: "وسط",
    jmp: 87,
    spd: 81,
    mov: 89,
    rallyNote: "Rally 14 · Block",
    rallyNoteAr: "رالي 14 · صد",
  },
  {
    id: "sr-4",
    name: "Lena Petrova",
    number: "#10",
    position: "S",
    positionAr: "معدة",
    jmp: 79,
    spd: 84,
    mov: 93,
    rallyNote: "Rally 13 · Set",
    rallyNoteAr: "رالي 13 · إعداد",
  },
]

const ZONE_STATS = [
  { zone: 1, pct: 68 },
  { zone: 2, pct: 84 },
  { zone: 3, pct: 76 },
  { zone: 4, pct: 92 },
  { zone: 5, pct: 71 },
  { zone: 6, pct: 80 },
]

export function AnalyzeWorkspace({
  lang,
  authenticated,
  userName,
  userPlan,
  apiKey = "",
  model = "gemini-2.5-flash",
  onNavigate,
  onOpenAuth,
}: AnalyzeWorkspaceProps) {
  const isAr = lang === "ar"
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [progressText, setProgressText] = useState("")
  const [analysisError, setAnalysisError] = useState("")
  const [detectedPlayers, setDetectedPlayers] = useState<DetectedPlayer[] | null>(null)
  const [toast, setToast] = useState("")

  const triggerToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(""), 4200)
  }

  const navItems: { id: string; label: string; labelAr: string; icon: IconName; active?: boolean }[] = [
    { id: "Overview", label: "Dashboard", labelAr: "الرئيسية", icon: "home" },
    { id: "Analyze", label: "Analyze", labelAr: "تحليل الفيديو", icon: "video", active: true },
    { id: "FullDashboard", label: "Players", labelAr: "اللاعبون", icon: "users" },
    { id: "Explore", label: "Lineup", labelAr: "التشكيل", icon: "activity" },
    { id: "PerformanceReport", label: "Reports", labelAr: "التقارير", icon: "file" },
    { id: "Settings", label: "Settings", labelAr: "الإعدادات", icon: "settings" },
    { id: "Support", label: "Help & Support", labelAr: "الدعم", icon: "help" },
  ]

  const filteredRatings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return SAMPLE_PLAYER_RATINGS
    return SAMPLE_PLAYER_RATINGS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.number.toLowerCase().includes(q) ||
        p.position.toLowerCase().includes(q) ||
        p.positionAr.toLowerCase().includes(q) ||
        p.rallyNote.toLowerCase().includes(q) ||
        p.rallyNoteAr.toLowerCase().includes(q)
    )
  }, [searchQuery])

  const handleFilePicked = (file: File | null) => {
    if (!file) return
    setAnalysisError("")
    setDetectedPlayers(null)
    if (!file.type.startsWith("video/")) {
      setAnalysisError(
        isAr
          ? "من فضلك اختر ملف فيديو بصيغة MP4 أو MOV أو WebM."
          : "Please choose an MP4, MOV, or WebM video file."
      )
      return
    }
    setSelectedFile(file)
    setProgressText("")
  }

  const handleStartAnalysis = async () => {
    if (!authenticated) {
      onOpenAuth()
      return
    }
    if (!selectedFile) {
      fileInputRef.current?.click()
      return
    }
    setAnalyzing(true)
    setAnalysisError("")
    setDetectedPlayers(null)
    setProgressText(isAr ? "جاري استخراج إطارات الفيديو محلياً…" : "Extracting keyframes locally…")
    try {
      const frames = await extractVideoFrames(selectedFile, (msg) => setProgressText(msg), 6)
      setProgressText(isAr ? "جاري اكتشاف اللاعبين عبر SCOT Model…" : "Running player detection via SCOT Model…")
      const effectiveKey = apiKey.trim() || "server-proxy"
      const players = await detectVideoPlayers(effectiveKey, "Volleyball", frames, model)
      setDetectedPlayers(players)
      setProgressText(
        isAr
          ? `تم التحليل — تم رصد ${players.length} لاعب في الإطارات المختارة.`
          : `Analysis complete — detected ${players.length} players in the extracted frames.`
      )
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : isAr
            ? "تعذر إتمام تحليل الفيديو الآن."
            : "Could not complete video analysis right now."
      setAnalysisError(message)
      setProgressText("")
    } finally {
      setAnalyzing(false)
    }
  }

  const workspaceLabel = authenticated
    ? `${userName || (isAr ? "مستخدم SCOT" : "SCOT User")} · ${userPlan.toUpperCase()} · ${isAr ? "كرة طائرة" : "Volleyball"}`
    : isAr
      ? "مساحة زائر · باقة FREE · كرة طائرة"
      : "Guest workspace · FREE plan · Volleyball"

  const fileSizeMb = selectedFile ? (selectedFile.size / (1024 * 1024)).toFixed(2) : null

  return (
    <div className="scot-app-grid" dir={isAr ? "rtl" : "ltr"}>
      {/* Left Sticky Sidebar */}
      <aside className="scot-sidebar" aria-label={isAr ? "قائمة مساحة العمل" : "Workspace navigation"}>
        <div className="scot-card" style={{ padding: 14 }}>
          <span style={{ fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold, #d4af37)", fontWeight: 700 }}>
            {isAr ? "مساحة العمل" : "Workspace"}
          </span>
          <strong style={{ display: "block", marginTop: 4, fontSize: 13.5, color: "var(--text, #f6f0dd)" }}>
            {workspaceLabel}
          </strong>
        </div>

        <nav className="scot-side-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={item.active ? "active" : ""}
              onClick={() => {
                if (!item.active) onNavigate(item.id)
              }}
              aria-current={item.active ? "page" : undefined}
            >
              <Icon name={item.icon} size={16} />
              <span>{isAr ? item.labelAr : item.label}</span>
            </button>
          ))}
        </nav>

        <div className="scot-model-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 700, fontSize: 12.5, color: "var(--gold2, #eccd72)" }}>
              <Icon name="cpu" size={14} />
              <span>SCOT Model</span>
            </span>
            <span className="scot-pill" style={{ fontSize: 10, padding: "2px 8px" }}>
              {authenticated ? (isAr ? "جاهز" : "Ready") : isAr ? "زائر" : "Guest"}
            </span>
          </div>
          <p style={{ margin: "6px 0 0", fontSize: 11.5, color: "var(--muted, #b3a888)", lineHeight: 1.5 }}>
            {isAr
              ? `محرك الرؤية النشط (${model}). لا يتم اختلاق أي أرقام عند فشل الاتصال.`
              : `Active vision model (${model}). Honest errors — no fabricated output.`}
          </p>
        </div>

        <div className="scot-user-row">
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: "var(--panel3, #1d1910)",
              border: "1px solid var(--line2, #3d341f)",
              display: "grid",
              placeItems: "center",
              color: "var(--gold2, #eccd72)",
              fontFamily: "'Marcellus', serif",
              fontSize: 14,
              flexShrink: 0,
            }}
          >
            {(userName || "G").slice(0, 1).toUpperCase()}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <strong style={{ display: "block", fontSize: 12.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {authenticated ? userName : isAr ? "وضع الزائر" : "Guest Preview"}
            </strong>
            <small style={{ color: "var(--muted, #b3a888)", fontSize: 11 }}>
              {authenticated ? `${userPlan.toUpperCase()} · SCOT` : isAr ? "سجّل للتحليل الحقيقي" : "Sign in to analyze"}
            </small>
          </div>
          {!authenticated && (
            <button
              type="button"
              className="scot-btn scot-btn-ghost"
              style={{ padding: "4px 10px", minHeight: 28, fontSize: 11 }}
              onClick={onOpenAuth}
            >
              {isAr ? "دخول" : "Sign in"}
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div style={{ display: "grid", gap: 18, minWidth: 0 }}>
        {/* Page Head */}
        <header className="scot-page-head">
          <div>
            <div style={{ fontSize: 12, color: "var(--muted, #b3a888)", marginBottom: 6 }}>
              {isAr ? "تحليل / تحليل المباراة" : "Analyze / Match Analysis"}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <h1 style={{ margin: 0, fontFamily: "'Marcellus', serif", fontSize: 34, lineHeight: 1.1 }}>
                {isAr ? "تحليل المباراة" : "Analyze"}
              </h1>
              <SampleTag lang={lang} />
            </div>
            <p style={{ margin: "6px 0 0", fontSize: 13.5, color: "var(--muted, #b3a888)" }}>
              {isAr
                ? "مباراة عينة · الشوط 3 — الرالي 14 · معاينة تصميم ببيانات عينة"
                : "Sample match · Set 3 — Rally 14 · design preview with sample data"}
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <label className="scot-searchbox" style={{ minWidth: 210 }}>
              <Icon name="search" size={14} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isAr ? "ابحث عن لاعب أو رالي…" : "Search player, rally…"}
              />
            </label>
            <button
              type="button"
              className="scot-btn scot-btn-ghost"
              onClick={() =>
                triggerToast(
                  isAr
                    ? "تصدير التقرير بيتفعل تلقائياً لما يكون فيه تحليل حقيقي محفوظ."
                    : "Export Report connects automatically once real match analyses exist."
                )
              }
            >
              <Icon name="download" size={14} />
              <span>{isAr ? "تصدير التقرير" : "Export Report"}</span>
            </button>
          </div>
        </header>

        {toast && (
          <div
            role="status"
            className="scot-card"
            style={{
              padding: "11px 16px",
              borderColor: "var(--gold, #d4af37)",
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 13,
            }}
          >
            <Icon name="shield" size={15} />
            <span>{toast}</span>
          </div>
        )}

        {/* Video Upload Dropzone */}
        <section
          className={`scot-upload ${isDragging ? "is-dragging" : ""}`}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsDragging(false)
            const dropped = e.dataTransfer.files?.[0] ?? null
            handleFilePicked(dropped)
          }}
          aria-label={isAr ? "رفع فيديو المباراة" : "Upload match video"}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            style={{ display: "none" }}
            onChange={(e) => handleFilePicked(e.target.files?.[0] ?? null)}
          />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: "var(--panel3, #1d1910)",
                  border: "1px solid var(--gold-dim, #8a742f)",
                  display: "grid",
                  placeItems: "center",
                  color: "var(--gold2, #eccd72)",
                  flexShrink: 0,
                }}
              >
                <Icon name="upload" size={20} />
              </div>
              <div style={{ minWidth: 0 }}>
                <strong style={{ display: "block", fontSize: 14.5, color: "var(--text, #f6f0dd)" }}>
                  {selectedFile
                    ? `${selectedFile.name} (${fileSizeMb} MB)`
                    : isAr
                      ? "اسحب فيديو المباراة هنا أو اختر ملف من جهازك"
                      : "Drop a match video here or pick a file from your device"}
                </strong>
                <span style={{ fontSize: 12.5, color: "var(--muted, #b3a888)" }}>
                  {isAr
                    ? "MP4 / MOV / WebM — يتم استخراج الإطارات محلياً داخل المتصفح قبل التحليل."
                    : "MP4 / MOV / WebM — keyframes are extracted locally in your browser before analysis."}
                </span>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                type="button"
                className="scot-btn scot-btn-ghost"
                onClick={() => fileInputRef.current?.click()}
                disabled={analyzing}
              >
                {selectedFile
                  ? isAr
                    ? "تغيير الملف"
                    : "Change File"
                  : isAr
                    ? "اختر فيديو"
                    : "Choose Video"}
              </button>
              <button
                type="button"
                className="scot-btn scot-btn-gold"
                onClick={handleStartAnalysis}
                disabled={analyzing}
              >
                <Icon name="sparkle" size={14} />
                <span>
                  {analyzing
                    ? isAr
                      ? "جاري التحليل…"
                      : "Analyzing…"
                    : authenticated
                      ? isAr
                        ? "ابدأ التحليل"
                        : "Analyze Video"
                      : isAr
                        ? "سجّل دخول للتحليل"
                        : "Sign in to Analyze"}
                </span>
              </button>
            </div>
          </div>

          {progressText && (
            <div style={{ marginTop: 12, fontSize: 12.5, color: "var(--good, #cfe08a)" }} role="status">
              {progressText}
            </div>
          )}

          {analysisError && (
            <div
              role="alert"
              style={{
                marginTop: 12,
                padding: "10px 12px",
                borderRadius: 10,
                border: "1px solid var(--bad, #e07a5f)",
                color: "var(--bad, #e07a5f)",
                fontSize: 12.5,
              }}
            >
              {analysisError}
            </div>
          )}

          {detectedPlayers && (
            <div
              style={{
                marginTop: 14,
                paddingTop: 12,
                borderTop: "1px solid var(--line, #2b2517)",
              }}
            >
              <strong style={{ display: "block", fontSize: 13, marginBottom: 8 }}>
                {isAr
                  ? `نتائج التحليل الحقيقي (${detectedPlayers.length} لاعب)`
                  : `Live Analysis Result (${detectedPlayers.length} detected players)`}
              </strong>
              {detectedPlayers.length === 0 ? (
                <p style={{ margin: 0, fontSize: 12.5, color: "var(--muted, #b3a888)" }}>
                  {isAr
                    ? "لم يتم التعرف على لاعبين بوضوح في الإطارات المختارة. جرب مقطعاً أقرب للملعب."
                    : "No players could be reliably identified in the sampled frames. Try a clearer court angle."}
                </p>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 10 }}>
                  {detectedPlayers.map((pl) => (
                    <div
                      key={pl.id}
                      style={{
                        padding: 10,
                        borderRadius: 10,
                        border: "1px solid var(--line2, #3d341f)",
                        background: "var(--panel2, #17140e)",
                        fontSize: 12.5,
                      }}
                    >
                      <strong style={{ display: "block", color: "var(--gold2, #eccd72)" }}>
                        {pl.label}
                      </strong>
                      <span style={{ color: "var(--muted, #b3a888)" }}>
                        {pl.position || (isAr ? "لاعب" : "Player")} · {pl.confidence}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Main 2-Column Dashboard Grid */}
        <section className="scot-dash-main">
          {/* Left Column: Court SVG + 3 Bottom Chart Cards */}
          <div style={{ display: "grid", gap: 16, minWidth: 0 }}>
            <VolleyballCourtSvg variant="analyze" lang={lang} />

            <div className="scot-chart-grid">
              {/* Jump Performance SVG */}
              <article className="scot-card" style={{ padding: 16 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
                  <strong style={{ fontSize: 13.5 }}>
                    {isAr ? "أداء القفز" : "Jump Performance"}
                  </strong>
                  <SampleTag lang={lang} />
                </div>
                <svg viewBox="0 0 220 96" style={{ width: "100%", height: "auto", display: "block" }} aria-label="Jump performance sample chart">
                  <defs>
                    <linearGradient id="jumpGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#d4af37" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#d4af37" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  <line x1="10" y1="22" x2="210" y2="22" stroke="#2b2517" strokeDasharray="3 3" />
                  <line x1="10" y1="52" x2="210" y2="52" stroke="#2b2517" strokeDasharray="3 3" />
                  <line x1="10" y1="80" x2="210" y2="80" stroke="#2b2517" />
                  <path
                    d="M 12 66 L 52 54 L 92 44 L 132 34 L 172 28 L 208 20 L 208 80 L 12 80 Z"
                    fill="url(#jumpGrad)"
                  />
                  <polyline
                    points="12,66 52,54 92,44 132,34 172,28 208,20"
                    fill="none"
                    stroke="#eccd72"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="208" cy="20" r="4" fill="#f4e2a4" />
                </svg>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, color: "var(--muted, #b3a888)", marginTop: 6 }}>
                  <span>{isAr ? "المتوسط: 59.2 سم" : "Avg: 59.2 cm"}</span>
                  <span style={{ color: "var(--good, #cfe08a)" }}>▲ +4.1%</span>
                </div>
              </article>

              {/* Speed & Movement SVG */}
              <article className="scot-card" style={{ padding: 16 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
                  <strong style={{ fontSize: 13.5 }}>
                    {isAr ? "السرعة والحركة" : "Speed & Movement"}
                  </strong>
                  <SampleTag lang={lang} />
                </div>
                <svg viewBox="0 0 220 96" style={{ width: "100%", height: "auto", display: "block" }} aria-label="Speed and movement sample chart">
                  <rect x="18" y="46" width="20" height="34" rx="4" fill="#3d341f" />
                  <rect x="52" y="32" width="20" height="48" rx="4" fill="#8a742f" />
                  <rect x="86" y="22" width="20" height="58" rx="4" fill="#d4af37" />
                  <rect x="120" y="38" width="20" height="42" rx="4" fill="#8a742f" />
                  <rect x="154" y="18" width="20" height="62" rx="4" fill="#eccd72" />
                  <rect x="188" y="28" width="20" height="52" rx="4" fill="#d4af37" />
                  <line x1="10" y1="80" x2="212" y2="80" stroke="#2b2517" />
                </svg>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, color: "var(--muted, #b3a888)", marginTop: 6 }}>
                  <span>{isAr ? "الأعلى: 7.2 كم/س" : "Peak: 7.2 km/h"}</span>
                  <span style={{ color: "var(--gold2, #eccd72)" }}>{isAr ? "6 راليات" : "6 rallies"}</span>
                </div>
              </article>

              {/* Movement Review Court Heatmap SVG */}
              <article className="scot-card" style={{ padding: 16 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
                  <strong style={{ fontSize: 13.5 }}>
                    {isAr ? "مراجعة الحركة" : "Movement Review"}
                  </strong>
                  <SampleTag lang={lang} />
                </div>
                <svg viewBox="0 0 220 96" style={{ width: "100%", height: "auto", display: "block" }} aria-label="Court movement sample heatmap">
                  <rect x="12" y="10" width="196" height="76" rx="8" fill="#17140e" stroke="#3d341f" />
                  <line x1="110" y1="10" x2="110" y2="86" stroke="#d4af37" strokeDasharray="4 3" />
                  <line x1="78" y1="10" x2="78" y2="86" stroke="#2b2517" />
                  <line x1="142" y1="10" x2="142" y2="86" stroke="#2b2517" />
                  <circle cx="58" cy="36" r="18" fill="#d4af37" opacity="0.24" />
                  <circle cx="58" cy="36" r="9" fill="#eccd72" opacity="0.48" />
                  <circle cx="152" cy="54" r="22" fill="#d4af37" opacity="0.28" />
                  <circle cx="152" cy="54" r="10" fill="#f4e2a4" opacity="0.52" />
                  <circle cx="88" cy="64" r="12" fill="#cfe08a" opacity="0.28" />
                </svg>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, color: "var(--muted, #b3a888)", marginTop: 6 }}>
                  <span>{isAr ? "تركيز منطقة 4" : "Zone 4 peak"}</span>
                  <span style={{ color: "var(--good, #cfe08a)" }}>92 / 100</span>
                </div>
              </article>
            </div>
          </div>

          {/* Right Column: Player Ratings + Position Zones */}
          <div style={{ display: "grid", gap: 16, minWidth: 0, alignContent: "start" }}>
            {/* Player Ratings Card */}
            <article className="scot-card" style={{ padding: 18 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12 }}>
                <div>
                  <strong style={{ display: "block", fontSize: 15 }}>
                    {isAr ? "تقييمات اللاعبين" : "Player Ratings"}
                  </strong>
                  <small style={{ color: "var(--muted, #b3a888)", fontSize: 11.5 }}>
                    {isAr ? "بيانات عينة من الشوط 3" : "Sample ratings from Set 3"}
                  </small>
                </div>
                <SampleTag lang={lang} />
              </div>

              <div style={{ display: "grid", gap: 12 }}>
                {filteredRatings.map((player) => (
                  <div key={player.id} className="scot-rating-row">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
                      <div>
                        <strong style={{ fontSize: 13.5, color: "var(--text, #f6f0dd)" }}>
                          {player.number} {player.name}
                        </strong>
                        <span style={{ fontSize: 11.5, color: "var(--muted, #b3a888)", marginInlineStart: 8 }}>
                          {isAr ? player.positionAr : player.position} · {isAr ? player.rallyNoteAr : player.rallyNote}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: "grid", gap: 5 }}>
                      {[
                        { label: "JMP", value: player.jmp },
                        { label: "SPD", value: player.spd },
                        { label: "MOV", value: player.mov },
                      ].map((metric) => (
                        <div key={metric.label} style={{ display: "grid", gridTemplateColumns: "34px 1fr 28px", alignItems: "center", gap: 8, fontSize: 11 }}>
                          <span style={{ color: "var(--muted, #b3a888)", fontWeight: 700 }}>{metric.label}</span>
                          <div className="scot-bar">
                            <span style={{ width: `${metric.value}%` }} />
                          </div>
                          <span className="num" style={{ textAlign: "end", color: "var(--gold2, #eccd72)", fontWeight: 700 }}>
                            {metric.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {filteredRatings.length === 0 && (
                  <p style={{ margin: "8px 0", fontSize: 12.5, color: "var(--muted, #b3a888)", textAlign: "center" }}>
                    {isAr ? "مفيش لاعبين مطابقين للبحث." : "No sample players match your search."}
                  </p>
                )}
              </div>

              <button
                type="button"
                className="scot-btn scot-btn-ghost"
                style={{ width: "100%", marginTop: 14 }}
                onClick={() => onNavigate("FullDashboard")}
              >
                {isAr ? "قارن اللاعبين" : "Compare players"}
                <Icon name="arrow" size={14} />
              </button>
            </article>

            {/* Position Zones Card */}
            <article className="scot-card" style={{ padding: 18 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12 }}>
                <strong style={{ fontSize: 15 }}>
                  {isAr ? "مناطق التمركز" : "Position Zones"}
                </strong>
                <SampleTag lang={lang} />
              </div>

              {/* 6-Zone Court SVG */}
              <svg viewBox="0 0 240 120" style={{ width: "100%", height: "auto", display: "block", marginBottom: 12 }} aria-label="Six zone volleyball court">
                <rect x="4" y="4" width="232" height="112" rx="10" fill="#17140e" stroke="#3d341f" />
                {[
                  { z: 4, x: 8, y: 8, w: 72, h: 50, op: 0.28 },
                  { z: 3, x: 84, y: 8, w: 72, h: 50, op: 0.18 },
                  { z: 2, x: 160, y: 8, w: 72, h: 50, op: 0.24 },
                  { z: 5, x: 8, y: 62, w: 72, h: 50, op: 0.14 },
                  { z: 6, x: 84, y: 62, w: 72, h: 50, op: 0.20 },
                  { z: 1, x: 160, y: 62, w: 72, h: 50, op: 0.12 },
                ].map((cell) => (
                  <g key={cell.z}>
                    <rect x={cell.x} y={cell.y} width={cell.w} height={cell.h} rx="6" fill="#d4af37" fillOpacity={cell.op} stroke="#2b2517" />
                    <text
                      x={cell.x + cell.w / 2}
                      y={cell.y + cell.h / 2 + 5}
                      textAnchor="middle"
                      fill="#f4e2a4"
                      fontSize="13"
                      fontFamily="Manrope, sans-serif"
                      fontWeight="700"
                    >
                      Z{cell.z}
                    </text>
                  </g>
                ))}
              </svg>

              {/* Zone 1-6 Bars */}
              <div style={{ display: "grid", gap: 6, marginBottom: 14 }}>
                {ZONE_STATS.map((item) => (
                  <div key={item.zone} className="scot-zone-row">
                    <span style={{ fontSize: 12, color: "var(--muted, #b3a888)" }}>
                      {isAr ? `منطقة ${item.zone}` : `Zone ${item.zone}`}
                    </span>
                    <div className="scot-bar">
                      <span style={{ width: `${item.pct}%` }} />
                    </div>
                    <strong className="num" style={{ fontSize: 12, color: "var(--gold2, #eccd72)", textAlign: "end" }}>
                      {item.pct}%
                    </strong>
                  </div>
                ))}
              </div>

              {/* 3-Column KPI Strip */}
              <div className="scot-kpi-strip">
                <div>
                  <small>{isAr ? "متوسط القفز" : "Jump Avg"}</small>
                  <strong className="num">59.2 cm</strong>
                </div>
                <div>
                  <small>{isAr ? "أعلى سرعة" : "Top Speed"}</small>
                  <strong className="num">7.2 km/h</strong>
                </div>
                <div>
                  <small>{isAr ? "الحركة" : "Movement"}</small>
                  <strong className="num">92 / 100</strong>
                </div>
              </div>
            </article>
          </div>
        </section>
      </div>
    </div>
  )
}

export default AnalyzeWorkspace

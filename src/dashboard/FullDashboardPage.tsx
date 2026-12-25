import { useEffect, useMemo, useState } from "react"
import { Icon } from "../components/ui/Icons"
import { SampleTag } from "../components/ui/SampleTag"
import type { DirectoryProfile } from "../types/domain"
import { VOLLEYBALL_ATHLETES, type MetricBreakdown, type VolleyballAthleteRecord } from "../config/athletes"

export interface FullDashboardPageProps {
  sport: string
  setSport: (sport: string) => void
  theme: string
  lang?: "en" | "ar"
  demoMode: boolean
  onSelectProfile: (profile: DirectoryProfile) => void
  onBackToOverview: () => void
  onOpenSearch: () => void
  onOpenSettings?: () => void
}

type FilterTab = "overall" | "oh" | "u20" | "domestic"

function toDirectoryProfile(athlete: VolleyballAthleteRecord): DirectoryProfile {
  return {
    id: athlete.id,
    rank: athlete.rank,
    name: athlete.name,
    meta: athlete.meta,
    town: athlete.town,
    country: athlete.country,
    flag: athlete.flag,
    score: athlete.score,
    trend: athlete.trend,
    image: athlete.image,
    role: "Player",
    sport: athlete.sport,
    followers: 0,
    following: 0,
    bio: athlete.bio,
    strongPoints: athlete.strongPoints,
    weakPoints: athlete.weakPoints,
  }
}

function radarPolygonPoints(
  values: number[],
  cx: number,
  cy: number,
  maxRadius: number
): string {
  const count = values.length
  return values
    .map((val, idx) => {
      const angle = (Math.PI * 2 * idx) / count - Math.PI / 2
      const r = (Math.max(0, Math.min(100, val)) / 100) * maxRadius
      const x = cx + Math.cos(angle) * r
      const y = cy + Math.sin(angle) * r
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(" ")
}

export default function FullDashboardPage({
  lang = "en",
  onSelectProfile,
  onBackToOverview,
}: FullDashboardPageProps) {
  const isAr = lang === "ar"
  const defaultAthlete =
    VOLLEYBALL_ATHLETES.find((a) => a.isFeaturedSample) ?? VOLLEYBALL_ATHLETES[0]

  const [selectedId, setSelectedId] = useState<string>(defaultAthlete.id)
  const [filterTab, setFilterTab] = useState<FilterTab>("overall")
  const [searchQuery, setSearchQuery] = useState("")
  const [watchlist, setWatchlist] = useState<Record<string, boolean>>({})
  const [toast, setToast] = useState("")

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(""), 4000)
    return () => window.clearTimeout(timer)
  }, [toast])

  const selected = useMemo(
    () => VOLLEYBALL_ATHLETES.find((a) => a.id === selectedId) ?? defaultAthlete,
    [selectedId, defaultAthlete]
  )

  const filteredLeaderboard = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return VOLLEYBALL_ATHLETES.filter((ath) => {
      if (filterTab !== "overall" && !(ath.tags ?? []).includes(filterTab)) {
        return false
      }
      if (!q) return true
      return (
        ath.name.toLowerCase().includes(q) ||
        ath.team.toLowerCase().includes(q) ||
        ath.countryCode.toLowerCase().includes(q) ||
        ath.position.toLowerCase().includes(q) ||
        (ath.positionShort ?? "").toLowerCase().includes(q)
      )
    })
  }, [filterTab, searchQuery])

  const isOnWatchlist = Boolean(watchlist[selected.id])

  const toggleWatchlist = () => {
    setWatchlist((prev) => {
      const next = !prev[selected.id]
      setToast(
        next
          ? isAr
            ? `تمت إضافة ${selected.name} إلى قائمة المتابعة (محلياً).`
            : `${selected.name} added to your local watchlist.`
          : isAr
            ? `تمت إزالة ${selected.name} من قائمة المتابعة.`
            : `${selected.name} removed from your watchlist.`
      )
      return { ...prev, [selected.id]: next }
    })
  }

  const ringRadius = 46
  const ringCirc = 2 * Math.PI * ringRadius
  const ringOffset = ringCirc * (1 - Math.max(0, Math.min(100, selected.score)) / 100)

  const radarData = selected.radar ?? [
    { label: "Attack", labelAr: "الهجوم", value: 85 },
    { label: "Jump", labelAr: "القفز", value: 85 },
    { label: "Serve", labelAr: "الإرسال", value: 80 },
    { label: "Receive", labelAr: "الاستقبال", value: 82 },
    { label: "Block", labelAr: "الصد", value: 78 },
    { label: "Speed", labelAr: "السرعة", value: 86 },
  ]

  const historyData = selected.history ?? [
    { label: "M1", score: selected.score - 4 },
    { label: "M2", score: selected.score - 3 },
    { label: "M3", score: selected.score - 2 },
    { label: "M4", score: selected.score - 1 },
    { label: "M5", score: selected.score },
    { label: "M6", score: selected.score },
  ]

  const minScore = Math.max(60, Math.min(...historyData.map((d) => d.score)) - 4)
  const maxScore = Math.min(100, Math.max(...historyData.map((d) => d.score)) + 3)
  const scoreRange = Math.max(1, maxScore - minScore)

  const historyPoints = historyData.map((d, idx) => {
    const x = 22 + (idx * 256) / Math.max(1, historyData.length - 1)
    const y = 96 - ((d.score - minScore) / scoreRange) * 74
    return { x, y, ...d }
  })

  const historyPolyline = historyPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")
  const historyArea = `${historyPoints[0].x.toFixed(1)},104 ${historyPolyline} ${historyPoints[historyPoints.length - 1].x.toFixed(1)},104`

  const strengthsList: MetricBreakdown[] =
    selected.strengthsMetrics ??
    selected.strongPoints.map((pt, i) => ({
      label: pt,
      labelAr: pt,
      value: Math.max(76, 92 - i * 4),
    }))

  const devList: MetricBreakdown[] =
    selected.developmentMetrics ??
    selected.weakPoints.map((pt, i) => ({
      label: pt,
      labelAr: pt,
      value: Math.max(58, 74 - i * 5),
    }))

  const trendColor =
    selected.trendDirection === "down"
      ? "var(--bad, #e07a5f)"
      : selected.trendDirection === "flat"
        ? "var(--muted, #b3a888)"
        : "var(--good, #cfe08a)"

  const tabs: { id: FilterTab; label: string; labelAr: string }[] = [
    { id: "overall", label: "Overall", labelAr: "الكل" },
    { id: "oh", label: "OH Only", labelAr: "ضاربات طرف" },
    { id: "u20", label: "U20", labelAr: "تحت 20" },
    { id: "domestic", label: "Domestic", labelAr: "محلي" },
  ]

  return (
    <div className="page-shell subpage-shell" dir={isAr ? "rtl" : "ltr"}>
      {/* Page Header */}
      <header className="scot-page-head" style={{ marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 12, color: "var(--muted, #b3a888)", marginBottom: 6 }}>
            <button
              type="button"
              onClick={onBackToOverview}
              style={{
                background: "transparent",
                border: 0,
                padding: 0,
                color: "var(--gold2, #eccd72)",
                cursor: "pointer",
                font: "inherit",
              }}
            >
              {isAr ? "الرياضيون" : "Athletes"}
            </button>
            {" / "}
            {isAr ? "التصنيفات" : "Rankings"}
            {" / "}
            {selected.positionShort ?? "VB"}
            {" / "}
            <span style={{ color: "var(--text, #f6f0dd)" }}>{selected.name}</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <h1 style={{ margin: 0, fontFamily: "'Marcellus', serif", fontSize: 34, lineHeight: 1.1 }}>
              {isAr ? "تصنيفات اللاعبين" : "Athlete Rankings"}
            </h1>
            <SampleTag lang={lang} />
          </div>

          <p style={{ margin: "6px 0 0", fontSize: 13.5, color: "var(--muted, #b3a888)" }}>
            {isAr
              ? "8 لاعبات عينة مدرجة بالأسفل — بيانات عينة لمعاينة التصميم وليست تصنيفات حقيقية."
              : "8 sample athletes listed below — sample data for design preview, not real rankings."}
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span className="scot-pill">
            <Icon name="calendar" size={13} />
            <span>{isAr ? "موسم 2025–26" : "2025–26 Season"}</span>
          </span>
          <button
            type="button"
            className="scot-btn scot-btn-ghost"
            onClick={() =>
              setToast(
                isAr
                  ? "التصدير متاح للتقارير الحقيقية عند ربط البيانات على scottech.tech."
                  : "Export Report activates for real verified datasets on scottech.tech."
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
            marginBottom: 16,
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

      {/* Main Layout */}
      <div className="scot-rank-layout">
        {/* Left Spotlight Column */}
        <div style={{ display: "grid", gap: 16, minWidth: 0 }}>
          {/* Athlete Hero */}
          <section className="scot-athlete-hero">
            {/* Watermark jersey number */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                insetInlineEnd: 18,
                top: -6,
                fontFamily: "'Marcellus', serif",
                fontSize: 112,
                lineHeight: 1,
                color: "var(--gold, #d4af37)",
                opacity: 0.09,
                pointerEvents: "none",
                userSelect: "none",
              }}
            >
              #{selected.jerseyNumber ?? selected.rank}
            </div>

            <div
              style={{
                position: "relative",
                zIndex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 20,
                flexWrap: "wrap",
              }}
            >
              <div style={{ flex: "1 1 280px", minWidth: 0 }}>
                <span className="scot-eyebrow">
                  #{selected.rank} · {selected.position} · {selected.countryCode} ·{" "}
                  {isAr ? `${selected.age} سنة` : `Age ${selected.age}`}
                </span>
                <h2
                  style={{
                    margin: "12px 0 6px",
                    fontFamily: "'Marcellus', serif",
                    fontSize: 36,
                    lineHeight: 1.08,
                    color: "var(--text, #f6f0dd)",
                  }}
                >
                  {selected.name}
                </h2>
                <div style={{ fontSize: 13, color: "var(--gold2, #eccd72)", marginBottom: 10 }}>
                  {selected.flag} {selected.team} · {selected.height ?? "184 cm"} ·{" "}
                  {selected.weight ?? "70 kg"} · {selected.hand ?? "Right"}
                </div>
                <p
                  style={{
                    margin: "0 0 16px",
                    fontSize: 13.5,
                    lineHeight: 1.65,
                    color: "var(--muted, #b3a888)",
                    maxWidth: 520,
                  }}
                >
                  {isAr ? selected.bioAr ?? selected.bio : selected.bio}
                </p>

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className={`scot-btn ${isOnWatchlist ? "scot-btn-gold" : "scot-btn-ghost"}`}
                    onClick={toggleWatchlist}
                  >
                    <Icon name="star" size={14} />
                    <span>
                      {isOnWatchlist
                        ? isAr
                          ? "في قائمة المتابعة"
                          : "On Watchlist"
                        : isAr
                          ? "أضف للمتابعة"
                          : "Add to Watchlist"}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="scot-btn scot-btn-ghost"
                    onClick={() =>
                      setToast(
                        isAr
                          ? `تم نسخ رابط ملف العينة لـ ${selected.name} (معاينة).`
                          : `Share link copied for ${selected.name} (sample preview).`
                      )
                    }
                  >
                    <Icon name="arrow" size={14} />
                    <span>{isAr ? "مشاركة" : "Share"}</span>
                  </button>
                  <button
                    type="button"
                    className="scot-btn scot-btn-ghost"
                    onClick={() => onSelectProfile(toDirectoryProfile(selected))}
                  >
                    <Icon name="user" size={14} />
                    <span>{isAr ? "عرض الملف" : "Full Profile"}</span>
                  </button>
                </div>
              </div>

              {/* SVG Overall Rating Ring */}
              <div className="scot-ring-wrap">
                <svg width="118" height="118" viewBox="0 0 118 118" aria-label={`Overall rating ${selected.score}`}>
                  <defs>
                    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#f4e2a4" />
                      <stop offset="55%" stopColor="#d4af37" />
                      <stop offset="100%" stopColor="#8a742f" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="59"
                    cy="59"
                    r={ringRadius}
                    fill="none"
                    stroke="#2b2517"
                    strokeWidth="9"
                  />
                  <circle
                    cx="59"
                    cy="59"
                    r={ringRadius}
                    fill="none"
                    stroke="url(#goldGrad)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                    transform="rotate(-90 59 59)"
                  />
                  <text
                    x="59"
                    y="57"
                    textAnchor="middle"
                    fill="#f6f0dd"
                    fontFamily="Marcellus, serif"
                    fontSize="30"
                  >
                    {selected.score}
                  </text>
                  <text
                    x="59"
                    y="75"
                    textAnchor="middle"
                    fill="#b3a888"
                    fontFamily="Manrope, sans-serif"
                    fontSize="10"
                    letterSpacing="1"
                  >
                    {isAr ? "التقييم" : "OVERALL"}
                  </text>
                </svg>

                <div style={{ textAlign: "center", fontSize: 12, color: "var(--muted, #b3a888)", marginTop: 6 }}>
                  <div style={{ color: trendColor, fontWeight: 700, marginBottom: 4 }}>
                    {selected.trendLabel ?? selected.trend}
                  </div>
                  <div>
                    {isAr ? "الترتيب:" : "Rank:"}{" "}
                    <strong style={{ color: "var(--text, #f6f0dd)" }}>
                      {selected.nationalRank ?? `#${selected.rank}`}
                    </strong>{" "}
                    · {selected.positionRank ?? selected.positionShort}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 5-Column KPI Strip */}
          <section className="scot-kpi5" aria-label={isAr ? "المؤشرات الأساسية" : "Key performance indicators"}>
            {[
              {
                label: isAr ? "ارتفاع القفز" : "Jump Reach",
                value: selected.jumpReach ?? selected.primaryMetric,
              },
              {
                label: isAr ? "سرعة الضرب" : "Spike Speed",
                value: selected.spikeSpeed ?? selected.secondaryMetric,
              },
              {
                label: isAr ? "الاستقبال" : "Reception",
                value: selected.reception ?? "—",
              },
              {
                label: isAr ? "كفاءة الهجوم" : "Attack Efficiency",
                value: selected.attackEff ?? "—",
              },
              {
                label: isAr ? "الإرسال" : "Serve",
                value: selected.serve ?? "—",
              },
            ].map((kpi) => (
              <div key={kpi.label} className="scot-card" style={{ padding: "14px 16px" }}>
                <small style={{ display: "block", fontSize: 11.5, color: "var(--muted, #b3a888)" }}>
                  {kpi.label}
                </small>
                <strong
                  className="num"
                  style={{
                    display: "block",
                    marginTop: 6,
                    fontFamily: "'Marcellus', serif",
                    fontSize: 22,
                    color: "var(--gold2, #eccd72)",
                  }}
                >
                  {kpi.value}
                </strong>
              </div>
            ))}
          </section>

          {/* Performance Radar + Match History */}
          <section className="scot-two-col">
            <article className="scot-card" style={{ padding: 18 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
                <strong style={{ fontSize: 15 }}>
                  {isAr ? "رادار الأداء" : "Performance Radar"}
                </strong>
                <SampleTag lang={lang} />
              </div>
              <svg viewBox="0 0 260 210" style={{ width: "100%", height: "auto", display: "block" }} aria-label="Performance radar chart">
                {[100, 75, 50, 25].map((pct) => (
                  <polygon
                    key={pct}
                    points={radarPolygonPoints(
                      radarData.map(() => pct),
                      130,
                      105,
                      72
                    )}
                    fill="none"
                    stroke="#2b2517"
                    strokeWidth="1"
                  />
                ))}
                {radarData.map((d, i) => {
                  const angle = (Math.PI * 2 * i) / radarData.length - Math.PI / 2
                  const lx = 130 + Math.cos(angle) * 90
                  const ly = 105 + Math.sin(angle) * 86
                  const ax = 130 + Math.cos(angle) * 72
                  const ay = 105 + Math.sin(angle) * 72
                  return (
                    <g key={d.label}>
                      <line x1="130" y1="105" x2={ax} y2={ay} stroke="#2b2517" strokeWidth="1" />
                      <text
                        x={lx}
                        y={ly + 4}
                        textAnchor="middle"
                        fill="#b3a888"
                        fontSize="11"
                        fontFamily="Manrope, Cairo, sans-serif"
                      >
                        {isAr ? d.labelAr : d.label}
                      </text>
                    </g>
                  )
                })}
                <polygon
                  points={radarPolygonPoints(
                    radarData.map((d) => d.value),
                    130,
                    105,
                    72
                  )}
                  fill="#d4af37"
                  fillOpacity="0.24"
                  stroke="#eccd72"
                  strokeWidth="2"
                />
              </svg>
            </article>

            <article className="scot-card" style={{ padding: 18 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
                <strong style={{ fontSize: 15 }}>
                  {isAr ? "سجل المباريات" : "Match History"}
                </strong>
                <SampleTag lang={lang} />
              </div>
              <svg viewBox="0 0 300 130" style={{ width: "100%", height: "auto", display: "block" }} aria-label="Match history chart">
                <defs>
                  <linearGradient id="histGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d4af37" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#d4af37" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <line x1="18" y1="30" x2="282" y2="30" stroke="#2b2517" strokeDasharray="3 3" />
                <line x1="18" y1="68" x2="282" y2="68" stroke="#2b2517" strokeDasharray="3 3" />
                <line x1="18" y1="104" x2="282" y2="104" stroke="#2b2517" />
                <polygon points={historyArea} fill="url(#histGrad)" />
                <polyline
                  points={historyPolyline}
                  fill="none"
                  stroke="#eccd72"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {historyPoints.map((pt) => (
                  <g key={pt.label}>
                    <circle cx={pt.x} cy={pt.y} r="3.5" fill="#f4e2a4" />
                    <text
                      x={pt.x}
                      y="120"
                      textAnchor="middle"
                      fill="#857c63"
                      fontSize="10"
                      fontFamily="Manrope, sans-serif"
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--muted, #b3a888)", marginTop: 8 }}>
                <span>{isAr ? "آخر 6 مباريات (عينة)" : "Last 6 matches (sample)"}</span>
                <strong style={{ color: trendColor }}>{selected.trendLabel ?? selected.trend}</strong>
              </div>
            </article>
          </section>

          {/* Strengths + Development Areas */}
          <section className="scot-two-col">
            <article className="scot-card" style={{ padding: 18 }}>
              <strong style={{ display: "block", fontSize: 15, marginBottom: 12, color: "var(--good, #cfe08a)" }}>
                {isAr ? "نقاط القوة" : "Strengths"}
              </strong>
              <div style={{ display: "grid", gap: 11 }}>
                {strengthsList.map((item) => (
                  <div key={item.label} className="scot-strength-row">
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 12.5, marginBottom: 5 }}>
                      <span>{isAr ? item.labelAr : item.label}</span>
                      <strong className="num" style={{ color: "var(--good, #cfe08a)" }}>
                        {isAr ? item.noteAr ?? `${item.value}%` : item.note ?? `${item.value}%`}
                      </strong>
                    </div>
                    <div className="scot-bar">
                      <span style={{ width: `${item.value}%`, background: "var(--good, #cfe08a)" }} />
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="scot-card" style={{ padding: 18 }}>
              <strong style={{ display: "block", fontSize: 15, marginBottom: 12, color: "var(--warn, #e8b34b)" }}>
                {isAr ? "مجالات التطوير" : "Development Areas"}
              </strong>
              <div style={{ display: "grid", gap: 11 }}>
                {devList.map((item) => (
                  <div key={item.label} className="scot-strength-row">
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 12.5, marginBottom: 5 }}>
                      <span>{isAr ? item.labelAr : item.label}</span>
                      <strong className="num" style={{ color: "var(--warn, #e8b34b)" }}>
                        {isAr ? item.noteAr ?? `${item.value}%` : item.note ?? `${item.value}%`}
                      </strong>
                    </div>
                    <div className="scot-bar">
                      <span style={{ width: `${item.value}%`, background: "var(--warn, #e8b34b)" }} />
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </section>
        </div>

        {/* Right Leaderboard Card */}
        <aside className="scot-card" style={{ padding: 18, alignSelf: "start" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12 }}>
            <strong style={{ fontSize: 16, fontFamily: "'Marcellus', serif" }}>
              {isAr ? "قائمة المتصدرات" : "Leaderboard"}
            </strong>
            <SampleTag lang={lang} />
          </div>

          <div className="scot-tabs" role="tablist" aria-label={isAr ? "تصفية التصنيف" : "Filter leaderboard"}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filterTab === tab.id}
                className={filterTab === tab.id ? "active" : ""}
                onClick={() => setFilterTab(tab.id)}
              >
                {isAr ? tab.labelAr : tab.label}
              </button>
            ))}
          </div>

          <label className="scot-searchbox" style={{ width: "100%", marginTop: 12, marginBottom: 12 }}>
            <Icon name="search" size={14} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? "ابحث عن لاعبة…" : "Search player…"}
            />
          </label>

          <div style={{ display: "grid", gap: 8 }}>
            {filteredLeaderboard.map((ath) => {
              const active = ath.id === selected.id
              const tColor =
                ath.trendDirection === "down"
                  ? "var(--bad, #e07a5f)"
                  : ath.trendDirection === "flat"
                    ? "var(--muted, #b3a888)"
                    : "var(--good, #cfe08a)"

              return (
                <button
                  key={ath.id}
                  type="button"
                  className={`scot-lb-row ${active ? "active" : ""}`}
                  onClick={() => setSelectedId(ath.id)}
                  aria-pressed={active}
                >
                  <span
                    className="num"
                    style={{
                      width: 24,
                      fontWeight: 800,
                      fontSize: 12.5,
                      color: active ? "var(--gold2, #eccd72)" : "var(--muted, #b3a888)",
                      textAlign: "start",
                    }}
                  >
                    #{ath.rank}
                  </span>
                  <div style={{ flex: 1, minWidth: 0, textAlign: "start" }}>
                    <strong
                      style={{
                        display: "block",
                        fontSize: 13.5,
                        color: "var(--text, #f6f0dd)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {ath.name}
                    </strong>
                    <small style={{ color: "var(--muted, #b3a888)", fontSize: 11.5 }}>
                      {ath.countryCode} · {ath.positionShort ?? "VB"} · #{ath.jerseyNumber ?? ath.rank} · {ath.age}
                    </small>
                  </div>
                  <div style={{ textAlign: "end", flexShrink: 0 }}>
                    <strong className="num" style={{ display: "block", fontSize: 14, color: "var(--gold2, #eccd72)" }}>
                      {ath.score}
                    </strong>
                    <small className="num" style={{ fontSize: 11, color: tColor, fontWeight: 700 }}>
                      {ath.trendLabel ?? ath.trend}
                    </small>
                  </div>
                </button>
              )
            })}

            {filteredLeaderboard.length === 0 && (
              <p style={{ margin: "12px 0", fontSize: 12.5, color: "var(--muted, #b3a888)", textAlign: "center" }}>
                {isAr ? "لا توجد لاعبات مطابقة للبحث." : "No athletes match the current filter."}
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

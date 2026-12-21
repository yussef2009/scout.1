import { useState, useMemo, useRef, useEffect } from "react"
import {
  Icon,
  ScoreRing,
  sports,
  type DirectoryProfile,
} from "../App"
import { ACTIVE_SPORT, isSportActive } from "../config/sports"
import { VOLLEYBALL_ATHLETES, computeTierDistribution } from "../config/athletes"

export interface FullDashboardAthlete {
  id: string
  rank: number
  name: string
  position: string
  age: number
  team: string
  town: string
  country: string
  flag: string
  sport: string
  score: number
  trend: string
  primaryMetric: string
  primaryLabel: string
  secondaryMetric: string
  secondaryLabel: string
  acceleration: string
  image: string
  verified: boolean
  scoutAudited: boolean
  bio: string
  strongPoints: string[]
  weakPoints: string[]
}

const FULL_ATHLETES_ROSTER: FullDashboardAthlete[] = [
  {
    id: "ath-1",
    rank: 1,
    name: "Omar Khalil",
    position: "Point Guard",
    age: 21,
    team: "Alexandria Sporting Club",
    town: "Alexandria",
    country: "Egypt",
    flag: "EG",
    sport: "Basketball",
    score: 94,
    trend: "+2.4",
    primaryMetric: "78.4 cm",
    primaryLabel: "Vertical Jump",
    secondaryMetric: "0.83 sec",
    secondaryLabel: "Hang Time",
    acceleration: "3.84 m/s²",
    image: "https://images.unsplash.com/photo-1772480476707-cc5170235189?auto=format&fit=crop&w=160&h=160&q=80",
    verified: true,
    scoutAudited: true,
    bio: "Elite transition playmaker and floor general with 78.4cm verified vertical jump and high deceleration control.",
    strongPoints: ["Explosive vertical jump", "Rapid court vision", "Perimeter defensive spacing"],
    weakPoints: ["Off-dribble mid-range in transition", "Defensive recovery on back screens"],
  },
  {
    id: "ath-2",
    rank: 2,
    name: "Mateo Ruiz",
    position: "Shooting Guard",
    age: 23,
    team: "Real Madrid Baloncesto",
    town: "Madrid",
    country: "Spain",
    flag: "ES",
    sport: "Basketball",
    score: 91,
    trend: "+1.8",
    primaryMetric: "75.1 cm",
    primaryLabel: "Vertical Jump",
    secondaryMetric: "0.79 sec",
    secondaryLabel: "Hang Time",
    acceleration: "3.72 m/s²",
    image: "https://images.unsplash.com/photo-1759694390162-bf13852b2650?auto=format&fit=crop&w=160&h=160&q=80",
    verified: true,
    scoutAudited: true,
    bio: "Perimeter marksman with smooth high-release mechanics and consistent catch-and-shoot rhythm under contest.",
    strongPoints: ["Catch-and-shoot release", "Off-ball movement timing", "Transition wing lane running"],
    weakPoints: ["Contested rim finishing", "Lateral slide recovery against shifty guards"],
  },
  {
    id: "ath-3",
    rank: 3,
    name: "Adam Hassan",
    position: "Small Forward",
    age: 20,
    team: "Al Ahly Basketball",
    town: "Cairo",
    country: "Egypt",
    flag: "EG",
    sport: "Basketball",
    score: 89,
    trend: "+3.1",
    primaryMetric: "72.8 cm",
    primaryLabel: "Vertical Jump",
    secondaryMetric: "0.76 sec",
    secondaryLabel: "Hang Time",
    acceleration: "3.65 m/s²",
    image: "https://images.unsplash.com/photo-1762025858816-bb383940763a?auto=format&fit=crop&w=160&h=160&q=80",
    verified: true,
    scoutAudited: false,
    bio: "Two-way wing athlete with exceptional length and rim pressure, averaging +3.1 monthly trend.",
    strongPoints: ["Length and defensive deflections", "Slashing rim attacks", "High motor rebounding"],
    weakPoints: ["Corner 3-point consistency", "Free throw percentage under fatigue"],
  },
  {
    id: "ath-4",
    rank: 4,
    name: "Leo Bennett",
    position: "Point Guard",
    age: 22,
    team: "London Lions Youth",
    town: "London",
    country: "United Kingdom",
    flag: "GB",
    sport: "Basketball",
    score: 87,
    trend: "+0.9",
    primaryMetric: "70.6 cm",
    primaryLabel: "Vertical Jump",
    secondaryMetric: "0.74 sec",
    secondaryLabel: "Hang Time",
    acceleration: "3.58 m/s²",
    image: "https://images.unsplash.com/photo-1762025721967-76b6280f8e04?auto=format&fit=crop&w=160&h=160&q=80",
    verified: true,
    scoutAudited: true,
    bio: "Tempo orchestrator with tight pick-and-roll pocket passing and poise against aggressive traps.",
    strongPoints: ["Pick-and-roll navigation", "Low turnover ratio", "Change-of-pace handles"],
    weakPoints: ["Top-end open floor sprint", "Contesting taller combo guards"],
  },
  ...VOLLEYBALL_ATHLETES,
]

interface FullDashboardPageProps {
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

function parseLeadingNumber(raw: string): number {
  const m = raw.match(/[\d.]+/)
  return m ? parseFloat(m[0]) : 0
}

function buildRadarPoints(values: number[], cx = 120, cy = 110, maxR = 76): string {
  return values
    .map((val, idx) => {
      const angle = (Math.PI * 2 * idx) / values.length - Math.PI / 2
      const clamped = Math.max(0.15, Math.min(1, val / 100))
      const x = cx + Math.cos(angle) * maxR * clamped
      const y = cy + Math.sin(angle) * maxR * clamped
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(" ")
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || "")
    .join("")
    .toUpperCase()
}

export default function FullDashboardPage({
  sport,
  setSport,
  theme,
  lang = "en",
  demoMode,
  onSelectProfile,
  onBackToOverview,
  onOpenSearch,
}: FullDashboardPageProps) {
  const isAr = lang === "ar"
  const [selectedSport, setSelectedSport] = useState<string>(() =>
    isSportActive(sport) ? sport : ACTIVE_SPORT,
  )
  const [scope, setScope] = useState<"Town / City Level" | "Country / National Level">("Town / City Level")
  const [searchQuery, setSearchQuery] = useState("")
  const [regionFilter, setRegionFilter] = useState("All regions")
  const [tierFilter, setTierFilter] = useState<"all" | "elite" | "pro" | "academy">("all")
  const [sortBy, setSortBy] = useState<"rank" | "score" | "trend">("rank")
  const [currentPage, setCurrentPage] = useState(1)
  const [compareList, setCompareList] = useState<FullDashboardAthlete[]>([])
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false)
  const [showFullTable, setShowFullTable] = useState(false)
  const [exportNotice, setExportNotice] = useState("")
  const [selectedAthleteId, setSelectedAthleteId] = useState<string>("")
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const pageSize = 8

  const handleSportChange = (s: string) => {
    if (!isSportActive(s)) {
      setExportNotice(`${s} analytics are coming soon. Volleyball is currently active.`)
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current)
      noticeTimerRef.current = setTimeout(() => setExportNotice(""), 4000)
      return
    }
    setExportNotice("")
    setSelectedSport(s)
    setSport(s)
    setCurrentPage(1)
  }

  const activeSportTotal = useMemo(
    () =>
      demoMode
        ? FULL_ATHLETES_ROSTER.filter((a) => a.sport === selectedSport).length
        : 0,
    [demoMode, selectedSport],
  )

  const filteredAthletes = useMemo(() => {
    if (!demoMode) return []

    return FULL_ATHLETES_ROSTER.filter((athlete) => {
      if (selectedSport && athlete.sport !== selectedSport) return false
      if (regionFilter !== "All regions" && athlete.town !== regionFilter) return false
      if (tierFilter === "elite" && athlete.score < 90) return false
      if (tierFilter === "pro" && (athlete.score < 80 || athlete.score >= 90)) return false
      if (tierFilter === "academy" && athlete.score >= 80) return false

      const trimmedQuery = searchQuery.trim().toLowerCase()
      if (trimmedQuery) {
        const matchName = athlete.name.toLowerCase().includes(trimmedQuery)
        const matchTeam = athlete.team.toLowerCase().includes(trimmedQuery)
        const matchTown = athlete.town.toLowerCase().includes(trimmedQuery)
        const matchCountry = athlete.country.toLowerCase().includes(trimmedQuery)
        const matchPos = athlete.position.toLowerCase().includes(trimmedQuery)
        if (!matchName && !matchTeam && !matchTown && !matchCountry && !matchPos) return false
      }

      return true
    }).sort((a, b) => {
      if (sortBy === "score") return b.score - a.score
      if (sortBy === "trend") {
        const numA = parseFloat(a.trend.replace("+", ""))
        const numB = parseFloat(b.trend.replace("+", ""))
        return numB - numA
      }
      if (scope === "Country / National Level") {
        const countryCompare = a.country.localeCompare(b.country)
        if (countryCompare !== 0) return countryCompare
        return b.score - a.score
      }
      return a.rank - b.rank
    })
  }, [demoMode, selectedSport, regionFilter, tierFilter, searchQuery, sortBy, scope])

  useEffect(() => {
    if (filteredAthletes.length === 0) {
      setSelectedAthleteId("")
      return
    }
    if (!filteredAthletes.some((a) => a.id === selectedAthleteId)) {
      setSelectedAthleteId(filteredAthletes[0].id)
    }
  }, [filteredAthletes, selectedAthleteId])

  const activeAthlete = useMemo(
    () =>
      filteredAthletes.find((a) => a.id === selectedAthleteId) ??
      filteredAthletes[0] ??
      null,
    [filteredAthletes, selectedAthleteId],
  )

  const vbDetail = useMemo(
    () =>
      activeAthlete
        ? VOLLEYBALL_ATHLETES.find((v) => v.id === activeAthlete.id) ?? null
        : null,
    [activeAthlete],
  )

  const tierStats = useMemo(() => computeTierDistribution(filteredAthletes), [filteredAthletes])

  const totalPages = Math.max(1, Math.ceil(filteredAthletes.length / pageSize))
  const paginatedAthletes = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredAthletes.slice(start, start + pageSize)
  }, [filteredAthletes, currentPage])

  const toggleCompare = (athlete: FullDashboardAthlete) => {
    if (compareList.some((a) => a.id === athlete.id)) {
      setCompareList((prev) => prev.filter((a) => a.id !== athlete.id))
    } else if (compareList.length >= 2) {
      setCompareList([compareList[1], athlete])
    } else {
      setCompareList((prev) => [...prev, athlete])
    }
  }

  const handleExportCSV = () => {
    const headers = "Rank,Name,Position,Age,Team,City,Country,Sport,Score,Trend,PrimaryMetric,Acceleration\n"
    const rows = filteredAthletes
      .map(
        (a) =>
          `"${a.rank}","${a.name}","${a.position}","${a.age}","${a.team}","${a.town}","${a.country}","${a.sport}","${a.score}","${a.trend}","${a.primaryMetric}","${a.acceleration}"`,
      )
      .join("\n")
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.setAttribute("download", `scot_athletes_${selectedSport.toLowerCase()}_leaderboard.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setExportNotice("CSV Leaderboard report exported successfully.")
    setTimeout(() => setExportNotice(""), 3500)
  }

  const toDirectoryProfile = (ath: FullDashboardAthlete): DirectoryProfile => ({
    id: ath.id,
    rank: ath.rank,
    name: ath.name,
    meta: `${ath.position} · ${ath.age}`,
    town: ath.town,
    country: ath.country,
    flag: ath.flag,
    score: ath.score,
    trend: ath.trend,
    image: ath.image,
    role: "Player",
    sport: ath.sport,
    followers: 0,
    following: 0,
    bio: ath.bio,
    strongPoints: ath.strongPoints,
    weakPoints: ath.weakPoints,
  })

  // Dynamic 6-axis radar derived strictly from real/sample athlete fields
  const radarMetrics = useMemo(() => {
    if (!activeAthlete) return null
    const primary = parseLeadingNumber(activeAthlete.primaryMetric)
    const secondary = parseLeadingNumber(activeAthlete.secondaryMetric)
    const accel = parseLeadingNumber(activeAthlete.acceleration)
    const trendNum = parseFloat(activeAthlete.trend.replace("+", "")) || 1

    const primaryNorm = Math.min(99, Math.max(40, (primary / 120) * 100))
    const secondaryNorm = Math.min(99, Math.max(40, (secondary / 120) * 100))
    const accelNorm = Math.min(99, Math.max(40, (accel / 4.2) * 100))
    const controlNorm = vbDetail ? Math.min(99, Math.round(vbDetail.hang * 106)) : activeAthlete.score - 3
    const consistencyNorm = Math.min(99, Math.round(activeAthlete.score - 4 + trendNum * 2))

    const athleteVals = [
      primaryNorm,
      secondaryNorm,
      accelNorm,
      controlNorm,
      consistencyNorm,
      activeAthlete.score,
    ]
    const avgVals = [78, 76, 77, 79, 74, 82]

    return {
      labels: isAr
        ? ["الارتفاع", "السرعة", "التسارع", "التحكم", "الثبات", "التقييم"]
        : ["Touch", "Velocity", "Accel", "Control", "Form", "Overall"],
      athletePoly: buildRadarPoints(athleteVals),
      avgPoly: buildRadarPoints(avgVals),
    }
  }, [activeAthlete, vbDetail, isAr])

  // Sample trend curve derived from the athlete's real score & trend delta
  const trajectorySeries = useMemo(() => {
    if (!activeAthlete) return []
    const current = activeAthlete.score
    const delta = parseFloat(activeAthlete.trend.replace("+", "")) || 2
    const start = Math.max(60, Math.round(current - delta * 2.1))
    const offsets = [0, -1.5, 1.2, 0.4, 2.1, 1.0, 2.8, 1.8]
    return offsets.map((off, i) => {
      const progress = i / (offsets.length - 1)
      const val = i === offsets.length - 1
        ? current
        : Math.round((start + (current - start) * progress + off) * 10) / 10
      return {
        label: `S${i + 1}`,
        val: Math.max(55, Math.min(99, val)),
      }
    })
  }, [activeAthlete])

  const themeClass =
    theme === "Light"
      ? "theme-light"
      : theme === "Midnight"
        ? "theme-midnight"
        : theme === "OLED"
          ? "theme-oled"
          : theme === "Cyber"
            ? "theme-cyber"
            : ""

  const isActiveCompared = activeAthlete
    ? compareList.some((a) => a.id === activeAthlete.id)
    : false

  return (
    <div className={`full-dashboard-shell scot-athlete-v2-shell ${themeClass}`} dir={isAr ? "rtl" : "ltr"}>
      {/* Top Breadcrumb & Action Bar */}
      <header className="scot-athlete-topbar">
        <div className="scot-athlete-crumb-row">
          <button
            type="button"
            className="full-dash-back-btn"
            onClick={onBackToOverview}
            title="Return to primary Overview dashboard"
          >
            <Icon name="arrow" size={14} />
            <span>{isAr ? "العودة" : "Overview"}</span>
          </button>

          <nav className="full-dashboard-breadcrumb" aria-label="Breadcrumb">
            <span className="crumb-root">{isAr ? "اللاعبون" : "Athletes"}</span>
            <span className="crumb-sep">/</span>
            <span className="crumb-root">{isAr ? "التصنيفات" : "Rankings"}</span>
            <span className="crumb-sep">/</span>
            <span className="crumb-root">{selectedSport}</span>
            {activeAthlete && (
              <>
                <span className="crumb-sep">/</span>
                <span className="crumb-active">{activeAthlete.name}</span>
              </>
            )}
          </nav>
        </div>

        <div className="scot-athlete-top-actions">
          {demoMode && (
            <span className="scot-sample-pill">
              <span className="pulse-dot active" />
              {isAr
                ? `بيانات تجريبية · ${activeSportTotal} لاعب`
                : `Sample Roster · ${activeSportTotal} Listed`}
            </span>
          )}

          <button
            type="button"
            className="outline-button scot-athlete-util-btn"
            onClick={handleExportCSV}
          >
            <Icon name="chart" size={13} />
            <span>{isAr ? "تصدير CSV" : "Export CSV"}</span>
          </button>

          <button
            type="button"
            className="outline-button scot-athlete-util-btn"
            onClick={onOpenSearch}
          >
            <Icon name="search" size={13} />
            <span>{isAr ? "بحث" : "Search"}</span>
          </button>
        </div>
      </header>

      {/* Sport Chips Bar */}
      <div className="full-dash-sport-bar" role="tablist" aria-label="Scot sport categories">
        <span className="sport-bar-label">
          {isAr ? "الرياضة:" : "SPORT:"}
        </span>
        <div className="sport-bar-chips">
          {sports.map((item) => {
            const active = isSportActive(item)
            return (
              <button
                key={item}
                type="button"
                className={`full-dash-sport-chip ${selectedSport === item ? "active" : ""} ${!active ? "coming-soon" : ""}`}
                onClick={() => handleSportChange(item)}
                role="tab"
                aria-selected={selectedSport === item}
                aria-disabled={!active || undefined}
                title={active ? `${item} — Active` : `${item} — Coming Soon`}
              >
                <span>{item}</span>
                {selectedSport === item && active && <span className="chip-indicator" />}
                {!active && <span className="sport-coming-soon-tag">Coming Soon</span>}
              </button>
            )
          })}
        </div>
      </div>

      {exportNotice && (
        <div className="full-dash-toast" role="status">
          <Icon name="shield" size={14} />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* Main 2-Column Layout (Mockup 9f4be794) */}
      <div className="scot-athlete-v2-grid">
        {/* LEFT COLUMN: Selected Athlete Dossier */}
        <div className="scot-athlete-dossier-col">
          {activeAthlete ? (
            <>
              {/* 1. Athlete Hero Card */}
              <article className="scot-athlete-hero-card">
                <div className="scot-athlete-portrait-wrap">
                  <img
                    src={activeAthlete.image}
                    alt={activeAthlete.name}
                    className="scot-athlete-portrait"
                  />
                  <span className="scot-athlete-portrait-num" dir="ltr">
                    #{String(activeAthlete.rank).padStart(2, "0")}
                  </span>
                </div>

                <div className="scot-athlete-hero-info">
                  <span className="scot-hero-pill-eyebrow">
                    <span className="scot-eyebrow-dot" aria-hidden="true" />
                    <span>
                      {activeAthlete.sport.toUpperCase()} · {activeAthlete.position.toUpperCase()}
                      {demoMode ? (isAr ? " · عينة" : " · SAMPLE") : ""}
                    </span>
                  </span>

                  <div className="scot-athlete-name-row">
                    <h1>{activeAthlete.name}</h1>
                    {activeAthlete.verified && (
                      <span className="scot-verified-gold" title="Sample verified entry">
                        <Icon name="shield" size={16} />
                      </span>
                    )}
                  </div>

                  <p className="scot-athlete-meta-line">
                    <span>#{activeAthlete.rank}</span>
                    <span>·</span>
                    <span>{activeAthlete.position}</span>
                    <span>·</span>
                    <span>
                      {isAr ? `${activeAthlete.age} سنة` : `${activeAthlete.age} yrs`}
                    </span>
                  </p>

                  <div className="scot-athlete-club-line">
                    <strong>{activeAthlete.team}</strong>
                    <span>
                      {activeAthlete.flag} {activeAthlete.town}, {activeAthlete.country}
                    </span>
                  </div>

                  <p className="scot-athlete-bio">{activeAthlete.bio}</p>
                </div>

                <div className="scot-athlete-hero-rating">
                  <div className="scot-rating-ring-lg">
                    <ScoreRing score={activeAthlete.score} />
                  </div>
                  <span className="scot-rating-kicker">
                    {isAr ? "التقييم العام" : "OVERALL RATING"}
                  </span>
                  <span className="scot-rating-trend" dir="ltr">
                    ▲ {activeAthlete.trend}
                  </span>

                  <div className="scot-rating-ranks">
                    <div>
                      <span>{isAr ? "الترتيب" : "List Rank"}</span>
                      <strong dir="ltr">#{activeAthlete.rank}</strong>
                    </div>
                    <div>
                      <span>{isAr ? "التدقيق" : "Status"}</span>
                      <strong>
                        {activeAthlete.scoutAudited
                          ? isAr
                            ? "مراجع"
                            : "Audited"
                          : isAr
                            ? "تجريبي"
                            : "Vision"}
                      </strong>
                    </div>
                  </div>

                  <div className="scot-athlete-hero-btns">
                    <button
                      type="button"
                      className={`primary-button scot-athlete-cta-gold${isActiveCompared ? " is-active" : ""}`}
                      onClick={() => toggleCompare(activeAthlete)}
                    >
                      <span>
                        {isActiveCompared
                          ? isAr
                            ? "مُضاف للمقارنة"
                            : "Comparing"
                          : isAr
                            ? "+ أضف للمقارنة"
                            : "+ Compare"}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="outline-button scot-athlete-cta-outline"
                      onClick={() => onSelectProfile(toDirectoryProfile(activeAthlete))}
                    >
                      <span>{isAr ? "الملف الكامل" : "Full Dossier"}</span>
                    </button>
                  </div>
                </div>
              </article>

              {/* 2. 5-Tile Biomechanical Stats Grid */}
              <section
                className="scot-athlete-stats-5"
                aria-label={isAr ? "أهم المؤشرات" : "Key performance metrics"}
              >
                <div className="scot-stat-tile">
                  <span className="scot-stat-tile-label">{activeAthlete.primaryLabel}</span>
                  <strong dir="ltr">{activeAthlete.primaryMetric}</strong>
                  <small>{isAr ? "مؤشر أساسي" : "Primary benchmark"}</small>
                  <i className="scot-stat-bar">
                    <em style={{ width: `${Math.min(98, Math.max(45, activeAthlete.score - 2))}%` }} />
                  </i>
                </div>

                <div className="scot-stat-tile">
                  <span className="scot-stat-tile-label">{activeAthlete.secondaryLabel}</span>
                  <strong dir="ltr">{activeAthlete.secondaryMetric}</strong>
                  <small>{isAr ? "قياس السرعة" : "Secondary benchmark"}</small>
                  <i className="scot-stat-bar">
                    <em style={{ width: `${Math.min(96, Math.max(42, activeAthlete.score - 6))}%` }} />
                  </i>
                </div>

                <div className="scot-stat-tile">
                  <span className="scot-stat-tile-label">
                    {isAr ? "التسارع" : "Acceleration"}
                  </span>
                  <strong dir="ltr">{activeAthlete.acceleration}</strong>
                  <small>{isAr ? "الانطلاق الأولي" : "Takeoff burst"}</small>
                  <i className="scot-stat-bar">
                    <em style={{ width: `${Math.min(95, Math.max(48, Math.round(parseLeadingNumber(activeAthlete.acceleration) * 23)))}%` }} />
                  </i>
                </div>

                <div className="scot-stat-tile">
                  <span className="scot-stat-tile-label">
                    {vbDetail
                      ? isAr
                        ? "مدة الطيران"
                        : "Hang Time"
                      : isAr
                        ? "حالة التحقق"
                        : "Audit Status"}
                  </span>
                  <strong dir="ltr">
                    {vbDetail ? `${vbDetail.hang} s` : activeAthlete.scoutAudited ? "Audited" : "Vision"}
                  </strong>
                  <small>
                    {vbDetail
                      ? isAr
                        ? "زمن الثبات في الهواء"
                        : "Airborne window"
                      : isAr
                        ? "بيانات العينة"
                        : "Sample status"}
                  </small>
                  <i className="scot-stat-bar">
                    <em style={{ width: `${vbDetail ? Math.round(vbDetail.hang * 98) : 78}%` }} />
                  </i>
                </div>

                <div className="scot-stat-tile is-gold">
                  <span className="scot-stat-tile-label">
                    {isAr ? "مؤشر SCOT" : "SCOT Rating"}
                  </span>
                  <strong dir="ltr">
                    {activeAthlete.score}
                    <small className="scot-stat-unit">/100</small>
                  </strong>
                  <small className="scot-rating-trend" dir="ltr">
                    ▲ {activeAthlete.trend} {isAr ? "شهرياً" : "trend"}
                  </small>
                  <i className="scot-stat-bar">
                    <em style={{ width: `${activeAthlete.score}%` }} />
                  </i>
                </div>
              </section>

              {/* 3. Middle 2-Card Charts Row: Performance Radar + Trajectory & Tier Spread */}
              <section className="scot-athlete-charts-2">
                {/* 6-Axis Radar Card */}
                <article className="scot-athlete-card">
                  <div className="scot-athlete-card-head">
                    <div>
                      <h3>{isAr ? "رادار الأداء" : "Performance Radar"}</h3>
                      <span className="scot-athlete-card-sub">
                        {isAr ? "مقارنة بمتوسط القائمة" : "vs Sample Roster Average"}
                      </span>
                    </div>
                    <span className="scot-mini-tag">{isAr ? "عينة" : "Sample"}</span>
                  </div>

                  {radarMetrics && (
                    <div className="scot-radar-wrap" dir="ltr">
                      <svg viewBox="0 0 240 220" className="scot-radar-svg" role="img" aria-label={`${activeAthlete.name} performance radar`}>
                        {[1, 0.72, 0.45].map((scale) => (
                          <polygon
                            key={scale}
                            points={buildRadarPoints([100 * scale, 100 * scale, 100 * scale, 100 * scale, 100 * scale, 100 * scale])}
                            fill="none"
                            stroke="rgba(255,255,255,0.1)"
                            strokeWidth="1"
                          />
                        ))}
                        {radarMetrics.labels.map((_, idx) => {
                          const angle = (Math.PI * 2 * idx) / 6 - Math.PI / 2
                          return (
                            <line
                              key={idx}
                              x1="120"
                              y1="110"
                              x2={(120 + Math.cos(angle) * 76).toFixed(1)}
                              y2={(110 + Math.sin(angle) * 76).toFixed(1)}
                              stroke="rgba(255,255,255,0.08)"
                            />
                          )
                        })}
                        {/* Average dashed polygon */}
                        <polygon
                          points={radarMetrics.avgPoly}
                          fill="rgba(255,255,255,0.04)"
                          stroke="rgba(255,255,255,0.4)"
                          strokeWidth="1.2"
                          strokeDasharray="3 3"
                        />
                        {/* Active athlete gold polygon */}
                        <polygon
                          points={radarMetrics.athletePoly}
                          fill="rgba(212,175,55,0.22)"
                          stroke="#ffd700"
                          strokeWidth="2"
                        />
                        {radarMetrics.labels.map((label, idx) => {
                          const angle = (Math.PI * 2 * idx) / 6 - Math.PI / 2
                          const lx = 120 + Math.cos(angle) * 96
                          const ly = 110 + Math.sin(angle) * 92 + 4
                          return (
                            <text
                              key={label}
                              x={lx}
                              y={ly}
                              textAnchor="middle"
                              fill="#d4d4d8"
                              fontSize="10"
                              fontWeight="600"
                              fontFamily="Space Grotesk, Cairo, sans-serif"
                            >
                              {label}
                            </text>
                          )
                        })}
                      </svg>
                      <div className="scot-radar-legend">
                        <span><i className="gold-line" /> {activeAthlete.name}</span>
                        <span><i className="dashed-line" /> {isAr ? "المتوسط" : "Roster Avg"}</span>
                      </div>
                    </div>
                  )}
                </article>

                {/* Rating Trend + Dynamic Tier Spread */}
                <article className="scot-athlete-card">
                  <div className="scot-athlete-card-head">
                    <div>
                      <h3>{isAr ? "تطور التقييم وتوزيع الفئات" : "Rating Trend & Tier Spread"}</h3>
                      <span className="scot-athlete-card-sub">
                        {isAr ? "اتجاه تقديري من آخر التقييمات" : "Sample Trend · Real Tier Breakdown"}
                      </span>
                    </div>
                    <span className="scot-mini-tag">{isAr ? "بيانات تجريبية" : "Sample Trend"}</span>
                  </div>

                  {/* Smooth Gold Trend SVG */}
                  <div className="scot-trend-chart-wrap" dir="ltr">
                    <svg viewBox="0 0 360 112" className="scot-trend-svg" aria-hidden="true">
                      <defs>
                        <linearGradient id="athTrendFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="rgba(212,175,55,0.32)" />
                          <stop offset="100%" stopColor="rgba(212,175,55,0)" />
                        </linearGradient>
                      </defs>
                      {[20, 48, 76].map((gy) => (
                        <line key={gy} x1="16" y1={gy} x2="344" y2={gy} stroke="rgba(255,255,255,0.06)" />
                      ))}
                      {trajectorySeries.length > 1 && (() => {
                        const minV = 55
                        const maxV = 100
                        const pts = trajectorySeries.map((pt, i) => {
                          const x = 22 + (i * 316) / (trajectorySeries.length - 1)
                          const y = 88 - ((pt.val - minV) / (maxV - minV)) * 68
                          return { x, y, ...pt }
                        })
                        const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")
                        const areaPath = `${linePath} L${pts[pts.length - 1].x.toFixed(1)},92 L${pts[0].x.toFixed(1)},92 Z`
                        return (
                          <>
                            <path d={areaPath} fill="url(#athTrendFill)" />
                            <path d={linePath} fill="none" stroke="#ffd700" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                            {pts.map((p, i) => (
                              <g key={p.label}>
                                <circle
                                  cx={p.x}
                                  cy={p.y}
                                  r={i === pts.length - 1 ? 4.5 : 3}
                                  fill={i === pts.length - 1 ? "#ffd700" : "#0a0a0c"}
                                  stroke="#ffd700"
                                  strokeWidth="1.8"
                                />
                                <text x={p.x} y={p.y - 9} textAnchor="middle" fill={i === pts.length - 1 ? "#ffd700" : "#d4d4d8"} fontSize="9.5" fontWeight="700">
                                  {Math.round(p.val)}
                                </text>
                                <text x={p.x} y="106" textAnchor="middle" fill="#9ca3af" fontSize="9">
                                  {p.label}
                                </text>
                              </g>
                            ))}
                          </>
                        )
                      })()}
                    </svg>
                  </div>

                  {/* Real dynamic tier distribution bars */}
                  <div className="tier-breakdown-bars scot-tier-compact">
                    <div className="tier-bar-row">
                      <span className="tier-name">Elite (90+)</span>
                      <div className="tier-track">
                        <div className="tier-fill elite" style={{ width: `${tierStats.elitePct}%` }} />
                      </div>
                      <span className="tier-pct">{tierStats.elitePct}%</span>
                    </div>
                    <div className="tier-bar-row">
                      <span className="tier-name">Pro (80-89)</span>
                      <div className="tier-track">
                        <div className="tier-fill pro" style={{ width: `${tierStats.proPct}%` }} />
                      </div>
                      <span className="tier-pct">{tierStats.proPct}%</span>
                    </div>
                    <div className="tier-bar-row">
                      <span className="tier-name">Academy (&lt;80)</span>
                      <div className="tier-track">
                        <div className="tier-fill academy" style={{ width: `${tierStats.academyPct}%` }} />
                      </div>
                      <span className="tier-pct">{tierStats.academyPct}%</span>
                    </div>
                  </div>
                </article>
              </section>

              {/* 4. Strengths & Development Areas */}
              <section className="scot-athlete-traits-2">
                <article className="scot-athlete-card">
                  <div className="scot-athlete-card-head">
                    <h3>
                      <Icon name="trend" size={15} />{" "}
                      {isAr ? "نقاط القوة" : "Strengths"}
                    </h3>
                  </div>
                  <ul className="scot-trait-list">
                    {activeAthlete.strongPoints.map((pt, i) => {
                      const pct = Math.max(76, Math.min(96, activeAthlete.score - i * 4))
                      return (
                        <li key={pt} className="scot-trait-row">
                          <div className="scot-trait-copy">
                            <span className="scot-trait-badge is-good" aria-hidden="true">✓</span>
                            <span>{pt}</span>
                          </div>
                          <div className="scot-trait-bar-wrap">
                            <i className="scot-stat-bar">
                              <em style={{ width: `${pct}%` }} />
                            </i>
                            <strong dir="ltr">{pct}</strong>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </article>

                <article className="scot-athlete-card">
                  <div className="scot-athlete-card-head">
                    <h3>
                      <Icon name="shield" size={15} />{" "}
                      {isAr ? "نقاط للتطوير" : "Development Areas"}
                    </h3>
                  </div>
                  <ul className="scot-trait-list">
                    {activeAthlete.weakPoints.map((pt, i) => {
                      const pct = Math.max(58, Math.min(76, 72 - i * 5))
                      return (
                        <li key={pt} className="scot-trait-row">
                          <div className="scot-trait-copy">
                            <span className="scot-trait-badge is-warn" aria-hidden="true">!</span>
                            <span>{pt}</span>
                          </div>
                          <div className="scot-trait-bar-wrap">
                            <i className="scot-stat-bar is-warn">
                              <em style={{ width: `${pct}%` }} />
                            </i>
                            <strong dir="ltr">{pct}</strong>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </article>
              </section>
            </>
          ) : (
            <div className="scot-athlete-empty">
              <Icon name="search" size={32} />
              <strong>
                {!demoMode
                  ? isAr
                    ? "بيانات العينة متوقفة"
                    : "Sample Data Disabled"
                  : isAr
                    ? "لا يوجد لاعبون مطابقون"
                    : "No athletes match the current filter"}
              </strong>
              <p>
                {!demoMode
                  ? isAr
                    ? "فعّل وضع البيانات التجريبية لعرض القائمة النموذجية."
                    : "Enable Demo Info in the top bar to preview sample athlete dossiers."
                  : isAr
                    ? "جرّب تغيير المنطقة أو الفئة أو كلمة البحث."
                    : "Reset filters to view available sample athletes."}
              </p>
              {demoMode && (
                <button
                  type="button"
                  className="outline-button"
                  onClick={() => {
                    setSearchQuery("")
                    setRegionFilter("All regions")
                    setTierFilter("all")
                    setSelectedSport(ACTIVE_SPORT)
                  }}
                >
                  {isAr ? "إعادة ضبط الفلاتر" : "Reset filters"}
                </button>
              )}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Interactive Leaderboard Panel */}
        <aside className="scot-leaderboard-panel-v2" aria-label={isAr ? "قائمة الترتيب" : "Leaderboard"}>
          <div className="scot-lb-head">
            <div>
              <h2>{isAr ? "قائمة الترتيب" : "Leaderboard"}</h2>
              <span className="scot-lb-sub">
                {selectedSport} · {filteredAthletes.length}{" "}
                {isAr ? "مدرج" : filteredAthletes.length === 1 ? "athlete" : "athletes"}
                {demoMode ? (isAr ? " (عينة)" : " (Sample)") : ""}
              </span>
            </div>
            <div className="scope-switch-compact">
              <button
                type="button"
                className={scope === "Town / City Level" ? "active" : ""}
                onClick={() => setScope("Town / City Level")}
              >
                {isAr ? "محلي" : "City"}
              </button>
              <button
                type="button"
                className={scope === "Country / National Level" ? "active" : ""}
                onClick={() => setScope("Country / National Level")}
              >
                {isAr ? "دولي" : "National"}
              </button>
            </div>
          </div>

          {/* Tier Tabs */}
          <div className="scot-lb-tabs" role="tablist">
            {[
              { id: "all", label: isAr ? "الكل" : "All" },
              { id: "elite", label: isAr ? "نخبة 90+" : "Elite 90+" },
              { id: "pro", label: isAr ? "محترف" : "Pro 80–89" },
              { id: "academy", label: isAr ? "أكاديمية" : "Academy" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={tierFilter === tab.id}
                className={tierFilter === tab.id ? "active" : ""}
                onClick={() => {
                  setTierFilter(tab.id as any)
                  setCurrentPage(1)
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search & Compact Filters */}
          <div className="scot-lb-filters">
            <div className="search-filter-input">
              <Icon name="search" size={14} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setCurrentPage(1)
                }}
                placeholder={isAr ? "ابحث عن لاعب..." : "Search player..."}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="clear-search-btn"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                >
                  <Icon name="close" size={12} />
                </button>
              )}
            </div>

            <div className="scot-lb-selects">
              <select
                aria-label={isAr ? "تصفية حسب المدينة" : "Filter by region"}
                value={regionFilter}
                onChange={(e) => {
                  setRegionFilter(e.target.value)
                  setCurrentPage(1)
                }}
              >
                <option value="All regions">{isAr ? "كل المدن" : "All regions"}</option>
                <option value="Milan">Milan</option>
                <option value="Madrid">Madrid</option>
                <option value="Alexandria">Alexandria</option>
                <option value="Cairo">Cairo</option>
              </select>

              <select
                aria-label={isAr ? "الترتيب حسب" : "Sort leaderboard"}
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as any)
                  setCurrentPage(1)
                }}
              >
                <option value="rank">{isAr ? "الترتيب" : "Rank"}</option>
                <option value="score">{isAr ? "التقييم" : "Rating ↓"}</option>
                <option value="trend">{isAr ? "الأعلى نمواً" : "Trend ↓"}</option>
              </select>
            </div>
          </div>

          {/* Ranked Athlete Rows */}
          <div className="scot-lb-list">
            {paginatedAthletes.map((athlete) => {
              const isSelected = activeAthlete?.id === athlete.id
              const isCompared = compareList.some((a) => a.id === athlete.id)
              return (
                <div
                  key={athlete.id}
                  className={`scot-lb-row${isSelected ? " is-selected" : ""}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedAthleteId(athlete.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      setSelectedAthleteId(athlete.id)
                    }
                  }}
                >
                  <span className={`scot-lb-rank rank-${athlete.rank}`} dir="ltr">
                    {athlete.rank}
                  </span>

                  <span className="scot-lb-avatar-ring" aria-hidden="true">
                    {getInitials(athlete.name)}
                  </span>

                  <div className="scot-lb-info">
                    <strong>{athlete.name}</strong>
                    <small>
                      {athlete.flag} · {athlete.age} · {athlete.position}
                    </small>
                    <small className="scot-lb-team">{athlete.team}</small>
                  </div>

                  <div className="scot-lb-score-col" dir="ltr">
                    <strong>{athlete.score}</strong>
                    <span className="scot-rating-trend">▲ {athlete.trend}</span>
                    <button
                      type="button"
                      className={`scot-lb-cmp-pill${isCompared ? " active" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleCompare(athlete)
                      }}
                    >
                      {isCompared ? "✓" : "+ Cmp"}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Compare Quick Bar */}
          <div className="scot-lb-footer">
            {compareList.length > 0 ? (
              <button
                type="button"
                className="primary-button scot-athlete-cta-gold"
                style={{ width: "100%" }}
                onClick={() => setIsCompareModalOpen(true)}
              >
                <span>
                  {compareList.length === 2
                    ? `${isAr ? "مقارنة:" : "Compare:"} ${compareList[0].name} vs ${compareList[1].name}`
                    : `${isAr ? "عرض مقارنة" : "Inspect"} ${compareList[0].name}`}
                </span>
                <Icon name="arrow" size={13} />
              </button>
            ) : filteredAthletes.length >= 2 ? (
              <button
                type="button"
                className="outline-button scot-athlete-cta-outline"
                style={{ width: "100%" }}
                onClick={() => {
                  setCompareList([filteredAthletes[0], filteredAthletes[1]])
                  setIsCompareModalOpen(true)
                }}
              >
                <span>
                  {isAr
                    ? `قارن: ${filteredAthletes[0].name} × ${filteredAthletes[1].name}`
                    : `Compare: ${filteredAthletes[0].name} vs ${filteredAthletes[1].name}`}
                </span>
                <Icon name="arrow" size={13} />
              </button>
            ) : null}

            <button
              type="button"
              className="scot-lb-table-toggle"
              onClick={() => setShowFullTable((prev) => !prev)}
            >
              {showFullTable
                ? isAr
                  ? "إخفاء الجدول الكامل"
                  : "Hide Full Rankings Table"
                : isAr
                  ? "عرض الجدول الكامل"
                  : "View Full Rankings Table →"}
            </button>
          </div>
        </aside>
      </div>

      {/* Collapsible Full Tabular View (preserves full table & pagination) */}
      {showFullTable && (
        <section className="full-dash-table-card" style={{ marginTop: 20 }}>
          <div className="table-card-topbar">
            <div>
              <h2>
                {scope === "Town / City Level"
                  ? isAr
                    ? `قادة المدن · ${selectedSport.toUpperCase()}`
                    : `TOWN & CITY LEADERS · ${selectedSport.toUpperCase()}`
                  : isAr
                    ? `القادة الوطنيون والدوليون · ${selectedSport.toUpperCase()}`
                    : `NATIONAL & GLOBAL LEADERS · ${selectedSport.toUpperCase()}`}
              </h2>
              <span className="results-count">
                {isAr
                  ? `عرض ${filteredAthletes.length} رياضي`
                  : `Showing ${filteredAthletes.length} ranked ${filteredAthletes.length === 1 ? "athlete" : "athletes"}`}
              </span>
            </div>
          </div>

          <div className="full-dash-table-scroll">
            <table className="full-dash-table">
              <thead>
                <tr>
                  <th>RANK / ATHLETE</th>
                  <th>POSITION / TEAM</th>
                  <th>LOCATION</th>
                  <th>PRIMARY BIOMECHANICS</th>
                  <th>ACCELERATION</th>
                  <th>SCOT SCORE</th>
                  <th>AUDIT STATUS</th>
                  <th style={{ textAlign: "right" }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {paginatedAthletes.map((athlete) => {
                  const isCompared = compareList.some((a) => a.id === athlete.id)
                  return (
                    <tr key={athlete.id} className={isCompared ? "row-compared" : ""}>
                      <td>
                        <div className="rank-player-cell">
                          <span className={`athlete-rank-pill rank-${athlete.rank}`}>
                            #{String(athlete.rank).padStart(2, "0")}
                          </span>
                          <img src={athlete.image} alt={athlete.name} className="athlete-table-avatar" />
                          <div className="athlete-name-block">
                            <strong>{athlete.name}</strong>
                            <small>Age {athlete.age} · {athlete.sport}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <strong>{athlete.position}</strong>
                        <small className="cell-sub">{athlete.team}</small>
                      </td>
                      <td>
                        <strong>{athlete.flag} {athlete.town}</strong>
                        <small className="cell-sub">{athlete.country}</small>
                      </td>
                      <td>
                        <strong className="metric-highlight">{athlete.primaryMetric}</strong>
                        <small className="cell-sub">{athlete.primaryLabel}</small>
                      </td>
                      <td>
                        <strong className="metric-secondary">{athlete.acceleration}</strong>
                        <small className="cell-sub">{athlete.secondaryLabel}: {athlete.secondaryMetric}</small>
                      </td>
                      <td>
                        <div className="score-cell-wrap">
                          <ScoreRing score={athlete.score} />
                          <span className="trend"><Icon name="trend" size={12} /> {athlete.trend}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`audit-badge ${athlete.scoutAudited ? "audited" : "verified"}`}>
                          <span className="dot" />
                          {athlete.scoutAudited ? "SCOUT AUDITED" : "VISION VERIFIED"}
                        </span>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <div className="action-buttons-cell">
                          <button
                            type="button"
                            className="table-profile-btn"
                            onClick={() => onSelectProfile(toDirectoryProfile(athlete))}
                          >
                            <Icon name="user" size={12} />
                            <span>PROFILE</span>
                          </button>
                          <button
                            type="button"
                            className={`table-compare-btn ${isCompared ? "active" : ""}`}
                            onClick={() => toggleCompare(athlete)}
                          >
                            {isCompared ? "COMPARING" : "COMPARE"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="full-dash-table-footer">
            <span>
              {isAr
                ? `عرض ${paginatedAthletes.length} من أصل ${filteredAthletes.length}`
                : `Showing ${paginatedAthletes.length} of ${filteredAthletes.length} (${activeSportTotal} total listed)`}
            </span>
            <div className="pagination-bar">
              <button
                type="button"
                className="page-nav-btn"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                PREV
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                <button
                  key={pg}
                  type="button"
                  className={`page-num-btn ${currentPage === pg ? "active" : ""}`}
                  onClick={() => setCurrentPage(pg)}
                >
                  {pg}
                </button>
              ))}
              <button
                type="button"
                className="page-nav-btn"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                NEXT
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Head-to-Head Comparison Modal */}
      {isCompareModalOpen && compareList.length > 0 && (
        <div className="modal-backdrop" onClick={() => setIsCompareModalOpen(false)}>
          <div
            className="full-dash-compare-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Athlete Comparison"
          >
            <div className="compare-modal-header">
              <div className="compare-modal-title">
                <Icon name="chart" size={16} />
                <strong>HEAD-TO-HEAD BIOMECHANICAL AUDIT</strong>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsCompareModalOpen(false)}
                aria-label="Close modal"
              >
                <Icon name="close" size={14} />
              </button>
            </div>

            <div className="compare-athletes-grid">
              {compareList.map((ath) => (
                <div key={ath.id} className="compare-athlete-col">
                  <div className="compare-ath-top">
                    <img src={ath.image} alt={ath.name} />
                    <div>
                      <span className="compare-rank-badge">#{ath.rank} SEED</span>
                      <h3>{ath.name}</h3>
                      <small>{ath.position} · {ath.team}</small>
                      <small className="country-sub">{ath.flag} {ath.town}, {ath.country}</small>
                    </div>
                    <div className="compare-score-ring">
                      <ScoreRing score={ath.score} />
                    </div>
                  </div>

                  <div className="compare-metrics-list">
                    <div className="compare-metric-row">
                      <span>Primary Benchmark ({ath.primaryLabel})</span>
                      <strong>{ath.primaryMetric}</strong>
                    </div>
                    <div className="compare-metric-row">
                      <span>Secondary ({ath.secondaryLabel})</span>
                      <strong>{ath.secondaryMetric}</strong>
                    </div>
                    <div className="compare-metric-row">
                      <span>Acceleration Dynamic</span>
                      <strong>{ath.acceleration}</strong>
                    </div>
                    <div className="compare-metric-row">
                      <span>Monthly Trajectory</span>
                      <strong className="trend"><Icon name="trend" size={12} /> {ath.trend}</strong>
                    </div>
                  </div>

                  <div className="compare-strengths">
                    <span className="strength-header">KEY STRENGTHS:</span>
                    <ul>
                      {ath.strongPoints.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    className="primary-button"
                    style={{ width: "100%", marginTop: 14 }}
                    onClick={() => {
                      setIsCompareModalOpen(false)
                      onSelectProfile(toDirectoryProfile(ath))
                    }}
                  >
                    INSPECT FULL PROFILE <Icon name="arrow" size={12} />
                  </button>
                </div>
              ))}

              {compareList.length === 1 && (
                <div className="compare-athlete-col empty-slot">
                  <Icon name="user" size={32} />
                  <strong>SELECT SECOND ATHLETE</strong>
                  <p>Choose another athlete from the leaderboard to unlock head-to-head comparison.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

import React, { useState, useMemo, useRef } from "react"
import {
  Icon,
  ScoreRing,
  sports,
  type DirectoryProfile,
} from "../App"
import { ACTIVE_SPORT, isSportActive } from "../config/sports"
import { VOLLEYBALL_ATHLETES, computeTierDistribution } from "../config/athletes"

const SPORT_AR: Record<string, string> = {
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
    flag: "🇪🇬",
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
    flag: "🇪🇸",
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
    flag: "🇪🇬",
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
    flag: "🇬🇧",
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
  {
    id: "ath-5",
    rank: 1,
    name: "Tariq Mansour",
    position: "Winger",
    age: 19,
    team: "Al Ahly Academy U-21",
    town: "Cairo",
    country: "Egypt",
    flag: "🇪🇬",
    sport: "Soccer",
    score: 96,
    trend: "+4.2",
    primaryMetric: "35.6 km/h",
    primaryLabel: "Max Sprint Speed",
    secondaryMetric: "1.68 sec",
    secondaryLabel: "0-10m Acceleration",
    acceleration: "4.12 m/s²",
    image: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=160&h=160&q=80",
    verified: true,
    scoutAudited: true,
    bio: "Explosive dynamic inverted winger with high top-speed biomechanics, quick deceleration cutbacks, and crisp box crosses.",
    strongPoints: ["Linear acceleration burst", "Low-center dribbling", "Clinical first-touch control"],
    weakPoints: ["Aerial heading duels", "Weak-foot cross accuracy"],
  },
  {
    id: "ath-6",
    rank: 2,
    name: "Lucas Silva",
    position: "Central Midfielder",
    age: 22,
    team: "FC Barcelona Masia",
    town: "Barcelona",
    country: "Spain",
    flag: "🇪🇸",
    sport: "Soccer",
    score: 93,
    trend: "+2.7",
    primaryMetric: "33.8 km/h",
    primaryLabel: "Max Sprint Speed",
    secondaryMetric: "1.74 sec",
    secondaryLabel: "0-10m Acceleration",
    acceleration: "3.90 m/s²",
    image: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=160&h=160&q=80",
    verified: true,
    scoutAudited: true,
    bio: "Metronomic playmaker with high scanning frequency, exceptional press-resistance, and 94% progressive pass accuracy.",
    strongPoints: ["360° field scanning", "First touch under pressure", "Line-breaking passes"],
    weakPoints: ["Direct physical duels", "Sprint recovery over 50m"],
  },
  {
    id: "ath-7",
    rank: 3,
    name: "Youssef Nabil",
    position: "Striker",
    age: 20,
    team: "Zamalek Youth",
    town: "Cairo",
    country: "Egypt",
    flag: "🇪🇬",
    sport: "Soccer",
    score: 90,
    trend: "+3.5",
    primaryMetric: "34.2 km/h",
    primaryLabel: "Max Sprint Speed",
    secondaryMetric: "1.71 sec",
    secondaryLabel: "0-10m Acceleration",
    acceleration: "3.95 m/s²",
    image: "https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=160&h=160&q=80",
    verified: true,
    scoutAudited: false,
    bio: "High-pressing center forward with instinctual near-post runs and aerial power in the penalty area.",
    strongPoints: ["Target box hold-up", "Near post header conversion", "Off-the-shoulder timing"],
    weakPoints: ["Link-up play outside 18-yard box", "Tracking back on defensive set pieces"],
  },
  {
    id: "ath-8",
    rank: 4,
    name: "Marcus Vance",
    position: "Full Back",
    age: 21,
    team: "Arsenal Academy",
    town: "London",
    country: "United Kingdom",
    flag: "🇬🇧",
    sport: "Soccer",
    score: 88,
    trend: "+1.9",
    primaryMetric: "34.9 km/h",
    primaryLabel: "Max Sprint Speed",
    secondaryMetric: "1.69 sec",
    secondaryLabel: "0-10m Acceleration",
    acceleration: "4.02 m/s²",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&h=160&q=80",
    verified: true,
    scoutAudited: true,
    bio: "Athletic box-to-box full back capable of sustaining high-intensity repeated sprint efforts over 90 minutes.",
    strongPoints: ["Work rate and stamina", "Overlap timing", "Slide tackling precision"],
    weakPoints: ["Inverted passing under high press", "Left-foot crossing under contest"],
  },
  {
    id: "ath-9",
    rank: 1,
    name: "Elena Rostova",
    position: "Singles Baseline",
    age: 20,
    team: "Mouratoglou Academy",
    town: "Madrid",
    country: "Spain",
    flag: "🇪🇸",
    sport: "Tennis",
    score: 95,
    trend: "+3.4",
    primaryMetric: "128 mph",
    primaryLabel: "Serve Velocity",
    secondaryMetric: "0.28 sec",
    secondaryLabel: "Reaction Time",
    acceleration: "4.15 m/s²",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&h=160&q=80",
    verified: true,
    scoutAudited: true,
    bio: "Aggressive baseliner with heavy topspin forehand and elite recovery split-step mechanics across clay and hardcourt.",
    strongPoints: ["First serve placement", "Crosscourt forehand heavy topspin", "Split-step reaction"],
    weakPoints: ["Drop shot touch at net", "Patience on extended 20-shot rallies"],
  },
  {
    id: "ath-10",
    rank: 2,
    name: "Karim Mostafa",
    position: "All-Court",
    age: 22,
    team: "Gezira Club Tennis",
    town: "Cairo",
    country: "Egypt",
    flag: "🇪🇬",
    sport: "Tennis",
    score: 92,
    trend: "+2.1",
    primaryMetric: "124 mph",
    primaryLabel: "Serve Velocity",
    secondaryMetric: "0.31 sec",
    secondaryLabel: "Reaction Time",
    acceleration: "3.98 m/s²",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&h=160&q=80",
    verified: true,
    scoutAudited: true,
    bio: "Versatile all-court competitor with precision slice approach shots and crisp backhand volley transitions.",
    strongPoints: ["Backhand slice depth", "Net approach positioning", "Physical endurance in 5th set"],
    weakPoints: ["Second serve kick bounce", "Unforced errors on return"],
  },
  {
    id: "ath-11",
    rank: 1,
    name: "Amara Diop",
    position: "Middleweight",
    age: 24,
    team: "Dakar Boxing Federation",
    town: "Cairo",
    country: "Senegal",
    flag: "🇸🇳",
    sport: "Boxing",
    score: 96,
    trend: "+3.9",
    primaryMetric: "840 psi",
    primaryLabel: "Punch Force",
    secondaryMetric: "0.22 sec",
    secondaryLabel: "Hand Speed",
    acceleration: "4.30 m/s²",
    image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=160&h=160&q=80",
    verified: true,
    scoutAudited: true,
    bio: "Devastating counter-puncher with quick slip-and-counter combinations and head movement measured via high-speed CV.",
    strongPoints: ["Rotational core power", "Lead hook accuracy", "Distance management"],
    weakPoints: ["Inside guard clinch defense", "Volume punching in late rounds"],
  },
  {
    id: "ath-12",
    rank: 1,
    name: "David Kim",
    position: "Sprint Freestyle",
    age: 21,
    team: "London Aquatics Club",
    town: "London",
    country: "United Kingdom",
    flag: "🇬🇧",
    sport: "Swimming",
    score: 94,
    trend: "+2.8",
    primaryMetric: "48.2 sec",
    primaryLabel: "100m Free Split",
    secondaryMetric: "44 spm",
    secondaryLabel: "Stroke Rate",
    acceleration: "2.85 m/s²",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=160&h=160&q=80",
    verified: true,
    scoutAudited: true,
    bio: "Streamlined powerhouse with optimal catch-phase elbow angle and 12-meter underwater kick breakout distance.",
    strongPoints: ["Turn breakout velocity", "High stroke rate stability", "Streamline drag reduction"],
    weakPoints: ["Breathing rhythm on final 15m", "Late race stroke slip"],
  },
  {
    id: "ath-13",
    rank: 1,
    name: "Sofia Chen",
    position: "100m / 200m Sprinter",
    age: 22,
    team: "National Athletics Center",
    town: "Alexandria",
    country: "China",
    flag: "🇨🇳",
    sport: "Track & Field",
    score: 97,
    trend: "+4.5",
    primaryMetric: "10.82 sec",
    primaryLabel: "100m Personal Best",
    secondaryMetric: "4.62 m/s²",
    secondaryLabel: "Drive Phase Accel",
    acceleration: "4.62 m/s²",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&h=160&q=80",
    verified: true,
    scoutAudited: true,
    bio: "Explosive block start specialist with sub-0.14s reaction time and upright maximal velocity mechanics.",
    strongPoints: ["Drive phase block clearance", "Ground contact time under 0.088s", "Top-end speed maintenance"],
    weakPoints: ["Wind-adjusted pacing", "Knee drive symmetry in final 20m"],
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
  const localizedSport = (s: string) => (isAr ? SPORT_AR[s] || s : s)
  const [selectedSport, setSelectedSport] = useState<string>(() =>
    isSportActive(sport) ? sport : ACTIVE_SPORT
  )
  const [scope, setScope] = useState<"Town / City Level" | "Country / National Level">("Town / City Level")
  const [searchQuery, setSearchQuery] = useState("")
  const [regionFilter, setRegionFilter] = useState("All regions")
  const [tierFilter, setTierFilter] = useState<"all" | "elite" | "pro" | "academy">("all")
  const [sortBy, setSortBy] = useState<"rank" | "score" | "trend">("rank")
  const [currentPage, setCurrentPage] = useState(1)
  const [compareList, setCompareList] = useState<FullDashboardAthlete[]>([])
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false)
  const [exportNotice, setExportNotice] = useState("")
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const pageSize = 8

  // Sync external sport changes
  const handleSportChange = (s: string) => {
    if (!isSportActive(s)) {
      setExportNotice(
        isAr
          ? `تحليلات ${localizedSport(s)} قريباً. كرة الطائرة نشطة حالياً.`
          : `${s} analytics are coming soon. Volleyball is currently active.`,
      )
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

  // Filter athletes
  const filteredAthletes = useMemo(() => {
    if (!demoMode) return []

    return FULL_ATHLETES_ROSTER.filter((athlete) => {
      // Sport match
      if (selectedSport && athlete.sport !== selectedSport) return false

      // Region filter
      if (regionFilter !== "All regions" && athlete.town !== regionFilter) return false

      // Tier filter
      if (tierFilter === "elite" && athlete.score < 90) return false
      if (tierFilter === "pro" && (athlete.score < 80 || athlete.score >= 90)) return false
      if (tierFilter === "academy" && athlete.score >= 80) return false

      // Search query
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

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredAthletes.length / pageSize))
  const paginatedAthletes = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredAthletes.slice(start, start + pageSize)
  }, [filteredAthletes, currentPage])

  // Comparison toggle
  const toggleCompare = (athlete: FullDashboardAthlete) => {
    if (compareList.some((a) => a.id === athlete.id)) {
      setCompareList((prev) => prev.filter((a) => a.id !== athlete.id))
    } else {
      if (compareList.length >= 2) {
        setCompareList([compareList[1], athlete])
      } else {
        setCompareList((prev) => [...prev, athlete])
      }
    }
  }

  // Export CSV mock
  const handleExportCSV = () => {
    const headers = "Rank,Name,Position,Age,Team,City,Country,Sport,Score,Trend,PrimaryMetric,Acceleration\n"
    const rows = filteredAthletes
      .map(
        (a) =>
          `"${a.rank}","${a.name}","${a.position}","${a.age}","${a.team}","${a.town}","${a.country}","${a.sport}","${a.score}","${a.trend}","${a.primaryMetric}","${a.acceleration}"`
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
    setExportNotice(
      isAr ? "تم تصدير تقرير التصنيفات CSV بنجاح." : "CSV Leaderboard report exported successfully.",
    )
    setTimeout(() => setExportNotice(""), 3500)
  }

  // Active sport stats & tier distribution
  const activeTopAthlete = filteredAthletes[0] || VOLLEYBALL_ATHLETES[0]
  const tierStats = useMemo(() => computeTierDistribution(filteredAthletes), [filteredAthletes])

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

  return (
    <div className={`full-dashboard-shell ${themeClass}`} dir={isAr ? "rtl" : "ltr"}>
      {/* Top Breadcrumb & Executive Navigation */}
      <div className="full-dashboard-header">
        <div className="full-dashboard-breadcrumb-area">
          <button
            type="button"
            className="full-dash-back-btn"
            onClick={onBackToOverview}
            title="Return to primary Overview dashboard"
          >
            <Icon name="arrow" size={14} />
            <span>{isAr ? "العودة إلى النظرة العامة" : "BACK TO OVERVIEW"}</span>
          </button>
          <div className="full-dashboard-breadcrumb">
            <span className="crumb-root">
              {isAr ? "مركز SCOT الميكانيكي الحيوي" : "SCOT BIOMECHANICAL HUB"}
            </span>
            <span className="crumb-sep">/</span>
            <span className="crumb-active">
              {isAr
                ? "لوحة التحكم الكاملة وتصنيفات الرياضيين"
                : "FULL DASHBOARD & ATHLETE LEADERBOARD"}
            </span>
          </div>
        </div>

        <div className="full-dashboard-header-actions">
          <div className="network-pill-status">
            <span className="pulse-dot active" />
            <span>
              <strong>{activeSportTotal}</strong>{" "}
              {isAr
                ? `رياضي ${localizedSport(selectedSport)} مدرج`
                : `LISTED ${selectedSport.toUpperCase()} ${activeSportTotal === 1 ? "ATHLETE" : "ATHLETES"}`}
            </span>
          </div>

          <button
            type="button"
            className="outline-button"
            style={{ minHeight: 36, padding: "0 14px", gap: 7, fontSize: 10 }}
            onClick={handleExportCSV}
            title={isAr ? "تصدير البيانات الموثقة كملف CSV" : "Download verified dataset as CSV"}
          >
            <Icon name="chart" size={13} />
            <span>{isAr ? "تصدير CSV" : "EXPORT CSV"}</span>
          </button>

          <button
            type="button"
            className="outline-button"
            style={{ minHeight: 36, padding: "0 14px", gap: 7, fontSize: 10 }}
            onClick={onOpenSearch}
            title={isAr ? "البحث في دليل الرياضيين والكشافين" : "Global athlete and scout directory search"}
          >
            <Icon name="search" size={13} />
            <span>{isAr ? "بحث" : "SEARCH"}</span>
          </button>
        </div>
      </div>

      {exportNotice && (
        <div className="full-dash-toast" role="status">
          <Icon name="shield" size={14} />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* Hero Headline & Title Section */}
      <section className="full-dash-hero">
        <div className="full-dash-hero-title">
          <p className="eyebrow">
            <span />{" "}
            {isAr
              ? `منصة الذكاء الكاملة · ${localizedSport(selectedSport)}`
              : `${selectedSport.toUpperCase()} FULL INTELLIGENCE DECK`}
          </p>
          <h1>
            {isAr ? "تصنيفات الأداء" : "Performance Leaderboard"}
            <br />
            <em>{isAr ? "دقة ميكانيكية حيوية" : "Biomechanical Precision"}</em>
          </h1>

        </div>

        {/* Global Sport Pills Bar */}
        <div
          className="full-dash-sport-bar"
          role="tablist"
          aria-label={isAr ? "فئات رياضات سكوت" : "Scot sport categories"}
        >
          <span className="sport-bar-label">
            {isAr ? "حالة الرياضات:" : "SELECT SPORT:"}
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
                  title={
                    active
                      ? `${localizedSport(item)} — ${isAr ? "نشط" : "Active"}`
                      : `${localizedSport(item)} — ${isAr ? "قريباً" : "Coming Soon"}`
                  }
                >
                  <span>{localizedSport(item)}</span>
                  {selectedSport === item && active && <span className="chip-indicator" />}
                  {!active && (
                    <span className="sport-coming-soon-tag">
                      {isAr ? "قريباً" : "Coming Soon"}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Analytics KPI Row */}
      <section className="full-dash-kpi-grid">
        {/* KPI 1: Active Sport Benchmark */}
        <article className="full-dash-kpi-card">
          <span className="kpi-kicker">{isAr ? "معيار الرياضة" : "SPORT BENCHMARK"}</span>
          <strong className="kpi-title">
            {isAr ? `إشارة ${localizedSport(selectedSport)}` : `${selectedSport.toUpperCase()} SIGNAL`}
          </strong>
          <div className="kpi-metric-val">
            <span>{activeTopAthlete.primaryMetric}</span>
            <small>{activeTopAthlete.primaryLabel}</small>
          </div>
          <p className="kpi-note">
            {isAr
              ? `أعلى معيار مسجل في ${localizedSport(selectedSport)} بنسبة تباين ±2.4% لنموذج الرؤية.`
              : `Top recorded benchmark in ${selectedSport} with ±2.4% vision model variance.`}
          </p>
        </article>

        {/* KPI 2: Tier Distribution */}
        <article className="full-dash-kpi-card">
          <span className="kpi-kicker">{isAr ? "توزيع المستويات" : "DISTRIBUTION SPREAD"}</span>
          <strong className="kpi-title">{isAr ? "فئات مؤشر SCOT" : "SCOT INDEX TIERS"}</strong>
          <div className="tier-breakdown-bars">
            <div className="tier-bar-row">
              <span className="tier-name">{isAr ? "النخبة (90+)" : "Elite (90+)"}</span>
              <div className="tier-track">
                <div className="tier-fill elite" style={{ width: `${tierStats.elitePct}%` }} />
              </div>
              <span className="tier-pct">{tierStats.elitePct}%</span>
            </div>
            <div className="tier-bar-row">
              <span className="tier-name">{isAr ? "محترف (80-89)" : "Pro (80-89)"}</span>
              <div className="tier-track">
                <div className="tier-fill pro" style={{ width: `${tierStats.proPct}%` }} />
              </div>
              <span className="tier-pct">{tierStats.proPct}%</span>
            </div>
            <div className="tier-bar-row">
              <span className="tier-name">{isAr ? "أكاديمية (70-79)" : "Academy (70-79)"}</span>
              <div className="tier-track">
                <div className="tier-fill academy" style={{ width: `${tierStats.academyPct}%` }} />
              </div>
              <span className="tier-pct">{tierStats.academyPct}%</span>
            </div>
          </div>
        </article>

        {/* KPI 3: Top Performer Spotlight */}
        <article className="full-dash-kpi-card spotlight-card">
          <span className="kpi-kicker">{isAr ? "المتصدر #1" : "#1 SEEDED PROSPECT"}</span>
          <div className="kpi-spotlight-athlete">
            <img src={activeTopAthlete.image} alt={activeTopAthlete.name} />
            <div>
              <strong>{activeTopAthlete.name}</strong>
              <small>
                {activeTopAthlete.position} · {activeTopAthlete.team}
              </small>
            </div>
            <ScoreRing score={activeTopAthlete.score} />
          </div>
          <div className="kpi-spotlight-stats">
            <span>
              {isAr ? `التسارع: ${activeTopAthlete.acceleration}` : `Acceleration: ${activeTopAthlete.acceleration}`}
            </span>
            <span className="trend-badge">
              <Icon name="trend" size={11} /> {activeTopAthlete.trend}
            </span>
          </div>
        </article>

        {/* KPI 4: Computer Vision Telemetry */}
        <article className="full-dash-kpi-card">
          <span className="kpi-kicker">{isAr ? "محرك التوثيق" : "VERIFICATION ENGINE"}</span>
          <strong className="kpi-title">{isAr ? "الرؤية الحاسوبية" : "COMPUTER VISION"}</strong>
          <div className="kpi-engine-stats">
            <div className="stat-unit">
              <strong>60 FPS</strong>
              <small>{isAr ? "معدل التتبع" : "Tracking Rate"}</small>
            </div>
            <div className="stat-unit">
              <strong>99.2%</strong>
              <small>{isAr ? "دقة القفل الحركي" : "Kinematic Lock"}</small>
            </div>
            <div className="stat-unit">
              <strong>±2.4%</strong>
              <small>{isAr ? "التباين" : "Variance"}</small>
            </div>
          </div>
          <p className="kpi-note">
            {isAr
              ? "تتبع المعالم بدقة تحت البكسل متزامن عبر زوايا الأطراف ورد الفعل الأرضي."
              : "Sub-pixel landmark tracking synchronized across limb angles & ground reaction."}
          </p>
        </article>
      </section>

      {/* Filter and Query Deck */}
      <section className="full-dash-controls-deck">
        <div className="controls-left">
          {/* Scope Toggle */}
          <div className="scope-switch-compact">
            <button
              type="button"
              className={scope === "Town / City Level" ? "active" : ""}
              onClick={() => setScope("Town / City Level")}
            >
              {isAr ? "المدينة / المحلي" : "Town / City"}
            </button>
            <button
              type="button"
              className={scope === "Country / National Level" ? "active" : ""}
              onClick={() => setScope("Country / National Level")}
            >
              {isAr ? "الدولة / الوطني" : "Country / National"}
            </button>
          </div>

          {/* Search Input */}
          <div className="search-filter-input">
            <Icon name="search" size={15} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder={
                isAr
                  ? "ابحث بالاسم أو النادي أو المركز أو المدينة..."
                  : "Filter by name, club, position, or town..."
              }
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
        </div>

        <div className="controls-right">
          {/* Region Filter */}
          <div className="select-pill-wrap">
            <Icon name="location" size={13} />
            <select
              aria-label={isAr ? "تصفية حسب المدينة" : "Filter by region"}
              value={regionFilter}
              onChange={(e) => {
                setRegionFilter(e.target.value)
                setCurrentPage(1)
              }}
            >
              <option value="All regions">
                {isAr ? "كل المناطق" : "All regions"}
              </option>
              <option value="Milan">Milan</option>
              <option value="Madrid">Madrid</option>
              <option value="Alexandria">Alexandria</option>
              <option value="Cairo">Cairo</option>
            </select>
            <Icon name="chevron" size={12} />
          </div>

          {/* Tier Filter */}
          <div className="select-pill-wrap">
            <Icon name="shield" size={13} />
            <select
              aria-label={isAr ? "تصفية حسب الفئة" : "Filter by tier"}
              value={tierFilter}
              onChange={(e) => {
                setTierFilter(e.target.value as any)
                setCurrentPage(1)
              }}
            >
              <option value="all">{isAr ? "كل الفئات" : "All Tiers"}</option>
              <option value="elite">{isAr ? "النخبة (90+)" : "Elite (90+)"}</option>
              <option value="pro">{isAr ? "محترف (80-89)" : "Pro (80-89)"}</option>
              <option value="academy">{isAr ? "أكاديمية (<80)" : "Academy (<80)"}</option>
            </select>
            <Icon name="chevron" size={12} />
          </div>

          {/* Sort Dropdown */}
          <div className="select-pill-wrap">
            <Icon name="trend" size={13} />
            <select
              aria-label={isAr ? "ترتيب حسب" : "Sort by"}
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as any)
                setCurrentPage(1)
              }}
            >
              <option value="rank">{isAr ? "الترتيب: المركز (1 إلى N)" : "Sort: Rank (1 to N)"}</option>
              <option value="score">{isAr ? "الترتيب: درجة SCOT (الأعلى)" : "Sort: Scot Score (High)"}</option>
              <option value="trend">{isAr ? "الترتيب: التطور الشهري (+)" : "Sort: Monthly Trend (+)"}</option>
            </select>
            <Icon name="chevron" size={12} />
          </div>

          {(searchQuery || regionFilter !== "All regions" || tierFilter !== "all") && (
            <button
              type="button"
              className="text-button"
              style={{ fontSize: 10 }}
              onClick={() => {
                setSearchQuery("")
                setRegionFilter("All regions")
                setTierFilter("all")
              }}
            >
              {isAr ? "إعادة ضبط" : "RESET"}
            </button>
          )}
        </div>
      </section>

      {/* Main Table Section */}
      <section className="full-dash-table-card">
        <div className="table-card-topbar">
          <div>
            <h2>
              {scope === "Town / City Level"
                ? isAr
                  ? `قادة المدن · ${localizedSport(selectedSport)}`
                  : `TOWN & CITY LEADERS · ${selectedSport.toUpperCase()}`
                : isAr
                  ? `القادة الوطنيون والدوليون · ${localizedSport(selectedSport)}`
                  : `NATIONAL & GLOBAL LEADERS · ${selectedSport.toUpperCase()}`}
            </h2>
            <span className="results-count">
              {isAr ? (
                <>
                  عرض <strong>{filteredAthletes.length}</strong> رياضي مصنف مطابق للمعايير
                </>
              ) : (
                <>
                  Showing <strong>{filteredAthletes.length}</strong> ranked{" "}
                  {filteredAthletes.length === 1 ? "athlete" : "athletes"} matching criteria
                </>
              )}
            </span>
          </div>

          {compareList.length > 0 && (
            <div className="compare-counter-pill">
              <span>
                {isAr
                  ? `تم اختيار ${compareList.length} من 2 للمقارنة`
                  : `${compareList.length} of 2 athletes selected for head-to-head`}
              </span>
              <button
                type="button"
                className="primary-button"
                style={{ minHeight: 30, padding: "0 12px", fontSize: 9 }}
                onClick={() => setIsCompareModalOpen(true)}
              >
                {isAr ? "قارن الآن" : "COMPARE NOW"} <Icon name="arrow" size={11} />
              </button>
              <button
                type="button"
                className="clear-compare-btn"
                onClick={() => setCompareList([])}
                title={isAr ? "مسح اختيار المقارنة" : "Clear comparison selection"}
              >
                <Icon name="close" size={12} />
              </button>
            </div>
          )}
        </div>

        <div className="full-dash-table-scroll">
          <table className="full-dash-table">
            <thead>
              <tr>
                <th>{isAr ? "المركز / الرياضي" : "RANK / ATHLETE"}</th>
                <th>{isAr ? "المركز / الفريق" : "POSITION / TEAM"}</th>
                <th>{isAr ? "الموقع" : "LOCATION"}</th>
                <th>{isAr ? "المقياس الأساسي" : "PRIMARY BIOMECHANICS"}</th>
                <th>{isAr ? "التسارع" : "ACCELERATION"}</th>
                <th>{isAr ? "درجة SCOT" : "SCOT SCORE"}</th>
                <th>{isAr ? "حالة التدقيق" : "AUDIT STATUS"}</th>
                <th style={{ textAlign: isAr ? "left" : "right" }}>{isAr ? "الإجراءات" : "ACTIONS"}</th>
              </tr>
            </thead>
            <tbody>
              {paginatedAthletes.map((athlete) => {
                const isCompared = compareList.some((a) => a.id === athlete.id)
                return (
                  <tr
                    key={athlete.id}
                    className={isCompared ? "row-compared" : ""}
                  >
                    {/* Rank & Athlete Info */}
                    <td>
                      <div className="rank-player-cell">
                        <span className={`athlete-rank-pill rank-${athlete.rank}`}>
                          #{String(athlete.rank).padStart(2, "0")}
                        </span>
                        <img
                          src={athlete.image}
                          alt={athlete.name}
                          className="athlete-table-avatar"
                        />
                        <div className="athlete-name-block">
                          <div className="name-with-verified">
                            <strong>{athlete.name}</strong>
                            {athlete.verified && (
                              <span className="verified-shield-icon" title="SCOT Verified Athlete">
                                <Icon name="shield" size={12} />
                              </span>
                            )}
                          </div>
                          <small>
                            {isAr
                              ? `العمر ${athlete.age} · ${localizedSport(athlete.sport)}`
                              : `Age ${athlete.age} · ${athlete.sport}`}
                          </small>
                        </div>
                      </div>
                    </td>

                    {/* Position & Team */}
                    <td>
                      <strong>{athlete.position}</strong>
                      <small className="cell-sub">{athlete.team}</small>
                    </td>

                    {/* Location & Flag */}
                    <td>
                      <strong>
                        {athlete.flag} {athlete.town}
                      </strong>
                      <small className="cell-sub">{athlete.country}</small>
                    </td>

                    {/* Primary Metric */}
                    <td>
                      <strong className="metric-highlight">{athlete.primaryMetric}</strong>
                      <small className="cell-sub">{athlete.primaryLabel}</small>
                    </td>

                    {/* Secondary Metric / Acceleration */}
                    <td>
                      <strong className="metric-secondary">{athlete.acceleration}</strong>
                      <small className="cell-sub">{athlete.secondaryLabel}: {athlete.secondaryMetric}</small>
                    </td>

                    {/* Scot Score Ring & Trend */}
                    <td>
                      <div className="score-cell-wrap">
                        <ScoreRing score={athlete.score} />
                        <span className="trend">
                          <Icon name="trend" size={12} /> {athlete.trend}
                        </span>
                      </div>
                    </td>

                    {/* Audit Status */}
                    <td>
                      <span className={`audit-badge ${athlete.scoutAudited ? "audited" : "verified"}`}>
                        <span className="dot" />
                        {athlete.scoutAudited
                          ? isAr
                            ? "مدقق من الكشاف"
                            : "SCOUT AUDITED"
                          : isAr
                            ? "موثق بالرؤية"
                            : "VISION VERIFIED"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td style={{ textAlign: isAr ? "left" : "right" }}>
                      <div className="action-buttons-cell">
                        <button
                          type="button"
                          className="table-profile-btn"
                          onClick={() => {
                            const directoryMatch: DirectoryProfile = {
                              id: athlete.id,
                              rank: athlete.rank,
                              name: athlete.name,
                              meta: `${athlete.position} · ${athlete.age}`,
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
                            onSelectProfile(directoryMatch)
                          }}
                          title={isAr ? "عرض الملف الرياضي العام" : "View public athletic dossier"}
                        >
                          <Icon name="user" size={12} />
                          <span>{isAr ? "الملف" : "PROFILE"}</span>
                        </button>

                        <button
                          type="button"
                          className={`table-compare-btn ${isCompared ? "active" : ""}`}
                          onClick={() => toggleCompare(athlete)}
                          title={
                            isCompared
                              ? isAr
                                ? "إزالة من المقارنة"
                                : "Remove from comparison"
                              : isAr
                                ? "إضافة للمقارنة الثنائية"
                                : "Add to head-to-head comparison"
                          }
                        >
                          {isCompared
                            ? isAr
                              ? "قيد المقارنة"
                              : "COMPARING"
                            : isAr
                              ? "مقارنة"
                              : "COMPARE"}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {filteredAthletes.length === 0 && (
            <div className="empty-state">
              <Icon name="search" size={28} />
              <p>
                {isAr
                  ? "لا يوجد رياضيون مطابقون لمعايير التصفية الحالية."
                  : "NO ATHLETES MATCH THE CURRENT FILTER SELECTION."}
              </p>
              <button
                type="button"
                className="outline-button"
                style={{ marginTop: 12 }}
                onClick={() => {
                  setSearchQuery("")
                  setRegionFilter("All regions")
                  setTierFilter("all")
                  setSelectedSport(ACTIVE_SPORT)
                }}
              >
                {isAr ? "إعادة ضبط الفلاتر" : "RESET ALL FILTERS"}
              </button>
            </div>
          )}
        </div>

        {/* Table Footer with Pagination */}
        <div className="full-dash-table-footer">
          <div className="footer-left-info">
            <span>
              {isAr
                ? `عرض ${paginatedAthletes.length} من أصل ${filteredAthletes.length} رياضي (${activeSportTotal} إجمالي المدرجين)`
                : `Showing ${paginatedAthletes.length} of ${filteredAthletes.length} filtered ${filteredAthletes.length === 1 ? "athlete" : "athletes"} (${activeSportTotal} total listed)`}
            </span>
          </div>

          <div className="pagination-bar">
            <button
              type="button"
              className="page-nav-btn"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              aria-label={isAr ? "الصفحة السابقة" : "Previous page"}
            >
              {isAr ? "السابق" : "PREV"}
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
              aria-label={isAr ? "الصفحة التالية" : "Next page"}
            >
              {isAr ? "التالي" : "NEXT"}
            </button>
          </div>
        </div>
      </section>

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
                <strong>
                  {isAr ? "تدقيق المقارنة الميكانيكية الحيوية" : "HEAD-TO-HEAD BIOMECHANICAL AUDIT"}
                </strong>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsCompareModalOpen(false)}
                aria-label={isAr ? "إغلاق نافذة المقارنة" : "Close modal"}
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
                      <span className="compare-rank-badge">
                        {isAr ? `المصنف #${ath.rank}` : `#${ath.rank} SEED`}
                      </span>
                      <h3>{ath.name}</h3>
                      <small>
                        {ath.position} · {ath.team}
                      </small>
                      <small className="country-sub">
                        {ath.flag} {ath.town}, {ath.country}
                      </small>
                    </div>
                    <div className="compare-score-ring">
                      <ScoreRing score={ath.score} />
                    </div>
                  </div>

                  <div className="compare-metrics-list">
                    <div className="compare-metric-row">
                      <span>
                        {isAr ? `المقياس الأساسي (${ath.primaryLabel})` : `Primary Benchmark (${ath.primaryLabel})`}
                      </span>
                      <strong>{ath.primaryMetric}</strong>
                    </div>
                    <div className="compare-metric-row">
                      <span>
                        {isAr ? `الثانوي (${ath.secondaryLabel})` : `Secondary (${ath.secondaryLabel})`}
                      </span>
                      <strong>{ath.secondaryMetric}</strong>
                    </div>
                    <div className="compare-metric-row">
                      <span>{isAr ? "ديناميكية التسارع" : "Acceleration Dynamic"}</span>
                      <strong>{ath.acceleration}</strong>
                    </div>
                    <div className="compare-metric-row">
                      <span>{isAr ? "المسار الشهري" : "Monthly Trajectory"}</span>
                      <strong className="trend">
                        <Icon name="trend" size={12} /> {ath.trend}
                      </strong>
                    </div>
                  </div>

                  <div className="compare-strengths">
                    <span className="strength-header">
                      {isAr ? "نقاط القوة الرئيسية:" : "KEY STRENGTHS:"}
                    </span>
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
                      onSelectProfile({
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
                    }}
                  >
                    {isAr ? "استعراض الملف الكامل" : "INSPECT FULL PROFILE"} <Icon name="arrow" size={12} />
                  </button>
                </div>
              ))}

              {compareList.length === 1 && (
                <div className="compare-athlete-col empty-slot">
                  <Icon name="user" size={32} />
                  <strong>{isAr ? "اختر الرياضي الثاني" : "SELECT SECOND ATHLETE"}</strong>
                  <p>
                    {isAr
                      ? "اختر رياضياً آخر من الجدول لفتح مقارنة الفوارق الميكانيكية."
                      : "Choose another athlete from the table to unlock delta biomechanics comparison."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

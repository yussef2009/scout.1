import React, { useState, useEffect, useRef } from "react"
import { Icon } from "../App"
import type { DirectoryProfile } from "../App"
import { ACTIVE_SPORT, isSportActive } from "../config/sports"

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
  "Combat Sports": "الرياضات القتالية",
}

export interface Search3DPopoverProps {
  isOpen: boolean
  onClose: () => void
  profiles: DirectoryProfile[]
  onSelectProfile: (profile: DirectoryProfile) => void
  initialTerm?: string
  sports?: string[]
  lang?: "en" | "ar"
  onNavigateView?: (view: string, detail?: any) => void
  onOpenLiveStream?: () => void
}

export function Search3DPopover({
  isOpen,
  onClose,
  profiles,
  onSelectProfile,
  initialTerm = "",
  sports = [
    "Volleyball",
    "Soccer",
    "Basketball",
    "Tennis",
    "Track & Field",
    "Combat Sports",
    "Swimming",
  ],
  lang = "en",
  onNavigateView,
  onOpenLiveStream,
}: Search3DPopoverProps) {
  const isAr = lang === "ar"
  const [searchTerm, setSearchTerm] = useState(initialTerm)
  const [categoryFilter, setCategoryFilter] = useState<"All" | "Accounts" | "Dashboard" | "Live">("All")
  const [roleFilter, setRoleFilter] = useState<"All" | "Player" | "Club" | "Scout">("All")
  const [sportFilter, setSportFilter] = useState("All")
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setSearchTerm(initialTerm)
  }, [initialTerm])

  useEffect(() => {
    if (isOpen) {
      const active = document.activeElement as HTMLElement | null
      const isTypingInHeaderSearch = Boolean(active?.classList?.contains("search-input"))
      if (!isTypingInHeaderSearch) {
        inputRef.current?.focus()
      }
    }
  }, [isOpen])

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose()
      }
    }
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown)
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const DASHBOARD_ITEMS = [
    {
      id: "dash-full",
      title: isAr ? "لوحة التحليلات الميكانيكية الكاملة" : "Full Biomechanics Dashboard",
      view: "FullDashboard",
      category: "Dashboard",
      sport: "All",
      desc: isAr
        ? "مقارنة التصنيفات الموثقة، مخططات الرادار، وسجل القياسات الحيوية."
        : "Complete 60 FPS kinematics, combine radar charts & telemetry history.",
      icon: "chart" as const,
    },
    {
      id: "dash-scot",
      title: isAr ? "التحليل والكاميرا المباشرة" : "Analyze & Live Cam",
      view: "Analyze",
      category: "Dashboard",
      sport: "Volleyball",
      desc: isAr
        ? "التقاط الكاميرا المباشر، رفع مقاطع كرة الطائرة، وتقارير الذكاء الاصطناعي."
        : "Live camera touch point detection and automated Volleyball scouting reports.",
      icon: "video" as const,
    },
    {
      id: "dash-wearable",
      title: isAr ? "مستشعر الحركة القابل للارتداء (MPU6050)" : "Wearable Sensor Telemetry (MPU6050)",
      view: "Wearable",
      category: "Dashboard",
      sport: "Volleyball",
      desc: isAr
        ? "بث التسارع ثلاثي المحاور ومقاييس القفز العمودي عبر BLE وESP32."
        : "ESP32 real-time 3-axis acceleration, vertical metrics & BLE stream.",
      icon: "activity" as const,
    },
    {
      id: "dash-media",
      title: isAr ? "مركز الوسائط والمقاطع المحللة" : "Media Center & Analyzed Clips",
      view: "MediaCenter",
      category: "Dashboard",
      sport: "All",
      desc: isAr
        ? "أرشيف مقاطع الفيديو عالية الدقة واللقطات المرجعية والتقارير."
        : "High-definition video vault, keyframe export & scouting reel archive.",
      icon: "play" as const,
    },
    {
      id: "dash-plans",
      title: isAr ? "خطط الاشتراك والوصول المؤسسي" : "Scouting Subscription & Plans",
      view: "Plans",
      category: "Dashboard",
      sport: "All",
      desc: isAr
        ? "باقات المدربين، الأكاديميات، والأندية والاتحادات الرياضية."
        : "Pro Scout pass, Academy tiers & institutional combine access.",
      icon: "shield" as const,
    },
  ]

  const LIVE_ITEMS = [
    {
      id: "live-cam-analyze",
      title: isAr
        ? "التحليل والكاميرا المباشرة · كرة الطائرة"
        : "Analyze & Live Cam · Volleyball Studio",
      category: "Live",
      sport: "Volleyball",
      desc: isAr
        ? "التقاط حي بمعدل 60 إطار/ثانية للقفز الهجومي وحائط الصد وتقييم الفيديو."
        : "60 FPS court camera capture, spike biomechanics & instant AI video review.",
    },
  ]

  const trimmedSearch = searchTerm.trim().toLowerCase()

  const filteredProfiles = profiles.filter((p) => {
    const matchesSearch =
      !trimmedSearch ||
      p.name.toLowerCase().includes(trimmedSearch) ||
      p.town.toLowerCase().includes(trimmedSearch) ||
      p.sport.toLowerCase().includes(trimmedSearch)
    const matchesRole = roleFilter === "All" || p.role === roleFilter
    const matchesSport = sportFilter === "All" || p.sport === sportFilter
    return matchesSearch && matchesRole && matchesSport
  })

  const filteredDashboards = DASHBOARD_ITEMS.filter((d) => {
    if (!trimmedSearch) return true
    return d.title.toLowerCase().includes(trimmedSearch) || d.desc.toLowerCase().includes(trimmedSearch)
  })

  const filteredLive = LIVE_ITEMS.filter((l) => {
    if (!trimmedSearch) return true
    return l.title.toLowerCase().includes(trimmedSearch) || l.desc.toLowerCase().includes(trimmedSearch)
  })

  const totalResults =
    (categoryFilter === "All" || categoryFilter === "Accounts" ? filteredProfiles.length : 0) +
    (categoryFilter === "All" || categoryFilter === "Dashboard" ? filteredDashboards.length : 0) +
    (categoryFilter === "All" || categoryFilter === "Live" ? filteredLive.length : 0)

  const handleSelectDashboardItem = (viewName: string, itemSport?: string) => {
    onClose()
    if (onNavigateView) {
      const safeSport = itemSport && isSportActive(itemSport) ? itemSport : ACTIVE_SPORT
      onNavigateView(viewName, { sport: safeSport })
    }
  }

  const handleSelectLiveStream = () => {
    onClose()
    if (onNavigateView) {
      onNavigateView("Analyze", { sport: ACTIVE_SPORT })
    } else if (onOpenLiveStream) {
      onOpenLiveStream()
    }
  }

  const localizeSport = (s: string) => (isAr ? SPORT_AR[s] || s : s.toUpperCase())
  const localizeRole = (r: string) => {
    if (!isAr) return r
    if (r === "Player") return "لاعب"
    if (r === "Club") return "نادي"
    if (r === "Scout") return "كشاف"
    return r
  }

  return (
    <>
      <div
        className="search-3d-backdrop"
        style={{ zIndex: 1199 }}
        onClick={onClose}
        data-testid="search-3d-backdrop"
      />

      <div
        ref={containerRef}
        className="search-3d-popover"
        style={{ zIndex: 1200 }}
        dir={isAr ? "rtl" : "ltr"}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={isAr ? "نافذة البحث والاستكشاف" : "Search Discovery Screen"}
        data-testid="search-3d-popover"
      >
        <div className="search-3d-pointer" />

        <div className="search-3d-header">
          <div>
            <div className="search-3d-eyebrow">
              <span className="search-3d-pulse-dot" />
              <span>{isAr ? "محرك الاستكشاف" : "DISCOVERY ENGINE"}</span>
              <span
                style={{
                  background: "rgba(212, 167, 56, 0.16)",
                  padding: "1px 6px",
                  borderRadius: "999px",
                  fontSize: "9px",
                  border: "1px solid rgba(212, 167, 56, 0.35)",
                }}
              >
                {isAr ? `${totalResults} نتيجة` : `${totalResults} FOUND`}
              </span>
            </div>
            <h3 className="search-3d-title">
              {isAr ? "استكشاف اللاعبين والأندية" : "FIND CLUBS & PLAYERS"}
            </h3>
          </div>

          <button
            type="button"
            className="search-3d-close-btn"
            onClick={onClose}
            aria-label={isAr ? "إغلاق نافذة البحث" : "Close search popover"}
            title={isAr ? "إغلاق" : "Close"}
          >
            <Icon name="close" size={14} />
          </button>
        </div>

        <div className="search-3d-input-wrap">
          <Icon name="search" size={15} />
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={
              isAr
                ? "ابحث بالاسم، النادي، الرياضة، أو المدينة..."
                : "Search by name, club, sport, or city..."
            }
            aria-label={isAr ? "حقل البحث السريع" : "Search discovery input"}
          />
          {searchTerm && (
            <button
              type="button"
              className="search-3d-clear-btn"
              onClick={() => {
                setSearchTerm("")
                inputRef.current?.focus()
              }}
            >
              {isAr ? "مسح" : "CLEAR"}
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-black/40 rounded-lg border border-white/10 mb-2 overflow-x-auto no-scrollbar">
          {(["All", "Accounts", "Dashboard", "Live"] as const).map((cat) => {
            const label = isAr
              ? cat === "All"
                ? "كل النتائج"
                : cat === "Accounts"
                  ? "الحسابات"
                  : cat === "Dashboard"
                    ? "الوحدات"
                    : "التحليل المباشر"
              : cat === "All"
                ? "ALL RESULTS"
                : cat.toUpperCase()
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded transition-all cursor-pointer whitespace-nowrap ${
                  categoryFilter === cat
                    ? "bg-amber-400 text-black shadow-sm"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>

        {(categoryFilter === "All" || categoryFilter === "Accounts") && (
          <div className="search-3d-filter-pills">
            {(["All", "Player", "Club", "Scout"] as const).map((r) => {
              const label = isAr
                ? r === "All"
                  ? "كل الأدوار"
                  : r === "Player"
                    ? "الرياضيون"
                    : r === "Club"
                      ? "الأندية"
                      : "الكشافون"
                : r === "All"
                  ? "ALL ROLES"
                  : r === "Player"
                    ? "ATHLETES"
                    : `${r.toUpperCase()}S`
              return (
                <button
                  key={r}
                  type="button"
                  className={`search-3d-pill ${roleFilter === r ? "active" : ""}`}
                  onClick={() => setRoleFilter(r)}
                >
                  {label}
                </button>
              )
            })}

            <select
              className="search-3d-select"
              value={sportFilter}
              onChange={(e) => setSportFilter(e.target.value)}
              aria-label={isAr ? "تصفية حسب الرياضة" : "Filter by sport"}
            >
              <option value="All">{isAr ? "كل الرياضات" : "ALL SPORTS"}</option>
              {sports.map((s) => (
                <option key={s} value={s} disabled={!isSportActive(s)}>
                  {isSportActive(s)
                    ? `${localizeSport(s)} (${isAr ? "نشط" : "ACTIVE"})`
                    : `${localizeSport(s)} — ${isAr ? "قريباً" : "COMING SOON"}`}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="search-3d-results-list max-h-[380px] overflow-y-auto no-scrollbar">
          {totalResults === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "24px 12px",
                color: "rgba(255, 255, 255, 0.55)",
                fontSize: "12px",
              }}
            >
              <div style={{ marginBottom: "6px", display: "flex", justifyContent: "center", color: "rgba(255, 255, 255, 0.65)" }}>
                <Icon name="search" size={22} />
              </div>
              <strong style={{ color: "rgba(255, 255, 255, 0.9)", display: "block" }}>
                {isAr ? "لا توجد ملفات مطابقة" : "NO PROFILES MATCH"}
              </strong>
              <small style={{ display: "block", marginBottom: 10 }}>
                {isAr
                  ? "جرّب البحث باسم أو نادٍ أو مدينة أخرى."
                  : "Try typing a different name, club, or sport filter."}
              </small>
              <button
                type="button"
                className="search-3d-pill active"
                onClick={() => {
                  setSearchTerm("")
                  setCategoryFilter("All")
                  setRoleFilter("All")
                  setSportFilter("All")
                }}
              >
                {isAr ? "إعادة ضبط الفلاتر" : "Reset Filters"}
              </button>
            </div>
          ) : (
            <>
              {(categoryFilter === "All" || categoryFilter === "Dashboard") &&
                filteredDashboards.length > 0 && (
                  <div className="mb-2">
                    <span className="text-[10px] font-mono text-amber-300 font-bold px-2 py-0.5 block tracking-wider">
                      {isAr ? "وحدات المنصة والتحليل:" : "DASHBOARD & TELEMETRY MODULES:"}
                    </span>
                    {filteredDashboards.map((dash) => (
                      <div
                        key={dash.id}
                        role="button"
                        tabIndex={0}
                        className="search-3d-row cursor-pointer"
                        onClick={() => handleSelectDashboardItem(dash.view, dash.sport)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault()
                            handleSelectDashboardItem(dash.view, dash.sport)
                          }
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                            <Icon name={dash.icon} size={15} />
                          </div>
                          <div className="search-3d-profile-info">
                            <div className="search-3d-name-row">
                              <strong className="search-3d-name">{dash.title}</strong>
                              <span className="search-3d-role-tag" style={{ background: "rgba(59, 130, 246, 0.16)", color: "#60a5fa" }}>
                                {isAr ? "وحدة" : "DASHBOARD"}
                              </span>
                            </div>
                            <div className="search-3d-meta">{dash.desc}</div>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="search-3d-view-btn"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleSelectDashboardItem(dash.view, dash.sport)
                          }}
                        >
                          {isAr ? "فتح" : "OPEN"} <Icon name="arrow" size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

              {(categoryFilter === "All" || categoryFilter === "Live") &&
                filteredLive.length > 0 && (
                  <div className="mb-2">
                    <span className="text-[10px] font-mono text-amber-300 font-bold px-2 py-0.5 block tracking-wider flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {isAr ? "استوديو التحليل والكاميرا المباشرة:" : "ANALYZE & LIVE CAM STUDIO:"}
                    </span>
                    {filteredLive.map((live) => (
                      <div
                        key={live.id}
                        role="button"
                        tabIndex={0}
                        className="search-3d-row cursor-pointer"
                        onClick={handleSelectLiveStream}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault()
                            handleSelectLiveStream()
                          }
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-300 font-bold flex items-center justify-center shrink-0 border border-amber-400/40">
                            <Icon name="video" size={15} />
                          </div>
                          <div className="search-3d-profile-info">
                            <div className="search-3d-name-row">
                              <strong className="search-3d-name">{live.title}</strong>
                              <span className="search-3d-role-tag" style={{ background: "rgba(34, 197, 94, 0.2)", color: "#22c55e" }}>
                                {isAr ? "متاح الآن" : "ACTIVE"}
                              </span>
                            </div>
                            <div className="search-3d-meta">{live.desc}</div>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="search-3d-view-btn"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleSelectLiveStream()
                          }}
                        >
                          {isAr ? "ابدأ التحليل" : "ANALYZE"} <Icon name="play" size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

              {(categoryFilter === "All" || categoryFilter === "Accounts") &&
                filteredProfiles.length > 0 && (
                  <div>
                    <span className="text-[10px] font-mono text-amber-300 font-bold px-2 py-0.5 block tracking-wider">
                      {isAr ? "حسابات الرياضيين والأندية والكشافين:" : "ATHLETE, CLUB & SCOUT ACCOUNTS:"}
                    </span>
                    {filteredProfiles.map((p) => (
                      <div
                        key={p.id}
                        role="button"
                        tabIndex={0}
                        className="search-3d-row"
                        onClick={() => {
                          onClose()
                          onSelectProfile(p)
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault()
                            onClose()
                            onSelectProfile(p)
                          }
                        }}
                        data-testid={`search-result-${p.id}`}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                          <img src={p.image} alt={p.name} className="search-3d-avatar" />
                          <div className="search-3d-profile-info">
                            <div className="search-3d-name-row">
                              <strong className="search-3d-name">{p.name}</strong>
                              <span className="search-3d-role-tag">{localizeRole(p.role)}</span>
                            </div>
                            <div className="search-3d-meta">
                              {isAr ? SPORT_AR[p.sport] || p.sport : p.sport} · {p.town}, {p.country} ·{" "}
                              {isAr ? `التقييم ${p.score}/100` : `Rating ${p.score}/100`}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            className="search-3d-view-btn"
                            onClick={(e) => {
                              e.stopPropagation()
                              onClose()
                              onSelectProfile(p)
                            }}
                          >
                            {isAr ? "الملف" : "PROFILE"} <Icon name="arrow" size={10} />
                          </button>
                          {onNavigateView && (
                            <button
                              type="button"
                              className="px-2 py-1 rounded bg-amber-400 text-black text-[10px] font-black uppercase tracking-wider hover:bg-amber-300 transition-all cursor-pointer"
                              title={`View ${p.name}'s biometric dashboard`}
                              aria-label={`View ${p.name}'s biometric dashboard`}
                              onClick={(e) => {
                                e.stopPropagation()
                                onClose()
                                onNavigateView("Dashboard", {
                                  athlete: p,
                                  sport: isSportActive(p.sport) ? p.sport : ACTIVE_SPORT,
                                })
                              }}
                            >
                              {isAr ? "الأداء" : "DASHBOARD"}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
            </>
          )}
        </div>
      </div>
    </>
  )
}

export default Search3DPopover

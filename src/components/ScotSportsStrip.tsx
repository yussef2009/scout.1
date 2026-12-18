import { useState } from "react"
import { Icon, SportSvgIcon, SPORT_ICONS } from "../App"
import { getComingSoonNotice, getSportName } from "../config/i18n"
import { getSportStatusLabel, isSportActive } from "../config/sports"

export interface ScotSportsStripProps {
  sport: string
  sports: string[]
  lang: "en" | "ar"
  notice: string
  onSelectActive: (sport: string) => void
  onComingSoon: (sport: string) => void
}

export function ScotSportsStrip({
  sport,
  sports,
  lang,
  notice,
  onSelectActive,
  onComingSoon,
}: ScotSportsStripProps) {
  const [showSportsMenu, setShowSportsMenu] = useState(false)
  const [hoveredSport, setHoveredSport] = useState<string | null>(null)
  const isAr = lang === "ar"

  return (
    <section
      className="sport-strip"
      aria-label={isAr ? "محدد رياضات سكوت" : "Scot sports selector"}
    >
      <button
        type="button"
        className={`sport-strip-trigger ${showSportsMenu ? "open" : ""}`}
        onClick={() => setShowSportsMenu((prev) => !prev)}
        aria-expanded={showSportsMenu}
        title={
          isAr
            ? "اضغط لاختيار الرياضة في لوحة التحكم"
            : "Click to select sports for the dashboard"
        }
        data-testid="sport-strip-trigger"
      >
        <span className="sport-strip-title">
          {isAr ? "رياضات سكوت" : "Scot sports"}
        </span>
        <span className="sport-active-pill">
          <span className="sport-active-dot" />
          <span
            style={{
              marginInlineEnd: 4,
              display: "inline-flex",
              alignItems: "center",
            }}
          >
            <SportSvgIcon sport={sport} size={13} />
          </span>
          {getSportName(sport, lang)}
        </span>
        <span className={`sport-chevron ${showSportsMenu ? "open" : ""}`}>
          <Icon name="chevron" size={13} />
        </span>
      </button>

      {showSportsMenu && (
        <div
          className={`sport-strip-list ${hoveredSport ? "has-hover" : ""}`}
          role="tablist"
          onMouseLeave={() => setHoveredSport(null)}
          data-testid="sport-strip-list"
        >
          {sports.map((item) => {
            const isAvailable = isSportActive(item)
            const isHovered = hoveredSport === item
            const isBlurred = Boolean(hoveredSport && hoveredSport !== item)
            const isActive = sport === item && isAvailable
            const sportIcon = SPORT_ICONS[item] || "SPT"
            const localizedSport = getSportName(item, lang)

            return (
              <button
                key={item}
                type="button"
                className={`sport-strip-item ${isActive ? "active" : ""} ${!isAvailable ? "coming-soon" : ""} ${isHovered ? "hovered" : ""} ${isBlurred ? "blurred" : ""}`}
                onClick={() => {
                  if (isAvailable) {
                    onSelectActive(item)
                  } else {
                    onComingSoon(item)
                  }
                }}
                onMouseEnter={() => setHoveredSport(item)}
                onFocus={() => setHoveredSport(item)}
                onBlur={() => setHoveredSport(null)}
                role="tab"
                aria-selected={isActive}
                aria-disabled={!isAvailable || undefined}
                aria-label={localizedSport}
                title={
                  isAvailable
                    ? `${localizedSport} — ${getSportStatusLabel(item, lang)}`
                    : getComingSoonNotice(item, lang)
                }
                data-testid={`sport-item-${item.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
              >
                <span
                  className="sport-item-icon"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <SportSvgIcon sport={item} size={15} />
                  <span className="sr-only">{sportIcon}</span>
                </span>
                <span className="sport-item-name">{localizedSport}</span>
                <span className="sport-coming-soon-badge">
                  {getSportStatusLabel(item, lang)}
                </span>
                {isActive && <span className="sport-item-active-dot" />}
              </button>
            )
          })}
        </div>
      )}
      {notice && (
        <span className="sport-strip-notice" role="status">
          {notice}
        </span>
      )}
    </section>
  )
}

export default ScotSportsStrip

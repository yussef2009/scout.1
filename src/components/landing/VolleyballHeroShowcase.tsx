import { useEffect, useState } from "react"
import { usePrefersReducedMotion } from "../../hooks/useScrollMotion"
import { LandingIcon } from "./LandingIcons"
import { HERO_SAMPLE_RALLIES } from "./landingData"

export interface VolleyballHeroShowcaseProps {
  lang: "en" | "ar"
  demoPlaying?: boolean
  onToggleDemo?: () => void
}

interface TrackedPlayerBox {
  id: string
  label: string
  x: number
  y: number
  w: number
  h: number
  labelW: number
  roleColor: string
}

const TRACKED_PLAYERS: readonly TrackedPlayerBox[] = [
  { id: "s-7", label: "#7 Setter", x: 64, y: 120, w: 68, h: 108, labelW: 72, roleColor: "#d4af37" },
  { id: "l-3", label: "#3 Libero", x: 58, y: 242, w: 66, h: 86, labelW: 70, roleColor: "#ebd07a" },
  { id: "oh-12", label: "#12 Outside Hitter", x: 184, y: 146, w: 86, h: 162, labelW: 118, roleColor: "#ffd700" },
  { id: "mb-5", label: "#5 Middle Blocker", x: 292, y: 116, w: 64, h: 132, labelW: 114, roleColor: "#d4af37" },
  { id: "op-9", label: "#9 Opposite", x: 382, y: 156, w: 66, h: 132, labelW: 86, roleColor: "#ebd07a" },
]

export function VolleyballHeroShowcase({
  lang,
  demoPlaying,
  onToggleDemo,
}: VolleyballHeroShowcaseProps) {
  const isAr = lang === "ar"
  const reducedMotion = usePrefersReducedMotion()
  const [rallyIndex, setRallyIndex] = useState(0)
  const [trackingOn, setTrackingOn] = useState(true)
  const [internalPlaying, setInternalPlaying] = useState(false)

  const isPlaying = demoPlaying !== undefined ? demoPlaying : internalPlaying
  const togglePlay = () => {
    if (onToggleDemo) {
      onToggleDemo()
    } else {
      setInternalPlaying((prev) => !prev)
    }
  }

  useEffect(() => {
    if (!isPlaying || reducedMotion) return
    const timer = window.setInterval(() => {
      setRallyIndex((prev) => (prev + 1) % HERO_SAMPLE_RALLIES.length)
    }, 2800)
    return () => window.clearInterval(timer)
  }, [isPlaying, reducedMotion])

  const rally = HERO_SAMPLE_RALLIES[rallyIndex] ?? HERO_SAMPLE_RALLIES[0]

  return (
    <div
      className={`scot-showcase-v2${isPlaying ? " is-playing" : ""}`}
      data-testid="volleyball-hero-showcase"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="scot-showcase-v2-stage">
        {/* Top Overlay HUD */}
        <div className="scot-showcase-v2-top-hud">
          <span className="scot-showcase-live-pill">
            <span className="scot-showcase-live-dot" aria-hidden="true" />
            <span>
              {isAr ? "معاينة تحليل ذكي" : "SAMPLE AI ANALYSIS"}
            </span>
          </span>

          <label className="scot-showcase-rally-select-wrap">
            <span className="sr-only">
              {isAr ? "اختر نقطة للمعاينة" : "Select sample rally"}
            </span>
            <select
              className="scot-showcase-rally-select"
              value={rally.id}
              onChange={(e) => {
                const idx = HERO_SAMPLE_RALLIES.findIndex((r) => r.id === e.target.value)
                if (idx >= 0) setRallyIndex(idx)
              }}
              aria-label={isAr ? "اختر نقطة للمعاينة" : "Select sample rally"}
            >
              {HERO_SAMPLE_RALLIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {isAr ? item.labelAr : item.labelEn}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Perspective Arena SVG with Bounding Boxes & Dotted Gold Ball Arc */}
        <div className="scot-showcase-v2-canvas" dir="ltr">
          <svg
            className="scot-showcase-v2-svg"
            viewBox="0 0 560 350"
            role="img"
            aria-label={
              isAr
                ? "معاينة ملعب كرة طائرة مع تتبع اللاعبين ومسار الكرة"
                : "Sample volleyball match frame showing player tracking boxes and gold ball trajectory arc"
            }
          >
            <defs>
              <linearGradient id="arenaBgGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#080a10" />
                <stop offset="46%" stopColor="#131318" />
                <stop offset="100%" stopColor="#0b0c10" />
              </linearGradient>
              <linearGradient id="courtFloorGrad" x1="0" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stopColor="#9f4e2b" stopOpacity="0.92" />
                <stop offset="55%" stopColor="#b85c34" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#7a371c" stopOpacity="0.92" />
              </linearGradient>
              <linearGradient id="apronGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#17171c" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#0a0a0c" stopOpacity="0.98" />
              </linearGradient>
              <radialGradient id="arenaSpotlight" cx="52%" cy="18%" r="60%">
                <stop offset="0%" stopColor="rgba(255, 215, 0, 0.22)" />
                <stop offset="55%" stopColor="rgba(212, 175, 55, 0.06)" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
              <linearGradient id="ballArcGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(212, 175, 55, 0.25)" />
                <stop offset="50%" stopColor="#ffd700" />
                <stop offset="100%" stopColor="rgba(243, 229, 171, 0.55)" />
              </linearGradient>
              <filter id="goldGlowSoft" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Dark arena background + crowd rows */}
            <rect width="560" height="350" fill="url(#arenaBgGrad)" />
            <ellipse cx="290" cy="40" rx="280" ry="120" fill="url(#arenaSpotlight)" />

            {/* Subtle stadium tier lines */}
            <g stroke="rgba(255,255,255,0.06)" strokeWidth="1">
              <line x1="0" y1="68" x2="560" y2="68" />
              <line x1="0" y1="88" x2="560" y2="88" />
              <line x1="0" y1="110" x2="560" y2="110" />
              <line x1="0" y1="132" x2="560" y2="132" />
            </g>

            {/* Overhead arena lights */}
            <g fill="rgba(255, 240, 190, 0.22)">
              <rect x="78" y="18" width="28" height="4" rx="2" />
              <rect x="194" y="14" width="32" height="4" rx="2" />
              <rect x="336" y="14" width="32" height="4" rx="2" />
              <rect x="454" y="18" width="28" height="4" rx="2" />
            </g>

            {/* Court blue apron perspective */}
            <polygon points="0,162 560,162 560,350 0,350" fill="url(#apronGrad)" />

            {/* Terracotta indoor volleyball court */}
            <polygon
              points="76,174 484,174 552,336 8,336"
              fill="url(#courtFloorGrad)"
              stroke="rgba(255, 255, 255, 0.8)"
              strokeWidth="2"
            />

            {/* Attack line (3m) and center line */}
            <line x1="48" y1="238" x2="512" y2="238" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" />
            <line x1="28" y1="286" x2="532" y2="286" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
            <line x1="280" y1="174" x2="280" y2="336" stroke="rgba(255,255,255,0.22)" strokeWidth="1" strokeDasharray="5 5" />

            {/* Center Net & Poles */}
            <g>
              <line x1="120" y1="96" x2="120" y2="210" stroke="#9ca3af" strokeWidth="4" />
              <line x1="440" y1="96" x2="440" y2="210" stroke="#9ca3af" strokeWidth="4" />
              <rect
                x="120"
                y="108"
                width="320"
                height="54"
                fill="rgba(255,255,255,0.06)"
                stroke="rgba(255,255,255,0.48)"
                strokeWidth="1.5"
              />
              {/* Net top white tape */}
              <line x1="120" y1="108" x2="440" y2="108" stroke="#f8fafc" strokeWidth="3.5" />
              {/* Net mesh lines */}
              <g stroke="rgba(255,255,255,0.16)" strokeWidth="0.8">
                <line x1="120" y1="122" x2="440" y2="122" />
                <line x1="120" y1="136" x2="440" y2="136" />
                <line x1="120" y1="150" x2="440" y2="150" />
                {Array.from({ length: 15 }, (_, i) => {
                  const nx = 140 + i * 20
                  return <line key={nx} x1={nx} y1="108" x2={nx} y2="162" />
                })}
              </g>
              {/* Antennae */}
              <line x1="142" y1="90" x2="142" y2="162" stroke="#d4af37" strokeWidth="2" />
              <line x1="418" y1="90" x2="418" y2="162" stroke="#d4af37" strokeWidth="2" />
            </g>

            {/* Stylized Athlete Silhouettes inside the court */}
            <g opacity="0.9">
              {/* #7 Setter (far left) */}
              <g transform="translate(98, 178)">
                <circle cx="0" cy="-34" r="9" fill="#e5e7eb" />
                <path d="M-12,-22 L12,-22 L15,12 L-15,12 Z" fill="#f8fafc" />
                <path d="M-10,12 L-14,42 M10,12 L14,42" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
                <path d="M-12,-18 L-24,-2 M12,-18 L24,-10" stroke="#e5e7eb" strokeWidth="5" strokeLinecap="round" />
              </g>

              {/* #3 Libero (back left) */}
              <g transform="translate(91, 286)">
                <circle cx="0" cy="-28" r="8" fill="#cbd5e1" />
                <path d="M-10,-18 L10,-18 L12,10 L-12,10 Z" fill="#1e3a5f" />
                <path d="M-8,10 L-12,34 M8,10 L12,34" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />
              </g>

              {/* #12 Outside Hitter (mid jump attack) */}
              <g transform="translate(226, 224)">
                <circle cx="0" cy="-54" r="11" fill="#fde68a" />
                <path d="M-16,-40 L16,-40 L18,6 L-18,6 Z" fill="#f8fafc" />
                <text x="0" y="-12" textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="800" fontFamily="Space Grotesk, sans-serif">
                  12
                </text>
                <path d="M-16,-36 L-28,-66 M16,-36 L26,-16" stroke="#fde68a" strokeWidth="6" strokeLinecap="round" />
                <path d="M-10,6 L-20,52 L-6,68 M10,6 L14,48 L28,62" stroke="#0f172a" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
              </g>

              {/* #5 Middle Blocker (at net) */}
              <g transform="translate(324, 184)">
                <circle cx="0" cy="-42" r="9.5" fill="#e2e8f0" />
                <path d="M-13,-30 L13,-30 L14,8 L-14,8 Z" fill="#1e293b" />
                <path d="M-10,-28 L-14,-62 M10,-28 L14,-62" stroke="#e2e8f0" strokeWidth="5.5" strokeLinecap="round" />
                <path d="M-8,8 L-12,48 M8,8 L12,48" stroke="#0f172a" strokeWidth="8" strokeLinecap="round" />
              </g>

              {/* #9 Opposite (right) */}
              <g transform="translate(415, 222)">
                <circle cx="0" cy="-42" r="9.5" fill="#fde68a" />
                <path d="M-13,-30 L13,-30 L15,10 L-15,10 Z" fill="#334155" />
                <text x="0" y="-6" textAnchor="middle" fill="#ffd700" fontSize="11" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
                  9
                </text>
                <path d="M-8,10 L-14,50 M8,10 L14,50" stroke="#0f172a" strokeWidth="8" strokeLinecap="round" />
              </g>
            </g>

            {/* Glowing Dotted Gold Ball Trajectory Arc */}
            <g filter="url(#goldGlowSoft)">
              <path
                d={`M 118 168 Q ${rally.ballApexX - 60} ${rally.ballApexY} ${rally.ballApexX} ${rally.ballApexY + 12} Q ${rally.ballApexX + 70} ${rally.ballApexY + 8} ${rally.ballEndX} ${rally.ballEndY}`}
                fill="none"
                stroke="url(#ballArcGrad)"
                strokeWidth="3"
                strokeDasharray="4 7"
                strokeLinecap="round"
                className={isPlaying && !reducedMotion ? "scot-ball-arc-animated" : undefined}
              />
              {/* Secondary faint scatter trail */}
              <path
                d={`M 118 168 Q ${rally.ballApexX - 60} ${rally.ballApexY + 14} ${rally.ballApexX} ${rally.ballApexY + 24}`}
                fill="none"
                stroke="rgba(255, 215, 0, 0.25)"
                strokeWidth="1.5"
                strokeDasharray="2 6"
              />
              {/* Volleyball icon at apex */}
              <g transform={`translate(${rally.ballApexX}, ${rally.ballApexY + 12})`}>
                <circle r="11" fill="#f8fafc" stroke="#d4af37" strokeWidth="2" />
                <path d="M-9,-4 Q0,2 9,-4 M-7,6 Q0,0 7,6 M0,-11 Q5,0 0,11" fill="none" stroke="#1e293b" strokeWidth="1.3" />
              </g>
            </g>

            {/* Computer Vision Player Bounding Boxes */}
            {trackingOn && (
              <g className="scot-showcase-boxes">
                {TRACKED_PLAYERS.map((p) => {
                  const isActive = p.id === rally.activePlayerId
                  const strokeCol = isActive ? "#ffd700" : "rgba(212, 175, 55, 0.72)"
                  const tick = 10
                  return (
                    <g key={p.id} opacity={isActive ? 1 : 0.86}>
                      <rect
                        x={p.x}
                        y={p.y}
                        width={p.w}
                        height={p.h}
                        rx="3"
                        fill={isActive ? "rgba(255, 215, 0, 0.08)" : "rgba(212, 175, 55, 0.025)"}
                        stroke={strokeCol}
                        strokeWidth={isActive ? "1.8" : "1.2"}
                      />
                      {/* Corner bracket accents */}
                      <path
                        d={`M${p.x},${p.y + tick} V${p.y} H${p.x + tick} M${p.x + p.w - tick},${p.y} H${p.x + p.w} V${p.y + tick} M${p.x},${p.y + p.h - tick} V${p.y + p.h} H${p.x + tick} M${p.x + p.w - tick},${p.y + p.h} H${p.x + p.w} V${p.y + p.h - tick}`}
                        fill="none"
                        stroke="#ffd700"
                        strokeWidth={isActive ? "2.4" : "1.8"}
                      />
                      {/* Label Tag */}
                      <rect
                        x={p.x}
                        y={p.y - 21}
                        width={p.labelW}
                        height="18"
                        rx="4"
                        fill="rgba(10, 10, 12, 0.9)"
                        stroke={strokeCol}
                        strokeWidth="1"
                      />
                      <text
                        x={p.x + 8}
                        y={p.y - 9}
                        fill={isActive ? "#ffd700" : "#f3e5ab"}
                        fontSize="10"
                        fontWeight="600"
                        fontFamily="Space Grotesk, Inter, sans-serif"
                      >
                        {p.label}
                      </text>
                    </g>
                  )
                })}
              </g>
            )}
          </svg>
        </div>

        {/* Right Floating Telemetry Stat Chips (dock cleanly below on mobile) */}
        <div className="scot-showcase-v2-chips" aria-label={isAr ? "إحصائيات العينة" : "Sample rally telemetry"}>
          <div className="scot-showcase-chip">
            <span className="scot-showcase-chip-icon">
              <LandingIcon name="vertical" size={16} />
            </span>
            <div className="scot-showcase-chip-body">
              <span className="scot-showcase-chip-kicker">
                {isAr ? "ارتفاع القفز" : "JUMP HEIGHT"}
              </span>
              <div className="scot-showcase-chip-val-row" dir="ltr">
                <strong>
                  {rally.jumpCm} <small>{isAr ? "سم" : "cm"}</small>
                </strong>
                <span className="scot-chip-delta">▲ {rally.jumpDelta}</span>
              </div>
            </div>
          </div>

          <div className="scot-showcase-chip">
            <span className="scot-showcase-chip-icon">
              <LandingIcon name="gauge" size={16} />
            </span>
            <div className="scot-showcase-chip-body">
              <span className="scot-showcase-chip-kicker">
                {isAr ? rally.secondaryLabelAr : rally.secondaryLabelEn}
              </span>
              <div className="scot-showcase-chip-val-row" dir="ltr">
                <strong>
                  {rally.secondaryValue}{" "}
                  <small>{isAr ? rally.secondaryUnitAr : rally.secondaryUnitEn}</small>
                </strong>
                <span className="scot-chip-delta">▲ {rally.secondaryDelta}</span>
              </div>
            </div>
          </div>

          <div className="scot-showcase-chip">
            <span className="scot-showcase-chip-icon">
              <LandingIcon name="star" size={16} />
            </span>
            <div className="scot-showcase-chip-body">
              <span className="scot-showcase-chip-kicker">
                {isAr ? "تقييم اللمسة" : "CONTACT RATING"}
              </span>
              <div className="scot-showcase-chip-val-row" dir="ltr">
                <strong>{rally.contactRating}</strong>
                <span className="scot-chip-segments" aria-hidden="true">
                  {Array.from({ length: 5 }, (_, i) => (
                    <i key={i} className={i < rally.contactSegments ? "filled" : ""} />
                  ))}
                </span>
                <small className="scot-chip-denom">/ 10</small>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Interactive Playback & Tracking Control Bar */}
        <div className="scot-showcase-v2-controls" dir="ltr">
          <button
            type="button"
            className="scot-showcase-play-btn"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause sample preview" : "Play sample preview"}
          >
            <LandingIcon name={isPlaying ? "pause" : "play"} size={12} />
          </button>

          <div className="scot-showcase-timeline">
            <div className="scot-showcase-timeline-track">
              <div
                className="scot-showcase-timeline-fill"
                style={{ width: `${rally.progressPct}%` }}
              />
              <span
                className="scot-showcase-timeline-thumb"
                style={{ left: `${rally.progressPct}%` }}
              />
            </div>
          </div>

          <span className="scot-showcase-time">
            {rally.timeLabel} / {rally.durationLabel}
          </span>

          <button
            type="button"
            className={`scot-showcase-track-toggle${trackingOn ? " is-on" : ""}`}
            aria-pressed={trackingOn}
            onClick={() => setTrackingOn((prev) => !prev)}
          >
            <span className="scot-showcase-live-dot" aria-hidden="true" />
            <span>
              {trackingOn
                ? isAr
                  ? "التتبع مفعّل"
                  : "AI TRACKING ON"
                : isAr
                  ? "التتبع متوقف"
                  : "TRACKING OFF"}
            </span>
          </button>

          <button
            type="button"
            className="scot-showcase-util-btn"
            onClick={() => setRallyIndex((prev) => (prev + 1) % HERO_SAMPLE_RALLIES.length)}
            aria-label={isAr ? "النقطة التالية" : "Next sample rally"}
            title={isAr ? "النقطة التالية" : "Next sample rally"}
          >
            <LandingIcon name="maximize" size={13} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default VolleyballHeroShowcase

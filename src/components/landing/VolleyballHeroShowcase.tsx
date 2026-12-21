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
}

const TRACKED_PLAYERS: readonly TrackedPlayerBox[] = [
  { id: "s-7", label: "#7 Setter", x: 162, y: 158, w: 66, h: 122, labelW: 68 },
  { id: "s-7b", label: "#7 Setter", x: 52, y: 128, w: 66, h: 100, labelW: 68 },
  { id: "l-3", label: "#3 Libero", x: 46, y: 248, w: 68, h: 92, labelW: 68 },
  { id: "oh-12", label: "#12 Outside Hitter", x: 222, y: 128, w: 86, h: 170, labelW: 118 },
  { id: "mb-5", label: "#5 Middle Blocker", x: 332, y: 116, w: 72, h: 138, labelW: 114 },
  { id: "op-9", label: "#9 Opposite", x: 404, y: 166, w: 74, h: 148, labelW: 84 },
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
          <span
            className="scot-showcase-live-pill"
            title={isAr ? "معاينة تفاعلية تجريبية" : "Interactive sample preview"}
          >
            <span className="scot-showcase-live-dot" aria-hidden="true" />
            <span>{isAr ? "تحليل ذكي مباشر • عينة" : "LIVE AI ANALYSIS · SAMPLE"}</span>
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

        {/* Rich Indoor Volleyball Arena SVG with Blue Apron, Terracotta Court, Tracking & Gold Ball Arc */}
        <div className="scot-showcase-v2-canvas" dir="ltr">
          <svg
            className="scot-showcase-v2-svg"
            viewBox="0 0 600 365"
            role="img"
            aria-label={
              isAr
                ? "معاينة ملعب كرة طائرة مع تتبع اللاعبين ومسار الكرة الذهبي"
                : "Interactive volleyball match analysis frame showing player tracking boxes and gold dotted ball arc"
            }
          >
            <defs>
              <linearGradient id="arenaUpperBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#040405" />
                <stop offset="55%" stopColor="#0A0A0B" />
                <stop offset="100%" stopColor="#070708" />
              </linearGradient>
              <linearGradient id="blueApronGrad" x1="0" y1="0" x2="0.2" y2="1">
                <stop offset="0%" stopColor="#121417" />
                <stop offset="55%" stopColor="#0B0C0E" />
                <stop offset="100%" stopColor="#060607" />
              </linearGradient>
              <linearGradient id="terracottaCourtGrad" x1="0.1" y1="0" x2="0.85" y2="1">
                <stop offset="0%" stopColor="#4F3124" />
                <stop offset="50%" stopColor="#3B241A" />
                <stop offset="100%" stopColor="#261710" />
              </linearGradient>
              <radialGradient id="courtVignette" cx="48%" cy="62%" r="60%">
                <stop offset="0%" stopColor="rgba(212, 175, 55, 0.06)" />
                <stop offset="55%" stopColor="rgba(6, 6, 8, 0.36)" />
                <stop offset="100%" stopColor="rgba(4, 4, 5, 0.78)" />
              </radialGradient>
              <radialGradient id="volumetricSpot" cx="50%" cy="6%" r="65%">
                <stop offset="0%" stopColor="rgba(242, 215, 133, 0.24)" />
                <stop offset="45%" stopColor="rgba(223, 184, 75, 0.06)" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
              <radialGradient id="crowdWarmGlow" cx="25%" cy="35%" r="35%">
                <stop offset="0%" stopColor="rgba(212, 175, 55, 0.1)" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
              <linearGradient id="ballArcGradV2" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(223, 184, 75, 0.2)" />
                <stop offset="50%" stopColor="#F5DD90" />
                <stop offset="100%" stopColor="rgba(223, 184, 75, 0.4)" />
              </linearGradient>
              <filter id="goldHaloSoft" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Arena crowd backdrop */}
            <rect width="600" height="365" fill="url(#arenaUpperBg)" />
            <ellipse cx="300" cy="24" rx="310" ry="130" fill="url(#volumetricSpot)" />
            <ellipse cx="140" cy="110" rx="180" ry="80" fill="url(#crowdWarmGlow)" />

            {/* Subtle stadium tier lines & boards */}
            <g stroke="rgba(255,255,255,0.06)" strokeWidth="1">
              <line x1="0" y1="54" x2="600" y2="54" />
              <line x1="0" y1="74" x2="600" y2="74" />
              <line x1="0" y1="96" x2="600" y2="96" />
              <line x1="0" y1="120" x2="600" y2="120" />
              <line x1="0" y1="142" x2="600" y2="142" />
            </g>

            {/* Crowd bokeh dots */}
            <g fill="rgba(255,255,255,0.12)">
              <circle cx="48" cy="64" r="2" />
              <circle cx="88" cy="84" r="1.6" />
              <circle cx="144" cy="62" r="2" />
              <circle cx="204" cy="82" r="1.5" />
              <circle cx="276" cy="58" r="1.8" />
              <circle cx="384" cy="66" r="1.8" />
              <circle cx="468" cy="84" r="1.6" />
              <circle cx="524" cy="60" r="2" />
              <circle cx="556" cy="88" r="1.5" />
            </g>

            {/* Overhead stadium light bars */}
            <g fill="rgba(255, 244, 210, 0.35)">
              <rect x="66" y="16" width="32" height="4" rx="2" />
              <rect x="192" y="12" width="38" height="4" rx="2" />
              <rect x="370" y="12" width="38" height="4" rx="2" />
              <rect x="502" y="16" width="32" height="4" rx="2" />
            </g>

            {/* Court sidelines banner wall */}
            <rect x="0" y="148" width="600" height="22" fill="#0B0B0C" stroke="rgba(255,255,255,0.06)" />
            <g fill="rgba(242,215,133,0.1)">
              <rect x="18" y="153" width="64" height="10" rx="2" />
              <rect x="116" y="153" width="84" height="10" rx="2" />
              <rect x="412" y="153" width="76" height="10" rx="2" />
              <rect x="514" y="153" width="68" height="10" rx="2" />
            </g>

            {/* Dark Obsidian Court Apron */}
            <polygon points="0,170 600,170 600,365 0,365" fill="url(#blueApronGrad)" />

            {/* Subtle court reflections */}
            <polygon points="40,170 560,170 590,365 10,365" fill="rgba(212,175,55,0.025)" />

            {/* Muted Dark Walnut-Terracotta Indoor Court (recedes under gold tracking) */}
            <polygon
              points="82,184 518,184 584,352 16,352"
              fill="url(#terracottaCourtGrad)"
              stroke="rgba(248, 250, 252, 0.72)"
              strokeWidth="2"
            />
            <polygon
              points="82,184 518,184 584,352 16,352"
              fill="url(#courtVignette)"
            />

            {/* Crisp white 3m attack lines & center line */}
            <line x1="50" y1="248" x2="550" y2="248" stroke="rgba(255,255,255,0.72)" strokeWidth="1.8" />
            <line x1="30" y1="298" x2="570" y2="298" stroke="rgba(255,255,255,0.52)" strokeWidth="1.4" />
            <line x1="300" y1="184" x2="300" y2="352" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" strokeDasharray="6 6" />

            {/* Volumetric Net & Poles */}
            <g>
              <line x1="126" y1="92" x2="126" y2="218" stroke="#A6B0C2" strokeWidth="4.5" />
              <line x1="474" y1="92" x2="474" y2="218" stroke="#A6B0C2" strokeWidth="4.5" />
              <rect
                x="126"
                y="108"
                width="348"
                height="58"
                fill="rgba(255,255,255,0.07)"
                stroke="rgba(255,255,255,0.52)"
                strokeWidth="1.4"
              />
              <line x1="126" y1="108" x2="474" y2="108" stroke="#FFFFFF" strokeWidth="4" />
              <g stroke="rgba(255,255,255,0.18)" strokeWidth="0.9">
                <line x1="126" y1="122" x2="474" y2="122" />
                <line x1="126" y1="136" x2="474" y2="136" />
                <line x1="126" y1="150" x2="474" y2="150" />
                {Array.from({ length: 17 }, (_, i) => {
                  const nx = 144 + i * 20
                  return <line key={nx} x1={nx} y1="108" x2={nx} y2="166" />
                })}
              </g>
              <line x1="146" y1="88" x2="146" y2="166" stroke="#DFB84B" strokeWidth="2.2" />
              <line x1="454" y1="88" x2="454" y2="166" stroke="#DFB84B" strokeWidth="2.2" />
            </g>

            {/* Court contact shadows */}
            <g fill="rgba(10,16,30,0.34)">
              <ellipse cx="86" cy="232" rx="22" ry="6" />
              <ellipse cx="82" cy="336" rx="24" ry="7" />
              <ellipse cx="264" cy="330" rx="28" ry="8" />
              <ellipse cx="368" cy="260" rx="24" ry="6" />
              <ellipse cx="440" cy="316" rx="24" ry="7" />
            </g>

            {/* Player Silhouettes (Realistic dynamic volleyball poses) */}
            <g>
              {/* Back-left defender #7 */}
              <g transform="translate(86, 184)">
                <circle cx="0" cy="-34" r="9" fill="#E5E7EB" />
                <path d="M-12,-22 L12,-22 L15,12 L-15,12 Z" fill="#F8FAFC" />
                <path d="M-10,12 L-14,42 M10,12 L14,42" stroke="#1E293B" strokeWidth="8.5" strokeLinecap="round" />
                <path d="M-12,-18 L-24,-2 M12,-18 L24,-10" stroke="#E5E7EB" strokeWidth="5" strokeLinecap="round" />
              </g>

              {/* Back-left libero #3 */}
              <g transform="translate(80, 296)">
                <circle cx="0" cy="-28" r="8.5" fill="#CBD5E1" />
                <path d="M-11,-18 L11,-18 L13,12 L-13,12 Z" fill="#1C1914" />
                <path d="M-9,12 L-13,38 M9,12 L13,38" stroke="#0C0C0D" strokeWidth="7.5" strokeLinecap="round" />
              </g>

              {/* Mid setter #7 */}
              <g transform="translate(194, 224)">
                <circle cx="0" cy="-38" r="9.5" fill="#FDE68A" />
                <path d="M-13,-26 L13,-26 L15,12 L-15,12 Z" fill="#2A2620" />
                <path d="M-12,-22 L-18,-54 M12,-22 L18,-52" stroke="#FDE68A" strokeWidth="5.5" strokeLinecap="round" />
                <path d="M-9,12 L-14,48 M9,12 L14,48" stroke="#0C0C0D" strokeWidth="8.5" strokeLinecap="round" />
              </g>

              {/* Hero Outside Hitter #12 jumping at center */}
              <g transform="translate(264, 214)">
                <circle cx="0" cy="-54" r="11.5" fill="#FDE68A" />
                <path d="M-17,-40 L17,-40 L20,8 L-18,8 Z" fill="#FFFFFF" />
                <text
                  x="0"
                  y="-10"
                  textAnchor="middle"
                  fill="#0A0A0B"
                  fontSize="15"
                  fontWeight="800"
                  fontFamily="Space Grotesk, sans-serif"
                >
                  12
                </text>
                <path d="M-16,-36 L-30,-68 M16,-36 L28,-16" stroke="#FDE68A" strokeWidth="6.5" strokeLinecap="round" />
                <path d="M-10,8 L-22,56 L-8,72 M10,8 L16,52 L32,68" stroke="#18181A" strokeWidth="9.5" strokeLinecap="round" strokeLinejoin="round" />
              </g>

              {/* Middle Blocker #5 at net */}
              <g transform="translate(366, 186)">
                <circle cx="0" cy="-44" r="10" fill="#E2E8F0" />
                <path d="M-14,-32 L14,-32 L15,10 L-15,10 Z" fill="#23201B" />
                <path d="M-10,-28 L-16,-66 M10,-28 L16,-66" stroke="#E2E8F0" strokeWidth="6" strokeLinecap="round" />
                <path d="M-9,10 L-13,54 M9,10 L13,54" stroke="#0C0C0D" strokeWidth="8.5" strokeLinecap="round" />
              </g>

              {/* Opposite #9 on right */}
              <g transform="translate(440, 240)">
                <circle cx="0" cy="-42" r="9.5" fill="#FDE68A" />
                <path d="M-13,-30 L13,-30 L15,12 L-15,12 Z" fill="#262118" />
                <text
                  x="0"
                  y="-6"
                  textAnchor="middle"
                  fill="#F2D785"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="Space Grotesk, sans-serif"
                >
                  9
                </text>
                <path d="M-8,12 L-14,54 M8,12 L14,54" stroke="#0C0C0D" strokeWidth="8.5" strokeLinecap="round" />
              </g>
            </g>

            {/* Glowing Dotted Gold Ball Trajectory Arc */}
            <g filter="url(#goldHaloSoft)">
              <path
                d={`M 188 168 Q ${rally.ballApexX - 70} ${rally.ballApexY} ${rally.ballApexX} ${rally.ballApexY + 12} Q ${rally.ballApexX + 78} ${rally.ballApexY + 8} ${rally.ballEndX} ${rally.ballEndY}`}
                fill="none"
                stroke="url(#ballArcGradV2)"
                strokeWidth="3.2"
                strokeDasharray="4 7"
                strokeLinecap="round"
                className={isPlaying && !reducedMotion ? "scot-ball-arc-animated" : undefined}
              />
              <path
                d={`M 188 176 Q ${rally.ballApexX - 65} ${rally.ballApexY + 16} ${rally.ballApexX} ${rally.ballApexY + 26}`}
                fill="none"
                stroke="rgba(242, 215, 133, 0.35)"
                strokeWidth="1.4"
                strokeDasharray="2 6"
              />
              {/* Ball sparkle halo */}
              <circle cx={rally.ballApexX} cy={rally.ballApexY + 12} r="20" fill="rgba(242,215,133,0.18)" />
              <g transform={`translate(${rally.ballApexX}, ${rally.ballApexY + 12})`}>
                <circle r="11.5" fill="#F8FAFC" stroke="#DFB84B" strokeWidth="2" />
                <path
                  d="M-9,-4 Q0,2 9,-4 M-7,6 Q0,0 7,6 M0,-11 Q5,0 0,11"
                  fill="none"
                  stroke="#1E293B"
                  strokeWidth="1.35"
                />
              </g>
            </g>

            {/* Computer Vision Player Bounding Boxes */}
            {trackingOn && (
              <g className="scot-showcase-boxes">
                {TRACKED_PLAYERS.map((p) => {
                  const isActive = p.id === rally.activePlayerId
                  const strokeCol = isActive ? "#F2D785" : "rgba(223, 184, 75, 0.72)"
                  const tick = 10
                  return (
                    <g key={p.id} opacity={isActive ? 1 : 0.88}>
                      <rect
                        x={p.x}
                        y={p.y}
                        width={p.w}
                        height={p.h}
                        rx="3"
                        fill={isActive ? "rgba(223, 184, 75, 0.09)" : "rgba(223, 184, 75, 0.03)"}
                        stroke={strokeCol}
                        strokeWidth={isActive ? "1.7" : "1.15"}
                      />
                      <path
                        d={`M${p.x},${p.y + tick} V${p.y} H${p.x + tick} M${p.x + p.w - tick},${p.y} H${p.x + p.w} V${p.y + tick} M${p.x},${p.y + p.h - tick} V${p.y + p.h} H${p.x + tick} M${p.x + p.w - tick},${p.y + p.h} H${p.x + p.w} V${p.y + p.h - tick}`}
                        fill="none"
                        stroke="#F2D785"
                        strokeWidth={isActive ? "2.4" : "1.8"}
                      />
                      <rect
                        x={p.x}
                        y={p.y - 21}
                        width={p.labelW}
                        height="18"
                        rx="4"
                        fill="rgba(8, 9, 12, 0.9)"
                        stroke={strokeCol}
                        strokeWidth="1"
                      />
                      <text
                        x={p.x + 8}
                        y={p.y - 9}
                        fill={isActive ? "#F5E29F" : "#E5D5A6"}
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

        {/* 3 Overlapping Translucent Right Stat Cards */}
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
            aria-label={isAr ? "لقطة شاشة" : "Capture frame"}
            title={isAr ? "لقطة شاشة" : "Capture frame"}
            onClick={() => setRallyIndex((prev) => (prev + 1) % HERO_SAMPLE_RALLIES.length)}
          >
            <LandingIcon name="camera" size={13} />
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

          <button
            type="button"
            className="scot-showcase-util-btn"
            aria-label={isAr ? "المزيد من الخيارات" : "More options"}
            onClick={() => setTrackingOn((prev) => !prev)}
          >
            <span aria-hidden="true" style={{ fontSize: 12, lineHeight: 1, letterSpacing: 1 }}>
              •••
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default VolleyballHeroShowcase

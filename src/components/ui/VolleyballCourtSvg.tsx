import { useEffect, useState } from "react"
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion"
import { SampleTag } from "./SampleTag"

export interface VolleyballCourtSvgProps {
  interactive?: boolean
  showControls?: boolean
  lang?: "en" | "ar"
  variant?: "hero" | "analyze"
  className?: string
}

interface PlayerBox {
  id: string
  x: number
  y: number
  w: number
  h: number
  jersey: string
  roleEn: string
  roleAr: string
  accent: string
  dx: number
  dy: number
}

const HERO_PLAYERS: PlayerBox[] = [
  { id: "p7", x: 185, y: 156, w: 66, h: 122, jersey: "#7", roleEn: "Setter", roleAr: "معد", accent: "#eccd72", dx: 12, dy: -8 },
  { id: "p12", x: 302, y: 108, w: 72, h: 138, jersey: "#12", roleEn: "Outside Hitter", roleAr: "ضارب خارجي", accent: "#f4e2a4", dx: -14, dy: -16 },
  { id: "p5", x: 422, y: 134, w: 68, h: 128, jersey: "#5", roleEn: "Middle Blocker", roleAr: "حائط وسط", accent: "#d4af37", dx: -8, dy: -12 },
  { id: "p3", x: 106, y: 204, w: 62, h: 112, jersey: "#3", roleEn: "Libero", roleAr: "ليبرو", accent: "#cfe08a", dx: 10, dy: 4 },
  { id: "p9", x: 526, y: 182, w: 64, h: 118, jersey: "#9", roleEn: "Opposite", roleAr: "مقابل", accent: "#e8b34b", dx: -10, dy: 6 },
]

const ANALYZE_PLAYERS: PlayerBox[] = [
  { id: "a7", x: 132, y: 146, w: 68, h: 128, jersey: "#7", roleEn: "OH", roleAr: "خارجي", accent: "#eccd72", dx: 18, dy: -18 },
  { id: "a4", x: 256, y: 124, w: 66, h: 130, jersey: "#4", roleEn: "MB", roleAr: "وسط", accent: "#d4af37", dx: -6, dy: -14 },
  { id: "a2", x: 360, y: 162, w: 62, h: 118, jersey: "#2", roleEn: "S", roleAr: "معد", accent: "#f4e2a4", dx: 10, dy: -6 },
  { id: "a8", x: 468, y: 142, w: 66, h: 126, jersey: "#8", roleEn: "OH", roleAr: "خارجي", accent: "#e8b34b", dx: -14, dy: -8 },
  { id: "a3", x: 206, y: 222, w: 60, h: 102, jersey: "#3", roleEn: "L", roleAr: "ليبرو", accent: "#cfe08a", dx: 8, dy: -4 },
]

const RALLY_DURATION_SEC = 18

function formatClock(sec: number) {
  const clamped = Math.max(0, Math.min(RALLY_DURATION_SEC, sec))
  const whole = Math.floor(clamped)
  const tenths = Math.floor((clamped - whole) * 10)
  return `00:${String(whole).padStart(2, "0")}.${tenths}`
}

export function VolleyballCourtSvg({
  interactive = true,
  showControls = true,
  lang = "en",
  variant = "hero",
  className = "",
}: VolleyballCourtSvgProps) {
  const isArabic = lang === "ar"
  const reduce = useShouldReduceMotion()
  const [playing, setPlaying] = useState(interactive && !reduce)
  const [progress, setProgress] = useState(0.36)
  const [activePlayer, setActivePlayer] = useState<string>(
    variant === "analyze" ? "a7" : "p12",
  )

  useEffect(() => {
    if (reduce) {
      setPlaying(false)
    }
  }, [reduce])

  useEffect(() => {
    if (!playing || reduce) return
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + 0.015
        return next > 1 ? 0 : next
      })
    }, 90)
    return () => window.clearInterval(timer)
  }, [playing, reduce])

  const players = variant === "analyze" ? ANALYZE_PLAYERS : HERO_PLAYERS
  const phase = Math.sin(progress * Math.PI)
  const ballX = 110 + progress * 470
  const ballY = 212 - Math.sin(progress * Math.PI) * 136

  const statusText =
    variant === "analyze"
      ? isArabic
        ? "التتبع نشط"
        : "Tracking Active"
      : isArabic
        ? "تحليل بالذكاء الاصطناعي"
        : "LIVE AI ANALYSIS"

  return (
    <div className={`scot-court-card ${className}`.trim()}>
      <div className="scot-court-card__top">
        <div className="scot-court-status">
          <span className="scot-court-dot" aria-hidden="true" />
          <span>{statusText}</span>
        </div>
        {variant === "analyze" && (
          <span className="scot-court-scoreboard num">
            {isArabic ? "الشوط 3 · 18 : 16 · الهجمة 14" : "SET 3 · 18 : 16 · RALLY 14"}
          </span>
        )}
        <SampleTag lang={lang} />
      </div>

      <div className="scot-court-stage">
        <svg
          viewBox="0 0 680 370"
          className="scot-court-svg"
          role="img"
          aria-label={
            isArabic
              ? "رسم تخطيطي لملعب كرة طائرة مع مربعات تتبع اللاعبين"
              : "Volleyball court diagram showing tracked player bounding boxes and ball arc"
          }
        >
          <defs>
            <linearGradient id={`courtFloor-${variant}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1d180e" />
              <stop offset="100%" stopColor="#0f0d08" />
            </linearGradient>
            <linearGradient id={`netGrad-${variant}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f4e2a4" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#8a742f" stopOpacity="0.45" />
            </linearGradient>
            <radialGradient id={`spotGlow-${variant}`} cx="50%" cy="42%" r="55%">
              <stop offset="0%" stopColor="#d4af37" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`arcGrad-${variant}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#d4af37" stopOpacity="0.25" />
              <stop offset="50%" stopColor="#f4e2a4" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#d4af37" stopOpacity="0.4" />
            </linearGradient>
          </defs>

          {/* Ambient spotlight */}
          <rect x="0" y="0" width="680" height="370" fill="#0b0906" />
          <ellipse cx="340" cy="180" rx="310" ry="155" fill={`url(#spotGlow-${variant})`} />

          {/* Perspective volleyball court */}
          <polygon
            points="92,118 588,118 648,332 32,332"
            fill={`url(#courtFloor-${variant})`}
            stroke="#d4af37"
            strokeOpacity="0.48"
            strokeWidth="1.6"
          />
          {/* Court grid / zones */}
          <line x1="340" y1="118" x2="340" y2="332" stroke="#d4af37" strokeOpacity="0.34" strokeWidth="1.4" />
          <line x1="216" y1="118" x2="192" y2="332" stroke="#d4af37" strokeOpacity="0.18" strokeDasharray="5 5" />
          <line x1="464" y1="118" x2="488" y2="332" stroke="#d4af37" strokeOpacity="0.18" strokeDasharray="5 5" />
          <line x1="72" y1="194" x2="608" y2="194" stroke="#f6f0dd" strokeOpacity="0.10" strokeWidth="1" />
          <line x1="52" y1="264" x2="628" y2="264" stroke="#f6f0dd" strokeOpacity="0.08" strokeWidth="1" />

          {/* Gold center net */}
          <g opacity="0.92">
            <rect x="336" y="46" width="8" height="92" rx="2" fill="#2b2517" stroke="#d4af37" strokeWidth="0.9" />
            <path
              d="M170,66 L510,66 M170,84 L510,84 M170,102 L510,102 M170,118 L510,118"
              stroke={`url(#netGrad-${variant})`}
              strokeWidth="1"
              strokeOpacity="0.58"
            />
            <line x1="170" y1="62" x2="510" y2="62" stroke="#f4e2a4" strokeWidth="2.4" />
            <line x1="170" y1="56" x2="170" y2="122" stroke="#d4af37" strokeWidth="3" strokeLinecap="round" />
            <line x1="510" y1="56" x2="510" y2="122" stroke="#d4af37" strokeWidth="3" strokeLinecap="round" />
            {Array.from({ length: 14 }).map((_, i) => {
              const x = 194 + i * 23
              return (
                <line
                  key={x}
                  x1={x}
                  y1={64}
                  x2={x}
                  y2={118}
                  stroke="#d4af37"
                  strokeOpacity="0.28"
                  strokeWidth="0.9"
                />
              )
            })}
          </g>

          {/* Dashed parabolic ball trajectory */}
          <path
            d="M 110 212 Q 345 12 580 212"
            fill="none"
            stroke={`url(#arcGrad-${variant})`}
            strokeWidth="2.2"
            strokeDasharray="6 6"
          />

          {/* Player bounding boxes */}
          {players.map((player) => {
            const isSelected = activePlayer === player.id
            const px = player.x + player.dx * phase
            const py = player.y + player.dy * phase
            const label = isArabic
              ? `${player.jersey} ${player.roleAr}`
              : `${player.jersey} ${player.roleEn}`
            const pillW = Math.max(68, label.length * 6.9 + 18)

            return (
              <g
                key={player.id}
                transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)})`}
                style={{ cursor: interactive ? "pointer" : "default" }}
                onClick={interactive ? () => setActivePlayer(player.id) : undefined}
              >
                {/* Floor shadow */}
                <ellipse
                  cx={player.w / 2}
                  cy={player.h + 4}
                  rx={player.w * 0.42}
                  ry={6}
                  fill="#000000"
                  fillOpacity="0.45"
                />
                {/* Box fill */}
                <rect
                  x="0"
                  y="0"
                  width={player.w}
                  height={player.h}
                  rx="6"
                  fill={player.accent}
                  fillOpacity={isSelected ? 0.14 : 0.06}
                  stroke={player.accent}
                  strokeOpacity={isSelected ? 0.95 : 0.5}
                  strokeWidth={isSelected ? 1.8 : 1.1}
                />
                {/* Corner brackets */}
                <path
                  d={`M0,14 L0,0 L14,0 M${player.w - 14},0 L${player.w},0 L${player.w},14 M0,${player.h - 14} L0,${player.h} L14,${player.h} M${player.w - 14},${player.h} L${player.w},${player.h} L${player.w},${player.h - 14}`}
                  fill="none"
                  stroke={player.accent}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                {/* Stylized athlete silhouette */}
                <circle
                  cx={player.w / 2}
                  cy="28"
                  r="10"
                  fill={player.accent}
                  fillOpacity="0.28"
                  stroke={player.accent}
                  strokeOpacity="0.7"
                  strokeWidth="1.2"
                />
                <path
                  d={`M${player.w / 2 - 12},46 Q${player.w / 2},40 ${player.w / 2 + 12},46 L${player.w / 2 + 14},82 L${player.w / 2 - 14},82 Z`}
                  fill={player.accent}
                  fillOpacity="0.20"
                />
                <line
                  x1={player.w / 2 - 6}
                  y1="82"
                  x2={player.w / 2 - 10}
                  y2={player.h - 10}
                  stroke={player.accent}
                  strokeOpacity="0.65"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <line
                  x1={player.w / 2 + 6}
                  y1="82"
                  x2={player.w / 2 + 10}
                  y2={player.h - 10}
                  stroke={player.accent}
                  strokeOpacity="0.65"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <text
                  x={player.w / 2}
                  y="68"
                  textAnchor="middle"
                  fill="#f6f0dd"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="Manrope, sans-serif"
                >
                  {player.jersey.replace("#", "")}
                </text>

                {/* Label pill above box */}
                <rect
                  x={player.w / 2 - pillW / 2}
                  y="-24"
                  width={pillW}
                  height="19"
                  rx="9.5"
                  fill={isSelected ? "#eccd72" : "#17140e"}
                  stroke={player.accent}
                  strokeWidth="1"
                />
                <text
                  x={player.w / 2}
                  y="-11"
                  textAnchor="middle"
                  fill={isSelected ? "#1a1405" : "#f6f0dd"}
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="Manrope, Cairo, sans-serif"
                >
                  {label}
                </text>
              </g>
            )
          })}

          {/* Tracked volleyball */}
          <g transform={`translate(${ballX.toFixed(1)}, ${ballY.toFixed(1)})`}>
            <circle r="15" fill="#d4af37" fillOpacity="0.22" />
            <circle r="9" fill="#f6f0dd" stroke="#d4af37" strokeWidth="1.8" />
            <path d="M-7,-2 Q0,3 7,-2 M-2,-8 Q2,0 -2,8" stroke="#8a742f" strokeWidth="1.1" fill="none" />
          </g>

          {/* Bottom-left frame readout */}
          <text
            x="22"
            y="354"
            fill="#857c63"
            fontSize="10"
            fontWeight="600"
            fontFamily="Manrope, sans-serif"
          >
            {isArabic ? "نموذج تتبع بصري · عينة" : "CV TRACKING PREVIEW · SAMPLE"}
          </text>
          <text
            x="658"
            y="354"
            textAnchor="end"
            fill="#eccd72"
            fontSize="10"
            fontWeight="700"
            fontFamily="Manrope, sans-serif"
          >
            {Math.round(progress * 100)}%
          </text>
        </svg>
      </div>

      {showControls && (
        <div className="scot-player-bar">
          <button
            type="button"
            className="scot-player-btn"
            aria-label={
              playing
                ? isArabic
                  ? "إيقاف العرض مؤقتاً"
                  : "Pause rally preview"
                : isArabic
                  ? "تشغيل العرض"
                  : "Play rally preview"
            }
            onClick={() => setPlaying((prev) => !prev)}
            disabled={reduce && !interactive}
          >
            {playing ? (
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                <rect x="2" y="1.5" width="3" height="9" rx="0.8" />
                <rect x="7" y="1.5" width="3" height="9" rx="0.8" />
              </svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                <path d="M2.5 1.8L10 6l-7.5 4.2V1.8z" />
              </svg>
            )}
          </button>

          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            className="scot-player-scrubber"
            aria-label={isArabic ? "شريط زمن الهجمة" : "Rally preview timeline"}
          />

          <span className="scot-player-time num">
            {formatClock(progress * RALLY_DURATION_SEC)} / 00:{RALLY_DURATION_SEC}.0
          </span>
        </div>
      )}
    </div>
  )
}

export default VolleyballCourtSvg

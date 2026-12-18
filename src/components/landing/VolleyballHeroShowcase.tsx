export interface VolleyballHeroShowcaseProps {
  lang: "en" | "ar"
}

export function VolleyballHeroShowcase({ lang }: VolleyballHeroShowcaseProps) {
  const isAr = lang === "ar"

  return (
    <div
      className="scot-showcase-card"
      data-testid="volleyball-hero-showcase"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="scot-showcase-hud">
        <span className="scot-showcase-hud-title">
          <span className="scot-showcase-live-dot" aria-hidden="true" />
          {isAr ? "معاينة تحليل الماتش" : "MATCH ANALYSIS PREVIEW"}
        </span>
        <span className="scot-showcase-hud-badge">
          {isAr ? "تحليل طائرة · 60 فريم/ث" : "VOLLEYBALL CV · 60 FPS"}
        </span>
      </div>

      <div className="scot-showcase-court-wrap" dir="ltr">
        <svg
          className="scot-showcase-court-svg"
          viewBox="0 0 420 246"
          role="img"
          aria-label={
            isAr
              ? "مخطط ملعب الكرة الطائرة الست مناطق مع مسار القفز الهجومي"
              : "Volleyball 6-zone court preview showing Zone 4 approach jump trajectory and telemetry readout"
          }
        >
          <defs>
            <linearGradient id="scotCourtSurface" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="rgba(212, 175, 55, 0.14)" />
              <stop offset="100%" stopColor="rgba(212, 175, 55, 0.03)" />
            </linearGradient>
            <linearGradient id="scotJumpArc" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(212, 175, 55, 0.35)" />
              <stop offset="100%" stopColor="#ffd700" />
            </linearGradient>
          </defs>

          {/* Outer court apron */}
          <rect
            x="18"
            y="22"
            width="384"
            height="202"
            rx="14"
            fill="url(#scotCourtSurface)"
            stroke="rgba(212, 175, 55, 0.35)"
            strokeWidth="1.5"
          />

          {/* 6-Zone grid divisions (3 columns x 2 halves around center net) */}
          <line
            x1="18"
            y1="123"
            x2="402"
            y2="123"
            stroke="rgba(255, 215, 0, 0.65)"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
          <line
            x1="18"
            y1="86"
            x2="402"
            y2="86"
            stroke="rgba(255, 255, 255, 0.22)"
            strokeWidth="1"
          />
          <line
            x1="18"
            y1="160"
            x2="402"
            y2="160"
            stroke="rgba(255, 255, 255, 0.22)"
            strokeWidth="1"
          />
          <line
            x1="146"
            y1="22"
            x2="146"
            y2="224"
            stroke="rgba(255, 255, 255, 0.14)"
            strokeWidth="1"
          />
          <line
            x1="274"
            y1="22"
            x2="274"
            y2="224"
            stroke="rgba(255, 255, 255, 0.14)"
            strokeWidth="1"
          />

          {/* Court zone labels */}
          <g className="scot-court-zone-labels">
            <text x="82" y="198" textAnchor="middle">Z5</text>
            <text x="210" y="198" textAnchor="middle">Z6</text>
            <text x="338" y="198" textAnchor="middle">Z1</text>
            <text x="82" y="146" textAnchor="middle">Z4</text>
            <text x="210" y="146" textAnchor="middle">Z3</text>
            <text x="338" y="146" textAnchor="middle">Z2</text>
          </g>

          {/* Net tag */}
          <rect
            x="164"
            y="112"
            width="92"
            height="22"
            rx="11"
            fill="rgba(10, 10, 14, 0.88)"
            stroke="rgba(212, 175, 55, 0.45)"
          />
          <text
            x="210"
            y="127"
            textAnchor="middle"
            className="scot-court-net-label"
            direction={isAr ? "rtl" : "ltr"}
            unicodeBidi="isolate"
          >
            {isAr ? "الشبكة · 2.43م" : "NET · 2.43m"}
          </text>

          {/* Approach jump trajectory curve from Z4 toward apex */}
          <path
            d="M 74 192 Q 96 144 128 84"
            fill="none"
            stroke="url(#scotJumpArc)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M 128 84 L 284 44"
            fill="none"
            stroke="rgba(34, 197, 94, 0.72)"
            strokeWidth="1.6"
            strokeDasharray="4 4"
          />

          {/* Takeoff marker */}
          <circle cx="74" cy="192" r="5" fill="rgba(212, 175, 55, 0.35)" />
          <circle cx="74" cy="192" r="2.5" fill="#ffd700" />

          {/* Player tracking reticle at attack apex */}
          <g transform="translate(128, 84)">
            <circle
              className="scot-apex-pulse-ring"
              r="18"
              fill="rgba(212, 175, 55, 0.14)"
              stroke="#ffd700"
              strokeWidth="1.5"
            />
            <circle r="5" fill="#ffd700" />
            <path d="M -24 0 H -14 M 14 0 H 24 M 0 -24 V -14 M 0 14 V 24" stroke="#ffd700" strokeWidth="1.4" />
          </g>

          {/* Apex telemetry callout pill */}
          <g transform="translate(152, 42)">
            <rect
              x="0"
              y="0"
              width="148"
              height="34"
              rx="9"
              fill="rgba(12, 13, 18, 0.92)"
              stroke="rgba(212, 175, 55, 0.55)"
            />
            <text
              x="74"
              y="14"
              textAnchor="middle"
              className="scot-court-callout-kicker"
              direction={isAr ? "rtl" : "ltr"}
              unicodeBidi="isolate"
            >
              {isAr ? "ذروة Z4 · لاعب #09" : "Z4 APEX · #09"}
            </text>
            <text
              x="74"
              y="27"
              textAnchor="middle"
              className="scot-court-callout-val"
              direction={isAr ? "rtl" : "ltr"}
              unicodeBidi="isolate"
            >
              {isAr ? "81.2 سم · 0.86 ث" : "81.2 cm · 0.86 s"}
            </text>
          </g>

          {/* Target landing zone indicator */}
          <circle
            cx="284"
            cy="44"
            r="8"
            fill="rgba(34, 197, 94, 0.18)"
            stroke="#22c55e"
            strokeWidth="1.4"
          />
        </svg>
      </div>

      <div className="scot-showcase-metrics">
        <div className="scot-showcase-metric">
          <span>{isAr ? "ارتفاع القفز" : "Approach Jump"}</span>
          <strong dir={isAr ? "rtl" : "ltr"}>
            <bdi dir="ltr">81.2</bdi> <small>{isAr ? "سم" : "cm"}</small>
          </strong>
        </div>
        <div className="scot-showcase-metric">
          <span>{isAr ? "مدة الطيران" : "Hang Time"}</span>
          <strong dir={isAr ? "rtl" : "ltr"}>
            <bdi dir="ltr">0.86</bdi> <small>{isAr ? "ث" : "s"}</small>
          </strong>
        </div>
        <div className="scot-showcase-metric">
          <span>{isAr ? "لمس الأرض" : "Ground Contact"}</span>
          <strong dir={isAr ? "rtl" : "ltr"}>
            <bdi dir="ltr">192</bdi> <small>{isAr ? "م.ث" : "ms"}</small>
          </strong>
        </div>
      </div>
    </div>
  )
}

export default VolleyballHeroShowcase

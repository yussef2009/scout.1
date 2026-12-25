import { useId } from "react"

export function Sparkline({
  data,
  width = 88,
  height = 28,
  color = "var(--gold-bright)",
  label = "Trend sparkline",
}: {
  data: number[]
  width?: number
  height?: number
  color?: string
  label?: string
}) {
  const uid = useId().replace(/:/g, "")
  if (!data || data.length < 2) return null
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const pad = 2
  const pts = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (width - pad * 2)
    const y = height - pad - ((v - min) / range) * (height - pad * 2)
    return [x, y] as const
  })
  const linePath = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ")
  const areaPath = `${linePath} L${pts[pts.length - 1][0].toFixed(1)},${height} L${pts[0][0].toFixed(1)},${height} Z`

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="og-sparkline"
      role="img"
      aria-label={label}
    >
      <defs>
        <linearGradient id={`og-spk-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.32" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#og-spk-${uid})`} />
      <path d={linePath} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function AreaTrendChart({
  labels,
  primary,
  secondary,
  height = 170,
  primaryLabel = "Primary",
  secondaryLabel = "Comparison",
}: {
  labels: string[]
  primary: number[]
  secondary?: number[]
  height?: number
  primaryLabel?: string
  secondaryLabel?: string
}) {
  const uid = useId().replace(/:/g, "")
  if (primary.length < 2) return null
  const width = 520
  const padX = 20
  const padY = 16
  const allVals = secondary ? [...primary, ...secondary] : primary
  const min = Math.min(...allVals) * 0.9
  const max = Math.max(...allVals) * 1.05 || 1
  const range = max - min || 1

  const toCoords = (arr: number[]) =>
    arr.map((v, i) => {
      const x = padX + (i / (arr.length - 1)) * (width - padX * 2)
      const y = height - padY - ((v - min) / range) * (height - padY * 2)
      return [x, y] as const
    })

  const pPts = toCoords(primary)
  const pLine = pPts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ")
  const pArea = `${pLine} L${pPts[pPts.length - 1][0].toFixed(1)},${height - padY} L${pPts[0][0].toFixed(1)},${height - padY} Z`

  const sPts = secondary && secondary.length === primary.length ? toCoords(secondary) : null
  const sLine = sPts
    ? sPts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ")
    : ""

  const peakIdx = primary.indexOf(Math.max(...primary))

  return (
    <div className="og-chart-wrap">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="og-area-chart"
        role="img"
        aria-label={`${primaryLabel} trend chart`}
      >
        <defs>
          <linearGradient id={`og-area-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--gold-bright)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--gold-bright)" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => {
          const gy = padY + f * (height - padY * 2)
          return (
            <line
              key={f}
              x1={padX}
              x2={width - padX}
              y1={gy}
              y2={gy}
              stroke="var(--border-subtle)"
              strokeDasharray="3 5"
            />
          )
        })}
        <path d={pArea} fill={`url(#og-area-${uid})`} />
        {sLine && (
          <path
            d={sLine}
            fill="none"
            stroke="var(--text-muted)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
        )}
        <path
          d={pLine}
          fill="none"
          stroke="var(--gold-bright)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {pPts.map(([x, y], i) => (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r={i === peakIdx ? 5 : 3}
              fill={i === peakIdx ? "var(--gold-bright)" : "var(--surface-card)"}
              stroke="var(--gold-bright)"
              strokeWidth="1.8"
            />
          </g>
        ))}
      </svg>
      <div className="og-chart-axis num" aria-hidden="true">
        {labels.map((lbl, i) => (
          <span key={`${lbl}-${i}`}>{lbl}</span>
        ))}
      </div>
      <div className="og-chart-legend">
        <span>
          <i className="og-dot-gold" aria-hidden="true" /> {primaryLabel}
        </span>
        {sPts && (
          <span>
            <i className="og-dot-muted" aria-hidden="true" /> {secondaryLabel}
          </span>
        )}
      </div>
    </div>
  )
}

export function RadarChart({
  axes,
  primary,
  benchmark,
  size = 210,
}: {
  axes: string[]
  primary: number[]
  benchmark?: number[]
  size?: number
}) {
  const cx = size / 2
  const cy = size / 2
  const radius = size * 0.34
  const count = axes.length
  if (count < 3) return null

  const pt = (i: number, val: number) => {
    const angle = (Math.PI * 2 * i) / count - Math.PI / 2
    const r = (Math.max(0, Math.min(100, val)) / 100) * radius
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)] as const
  }

  const polygonPoints = (vals: number[]) =>
    vals.map((v, i) => pt(i, v).map((n) => n.toFixed(1)).join(",")).join(" ")

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      className="og-radar-chart"
      role="img"
      aria-label={`Radar chart covering ${axes.join(", ")}`}
    >
      {[0.25, 0.5, 0.75, 1].map((level) => (
        <polygon
          key={level}
          points={polygonPoints(axes.map(() => level * 100))}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
      ))}
      {axes.map((label, i) => {
        const [x, y] = pt(i, 100)
        const [lx, ly] = pt(i, 126)
        return (
          <g key={label}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke="var(--border-subtle)" strokeWidth="1" />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="var(--text-secondary)"
              fontSize="10"
              fontWeight="600"
            >
              {label}
            </text>
          </g>
        )
      })}
      {benchmark && (
        <polygon
          points={polygonPoints(benchmark)}
          fill="none"
          stroke="var(--text-muted)"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
      )}
      <polygon
        points={polygonPoints(primary)}
        fill="rgba(232, 193, 110, 0.22)"
        stroke="var(--gold-bright)"
        strokeWidth="1.8"
      />
    </svg>
  )
}

export function DonutRingChart({
  segments,
  centerValue,
  centerLabel,
  size = 152,
}: {
  segments: { label: string; value: number; color: string }[]
  centerValue: string
  centerLabel: string
  size?: number
}) {
  const total = segments.reduce((sum, s) => sum + Math.max(0, s.value), 0) || 1
  const stroke = 16
  const r = (size - stroke) / 2
  const circumference = 2 * Math.PI * r
  let offset = 0

  return (
    <div className="og-donut-layout">
      <div className="og-donut-ring-wrap" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`${centerLabel}: ${centerValue}`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--surface-elevated)"
            strokeWidth={stroke}
          />
          {segments.map((seg) => {
            const pct = Math.max(0, seg.value) / total
            const dash = pct * circumference
            const el = (
              <circle
                key={seg.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth={stroke}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-offset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            )
            offset += dash
            return el
          })}
        </svg>
        <div className="og-donut-center">
          <strong className="num">{centerValue}</strong>
          <span>{centerLabel}</span>
        </div>
      </div>

      <ul className="og-donut-legend">
        {segments.map((seg) => {
          const pct = Math.round((Math.max(0, seg.value) / total) * 100)
          return (
            <li key={seg.label}>
              <div className="og-donut-legend__row">
                <span className="og-donut-legend__label">
                  <i style={{ background: seg.color }} aria-hidden="true" />
                  {seg.label}
                </span>
                <span className="num">
                  <strong>{seg.value.toLocaleString()}</strong> <small>{pct}%</small>
                </span>
              </div>
              <div className="og-track">
                <div className="og-track__fill" style={{ width: `${pct}%`, background: seg.color }} />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function PercentileBar({
  label,
  value,
  percent,
  sublabel,
  tone = "gold",
}: {
  label: string
  value: string | number
  percent: number
  sublabel?: string
  tone?: "gold" | "success" | "warn" | "danger"
}) {
  const clamped = Math.max(0, Math.min(100, percent))
  return (
    <div className={`og-pct-bar og-pct-bar--${tone}`}>
      <div className="og-pct-bar__head">
        <div>
          <span className="og-pct-bar__label">{label}</span>
          {sublabel && <small className="og-pct-bar__sub">{sublabel}</small>}
        </div>
        <strong className="num">{value}</strong>
      </div>
      <div className="og-track">
        <div className="og-track__fill" style={{ width: `${clamped}%` }} />
      </div>
    </div>
  )
}

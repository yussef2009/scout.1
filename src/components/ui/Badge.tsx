import type React from "react"

export type BadgeVariant = "gold" | "success" | "warn" | "danger" | "neutral"

export function Badge({
  children,
  variant = "gold",
  dot = false,
  className = "",
}: {
  children: React.ReactNode
  variant?: BadgeVariant
  dot?: boolean
  className?: string
}) {
  return (
    <span className={`og-badge og-badge--${variant} ${className}`}>
      {dot && <span className="og-badge__dot" aria-hidden="true" />}
      {children}
    </span>
  )
}

export function RankMedal({ rank }: { rank: number }) {
  const tier = rank === 1 ? "gold" : rank === 2 ? "silver" : rank === 3 ? "bronze" : "plain"
  return (
    <span className={`og-rank-medal og-rank-medal--${tier} num`} aria-label={`Rank ${rank}`}>
      {rank}
    </span>
  )
}

export function FormDots({ values }: { values: boolean[] }) {
  return (
    <span className="og-form-dots" aria-label={`${values.filter(Boolean).length} of ${values.length} recent positive`}>
      {values.map((active, i) => (
        <span
          key={i}
          className={`og-form-dot ${active ? "is-active" : ""}`}
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

export default Badge

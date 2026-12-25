import type React from "react"
import { TopographyAccent } from "./TopographyAccent"

export function Card({
  children,
  featured = false,
  topography = false,
  className = "",
  as: Tag = "div",
  ...rest
}: {
  children: React.ReactNode
  featured?: boolean
  topography?: boolean
  className?: string
  as?: "div" | "article" | "section"
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag
      className={`og-card ${featured ? "og-card--featured" : ""} ${topography ? "og-card--topo" : ""} ${className}`}
      {...(rest as any)}
    >
      {topography && <TopographyAccent className="og-card__topo" />}
      <div className="og-card__body">{children}</div>
    </Tag>
  )
}

export default Card

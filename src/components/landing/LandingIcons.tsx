import type { ReactNode } from "react"

export type LandingIconName =
  | "vertical"
  | "clock"
  | "zap"
  | "court"
  | "users"
  | "dossier"
  | "arrow"
  | "check"
  | "player"
  | "coach"
  | "scout"
  | "globe"
  | "sun"
  | "moon"
  | "user"
  | "chevron"
  | "help"
  | "shield"
  | "bolt"
  | "menu"
  | "close"
  | "upload"
  | "cpu"
  | "share"

export interface LandingIconProps {
  name: LandingIconName
  size?: number
  className?: string
}

const ICON_PATHS: Record<LandingIconName, ReactNode> = {
  vertical: (
    <>
      <path d="M12 19V5" />
      <path d="m6 11 6-6 6 6" />
      <path d="M5 19h14" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 2" />
    </>
  ),
  zap: (
    <path d="M13 2 4.5 13.5h6.5L9.5 22 19.5 10.5H13L13 2Z" />
  ),
  court: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M12 5v14" />
      <path d="M8.5 5v14" />
      <path d="M15.5 5v14" />
      <path d="M3 12h18" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="3.5" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a3.5 3.5 0 0 1 0 6.74" />
    </>
  ),
  dossier: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6" />
      <path d="M8 13h8" />
      <path d="M8 17h5" />
    </>
  ),
  arrow: (
    <>
      <path d="M5 12h14" />
      <path d="m14 7 5 5-5 5" />
    </>
  ),
  check: <polyline points="20 6 9 17 4 12" />,
  player: (
    <>
      <circle cx="12" cy="5.5" r="2.5" />
      <path d="M12 8v5.5" />
      <path d="m7.5 11.5 4.5-2 4.5 2" />
      <path d="m9 20 3-6.5 3 6.5" />
    </>
  ),
  coach: (
    <>
      <rect x="4" y="5" width="16" height="12" rx="2" />
      <path d="M8 17v3" />
      <path d="M16 17v3" />
      <path d="m8 12 3-3 2.5 2.5L16 9" />
    </>
  ),
  scout: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
      <circle cx="11" cy="11" r="2" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M2.8 12h18.4" />
      <path d="M12 2.5a14.5 14.5 0 0 1 0 19" />
      <path d="M12 2.5a14.5 14.5 0 0 0 0 19" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </>
  ),
  moon: (
    <path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11Z" />
  ),
  user: (
    <>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
  chevron: <path d="m8 10 4 4 4-4" />,
  help: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M9.2 9.2a3 3 0 0 1 5.6 1c0 2-2.8 2.4-2.8 4" />
      <line x1="12" y1="17.5" x2="12.01" y2="17.5" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 5 6v5c0 4.7 3 8.2 7 10 4-1.8 7-5.3 7-10V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  bolt: (
    <path
      d="M13 2 4.8 13h6.4L10 22l8.2-11h-6.4L13 2Z"
      fill="currentColor"
      stroke="currentColor"
      strokeLinejoin="round"
    />
  ),
  menu: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </>
  ),
  close: (
    <>
      <path d="m6 6 12 12" />
      <path d="M18 6 6 18" />
    </>
  ),
  upload: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </>
  ),
  cpu: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <rect x="9" y="9" width="6" height="6" />
      <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
    </>
  ),
  share: (
    <>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </>
  ),
}

export function LandingIcon({ name, size = 18, className }: LandingIconProps) {
  const mergedClassName = ["scot-icon", `scot-icon-${name}`, className]
    .filter(Boolean)
    .join(" ")

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={mergedClassName}
      data-icon={name}
      aria-hidden="true"
    >
      {ICON_PATHS[name]}
    </svg>
  )
}

export default LandingIcon

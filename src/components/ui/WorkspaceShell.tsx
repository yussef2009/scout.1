import type React from "react"
import { Icon, type IconName } from "./Icons"
import { Logo } from "./Logo"

export interface SidebarItem {
  id: string
  label: string
  icon: IconName
  badge?: string | number
}

export function WorkspaceShell({
  items,
  activeId,
  onSelect,
  onLogoClick,
  sectionLabel = "Navigation",
  footerSlot,
  children,
}: {
  items: SidebarItem[]
  activeId: string
  onSelect: (id: string) => void
  onLogoClick?: () => void
  sectionLabel?: string
  footerSlot?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="og-workspace">
      <aside className="og-sidebar" aria-label={sectionLabel}>
        {onLogoClick && (
          <div className="og-sidebar__brand">
            <Logo onClick={onLogoClick} />
          </div>
        )}
        <div className="og-sidebar__group-label">{sectionLabel}</div>
        <nav className="og-sidebar__nav">
          {items.map((item) => {
            const active = item.id === activeId
            return (
              <button
                key={item.id}
                type="button"
                className={`og-sidebar__link ${active ? "is-active" : ""}`}
                onClick={() => onSelect(item.id)}
                aria-current={active ? "page" : undefined}
              >
                <Icon name={item.icon} size={17} />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="og-sidebar__badge num">{item.badge}</span>
                )}
              </button>
            )
          })}
        </nav>
        {footerSlot && <div className="og-sidebar__footer">{footerSlot}</div>}
      </aside>
      <div className="og-workspace__main">{children}</div>
    </div>
  )
}

export default WorkspaceShell

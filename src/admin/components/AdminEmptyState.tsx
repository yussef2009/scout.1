import { AdminIcon, type AdminIconName } from "../AdminIcons"

interface EmptyStateAction {
  label: string
  onClick: () => void
  icon?: AdminIconName
}

interface AdminEmptyStateProps {
  icon: AdminIconName
  title: string
  description: string
  primaryAction?: EmptyStateAction
  secondaryAction?: EmptyStateAction
  compact?: boolean
  testId?: string
}

export function AdminEmptyState({
  icon,
  title,
  description,
  primaryAction,
  secondaryAction,
  compact = false,
  testId,
}: AdminEmptyStateProps) {
  return (
    <div
      className={`admin-empty-state ${compact ? "is-compact" : ""}`}
      data-testid={testId}
      role="status"
    >
      <span className="admin-empty-icon" aria-hidden="true">
        <AdminIcon name={icon} size={compact ? 22 : 26} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {(primaryAction || secondaryAction) && (
        <div className="admin-empty-actions">
          {primaryAction && (
            <button
              type="button"
              className="admin-primary-btn"
              onClick={primaryAction.onClick}
            >
              {primaryAction.icon && (
                <AdminIcon name={primaryAction.icon} size={14} />
              )}
              <span>{primaryAction.label}</span>
            </button>
          )}
          {secondaryAction && (
            <button
              type="button"
              className="admin-secondary-btn"
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.icon && (
                <AdminIcon name={secondaryAction.icon} size={14} />
              )}
              <span>{secondaryAction.label}</span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default AdminEmptyState

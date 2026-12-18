import type { AdminAuditLogRow } from "../../supabase"
import { AdminIcon } from "../AdminIcons"

interface AdminAuditTabProps {
  lang: "en" | "ar"
  auditLogs: AdminAuditLogRow[]
  onRefresh: () => void
}

function actionTone(action: string): "success" | "danger" | "info" {
  const upper = action.toUpperCase()
  if (
    upper.includes("REJECT") ||
    upper.includes("BAN") ||
    upper.includes("SUSPEND") ||
    upper.includes("REVOKE")
  ) {
    return "danger"
  }
  if (
    upper.includes("APPROVE") ||
    upper.includes("VERIFY") ||
    upper.includes("REACTIVATE") ||
    upper.includes("GENERATE")
  ) {
    return "success"
  }
  return "info"
}

export function AdminAuditTab({
  lang,
  auditLogs,
  onRefresh,
}: AdminAuditTabProps) {
  const isAr = lang === "ar"

  return (
    <div className="admin-tab-pane" data-testid="admin-audit-tab">
      <div className="admin-pane-header">
        <div>
          <span className="admin-section-kicker">
            {isAr ? "الامتثال والحوكمة" : "Governance Compliance"}
          </span>
          <h2>
            {isAr ? "سجل التدقيق الإداري" : "Administrative Audit Journal"}
          </h2>
          <p>
            {isAr
              ? "سجل زمني موثق لكل قرارات الاعتماد وتعديلات الأدوار والإعدادات."
              : "Chronological record of accreditation approvals, disciplinary actions, role updates, and schema edits."}
          </p>
        </div>

        <button
          type="button"
          className="admin-primary-btn"
          onClick={onRefresh}
        >
          <AdminIcon name="refresh" size={14} />
          <span>{isAr ? "تحديث السجل" : "Refresh log"}</span>
        </button>
      </div>

      <div className="admin-audit-stream">
        {auditLogs.map((log) => {
          const time = new Date(log.created_at).toLocaleString(
            isAr ? "ar-EG" : "en-US",
          )
          const tone = actionTone(log.action)
          const entries = log.details
            ? Object.entries(log.details).filter(
                ([, val]) => val !== undefined && val !== null && val !== "",
              )
            : []

          return (
            <article key={log.id} className="admin-audit-row">
              <span className="admin-audit-time admin-num" dir="ltr">
                {time}
              </span>
              <span className={`admin-audit-action-tag tone-${tone}`} dir="ltr">
                {log.action}
              </span>
              <div className="admin-audit-desc">
                <strong>
                  {log.target_type} (<bdi dir="ltr">{log.target_id}</bdi>)
                </strong>
                {entries.length > 0 && (
                  <div className="admin-audit-meta-chips">
                    {entries.map(([key, val]) => (
                      <span key={key} className="admin-audit-chip">
                        <b>{key}:</b>{" "}
                        {typeof val === "object"
                          ? JSON.stringify(val)
                          : String(val)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <span className="admin-audit-admin" dir="ltr">
                {log.admin_email || "System Admin"}
              </span>
            </article>
          )
        })}
      </div>
    </div>
  )
}

import { useMemo, useState } from "react"
import type { AdminAuditLogRow } from "../../supabase"
import { AdminIcon } from "../AdminIcons"
import {
  formatReadableDetailEntries,
  humanizeAuditAction,
  humanizeTargetType,
} from "../adminFormatters"
import { AdminEmptyState } from "./AdminEmptyState"

interface AdminAuditTabProps {
  lang: "en" | "ar"
  auditLogs: AdminAuditLogRow[]
  auditSource?: "supabase" | "local_fallback"
  failedLoginsToday?: number
  activeCodesCount?: number
  revokedCodesCount?: number
  sessionSignatureValid?: boolean
  onRefresh: () => void
  onOpenApprovals: () => void
}

type SecurityCategoryFilter = "all" | "access" | "moderation" | "config"

function getLogDotClass(action: string): "is-ok" | "is-warn" | "is-err" {
  const upper = action.toUpperCase()
  if (
    upper.includes("REJECT") ||
    upper.includes("BAN") ||
    upper.includes("SUSPEND") ||
    upper.includes("REVOKE")
  ) {
    return "is-err"
  }
  if (
    upper.includes("APPROVE") ||
    upper.includes("VERIFY") ||
    upper.includes("REACTIVATE") ||
    upper.includes("GENERATE")
  ) {
    return "is-ok"
  }
  return "is-warn"
}

function getLogCategory(action: string): SecurityCategoryFilter {
  const upper = action.toUpperCase()
  if (
    upper.includes("CODE") ||
    upper.includes("APPROVE") ||
    upper.includes("REJECT") ||
    upper.includes("VERIFY")
  ) {
    return "access"
  }
  if (
    upper.includes("BAN") ||
    upper.includes("SUSPEND") ||
    upper.includes("REACTIVATE") ||
    upper.includes("ROLE")
  ) {
    return "moderation"
  }
  return "config"
}

export function AdminAuditTab({
  lang,
  auditLogs,
  auditSource = "local_fallback",
  failedLoginsToday = 0,
  activeCodesCount = 0,
  revokedCodesCount = 0,
  sessionSignatureValid = true,
  onRefresh,
  onOpenApprovals,
}: AdminAuditTabProps) {
  const isAr = lang === "ar"
  const [categoryFilter, setCategoryFilter] =
    useState<SecurityCategoryFilter>("all")
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const filteredLogs = useMemo(() => {
    if (categoryFilter === "all") return auditLogs
    return auditLogs.filter((log) => getLogCategory(log.action) === categoryFilter)
  }, [auditLogs, categoryFilter])

  const hasFilter = categoryFilter !== "all"

  const handleExportJson = () => {
    try {
      const blob = new Blob([JSON.stringify(auditLogs, null, 2)], {
        type: "application/json",
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `scot-audit-log-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      // Ignore download errors in headless environments
    }
  }

  return (
    <div className="admin-tab-pane" data-testid="admin-audit-tab">
      <div className="admin-pane-header">
        <div>
          <span className="admin-section-kicker">
            {isAr ? "الأمان والامتثال" : "Security & Compliance"}
          </span>
          <h2>
            {isAr
              ? "الأمان وسجل التدقيق الإداري"
              : "Security Events & Audit Journal"}
          </h2>
          <p>
            {isAr
              ? "سجل واضح ومقروء للقرارات الإدارية والأمنية. التفاصيل التقنية والـ JSON مخفية افتراضياً."
              : "Human-readable timeline of security events, access approvals, and configuration changes. Raw JSON and technical keys remain collapsed by default."}
          </p>
        </div>

        <div className="admin-header-actions-group">
          <span className="admin-source-tag">
            <i
              className={`admin-sem-dot ${
                auditSource === "supabase" ? "is-ok" : "is-warn"
              }`}
              aria-hidden="true"
            />
            <span>
              {auditSource === "supabase"
                ? isAr
                  ? "متصل بقاعدة البيانات"
                  : "Live (Supabase)"
                : isAr
                  ? "سجل محلي بالمتصفح"
                  : "Local Browser Journal"}
            </span>
          </span>
          {auditLogs.length > 0 && (
            <button
              type="button"
              className="admin-secondary-btn"
              onClick={handleExportJson}
            >
              <AdminIcon name="download" size={14} />
              <span>{isAr ? "تصدير JSON" : "Export JSON"}</span>
            </button>
          )}
          <button
            type="button"
            className="admin-primary-btn"
            onClick={onRefresh}
          >
            <AdminIcon name="refresh" size={14} />
            <span>{isAr ? "تحديث السجل" : "Refresh security log"}</span>
          </button>
        </div>
      </div>

      <div className="admin-kpi-grid" style={{ marginBottom: 18 }}>
        <article className="admin-kpi-card admin-kpi-compact">
          <div className="admin-kpi-card-top">
            <span>{isAr ? "توقيع الجلسة" : "Session Signature"}</span>
            <span className="admin-kpi-icon-well" aria-hidden="true">
              <AdminIcon name="shield" size={15} />
            </span>
          </div>
          <strong className="gold-text" style={{ fontSize: 20 }}>
            {sessionSignatureValid
              ? isAr
                ? "موثّق"
                : "Valid"
              : isAr
                ? "غير موثّق"
                : "Unverified"}
          </strong>
          <small>
            {isAr ? "حماية ضد التلاعب المحلي" : "Signed session integrity check"}
          </small>
        </article>

        <article className="admin-kpi-card admin-kpi-compact">
          <div className="admin-kpi-card-top">
            <span>{isAr ? "محاولات الدخول الفاشلة" : "Failed Logins Today"}</span>
            <span className="admin-kpi-icon-well" aria-hidden="true">
              <AdminIcon name="lock" size={15} />
            </span>
          </div>
          <strong className="gold-text admin-num">{failedLoginsToday}</strong>
          <small>
            {isAr ? "في هذا المتصفح اليوم" : "Recorded in this browser today"}
          </small>
        </article>

        <article className="admin-kpi-card admin-kpi-compact">
          <div className="admin-kpi-card-top">
            <span>{isAr ? "حالة الأكواد" : "Codes Posture"}</span>
            <span className="admin-kpi-icon-well" aria-hidden="true">
              <AdminIcon name="key" size={15} />
            </span>
          </div>
          <strong className="gold-text admin-num" dir="ltr">
            {activeCodesCount} / {revokedCodesCount}
          </strong>
          <small>
            {isAr ? "نشطة / ملغية (تخزين محلي بالمتصفح)" : "Active / revoked (local browser store)"}
          </small>
        </article>
      </div>

      <div className="admin-controls-bar">
        <div
          className="admin-filter-pills"
          role="group"
          aria-label={isAr ? "تصنيف الأحداث" : "Filter security events"}
        >
          {(
            [
              { id: "all", label: isAr ? "الكل" : "All events" },
              { id: "access", label: isAr ? "الوصول والأكواد" : "Access & Codes" },
              { id: "moderation", label: isAr ? "الأعضاء والأدوار" : "Moderation" },
              { id: "config", label: isAr ? "الإعدادات" : "Configuration" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              className={`admin-filter-pill ${categoryFilter === f.id ? "active" : ""}`}
              onClick={() => setCategoryFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filteredLogs.length === 0 ? (
        <AdminEmptyState
          icon="shield"
          testId="admin-security-empty"
          title={
            hasFilter
              ? isAr
                ? "لا توجد أحداث ضمن هذا التصنيف"
                : "No events in this category"
              : isAr
                ? "لا توجد أحداث أمنية مسجّلة"
                : "No security events recorded"
          }
          description={
            hasFilter
              ? isAr
                ? "أعد ضبط التصفية لعرض جميع أحداث الأمان والتدقيق."
                : "Reset the category filter to view all recorded security and audit activity."
              : isAr
                ? "لم تُسجّل عمليات إدارية في هذه الجلسة أو من قاعدة البيانات بعد. يمكنك تحديث السجل أو مراجعة طلبات الاعتماد."
                : "No audit events have been returned from the database or triggered in this session yet. Refresh the security log or review pending accreditations."
          }
          primaryAction={
            hasFilter
              ? {
                  label: isAr ? "عرض كل الأحداث" : "Reset filters",
                  icon: "refresh",
                  onClick: () => setCategoryFilter("all"),
                }
              : {
                  label: isAr ? "تحديث السجل" : "Refresh security log",
                  icon: "refresh",
                  onClick: onRefresh,
                }
          }
          secondaryAction={{
            label: isAr ? "مراجعة طلبات الاعتماد" : "Review Accreditation Queue",
            icon: "clipboard",
            onClick: onOpenApprovals,
          }}
        />
      ) : (
        <div className="admin-audit-stream">
          {filteredLogs.map((log) => {
            const time = new Date(log.created_at).toLocaleString(
              isAr ? "ar-EG" : "en-US",
            )
            const dotClass = getLogDotClass(log.action)
            const readableAction = humanizeAuditAction(log.action, lang)
            const readableTarget = humanizeTargetType(log.target_type, lang)
            const readableEntries = formatReadableDetailEntries(
              log.details,
              lang,
            )
            const showTech = expandedId === log.id

            return (
              <article key={log.id} className="admin-audit-row">
                <div className="admin-audit-row-main">
                  <div className="admin-audit-row-left">
                    <div className="admin-audit-row-head">
                      <span className="admin-audit-action-tag">
                        <i
                          className={`admin-sem-dot ${dotClass}`}
                          aria-hidden="true"
                        />
                        <span>{readableAction}</span>
                      </span>
                      <span className="admin-audit-time admin-num" dir="ltr">
                        {time}
                      </span>
                    </div>

                    <div className="admin-audit-desc">
                      <strong>{readableTarget}</strong>
                      {readableEntries.length > 0 && (
                        <div className="admin-audit-meta-chips">
                          {readableEntries.map((item, idx) => (
                            <span
                              key={`${item.label}-${idx}`}
                              className="admin-audit-chip"
                            >
                              <b>{item.label}:</b> {item.value}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="admin-audit-row-right">
                    <span className="admin-audit-admin" dir="ltr">
                      {log.admin_email || (isAr ? "مدير النظام" : "System Admin")}
                    </span>
                    <button
                      type="button"
                      className="admin-link-btn"
                      aria-expanded={showTech}
                      onClick={() => setExpandedId(showTech ? null : log.id)}
                    >
                      <AdminIcon
                        name={showTech ? "chevronUp" : "chevronDown"}
                        size={14}
                      />
                      <span>
                        {isAr ? "تفاصيل تقنية" : "Technical details"}
                      </span>
                    </button>
                  </div>
                </div>

                {showTech && (
                  <div className="admin-tech-details-panel">
                    <div className="admin-detail-row">
                      <span>{isAr ? "معرّف العملية" : "Raw Action Key"}</span>
                      <strong className="code-text" dir="ltr">
                        {log.action}
                      </strong>
                    </div>
                    <div className="admin-detail-row">
                      <span>{isAr ? "معرّف الهدف" : "Target Reference"}</span>
                      <strong className="code-text" dir="ltr">
                        {log.target_type} / {log.target_id}
                      </strong>
                    </div>
                    {log.details && Object.keys(log.details).length > 0 && (
                      <div className="admin-detail-row full-width">
                        <span>{isAr ? "البيانات الخام (JSON)" : "Raw JSON Payload"}</span>
                        <pre className="admin-raw-json" dir="ltr">
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

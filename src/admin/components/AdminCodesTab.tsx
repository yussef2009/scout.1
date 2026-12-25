import { useEffect, useState } from "react"
import type { SpecialCodeEntry } from "../adminStore"
import type { PlanOverride, PlanTierId } from "../adminSiteConfig"
import { AdminIcon } from "../AdminIcons"
import {
  formatExpiryPresetLabel,
  maskAccessCode,
} from "../adminFormatters"
import { AdminEmptyState } from "./AdminEmptyState"

interface AdminCodesTabProps {
  lang: "en" | "ar"
  codes: SpecialCodeEntry[]
  planOverrides: Record<PlanTierId, PlanOverride>
  currentUserPlan?: string
  onChangeUserPlan?: (plan: string) => void
  onSavePlanOverrides: (overrides: Record<PlanTierId, PlanOverride>) => void
  onResetPlanOverrides: () => void
  onOpenCodeModal: () => void
  onCopyCode: (code: string) => void
  onRequestRevoke: (code: string) => void
}

const PLAN_ORDER: Array<{ id: PlanTierId; labelEn: string; labelAr: string }> = [
  { id: "FREE", labelEn: "Free Scout", labelAr: "المستكشف المجاني" },
  { id: "STARTER", labelEn: "Starter Coach", labelAr: "المدرب المستقل" },
  { id: "PRO ACADEMY", labelEn: "Pro Academy", labelAr: "الأكاديمية المحترفة" },
  { id: "ENTERPRISE", labelEn: "Enterprise Club", labelAr: "الأندية والاتحادات" },
]

function isExpiredEntry(entry: SpecialCodeEntry): boolean {
  if (!entry.expiresAt) return false
  const parsed = Date.parse(entry.expiresAt)
  if (!Number.isFinite(parsed)) return false
  const end = /^\d{4}-\d{2}-\d{2}$/.test(entry.expiresAt.trim())
    ? parsed + 86399999
    : parsed
  return end < Date.now()
}

export function AdminCodesTab({
  lang,
  codes,
  planOverrides,
  currentUserPlan = "FREE",
  onChangeUserPlan,
  onSavePlanOverrides,
  onResetPlanOverrides,
  onOpenCodeModal,
  onCopyCode,
  onRequestRevoke,
}: AdminCodesTabProps) {
  const isAr = lang === "ar"
  const [revealedCodes, setRevealedCodes] = useState<Record<string, boolean>>({})
  const [draftPlans, setDraftPlans] =
    useState<Record<PlanTierId, PlanOverride>>(planOverrides)

  useEffect(() => {
    setDraftPlans(planOverrides)
  }, [planOverrides])

  const toggleReveal = (code: string) => {
    setRevealedCodes((prev) => ({ ...prev, [code]: !prev[code] }))
  }

  const updatePlanField = <K extends keyof PlanOverride>(
    id: PlanTierId,
    field: K,
    value: PlanOverride[K],
  ) => {
    setDraftPlans((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }))
  }

  return (
    <div className="admin-tab-pane" data-testid="admin-codes-tab">
      <div className="admin-pane-header">
        <div>
          <span className="admin-section-kicker">
            {isAr ? "الباقات والأكواد" : "Plans, Pricing & Access Keys"}
          </span>
          <h2>
            {isAr
              ? "إدارة الباقات وأكواد الاعتماد"
              : "Plans & Special Access Codes"}
          </h2>
          <p>
            {isAr
              ? "عدّل أسعار الباقات (تُطبّق فوراً في هذا المتصفح فقط على صفحة الباقات والرئيسية) وأدر أكواد اعتماد الأندية والكشافين المخفية افتراضياً."
              : "Override subscription plan pricing (local browser override — reflected on Landing & Plans pages in this browser only) and manage masked Club/Scout access codes."}
          </p>
        </div>

        <button
          type="button"
          className="admin-primary-btn"
          onClick={onOpenCodeModal}
          data-testid="admin-open-code-modal-btn"
        >
          <AdminIcon name="plus" size={14} />
          <span>{isAr ? "إصدار كود جديد" : "Generate code"}</span>
        </button>
      </div>

      {/* Subscription Plans & Pricing Overrides */}
      <section className="admin-telemetry-panel" style={{ marginBottom: 22 }}>
        <div className="admin-telemetry-panel-header">
          <div>
            <h4 className="admin-serif-title">
              {isAr ? "إعدادات الباقات والأسعار" : "Subscription Plans & Pricing Overrides"}
            </h4>
            <small className="admin-panel-subtitle">
              {isAr
                ? `الباقة النشطة لهذه الجلسة: ${currentUserPlan}`
                : `Active workspace plan: ${currentUserPlan}`}
            </small>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className="admin-source-tag">
              <i className="admin-sem-dot is-warn" aria-hidden="true" />
              <span>{isAr ? "تعديل محلي بالمتصفح" : "Local Browser Override"}</span>
            </span>
            <button
              type="button"
              className="admin-secondary-btn"
              onClick={onResetPlanOverrides}
            >
              {isAr ? "استعادة الافتراضي" : "Reset defaults"}
            </button>
            <button
              type="button"
              className="admin-primary-btn"
              data-testid="admin-save-plans-btn"
              onClick={() => onSavePlanOverrides(draftPlans)}
            >
              <AdminIcon name="save" size={14} />
              <span>{isAr ? "حفظ الأسعار" : "Save plan pricing"}</span>
            </button>
          </div>
        </div>

        <div className="admin-table-scroll">
          <table className="admin-metrics-table">
            <thead>
              <tr>
                <th>{isAr ? "الباقة" : "Plan"}</th>
                <th>{isAr ? "ج.م / شهري" : "EGP / Mo"}</th>
                <th>{isAr ? "ج.م / سنوي" : "EGP / Yr"}</th>
                <th>{isAr ? "دولار / شهري" : "USD / Mo"}</th>
                <th>{isAr ? "دولار / سنوي" : "USD / Yr"}</th>
                <th>{isAr ? "الأكثر طلباً" : "Popular"}</th>
                <th>{isAr ? "مفعّلة" : "Enabled"}</th>
                <th>{isAr ? "اختبار" : "Workspace"}</th>
              </tr>
            </thead>
            <tbody>
              {PLAN_ORDER.map((meta) => {
                const ov = draftPlans[meta.id]
                const isCurrent =
                  currentUserPlan.toUpperCase() === meta.id.toUpperCase()
                return (
                  <tr key={meta.id}>
                    <td>
                      <strong>{isAr ? meta.labelAr : meta.labelEn}</strong>
                    </td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        dir="ltr"
                        aria-label={`${meta.labelEn} EGP monthly`}
                        data-testid={`plan-egp-monthly-${meta.id.toLowerCase().replace(/\s+/g, "-")}`}
                        className="admin-threshold-input"
                        value={ov.egpMonthly}
                        onChange={(e) =>
                          updatePlanField(
                            meta.id,
                            "egpMonthly",
                            Math.max(0, Number(e.target.value) || 0),
                          )
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        dir="ltr"
                        aria-label={`${meta.labelEn} EGP annual`}
                        className="admin-threshold-input"
                        value={ov.egpAnnual}
                        onChange={(e) =>
                          updatePlanField(
                            meta.id,
                            "egpAnnual",
                            Math.max(0, Number(e.target.value) || 0),
                          )
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        dir="ltr"
                        aria-label={`${meta.labelEn} USD monthly`}
                        className="admin-threshold-input"
                        value={ov.usdMonthly}
                        onChange={(e) =>
                          updatePlanField(
                            meta.id,
                            "usdMonthly",
                            Math.max(0, Number(e.target.value) || 0),
                          )
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        dir="ltr"
                        aria-label={`${meta.labelEn} USD annual`}
                        className="admin-threshold-input"
                        value={ov.usdAnnual}
                        onChange={(e) =>
                          updatePlanField(
                            meta.id,
                            "usdAnnual",
                            Math.max(0, Number(e.target.value) || 0),
                          )
                        }
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={ov.popular}
                        aria-label={`${meta.labelEn} popular badge`}
                        className={`admin-switch-btn ${ov.popular ? "on" : ""}`}
                        onClick={() => updatePlanField(meta.id, "popular", !ov.popular)}
                      >
                        <span className="admin-switch-handle" />
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={ov.enabled}
                        aria-label={`${meta.labelEn} enabled`}
                        className={`admin-switch-btn ${ov.enabled ? "on" : ""}`}
                        onClick={() => updatePlanField(meta.id, "enabled", !ov.enabled)}
                      >
                        <span className="admin-switch-handle" />
                      </button>
                    </td>
                    <td>
                      {onChangeUserPlan ? (
                        <button
                          type="button"
                          className={`admin-sm-btn ${isCurrent ? "success" : ""}`}
                          disabled={isCurrent}
                          onClick={() => onChangeUserPlan(meta.id)}
                        >
                          {isCurrent
                            ? isAr
                              ? "نشطة"
                              : "Active"
                            : isAr
                              ? "تعيين"
                              : "Set Active"}
                        </button>
                      ) : (
                        <span className="admin-cell-muted">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Special Access Codes Registry */}
      <div className="admin-sub-section-head">
        <h3 className="admin-serif-title">
          {isAr ? "سجل أكواد الاعتماد الخاصة" : "Special Access Codes Registry"}
        </h3>
        <span className="admin-source-tag">
          <i className="admin-sem-dot is-warn" aria-hidden="true" />
          <span>{isAr ? "تخزين محلي بالمتصفح" : "Local Browser Store"}</span>
        </span>
      </div>

      {codes.length === 0 ? (
        <AdminEmptyState
          icon="key"
          testId="admin-codes-empty"
          title={isAr ? "لا توجد أكواد مسجلة" : "No access codes issued"}
          description={
            isAr
              ? "أصدر كود اعتماد جديد للأندية أو الكشافين للوصول إلى المساحات الموثقة."
              : "Generate an access code to onboard a verified Club or Scout organization."
          }
          primaryAction={{
            label: isAr ? "إصدار كود جديد" : "Generate code",
            icon: "plus",
            onClick: onOpenCodeModal,
          }}
        />
      ) : (
        <div className="admin-table-container">
          <div className="admin-table-scroll">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>{isAr ? "الكود" : "Access Code"}</th>
                  <th>{isAr ? "الجهة" : "Role"}</th>
                  <th>{isAr ? "مُصدر إلى" : "Issued To"}</th>
                  <th>{isAr ? "تاريخ الإصدار" : "Issued"}</th>
                  <th>{isAr ? "الصلاحية" : "Expiry"}</th>
                  <th>{isAr ? "الحالة" : "Status"}</th>
                  <th className="admin-col-actions">
                    {isAr ? "الإجراءات" : "Actions"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {codes.map((c) => {
                  const isRevealed = Boolean(revealedCodes[c.code])
                  const expired = isExpiredEntry(c)
                  const isActive = c.status === "active" && !expired
                  return (
                    <tr key={c.code}>
                      <td>
                        <div className="admin-code-cell">
                          <span
                            className="code-pill"
                            dir="ltr"
                            data-testid={`code-value-${c.code}`}
                          >
                            {isRevealed ? c.code : maskAccessCode(c.code)}
                          </span>
                          <button
                            type="button"
                            className="admin-icon-inline-btn"
                            aria-label={
                              isRevealed
                                ? isAr
                                  ? `إخفاء الكود ${c.issuedTo}`
                                  : `Hide code for ${c.issuedTo}`
                                : isAr
                                  ? `إظهار الكود ${c.issuedTo}`
                                  : `Reveal code for ${c.issuedTo}`
                            }
                            aria-pressed={isRevealed}
                            onClick={() => toggleReveal(c.code)}
                          >
                            <AdminIcon
                              name={isRevealed ? "eyeOff" : "eye"}
                              size={14}
                            />
                          </button>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`admin-role-badge ${
                            c.role === "Club" ? "club" : "scout"
                          }`}
                        >
                          {c.role === "Club"
                            ? isAr
                              ? "نادي"
                              : "Club"
                            : isAr
                              ? "كشاف"
                              : "Scout"}
                        </span>
                      </td>
                      <td>
                        <strong>{c.issuedTo}</strong>
                      </td>
                      <td>
                        <span className="admin-timestamp">{c.issuedAt}</span>
                      </td>
                      <td>
                        <span className="admin-cell-muted admin-num" style={{ whiteSpace: "nowrap" }}>
                          {formatExpiryPresetLabel(
                            c.expiryPreset,
                            c.expiresAt,
                            lang,
                          )}
                        </span>
                      </td>
                      <td>
                        <span className="admin-status-tag">
                          <i
                            className={`admin-sem-dot ${
                              isActive ? "is-ok" : "is-err"
                            }`}
                            aria-hidden="true"
                          />
                          <span>
                            {expired
                              ? isAr
                                ? "منتهي"
                                : "Expired"
                              : isActive
                                ? isAr
                                  ? "نشط"
                                  : "Active"
                                : isAr
                                  ? "ملغي"
                                  : "Revoked"}
                          </span>
                        </span>
                      </td>
                      <td className="admin-col-actions">
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="admin-sm-btn"
                            onClick={() => onCopyCode(c.code)}
                            data-testid={`copy-code-${c.code}`}
                          >
                            <AdminIcon name="copy" size={12} />
                            <span>{isAr ? "نسخ" : "Copy"}</span>
                          </button>
                          {c.status === "active" && (
                            <button
                              type="button"
                              className="admin-sm-btn danger"
                              onClick={() => onRequestRevoke(c.code)}
                            >
                              {isAr ? "إلغاء" : "Revoke"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

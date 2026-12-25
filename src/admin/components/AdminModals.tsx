import { useEffect, useState } from "react"
import type { ProfileRow, SportSchemaRow } from "../../supabase"
import type { AdminRegistration } from "../adminStore"
import { AdminIcon } from "../AdminIcons"
import { maskAccessCode } from "../adminFormatters"

export type ExpiryPreset = "30d" | "90d" | "365d" | "never"

interface AdminModalsProps {
  lang: "en" | "ar"
  docViewerModalApp: AdminRegistration | null
  onCloseDocViewer: () => void
  onApproveFromDoc: (id: string) => void

  rejectModalTarget: AdminRegistration | null
  rejectReasonInput: string
  onRejectReasonChange: (value: string) => void
  onCloseReject: () => void
  onConfirmReject: () => void

  roleChangeTarget: ProfileRow | null
  newSelectedRole: string
  onNewRoleChange: (value: string) => void
  onCloseRoleModal: () => void
  onConfirmRoleChange: () => void

  banModalTarget: ProfileRow | null
  banActionType: "suspended" | "banned"
  banReasonText: string
  onBanActionTypeChange: (value: "suspended" | "banned") => void
  onBanReasonChange: (value: string) => void
  onCloseBanModal: () => void
  onConfirmBan: () => void

  showAddSportModal: boolean
  newSportName: string
  newSportId: string
  onNewSportNameChange: (value: string) => void
  onNewSportIdChange: (value: string) => void
  onCloseAddSport: () => void
  onConfirmAddSport: () => boolean

  showAddMetricModal: boolean
  activeSportSchema: SportSchemaRow | undefined
  newMetricLabel: string
  newMetricCategory: string
  newMetricUnit: string
  newMetricDefault: number
  onNewMetricLabelChange: (value: string) => void
  onNewMetricCategoryChange: (value: string) => void
  onNewMetricUnitChange: (value: string) => void
  onNewMetricDefaultChange: (value: number) => void
  onCloseAddMetric: () => void
  onConfirmAddMetric: () => boolean

  showCodeModal: boolean
  newCodeEntity: string
  newCodeRole: "Club" | "Scout"
  newCodeExpiry: ExpiryPreset
  generatedCodeResult: string | null
  onNewCodeEntityChange: (value: string) => void
  onNewCodeRoleChange: (value: "Club" | "Scout") => void
  onNewCodeExpiryChange: (value: ExpiryPreset) => void
  onCloseCodeModal: () => void
  onConfirmGenerateCode: () => boolean
  onCopyCode: (code: string) => void

  revokeTargetCode: string | null
  onCloseRevokeModal: () => void
  onConfirmRevokeCode: (code: string) => void

  showAddMemberModal?: boolean
  onCloseAddMemberModal?: () => void
  onConfirmAddMember?: (member: {
    full_name: string
    email: string
    role: string
    sport: string
    city: string
    country: string
    is_verified: boolean
  }) => void
}

export function AdminModals(props: AdminModalsProps) {
  const { lang } = props
  const isAr = lang === "ar"
  const [modalError, setModalError] = useState("")
  const [showCertHash, setShowCertHash] = useState(false)
  const [revealGeneratedCode, setRevealGeneratedCode] = useState(false)
  const [newMemberName, setNewMemberName] = useState("")
  const [newMemberEmail, setNewMemberEmail] = useState("")
  const [newMemberRole, setNewMemberRole] = useState("Player")
  const [newMemberSport, setNewMemberSport] = useState("Volleyball")
  const [newMemberCity, setNewMemberCity] = useState("Alexandria")
  const [newMemberCountry, setNewMemberCountry] = useState("Egypt")
  const [newMemberVerified, setNewMemberVerified] = useState(true)

  const hasOpenModal = Boolean(
    props.docViewerModalApp ||
      props.rejectModalTarget ||
      props.roleChangeTarget ||
      props.banModalTarget ||
      props.showAddSportModal ||
      props.showAddMetricModal ||
      props.showCodeModal ||
      props.revokeTargetCode ||
      props.showAddMemberModal,
  )

  useEffect(() => {
    setModalError("")
    setShowCertHash(false)
    setRevealGeneratedCode(false)
  }, [
    props.docViewerModalApp,
    props.showAddSportModal,
    props.showAddMetricModal,
    props.showCodeModal,
    props.revokeTargetCode,
    props.generatedCodeResult,
  ])

  useEffect(() => {
    if (!hasOpenModal) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      if (props.revokeTargetCode) props.onCloseRevokeModal()
      else if (props.showAddMemberModal) props.onCloseAddMemberModal?.()
      else if (props.showCodeModal) props.onCloseCodeModal()
      else if (props.showAddMetricModal) props.onCloseAddMetric()
      else if (props.showAddSportModal) props.onCloseAddSport()
      else if (props.banModalTarget) props.onCloseBanModal()
      else if (props.roleChangeTarget) props.onCloseRoleModal()
      else if (props.rejectModalTarget) props.onCloseReject()
      else if (props.docViewerModalApp) props.onCloseDocViewer()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [hasOpenModal, props])

  return (
    <>
      {props.docViewerModalApp && (
        <div
          className="admin-modal-backdrop"
          onClick={props.onCloseDocViewer}
        >
          <div
            className="admin-doc-viewer-modal"
            role="dialog"
            aria-modal="true"
            aria-label={
              isAr ? "فحص شهادة الاعتماد" : "Official accreditation certificate"
            }
            dir={isAr ? "rtl" : "ltr"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div>
                <span className="admin-section-kicker">
                  {isAr ? "فحص المستندات" : "Credential Verification"}
                </span>
                <h3>
                  {isAr
                    ? "شهادة الاعتماد الرسمية"
                    : "Official Accreditation Certificate"}
                </h3>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                aria-label={isAr ? "إغلاق" : "Close"}
                onClick={props.onCloseDocViewer}
              >
                <AdminIcon name="x" size={16} />
              </button>
            </div>

            <div className="admin-cert-canvas">
              <div className="admin-cert-header">
                <div className="admin-cert-title-block">
                  <h4>{props.docViewerModalApp.name}</h4>
                  <span>
                    {props.docViewerModalApp.documentType ||
                      "Official Federation License"}
                  </span>
                </div>
                <div className="admin-cert-seal" aria-hidden="true">
                  <AdminIcon name="award" size={22} />
                </div>
              </div>

              <div className="admin-cert-body">
                <div className="admin-cert-field">
                  <span>{isAr ? "رقم الترخيص" : "License Number"}</span>
                  <strong className="gold-code" dir="ltr">
                    {props.docViewerModalApp.licenseNumber || "EBBF-ALX-CLB-441"}
                  </strong>
                </div>

                <div className="admin-cert-field">
                  <span>{isAr ? "الجهة / المدينة" : "Jurisdiction"}</span>
                  <strong>
                    {props.docViewerModalApp.city},{" "}
                    {props.docViewerModalApp.country}
                  </strong>
                </div>

                <div className="admin-cert-field">
                  <span>{isAr ? "الرياضة" : "Primary Sport"}</span>
                  <strong>{props.docViewerModalApp.sport}</strong>
                </div>

                <div className="admin-cert-field">
                  <span>{isAr ? "المرفق" : "Attachment"}</span>
                  <strong dir="ltr">
                    {props.docViewerModalApp.proofFileName ||
                      "official_accreditation_seal.pdf"}
                  </strong>
                </div>

                <div className="admin-cert-field" style={{ gridColumn: "1 / -1" }}>
                  <span>{isAr ? "معيار التقييم" : "Benchmark Criteria"}</span>
                  <p>
                    {props.docViewerModalApp.benchmark ||
                      "Official sporting entity registration validated through national governing body."}
                  </p>
                </div>
              </div>

              <div className="admin-cert-footer">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    flexWrap: "wrap",
                  }}
                >
                  <span className="admin-status-tag">
                    <i
                      className={`admin-sem-dot ${
                        props.docViewerModalApp.status === "verified"
                          ? "is-ok"
                          : props.docViewerModalApp.status === "pending"
                            ? "is-warn"
                            : "is-err"
                      }`}
                      aria-hidden="true"
                    />
                    <span>
                      {props.docViewerModalApp.status.toUpperCase()}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="admin-link-btn"
                    aria-expanded={showCertHash}
                    onClick={() => setShowCertHash((prev) => !prev)}
                  >
                    <AdminIcon
                      name={showCertHash ? "chevronUp" : "chevronDown"}
                      size={14}
                    />
                    <span>
                      {isAr ? "تفاصيل التحقق التقنية" : "Technical verification details"}
                    </span>
                  </button>
                </div>

                {showCertHash && (
                  <div className="admin-tech-details-panel" dir="ltr">
                    <div className="admin-detail-row">
                      <span>Record Reference</span>
                      <strong className="code-text">
                        {props.docViewerModalApp.id}
                      </strong>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={props.onCloseDocViewer}
              >
                {isAr ? "إغلاق" : "Close"}
              </button>

              {props.docViewerModalApp.status === "pending" && (
                <button
                  type="button"
                  className="admin-primary-btn"
                  onClick={() => {
                    props.onApproveFromDoc(props.docViewerModalApp!.id)
                    props.onCloseDocViewer()
                  }}
                >
                  <AdminIcon name="check" size={14} />
                  <span>
                    {isAr ? "اعتماد وإصدار الكود" : "Approve & issue key"}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {props.rejectModalTarget && (
        <div className="admin-modal-backdrop" onClick={props.onCloseReject}>
          <div
            className="admin-modal-box"
            role="dialog"
            aria-modal="true"
            dir={isAr ? "rtl" : "ltr"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div>
                <span className="admin-section-kicker">
                  {isAr ? "رفض الاعتماد" : "Accreditation Rejection"}
                </span>
                <h3>
                  {isAr ? "رفض طلب الاعتماد" : "Decline Accreditation Request"}
                </h3>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                aria-label={isAr ? "إغلاق" : "Close"}
                onClick={props.onCloseReject}
              >
                <AdminIcon name="x" size={16} />
              </button>
            </div>

            <p className="admin-modal-copy">
              {isAr
                ? `اكتب سبب واضح لرفض طلب ${props.rejectModalTarget.name}.`
                : `Provide specific feedback for ${props.rejectModalTarget.name}.`}
            </p>

            <label className="admin-field-label">
              <span>{isAr ? "أسباب جاهزة" : "Quick presets"}</span>
              <select
                onChange={(e) => props.onRejectReasonChange(e.target.value)}
                defaultValue="Credentials unverified with sporting federation"
              >
                <option value="Credentials unverified with sporting federation">
                  {isAr
                    ? "بيانات الاعتماد غير موثقة بالاتحاد الرياضي"
                    : "Credentials unverified with sporting federation"}
                </option>
                <option value="Federation license registration is expired or unlisted">
                  {isAr
                    ? "رقم الرخصة منتهي أو غير مدرج"
                    : "Federation license registration is expired or unlisted"}
                </option>
                <option value="Incomplete accreditation documentation or missing badge seal">
                  {isAr
                    ? "المستندات ناقصة أو بدون ختم رسمي"
                    : "Incomplete accreditation documentation or missing badge seal"}
                </option>
                <option value="Official contact details could not be validated">
                  {isAr
                    ? "تعذّر التحقق من بيانات التواصل الرسمية"
                    : "Official contact details could not be validated"}
                </option>
              </select>
            </label>

            <label className="admin-field-label">
              <span>{isAr ? "ملاحظة المراجعة" : "Audit feedback"}</span>
              <textarea
                rows={4}
                value={props.rejectReasonInput}
                onChange={(e) => props.onRejectReasonChange(e.target.value)}
              />
            </label>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={props.onCloseReject}
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="button"
                className="admin-danger-solid-btn"
                onClick={props.onConfirmReject}
              >
                {isAr ? "تأكيد الرفض" : "Confirm rejection"}
              </button>
            </div>
          </div>
        </div>
      )}

      {props.roleChangeTarget && (
        <div className="admin-modal-backdrop" onClick={props.onCloseRoleModal}>
          <div
            className="admin-modal-box"
            role="dialog"
            aria-modal="true"
            dir={isAr ? "rtl" : "ltr"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div>
                <span className="admin-section-kicker">
                  {isAr ? "صلاحيات العضو" : "Member Access Level"}
                </span>
                <h3>{isAr ? "تعديل دور المستخدم" : "Update User Role"}</h3>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                aria-label={isAr ? "إغلاق" : "Close"}
                onClick={props.onCloseRoleModal}
              >
                <AdminIcon name="x" size={16} />
              </button>
            </div>

            <p className="admin-modal-copy">
              {isAr ? (
                <>
                  اختار الدور الجديد للمستخدم{" "}
                  <strong>{props.roleChangeTarget.full_name}</strong> (
                  <bdi dir="ltr">{props.roleChangeTarget.email}</bdi>).
                </>
              ) : (
                <>
                  Assign a new role for{" "}
                  <strong>{props.roleChangeTarget.full_name}</strong> (
                  {props.roleChangeTarget.email}).
                </>
              )}
            </p>

            <label className="admin-field-label">
              <span>{isAr ? "الدور" : "Platform role"}</span>
              <select
                value={props.newSelectedRole}
                onChange={(e) => props.onNewRoleChange(e.target.value)}
              >
                <option value="Player">
                  {isAr ? "لاعب (ملف رياضي)" : "Player (Standard athlete)"}
                </option>
                <option value="Club">
                  {isAr ? "نادي (إدارة فرق)" : "Club (Team & academy)"}
                </option>
                <option value="Scout">
                  {isAr ? "كشاف (تقييم مواهب)" : "Scout (Talent evaluator)"}
                </option>
                <option value="admin" disabled>
                  {isAr
                    ? "مدير — يوسف فقط (غير قابل للتعيين)"
                    : "Admin — Yussef only (not assignable)"}
                </option>
              </select>
            </label>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={props.onCloseRoleModal}
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="button"
                className="admin-primary-btn"
                onClick={props.onConfirmRoleChange}
              >
                {isAr ? "حفظ الدور" : "Confirm update"}
              </button>
            </div>
          </div>
        </div>
      )}

      {props.banModalTarget && (
        <div className="admin-modal-backdrop" onClick={props.onCloseBanModal}>
          <div
            className="admin-modal-box"
            role="dialog"
            aria-modal="true"
            dir={isAr ? "rtl" : "ltr"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div>
                <span className="admin-section-kicker">
                  {isAr ? "إجراء إداري" : "Disciplinary Enforcement"}
                </span>
                <h3>
                  {isAr
                    ? "تعليق أو حظر الحساب"
                    : "Suspend or Ban User Account"}
                </h3>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                aria-label={isAr ? "إغلاق" : "Close"}
                onClick={props.onCloseBanModal}
              >
                <AdminIcon name="x" size={16} />
              </button>
            </div>

            <p className="admin-modal-copy">
              {isAr ? (
                <>
                  تطبيق إجراء على حساب{" "}
                  <strong>{props.banModalTarget.full_name}</strong> (
                  <bdi dir="ltr">{props.banModalTarget.email}</bdi>).
                </>
              ) : (
                <>
                  Enforce platform standing for{" "}
                  <strong>{props.banModalTarget.full_name}</strong> (
                  {props.banModalTarget.email}).
                </>
              )}
            </p>

            <label className="admin-field-label">
              <span>{isAr ? "نوع الإجراء" : "Action type"}</span>
              <select
                value={props.banActionType}
                onChange={(e) =>
                  props.onBanActionTypeChange(
                    e.target.value as "suspended" | "banned",
                  )
                }
              >
                <option value="suspended">
                  {isAr ? "تعليق مؤقت" : "Suspension (temporary)"}
                </option>
                <option value="banned">
                  {isAr ? "حظر نهائي" : "Ban (permanent)"}
                </option>
              </select>
            </label>

            <label className="admin-field-label">
              <span>{isAr ? "السبب في سجل التدقيق" : "Audit log reason"}</span>
              <textarea
                rows={3}
                value={props.banReasonText}
                onChange={(e) => props.onBanReasonChange(e.target.value)}
                placeholder={
                  isAr
                    ? "اكتب سبب التعليق أو الحظر..."
                    : "Enter reason for suspension or ban…"
                }
              />
            </label>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={props.onCloseBanModal}
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="button"
                className="admin-danger-solid-btn"
                onClick={props.onConfirmBan}
              >
                {props.banActionType === "banned"
                  ? isAr
                    ? "تأكيد الحظر"
                    : "Enforce ban"
                  : isAr
                    ? "تأكيد التعليق"
                    : "Enforce suspension"}
              </button>
            </div>
          </div>
        </div>
      )}

      {props.showAddSportModal && (
        <div className="admin-modal-backdrop" onClick={props.onCloseAddSport}>
          <div
            className="admin-modal-box"
            role="dialog"
            aria-modal="true"
            dir={isAr ? "rtl" : "ltr"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div>
                <span className="admin-section-kicker">
                  {isAr ? "مخططات الرياضات" : "Dynamic Sport Schemas"}
                </span>
                <h3>{isAr ? "إضافة رياضة جديدة" : "Add New Sport Category"}</h3>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                aria-label={isAr ? "إغلاق" : "Close"}
                onClick={props.onCloseAddSport}
              >
                <AdminIcon name="x" size={16} />
              </button>
            </div>

            <label className="admin-field-label">
              <span>{isAr ? "اسم الرياضة" : "Sport name"}</span>
              <input
                type="text"
                placeholder={isAr ? "مثال: بادل، كرة يد" : "e.g. Padel, Handball"}
                value={props.newSportName}
                onChange={(e) => {
                  props.onNewSportNameChange(e.target.value)
                  if (modalError) setModalError("")
                }}
              />
            </label>

            <label className="admin-field-label">
              <span>{isAr ? "المعرّف (اختياري)" : "Schema ID (optional)"}</span>
              <input
                type="text"
                dir="ltr"
                placeholder="e.g. padel, handball"
                value={props.newSportId}
                onChange={(e) => props.onNewSportIdChange(e.target.value)}
              />
            </label>

            {modalError && (
              <p className="admin-inline-error" role="alert">
                {modalError}
              </p>
            )}

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={props.onCloseAddSport}
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="button"
                className="admin-primary-btn"
                onClick={() => {
                  if (!props.newSportName.trim()) {
                    setModalError(
                      isAr
                        ? "من فضلك اكتب اسم الرياضة."
                        : "Please enter a sport name.",
                    )
                    return
                  }
                  props.onConfirmAddSport()
                }}
              >
                {isAr ? "إنشاء المخطط" : "Create schema"}
              </button>
            </div>
          </div>
        </div>
      )}

      {props.showAddMetricModal && props.activeSportSchema && (
        <div className="admin-modal-backdrop" onClick={props.onCloseAddMetric}>
          <div
            className="admin-modal-box"
            role="dialog"
            aria-modal="true"
            dir={isAr ? "rtl" : "ltr"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div>
                <span className="admin-section-kicker">
                  {props.activeSportSchema.name}
                </span>
                <h3>{isAr ? "إضافة مؤشر أداء" : "Add Performance Metric"}</h3>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                aria-label={isAr ? "إغلاق" : "Close"}
                onClick={props.onCloseAddMetric}
              >
                <AdminIcon name="x" size={16} />
              </button>
            </div>

            <label className="admin-field-label">
              <span>{isAr ? "اسم المؤشر" : "Metric label"}</span>
              <input
                type="text"
                placeholder={
                  isAr
                    ? "مثال: مؤشر الرشاقة التفاعلية"
                    : "e.g. Reactive Agility Index"
                }
                value={props.newMetricLabel}
                onChange={(e) => {
                  props.onNewMetricLabelChange(e.target.value)
                  if (modalError) setModalError("")
                }}
              />
            </label>

            <label className="admin-field-label">
              <span>{isAr ? "التصنيف" : "Category"}</span>
              <select
                value={props.newMetricCategory}
                onChange={(e) =>
                  props.onNewMetricCategoryChange(e.target.value)
                }
              >
                <option value="Kinematics">Kinematics</option>
                <option value="Dynamics">Dynamics</option>
                <option value="Neuromuscular">Neuromuscular</option>
                <option value="Speed">Speed</option>
                <option value="Agility">Agility</option>
                <option value="Safety">Safety</option>
                <option value="Skill">Skill</option>
              </select>
            </label>

            <div className="admin-modal-two-col">
              <label className="admin-field-label">
                <span>{isAr ? "الوحدة" : "Unit"}</span>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="cm, ms, m/s²"
                  value={props.newMetricUnit}
                  onChange={(e) => props.onNewMetricUnitChange(e.target.value)}
                />
              </label>

              <label className="admin-field-label">
                <span>{isAr ? "القيمة الافتراضية" : "Default value"}</span>
                <input
                  type="number"
                  dir="ltr"
                  value={props.newMetricDefault}
                  onChange={(e) =>
                    props.onNewMetricDefaultChange(
                      parseFloat(e.target.value) || 0,
                    )
                  }
                />
              </label>
            </div>

            {modalError && (
              <p className="admin-inline-error" role="alert">
                {modalError}
              </p>
            )}

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={props.onCloseAddMetric}
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="button"
                className="admin-primary-btn"
                onClick={() => {
                  if (!props.newMetricLabel.trim()) {
                    setModalError(
                      isAr
                        ? "من فضلك اكتب اسم المؤشر."
                        : "Please enter a metric label.",
                    )
                    return
                  }
                  props.onConfirmAddMetric()
                }}
              >
                {isAr ? "إضافة المؤشر" : "Add metric"}
              </button>
            </div>
          </div>
        </div>
      )}

      {props.showCodeModal && (
        <div className="admin-modal-backdrop" onClick={props.onCloseCodeModal}>
          <div
            className="admin-modal-box"
            role="dialog"
            aria-modal="true"
            dir={isAr ? "rtl" : "ltr"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div>
                <span className="admin-section-kicker">
                  {isAr ? "إصدار كود اعتماد" : "Access Key Dispatch"}
                </span>
                <h3>
                  {isAr ? "إصدار كود دخول خاص" : "Issue Special Access Code"}
                </h3>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                aria-label={isAr ? "إغلاق" : "Close"}
                onClick={props.onCloseCodeModal}
              >
                <AdminIcon name="x" size={16} />
              </button>
            </div>

            <label className="admin-field-label">
              <span>{isAr ? "اسم الجهة / النادي" : "Recipient entity name"}</span>
              <input
                type="text"
                placeholder={
                  isAr
                    ? "مثال: أكاديمية صقور الإسكندرية"
                    : "e.g. Egyptian Olympic Youth Academy"
                }
                value={props.newCodeEntity}
                onChange={(e) => {
                  props.onNewCodeEntityChange(e.target.value)
                  if (modalError) setModalError("")
                }}
              />
            </label>

            <div className="admin-modal-two-col">
              <label className="admin-field-label">
                <span>{isAr ? "نوع الصلاحية" : "Target role"}</span>
                <select
                  value={props.newCodeRole}
                  onChange={(e) =>
                    props.onNewCodeRoleChange(
                      e.target.value as "Club" | "Scout",
                    )
                  }
                >
                  <option value="Club">
                    {isAr ? "نادي / أكاديمية" : "Club / Academy"}
                  </option>
                  <option value="Scout">
                    {isAr ? "كشاف محترف" : "Pro Scout"}
                  </option>
                </select>
              </label>

              <label className="admin-field-label">
                <span>{isAr ? "مدة الصلاحية" : "Code expiry"}</span>
                <select
                  data-testid="admin-code-expiry-select"
                  value={props.newCodeExpiry}
                  onChange={(e) =>
                    props.onNewCodeExpiryChange(e.target.value as ExpiryPreset)
                  }
                >
                  <option value="30d">
                    {isAr ? "30 يوم" : "30 days"}
                  </option>
                  <option value="90d">
                    {isAr ? "90 يوم" : "90 days"}
                  </option>
                  <option value="365d">
                    {isAr ? "سنة واحدة" : "1 year"}
                  </option>
                  <option value="never">
                    {isAr ? "بدون انتهاء" : "No expiry"}
                  </option>
                </select>
              </label>
            </div>

            {modalError && (
              <p className="admin-inline-error" role="alert">
                {modalError}
              </p>
            )}

            {props.generatedCodeResult && (
              <div className="admin-code-result-card">
                <span>
                  {isAr ? "تم إصدار الكود بنجاح:" : "Issued access code:"}
                </span>
                <strong dir="ltr">
                  {revealGeneratedCode
                    ? props.generatedCodeResult
                    : maskAccessCode(props.generatedCodeResult)}
                </strong>
                <div className="admin-issued-code-actions">
                  <button
                    type="button"
                    className="admin-secondary-btn"
                    onClick={() => setRevealGeneratedCode((prev) => !prev)}
                  >
                    <AdminIcon
                      name={revealGeneratedCode ? "eyeOff" : "eye"}
                      size={13}
                    />
                    <span>
                      {revealGeneratedCode
                        ? isAr
                          ? "إخفاء"
                          : "Hide"
                        : isAr
                          ? "إظهار"
                          : "Reveal"}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="admin-copy-code-btn"
                    onClick={() => props.onCopyCode(props.generatedCodeResult!)}
                  >
                    <AdminIcon name="copy" size={13} />
                    <span>{isAr ? "نسخ الكود" : "Copy code"}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={props.onCloseCodeModal}
              >
                {isAr ? "إغلاق" : "Close"}
              </button>
              <button
                type="button"
                className="admin-primary-btn"
                onClick={() => {
                  if (!props.newCodeEntity.trim()) {
                    setModalError(
                      isAr
                        ? "من فضلك اكتب اسم النادي أو الكشاف."
                        : "Please provide the Club or Scout entity name.",
                    )
                    return
                  }
                  props.onConfirmGenerateCode()
                }}
              >
                <AdminIcon name="key" size={14} />
                <span>{isAr ? "إصدار الكود" : "Generate code"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {props.revokeTargetCode && (
        <div
          className="admin-modal-backdrop"
          onClick={props.onCloseRevokeModal}
        >
          <div
            className="admin-modal-box"
            role="dialog"
            aria-modal="true"
            data-testid="admin-revoke-modal"
            dir={isAr ? "rtl" : "ltr"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div>
                <span className="admin-section-kicker">
                  {isAr ? "تأكيد الإلغاء" : "Security Revocation"}
                </span>
                <h3>{isAr ? "إلغاء كود الاعتماد" : "Revoke Access Code"}</h3>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                aria-label={isAr ? "إغلاق" : "Close"}
                onClick={props.onCloseRevokeModal}
              >
                <AdminIcon name="x" size={16} />
              </button>
            </div>

            <p className="admin-modal-copy">
              {isAr ? (
                <>
                  هل أنت متأكد من إلغاء الكود{" "}
                  <strong className="code-pill" dir="ltr">
                    {maskAccessCode(props.revokeTargetCode)}
                  </strong>
                  ؟ لن يتمكن أي مستخدم جديد من التفعيل به.
                </>
              ) : (
                <>
                  Are you sure you want to revoke{" "}
                  <strong className="code-pill" dir="ltr">
                    {maskAccessCode(props.revokeTargetCode)}
                  </strong>
                  ? New registrations will no longer be able to use this code.
                </>
              )}
            </p>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={props.onCloseRevokeModal}
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="button"
                className="admin-danger-solid-btn"
                data-testid="admin-confirm-revoke-btn"
                onClick={() => props.onConfirmRevokeCode(props.revokeTargetCode!)}
              >
                {isAr ? "تأكيد إلغاء الكود" : "Revoke code"}
              </button>
            </div>
          </div>
        </div>
      )}
      {props.showAddMemberModal && props.onConfirmAddMember && (
        <div
          className="admin-modal-backdrop"
          onClick={() => props.onCloseAddMemberModal?.()}
        >
          <div
            className="admin-modal-box"
            role="dialog"
            aria-modal="true"
            data-testid="admin-add-member-modal"
            dir={isAr ? "rtl" : "ltr"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div>
                <span className="admin-section-kicker">
                  {isAr ? "دليل الأعضاء" : "Member Directory"}
                </span>
                <h3>{isAr ? "إضافة عضو جديد" : "Add New Member"}</h3>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                aria-label={isAr ? "إغلاق" : "Close"}
                onClick={() => props.onCloseAddMemberModal?.()}
              >
                <AdminIcon name="x" size={16} />
              </button>
            </div>

            <div className="admin-modal-two-col">
              <label className="admin-field-label">
                <span>{isAr ? "الاسم الكامل" : "Full name"}</span>
                <input
                  type="text"
                  data-testid="admin-add-member-name"
                  placeholder={isAr ? "مثال: عمر خالد" : "e.g. Omar Khaled"}
                  value={newMemberName}
                  onChange={(e) => {
                    setNewMemberName(e.target.value)
                    if (modalError) setModalError("")
                  }}
                />
              </label>

              <label className="admin-field-label">
                <span>{isAr ? "البريد الإلكتروني" : "Email address"}</span>
                <input
                  type="email"
                  dir="ltr"
                  data-testid="admin-add-member-email"
                  placeholder="athlete@scot.io"
                  value={newMemberEmail}
                  onChange={(e) => {
                    setNewMemberEmail(e.target.value)
                    if (modalError) setModalError("")
                  }}
                />
              </label>
            </div>

            <div className="admin-modal-two-col">
              <label className="admin-field-label">
                <span>{isAr ? "الدور" : "Role"}</span>
                <select
                  value={newMemberRole}
                  onChange={(e) => setNewMemberRole(e.target.value)}
                >
                  <option value="Player">Player</option>
                  <option value="Club">Club</option>
                  <option value="Scout">Scout</option>
                  <option value="admin" disabled>
                    {isAr ? "مدير — يوسف فقط" : "Admin — Yussef only"}
                  </option>
                </select>
              </label>

              <label className="admin-field-label">
                <span>{isAr ? "الرياضة" : "Sport"}</span>
                <input
                  type="text"
                  value={newMemberSport}
                  onChange={(e) => setNewMemberSport(e.target.value)}
                />
              </label>
            </div>

            <div className="admin-modal-two-col">
              <label className="admin-field-label">
                <span>{isAr ? "المدينة" : "City"}</span>
                <input
                  type="text"
                  value={newMemberCity}
                  onChange={(e) => setNewMemberCity(e.target.value)}
                />
              </label>

              <label className="admin-field-label">
                <span>{isAr ? "الدولة" : "Country"}</span>
                <input
                  type="text"
                  value={newMemberCountry}
                  onChange={(e) => setNewMemberCountry(e.target.value)}
                />
              </label>
            </div>

            <label
              className="admin-field-label"
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <input
                type="checkbox"
                checked={newMemberVerified}
                onChange={(e) => setNewMemberVerified(e.target.checked)}
                style={{ width: 16, height: 16 }}
              />
              <span>
                {isAr ? "منح شارة التوثيق مباشرة" : "Mark account as verified"}
              </span>
            </label>

            {modalError && (
              <p className="admin-inline-error" role="alert">
                {modalError}
              </p>
            )}

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={() => props.onCloseAddMemberModal?.()}
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="button"
                className="admin-primary-btn"
                data-testid="admin-confirm-add-member-btn"
                onClick={() => {
                  if (!newMemberName.trim() || !newMemberEmail.trim()) {
                    setModalError(
                      isAr
                        ? "من فضلك أدخل الاسم والبريد الإلكتروني."
                        : "Please enter both full name and email address.",
                    )
                    return
                  }
                  props.onConfirmAddMember?.({
                    full_name: newMemberName.trim(),
                    email: newMemberEmail.trim(),
                    role: newMemberRole,
                    sport: newMemberSport.trim() || "Volleyball",
                    city: newMemberCity.trim() || "Alexandria",
                    country: newMemberCountry.trim() || "Egypt",
                    is_verified: newMemberVerified,
                  })
                  setNewMemberName("")
                  setNewMemberEmail("")
                  setModalError("")
                }}
              >
                <AdminIcon name="plus" size={14} />
                <span>{isAr ? "إضافة العضو" : "Add member"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

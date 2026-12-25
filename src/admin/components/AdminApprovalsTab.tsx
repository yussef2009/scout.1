import { useState } from "react"
import type { AdminRegistration } from "../adminStore"
import { AdminIcon } from "../AdminIcons"
import { maskAccessCode } from "../adminFormatters"
import { AdminEmptyState } from "./AdminEmptyState"

interface AdminApprovalsTabProps {
  lang: "en" | "ar"
  registrations: AdminRegistration[]
  filteredRegistrations: AdminRegistration[]
  pendingCount: number
  verifiedCount: number
  filterRole: "all" | "pending" | "verified" | "Club" | "Scout"
  searchQuery: string
  registrationsSource?: "supabase" | "local_fallback"
  onFilterChange: (value: "all" | "pending" | "verified" | "Club" | "Scout") => void
  onSearchChange: (value: string) => void
  onOpenCodeModal: () => void
  onInspectDoc: (app: AdminRegistration) => void
  onCopyCode: (code: string) => void
  onApprove: (id: string) => void
  onReject: (app: AdminRegistration) => void
  onReissue: (app: AdminRegistration) => void
}

export function AdminApprovalsTab({
  lang,
  registrations,
  filteredRegistrations,
  pendingCount,
  verifiedCount,
  filterRole,
  searchQuery,
  registrationsSource = "local_fallback",
  onFilterChange,
  onSearchChange,
  onOpenCodeModal,
  onInspectDoc,
  onCopyCode,
  onApprove,
  onReject,
  onReissue,
}: AdminApprovalsTabProps) {
  const isAr = lang === "ar"
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({})
  const hasFilters = filterRole !== "all" || Boolean(searchQuery.trim())

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div className="admin-tab-pane" data-testid="admin-approvals-tab">
      <div className="admin-pane-header">
        <div>
          <span className="admin-section-kicker">
            {isAr ? "مسار المراجعة والاعتماد" : "Verification Pipeline"}
          </span>
          <h2>
            {isAr
              ? "طلبات اعتماد الأندية والكشافين"
              : "Club & Scout Accreditation Queue"}
          </h2>
          <p>
            {isAr
              ? "راجع بيانات التراخيص والمستندات الرسمية. عند الموافقة يتم إصدار كود دخول خاص مخفي افتراضياً."
              : "Review submitted credentials and federation licenses. Approved organizations receive a masked access code you can copy or reveal."}
          </p>
        </div>

        <div className="admin-header-actions-group">
          <span className="admin-source-tag">
            <i
              className={`admin-sem-dot ${
                registrationsSource === "supabase" ? "is-ok" : "is-warn"
              }`}
              aria-hidden="true"
            />
            <span>
              {registrationsSource === "supabase"
                ? isAr
                  ? "متصل بقاعدة البيانات"
                  : "Live (Supabase)"
                : isAr
                  ? "تخزين محلي بالمتصفح"
                  : "Local Browser Store"}
            </span>
          </span>
          <button
            type="button"
            className="admin-primary-btn"
            onClick={onOpenCodeModal}
          >
            <AdminIcon name="plus" size={14} />
            <span>{isAr ? "إصدار كود يدوي" : "Issue manual code"}</span>
          </button>
        </div>
      </div>

      <div className="admin-controls-bar">
        <div className="admin-search-input-wrap">
          <AdminIcon name="search" size={15} />
          <input
            type="text"
            placeholder={
              isAr
                ? "ابحث باسم النادي أو الإيميل أو الدولة..."
                : "Search applicants by club, email, country, or sport…"
            }
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="admin-clear-btn"
              onClick={() => onSearchChange("")}
              aria-label={isAr ? "مسح البحث" : "Clear search"}
            >
              <AdminIcon name="x" size={14} />
            </button>
          )}
        </div>

        <div className="admin-filter-pills">
          {(
            [
              { id: "all", label: isAr ? "الكل" : "All", count: registrations.length },
              { id: "pending", label: isAr ? "قيد المراجعة" : "Pending", count: pendingCount },
              { id: "verified", label: isAr ? "معتمد" : "Verified", count: verifiedCount },
              { id: "Club", label: isAr ? "أندية" : "Clubs" },
              { id: "Scout", label: isAr ? "كشافون" : "Scouts" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              className={`admin-filter-pill ${filterRole === f.id ? "active" : ""}`}
              onClick={() => onFilterChange(f.id)}
            >
              <span>{f.label}</span>
              {"count" in f && typeof f.count === "number" && (
                <b className="admin-filter-pill-count admin-num">{f.count}</b>
              )}
            </button>
          ))}
        </div>
      </div>

      {filteredRegistrations.length === 0 ? (
        <AdminEmptyState
          icon="folder"
          testId="admin-approvals-empty"
          title={
            hasFilters
              ? isAr
                ? "لا توجد طلبات مطابقة"
                : "No matching accreditation requests"
              : isAr
                ? "قائمة الاعتماد فارغة"
                : "Accreditation queue is clear"
          }
          description={
            hasFilters
              ? isAr
                ? "امسح البحث أو أعد ضبط الفلاتر لعرض جميع الطلبات."
                : "Clear your search or reset filters to view all Club and Scout requests."
              : isAr
                ? "تمت معالجة كل الطلبات الحالية. يمكنك إصدار كود دخول يدوي لنادي أو كشاف."
                : "All current Club and Scout requests have been processed. Issue a manual access code if onboarding directly."
          }
          primaryAction={
            hasFilters
              ? {
                  label: isAr ? "إعادة ضبط التصفية" : "Reset filters",
                  icon: "refresh",
                  onClick: () => {
                    onFilterChange("all")
                    onSearchChange("")
                  },
                }
              : {
                  label: isAr ? "إصدار كود يدوي" : "Issue manual code",
                  icon: "plus",
                  onClick: onOpenCodeModal,
                }
          }
        />
      ) : (
        <div className="admin-registrations-grid">
          {filteredRegistrations.map((app) => {
            const isRevealed = Boolean(revealedIds[app.id])
            const dotClass =
              app.status === "verified"
                ? "is-ok"
                : app.status === "pending"
                  ? "is-warn"
                  : "is-err"

            return (
              <article
                key={app.id}
                className={`admin-registration-card status-${app.status}`}
              >
                <div className="admin-card-top-row">
                  <div className="admin-applicant-meta">
                    <span
                      className={`admin-role-badge ${
                        app.role === "Club" ? "club" : "scout"
                      }`}
                    >
                      <AdminIcon
                        name={app.role === "Club" ? "building" : "target"}
                        size={13}
                      />
                      <span>
                        {app.role === "Club"
                          ? isAr
                            ? "نادي / أكاديمية"
                            : "Club / Academy"
                          : isAr
                            ? "كشاف محترف"
                            : "Pro Scout"}
                      </span>
                    </span>
                    <span className="admin-timestamp">{app.submittedAt}</span>
                  </div>

                  <span className="admin-status-tag">
                    <i
                      className={`admin-sem-dot ${dotClass}`}
                      aria-hidden="true"
                    />
                    <span>
                      {app.status === "pending"
                        ? isAr
                          ? "في انتظار المراجعة"
                          : "Pending"
                        : app.status === "verified"
                          ? isAr
                            ? "معتمد"
                            : "Verified"
                          : isAr
                            ? "مرفوض"
                            : "Rejected"}
                    </span>
                  </span>
                </div>

                <div className="admin-card-body">
                  <h3 className="admin-applicant-name">{app.name}</h3>
                  <div className="admin-details-table">
                    <div className="admin-detail-row">
                      <span>{isAr ? "البريد الإلكتروني" : "Contact email"}</span>
                      <strong dir="ltr">{app.email}</strong>
                    </div>
                    <div className="admin-detail-row">
                      <span>{isAr ? "الموقع" : "Location"}</span>
                      <strong>
                        {app.city}, {app.country}
                      </strong>
                    </div>
                    <div className="admin-detail-row">
                      <span>{isAr ? "الرياضة الأساسية" : "Primary sport"}</span>
                      <strong>{app.sport}</strong>
                    </div>
                    {app.organizationType && (
                      <div className="admin-detail-row">
                        <span>{isAr ? "نوع الجهة" : "Org type"}</span>
                        <strong>{app.organizationType}</strong>
                      </div>
                    )}
                    {app.licenseNumber && (
                      <div className="admin-detail-row">
                        <span>{isAr ? "رقم الرخصة" : "License ID"}</span>
                        <strong className="code-text" dir="ltr">
                          {app.licenseNumber}
                        </strong>
                      </div>
                    )}
                    {app.phone && (
                      <div className="admin-detail-row">
                        <span>{isAr ? "الهاتف" : "Phone"}</span>
                        <strong dir="ltr">{app.phone}</strong>
                      </div>
                    )}
                    {app.benchmark && (
                      <div className="admin-detail-row full-width">
                        <span>{isAr ? "معيار الاختيار" : "Benchmark"}</span>
                        <p className="admin-benchmark-note">{app.benchmark}</p>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    className="admin-secondary-btn admin-btn-full"
                    style={{ marginTop: 12 }}
                    onClick={() => onInspectDoc(app)}
                  >
                    <AdminIcon name="eye" size={14} />
                    <span>
                      {isAr
                        ? "فحص مستندات الاعتماد"
                        : "Inspect accreditation proof"}
                    </span>
                  </button>

                  {app.status === "verified" && app.specialCode && (
                    <div className="admin-issued-code-card">
                      <div>
                        <span className="issued-code-label">
                          {isAr ? "الكود الخاص المعتمد" : "Assigned access code"}
                        </span>
                        <strong className="issued-code-value" dir="ltr">
                          {isRevealed
                            ? app.specialCode
                            : maskAccessCode(app.specialCode)}
                        </strong>
                      </div>
                      <div className="admin-issued-code-actions">
                        <button
                          type="button"
                          className="admin-icon-inline-btn"
                          aria-label={
                            isRevealed
                              ? isAr
                                ? "إخفاء الكود"
                                : "Hide code"
                              : isAr
                                ? "إظهار الكود"
                                : "Reveal code"
                          }
                          aria-pressed={isRevealed}
                          onClick={() => toggleReveal(app.id)}
                        >
                          <AdminIcon
                            name={isRevealed ? "eyeOff" : "eye"}
                            size={14}
                          />
                        </button>
                        <button
                          type="button"
                          className="admin-copy-code-btn"
                          onClick={() => onCopyCode(app.specialCode!)}
                        >
                          <AdminIcon name="copy" size={13} />
                          <span>{isAr ? "نسخ" : "Copy"}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {app.notes && (
                    <div className="admin-notes-callout">
                      <span>{isAr ? "ملاحظة المراجعة" : "Audit note"}</span>
                      <p>{app.notes}</p>
                    </div>
                  )}
                </div>

                <div className="admin-card-actions">
                  {app.status === "pending" && (
                    <>
                      <button
                        type="button"
                        className="admin-verify-btn"
                        onClick={() => onApprove(app.id)}
                      >
                        <AdminIcon name="check" size={14} />
                        <span>
                          {isAr ? "اعتماد وإصدار كود" : "Approve & issue code"}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="admin-reject-btn"
                        onClick={() => onReject(app)}
                      >
                        {isAr ? "رفض" : "Decline"}
                      </button>
                    </>
                  )}
                  {app.status === "verified" && (
                    <button
                      type="button"
                      className="admin-reissue-btn"
                      onClick={() => onReissue(app)}
                    >
                      <AdminIcon name="refresh" size={13} />
                      <span>
                        {isAr ? "إعادة إصدار كود جديد" : "Re-issue access code"}
                      </span>
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

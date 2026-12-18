import type { AdminRegistration } from "../adminStore"
import { AdminIcon } from "../AdminIcons"

interface AdminApprovalsTabProps {
  lang: "en" | "ar"
  registrations: AdminRegistration[]
  filteredRegistrations: AdminRegistration[]
  pendingCount: number
  verifiedCount: number
  filterRole: "all" | "pending" | "verified" | "Club" | "Scout"
  searchQuery: string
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
              ? "راجع بيانات التراخيص والمستندات الرسمية. عند الموافقة يتم إصدار كود دخول خاص للمؤسسة."
              : "Review submitted credentials and federation licenses. Approved organizations receive a unique access code."}
          </p>
        </div>

        <div className="admin-header-actions-group">
          <button
            type="button"
            className="admin-primary-btn"
            onClick={onOpenCodeModal}
          >
            <AdminIcon name="plus" size={14} />
            <span>
              {isAr ? "إصدار كود يدوي" : "Issue manual code"}
            </span>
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
                ? "ابحث باسم النادي أو الإيميل أو الدولة أو الكود..."
                : "Search applicants by club, email, country, or code…"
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
              <AdminIcon name="x" size={13} />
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
                <b className="admin-filter-pill-count">{f.count}</b>
              )}
            </button>
          ))}
        </div>
      </div>

      {filteredRegistrations.length === 0 ? (
        <div className="admin-empty-state">
          <span className="admin-empty-icon">
            <AdminIcon name="folder" size={28} />
          </span>
          <h3>
            {isAr
              ? "لا توجد طلبات مطابقة"
              : "No matching accreditation requests"}
          </h3>
          <p>
            {isAr
              ? "تمت معالجة كل طلبات الأندية والكشافين الحالية."
              : "All current Club and Scout requests have been processed."}
          </p>
        </div>
      ) : (
        <div className="admin-registrations-grid">
          {filteredRegistrations.map((app) => (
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
                      size={12}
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

                <span className={`admin-status-tag ${app.status}`}>
                  <AdminIcon
                    name={
                      app.status === "pending"
                        ? "clock"
                        : app.status === "verified"
                          ? "check"
                          : "x"
                    }
                    size={11}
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
                        {app.specialCode}
                      </strong>
                    </div>
                    <button
                      type="button"
                      className="admin-copy-code-btn"
                      onClick={() => onCopyCode(app.specialCode!)}
                    >
                      <AdminIcon name="copy" size={13} />
                      <span>{isAr ? "نسخ" : "Copy"}</span>
                    </button>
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
          ))}
        </div>
      )}
    </div>
  )
}

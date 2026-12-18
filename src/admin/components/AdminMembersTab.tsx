import type { ProfileRow } from "../../supabase"
import { AdminIcon } from "../AdminIcons"

interface AdminMembersTabProps {
  lang: "en" | "ar"
  paginatedProfiles: ProfileRow[]
  filteredCount: number
  currentPage: number
  totalPages: number
  pageSize: number
  memberSearch: string
  memberRoleFilter: string
  memberStatusFilter: string
  onSearchChange: (value: string) => void
  onRoleFilterChange: (value: string) => void
  onStatusFilterChange: (value: string) => void
  onPageChange: (page: number) => void
  onSyncRoster: () => void
  onToggleVerification: (profile: ProfileRow) => void
  onOpenRoleModal: (profile: ProfileRow) => void
  onRestoreUser: (profile: ProfileRow) => void
  onOpenBanModal: (profile: ProfileRow) => void
}

export function AdminMembersTab({
  lang,
  paginatedProfiles,
  filteredCount,
  currentPage,
  totalPages,
  pageSize,
  memberSearch,
  memberRoleFilter,
  memberStatusFilter,
  onSearchChange,
  onRoleFilterChange,
  onStatusFilterChange,
  onPageChange,
  onSyncRoster,
  onToggleVerification,
  onOpenRoleModal,
  onRestoreUser,
  onOpenBanModal,
}: AdminMembersTabProps) {
  const isAr = lang === "ar"
  const startRow = filteredCount === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endRow = Math.min(currentPage * pageSize, filteredCount)

  return (
    <div className="admin-tab-pane" data-testid="admin-members-tab">
      <div className="admin-pane-header">
        <div>
          <span className="admin-section-kicker">
            {isAr ? "قاعدة بيانات الأعضاء" : "Database Roster"}
          </span>
          <h2>
            {isAr
              ? "دليل الأعضاء وإدارة الصلاحيات"
              : "Member Directory & Access Governance"}
          </h2>
          <p>
            {isAr
              ? "استعرض اللاعبين والأندية والكشافين. عدّل الأدوار، فعّل التوثيق، وأدر حالة الحسابات."
              : "Inspect registered athletes, organizations, and scouts. Manage roles, accreditation badges, and account standing."}
          </p>
        </div>

        <div className="admin-header-actions-group">
          <button
            type="button"
            className="admin-primary-btn"
            onClick={onSyncRoster}
          >
            <AdminIcon name="refresh" size={14} />
            <span>{isAr ? "مزامنة القائمة" : "Sync roster"}</span>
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
                ? "ابحث بالاسم أو الإيميل أو الرياضة أو المدينة..."
                : "Search by name, email, sport, or city…"
            }
            value={memberSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            data-testid="admin-member-search"
          />
          {memberSearch && (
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
          {[
            { id: "all", label: isAr ? "الكل" : "All roles" },
            { id: "player", label: isAr ? "اللاعبون" : "Players" },
            { id: "club", label: isAr ? "الأندية" : "Clubs" },
            { id: "scout", label: isAr ? "الكشافون" : "Scouts" },
            { id: "admin", label: isAr ? "الإدارة" : "Admins" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              className={`admin-filter-pill ${memberRoleFilter === f.id ? "active" : ""}`}
              onClick={() => onRoleFilterChange(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="admin-filter-pills">
          {[
            { id: "all", label: isAr ? "كل الحالات" : "All status" },
            { id: "verified", label: isAr ? "موثق" : "Verified" },
            { id: "suspended", label: isAr ? "معلّق" : "Suspended" },
            { id: "banned", label: isAr ? "محظور" : "Banned" },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              className={`admin-filter-pill ${memberStatusFilter === s.id ? "active" : ""}`}
              onClick={() => onStatusFilterChange(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-table-container">
        <div className="admin-table-scroll">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>{isAr ? "المستخدم" : "User / Athlete"}</th>
                <th>{isAr ? "الدور" : "Role"}</th>
                <th>{isAr ? "الرياضة" : "Sport"}</th>
                <th>{isAr ? "الموقع" : "Location"}</th>
                <th>{isAr ? "التوثيق" : "Accreditation"}</th>
                <th>{isAr ? "الحالة" : "Status"}</th>
                <th className="admin-col-actions">
                  {isAr ? "الإجراءات" : "Actions"}
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedProfiles.length === 0 ? (
                <tr>
                  <td colSpan={7} className="admin-table-empty">
                    {isAr
                      ? "لا يوجد أعضاء مطابقين للبحث أو الفلتر الحالي."
                      : "No users match the current search and filter criteria."}
                  </td>
                </tr>
              ) : (
                paginatedProfiles.map((p) => {
                  const roleClass = (p.role || "player").toLowerCase()
                  const statusClass = (p.status || "active").toLowerCase()
                  const initials = (p.full_name || p.email || "U")
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()

                  return (
                    <tr key={p.id}>
                      <td>
                        <div className="admin-user-cell">
                          <div className="admin-user-avatar" aria-hidden="true">
                            {initials}
                          </div>
                          <div className="admin-user-info">
                            <strong>{p.full_name || "Unnamed Member"}</strong>
                            <small dir="ltr">{p.email}</small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className={`admin-role-chip ${roleClass}`}>
                          {p.role}
                        </span>
                      </td>

                      <td>
                        <strong>{p.sport || "Volleyball"}</strong>
                      </td>

                      <td className="admin-cell-muted">
                        {p.city ? `${p.city}, ` : ""}
                        {p.country || "Egypt"}
                      </td>

                      <td>
                        <button
                          type="button"
                          className={`admin-verify-pill ${p.is_verified ? "is-verified" : "not-verified"}`}
                          onClick={() => onToggleVerification(p)}
                          title={
                            isAr
                              ? "تبديل حالة التوثيق"
                              : "Toggle accreditation status"
                          }
                        >
                          <AdminIcon
                            name={p.is_verified ? "check" : "clock"}
                            size={12}
                          />
                          <span>
                            {p.is_verified
                              ? isAr
                                ? "موثق"
                                : "Accredited"
                              : isAr
                                ? "غير موثق"
                                : "Unverified"}
                          </span>
                        </button>
                      </td>

                      <td>
                        <span className={`admin-status-badge ${statusClass}`}>
                          <i className="admin-status-dot" aria-hidden="true" />
                          {(p.status || "active").toUpperCase()}
                        </span>
                      </td>

                      <td className="admin-col-actions">
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="admin-sm-btn"
                            onClick={() => onOpenRoleModal(p)}
                          >
                            {isAr ? "الدور" : "Role"}
                          </button>

                          {p.status === "banned" || p.status === "suspended" ? (
                            <button
                              type="button"
                              className="admin-sm-btn success"
                              onClick={() => onRestoreUser(p)}
                            >
                              {isAr ? "استعادة" : "Restore"}
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="admin-sm-btn danger"
                              onClick={() => onOpenBanModal(p)}
                            >
                              {isAr ? "إجراء" : "Discipline"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="admin-pagination-bar">
          <span className="admin-pagination-meta">
            {isAr
              ? `عرض ${startRow} - ${endRow} من ${filteredCount} عضو`
              : `Showing ${startRow}–${endRow} of ${filteredCount} members`}
          </span>

          <div className="admin-pagination-controls">
            <button
              type="button"
              className="admin-page-btn"
              disabled={currentPage === 1}
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            >
              <AdminIcon
                name={isAr ? "chevronRight" : "chevronLeft"}
                size={13}
              />
              <span>{isAr ? "السابق" : "Prev"}</span>
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
              <button
                key={pg}
                type="button"
                className={`admin-page-btn ${currentPage === pg ? "active" : ""}`}
                onClick={() => onPageChange(pg)}
              >
                {pg}
              </button>
            ))}

            <button
              type="button"
              className="admin-page-btn"
              disabled={currentPage === totalPages}
              onClick={() =>
                onPageChange(Math.min(totalPages, currentPage + 1))
              }
            >
              <span>{isAr ? "التالي" : "Next"}</span>
              <AdminIcon
                name={isAr ? "chevronLeft" : "chevronRight"}
                size={13}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

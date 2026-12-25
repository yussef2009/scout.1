import type { ProfileRow } from "../../supabase"
import { AdminIcon } from "../AdminIcons"
import { AdminEmptyState } from "./AdminEmptyState"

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
  isLocalFallback: boolean
  onSearchChange: (value: string) => void
  onRoleFilterChange: (value: string) => void
  onStatusFilterChange: (value: string) => void
  onPageChange: (page: number) => void
  onSyncRoster: () => void
  onOpenAddMember?: () => void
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
  isLocalFallback,
  onSearchChange,
  onRoleFilterChange,
  onStatusFilterChange,
  onPageChange,
  onSyncRoster,
  onOpenAddMember,
  onToggleVerification,
  onOpenRoleModal,
  onRestoreUser,
  onOpenBanModal,
}: AdminMembersTabProps) {
  const isAr = lang === "ar"
  const startRow = filteredCount === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endRow = Math.min(currentPage * pageSize, filteredCount)
  const hasFilters =
    Boolean(memberSearch.trim()) ||
    memberRoleFilter !== "all" ||
    memberStatusFilter !== "all"

  return (
    <div className="admin-tab-pane" data-testid="admin-members-tab">
      <div className="admin-pane-header">
        <div>
          <span className="admin-section-kicker">
            {isLocalFallback
              ? isAr
                ? "قائمة الأعضاء المحلية"
                : "Local Fallback Roster"
              : isAr
                ? "قاعدة بيانات الأعضاء"
                : "Database Roster"}
          </span>
          <h2>
            {isAr
              ? "دليل الأعضاء وإدارة الصلاحيات"
              : "Member Directory & Access Governance"}
          </h2>
          <p>
            {isAr
              ? "استعرض اللاعبين والأندية والكشافين. عدّل الأدوار، فعّل التوثيق، وأدر حالة الحسابات."
              : "Inspect listed athletes, organizations, and scouts. Manage roles, accreditation badges, and account standing."}
          </p>
        </div>

        <div className="admin-header-actions-group">
          <span className="admin-source-tag">
            <i
              className={`admin-sem-dot ${isLocalFallback ? "is-warn" : "is-ok"}`}
              aria-hidden="true"
            />
            <span>
              {isLocalFallback
                ? isAr
                  ? "بديل محلي"
                  : "Local Browser Fallback"
                : isAr
                  ? "متصل بقاعدة البيانات"
                  : "Live (Supabase)"}
            </span>
          </span>
          {onOpenAddMember && (
            <button
              type="button"
              className="admin-secondary-btn"
              onClick={onOpenAddMember}
            >
              <AdminIcon name="plus" size={14} />
              <span>{isAr ? "إضافة عضو" : "Add member"}</span>
            </button>
          )}
          <button
            type="button"
            className="admin-primary-btn"
            onClick={onSyncRoster}
          >
            <AdminIcon name="refresh" size={14} />
            <span>
              {isLocalFallback
                ? isAr
                  ? "إعادة المحاولة"
                  : "Retry sync"
                : isAr
                  ? "تحديث القائمة"
                  : "Refresh roster"}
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
              <AdminIcon name="x" size={14} />
            </button>
          )}
        </div>

        <div className="admin-filter-pills">
          {[
            { id: "all", label: isAr ? "الكل" : "All roles" },
            { id: "player", label: isAr ? "اللاعبون" : "Athletes" },
            { id: "club", label: isAr ? "الأندية" : "Clubs" },
            { id: "scout", label: isAr ? "الكشافون" : "Scouts" },
            { id: "admin", label: isAr ? "الإدارة (يوسف فقط)" : "Admin (Yussef only)" },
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

      {paginatedProfiles.length === 0 ? (
        <AdminEmptyState
          icon="users"
          testId="admin-members-empty"
          title={
            hasFilters
              ? isAr
                ? "لا يوجد أعضاء مطابقون"
                : "No members match these filters"
              : isAr
                ? "دليل الأعضاء فارغ"
                : "No member records available"
          }
          description={
            hasFilters
              ? isAr
                ? "امسح البحث أو أعد ضبط التصفية لعرض جميع الأعضاء."
                : "Clear your search query or reset role and status filters to view all members."
              : isAr
                ? "حاول إعادة المزامنة لجلب بيانات الأعضاء من قاعدة البيانات."
                : "Retry sync to fetch registered member profiles from the database."
          }
          primaryAction={
            hasFilters
              ? {
                  label: isAr ? "إعادة ضبط التصفية" : "Reset filters",
                  icon: "refresh",
                  onClick: () => {
                    onSearchChange("")
                    onRoleFilterChange("all")
                    onStatusFilterChange("all")
                  },
                }
              : {
                  label: isAr ? "إعادة المحاولة" : "Retry sync",
                  icon: "refresh",
                  onClick: onSyncRoster,
                }
          }
        />
      ) : (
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
                {paginatedProfiles.map((p) => {
                  const roleClass = (p.role || "player").toLowerCase()
                  const statusLower = (p.status || "active").toLowerCase()
                  const dotClass =
                    statusLower === "active"
                      ? "is-ok"
                      : statusLower === "suspended"
                        ? "is-warn"
                        : "is-err"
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
                        {p.city
                          ? `${p.city}${p.country ? `, ${p.country}` : ""}`
                          : p.country || (isAr ? "غير محدد" : "Unset")}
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
                                : "Verified"
                              : isAr
                                ? "غير موثق"
                                : "Unverified"}
                          </span>
                        </button>
                      </td>

                      <td>
                        <span className="admin-status-badge">
                          <i
                            className={`admin-sem-dot ${dotClass}`}
                            aria-hidden="true"
                          />
                          <span>{(p.status || "active").toUpperCase()}</span>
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
                })}
              </tbody>
            </table>
          </div>

          <div className="admin-pagination-bar">
            <span className="admin-pagination-meta admin-num">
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
                  className={`admin-page-btn admin-num ${currentPage === pg ? "active" : ""}`}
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
      )}
    </div>
  )
}

import type { SpecialCodeEntry } from "../adminStore"
import { AdminIcon } from "../AdminIcons"

interface AdminCodesTabProps {
  lang: "en" | "ar"
  codes: SpecialCodeEntry[]
  onOpenCodeModal: () => void
  onCopyCode: (code: string) => void
  onRequestRevoke: (code: string) => void
}

export function AdminCodesTab({
  lang,
  codes,
  onOpenCodeModal,
  onCopyCode,
  onRequestRevoke,
}: AdminCodesTabProps) {
  const isAr = lang === "ar"

  return (
    <div className="admin-tab-pane" data-testid="admin-codes-tab">
      <div className="admin-pane-header">
        <div>
          <span className="admin-section-kicker">
            {isAr ? "سجل الأكواد المعتمدة" : "Cryptographic Registry"}
          </span>
          <h2>
            {isAr
              ? "قاعدة بيانات أكواد الاعتماد الخاصة"
              : "Special Access Code Database"}
          </h2>
          <p>
            {isAr
              ? "أكواد تفعيل الأندية والكشافين المعتمدين لإدارة الفرق واستعراض التقارير الموثقة."
              : "Manage issued Club accreditation and Scout access codes granting verified workspace permissions."}
          </p>
        </div>

        <button
          type="button"
          className="admin-primary-btn"
          onClick={onOpenCodeModal}
        >
          <AdminIcon name="plus" size={14} />
          <span>{isAr ? "إصدار كود جديد" : "Generate code"}</span>
        </button>
      </div>

      <div className="admin-table-container">
        <div className="admin-table-scroll">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>{isAr ? "الكود" : "Access Code"}</th>
                <th>{isAr ? "الجهة المستهدفة" : "Role"}</th>
                <th>{isAr ? "مُصدر إلى" : "Issued To"}</th>
                <th>{isAr ? "تاريخ الإصدار" : "Issued"}</th>
                <th>{isAr ? "الحالة" : "Status"}</th>
                <th className="admin-col-actions">
                  {isAr ? "الإجراءات" : "Actions"}
                </th>
              </tr>
            </thead>
            <tbody>
              {codes.map((c) => (
                <tr key={c.code}>
                  <td>
                    <span className="code-pill" dir="ltr">
                      {c.code}
                    </span>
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
                    <span
                      className={`admin-status-tag ${
                        c.status === "active" ? "verified" : "rejected"
                      }`}
                    >
                      <AdminIcon
                        name={c.status === "active" ? "check" : "ban"}
                        size={11}
                      />
                      <span>
                        {c.status === "active"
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
                      >
                        {isAr ? "نسخ" : "Copy"}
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
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

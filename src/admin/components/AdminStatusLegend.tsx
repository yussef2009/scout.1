interface AdminStatusLegendProps {
  lang: "en" | "ar"
}

export function AdminStatusLegend({ lang }: AdminStatusLegendProps) {
  const isAr = lang === "ar"
  return (
    <div
      className="admin-status-legend"
      role="note"
      aria-label={isAr ? "دليل مؤشرات الحالة" : "Semantic status dot legend"}
      data-testid="admin-status-legend"
    >
      <span className="admin-status-legend-title">
        {isAr ? "دليل الحالة:" : "Status legend:"}
      </span>
      <span className="admin-status-legend-item">
        <i className="admin-sem-dot is-ok" aria-hidden="true" />
        <span>{isAr ? "نشط / معتمد" : "Active / Verified"}</span>
      </span>
      <span className="admin-status-legend-item">
        <i className="admin-sem-dot is-warn" aria-hidden="true" />
        <span>{isAr ? "معلّق / بيانات محلية" : "Pending / Local Fallback"}</span>
      </span>
      <span className="admin-status-legend-item">
        <i className="admin-sem-dot is-err" aria-hidden="true" />
        <span>{isAr ? "مقيّد / ملغي" : "Restricted / Revoked"}</span>
      </span>
    </div>
  )
}

export default AdminStatusLegend

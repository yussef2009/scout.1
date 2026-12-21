import { useState } from "react"
import type { SportSchemaRow } from "../../supabase"
import { AdminIcon } from "../AdminIcons"

interface AdminMetricsTabProps {
  lang: "en" | "ar"
  sportSchemas: SportSchemaRow[]
  selectedSportId: string
  activeSportSchema: SportSchemaRow | undefined
  schemasSource?: "supabase" | "local_fallback"
  onSelectSport: (id: string) => void
  onToggleSportActive: (id: string) => void
  onOpenAddSport: () => void
  onOpenAddMetric: () => void
  onSaveSchema: () => void
  onToggleVisibility: (metricKey: string) => void
  onToggleHighlight: (metricKey: string) => void
  onThresholdChange: (
    metricKey: string,
    field: "minThreshold" | "maxThreshold" | "defaultValue",
    value: number,
  ) => void
}

export function AdminMetricsTab({
  lang,
  sportSchemas,
  selectedSportId,
  activeSportSchema,
  schemasSource = "local_fallback",
  onSelectSport,
  onToggleSportActive,
  onOpenAddSport,
  onOpenAddMetric,
  onSaveSchema,
  onToggleVisibility,
  onToggleHighlight,
  onThresholdChange,
}: AdminMetricsTabProps) {
  const isAr = lang === "ar"
  const [showTechnicalKeys, setShowTechnicalKeys] = useState(false)

  const activeSportsCount = sportSchemas.filter((s) => s.is_active).length

  return (
    <div className="admin-tab-pane" data-testid="admin-metrics-tab">
      <div className="admin-pane-header">
        <div>
          <span className="admin-section-kicker">
            {isAr ? "تهيئة محرك التحليل" : "Dynamic Engine Configuration"}
          </span>
          <h2>
            {isAr
              ? "إدارة الرياضات ومؤشرات الأداء"
              : "Sports Schema & Performance Metrics"}
          </h2>
          <p>
            {isAr
              ? `${activeSportsCount} من ${sportSchemas.length} رياضات نشطة حالياً. حدّد القيم المرجعية وإظهار المؤشرات داخل اللوحات.`
              : `${activeSportsCount} of ${sportSchemas.length} sports are active. Configure baseline defaults, min/max thresholds, and visibility across dashboards.`}
          </p>
        </div>

        <div className="admin-header-actions-group">
          <span className="admin-source-tag">
            <i
              className={`admin-sem-dot ${
                schemasSource === "supabase" ? "is-ok" : "is-warn"
              }`}
              aria-hidden="true"
            />
            <span>
              {schemasSource === "supabase"
                ? isAr
                  ? "متصل بقاعدة البيانات"
                  : "Live (Supabase)"
                : isAr
                  ? "تعديل محلي بالمتصفح"
                  : "Local Browser Override"}
            </span>
          </span>
          <button
            type="button"
            className="admin-secondary-btn"
            aria-pressed={showTechnicalKeys}
            onClick={() => setShowTechnicalKeys((prev) => !prev)}
          >
            <AdminIcon name={showTechnicalKeys ? "eyeOff" : "eye"} size={14} />
            <span>
              {showTechnicalKeys
                ? isAr
                  ? "إخفاء المعرّفات التقنية"
                  : "Hide technical keys"
                : isAr
                  ? "إظهار المعرّفات التقنية"
                  : "Show technical keys"}
            </span>
          </button>

          <button
            type="button"
            className="admin-secondary-btn"
            onClick={onOpenAddSport}
          >
            <AdminIcon name="plus" size={14} />
            <span>{isAr ? "إضافة رياضة" : "Add sport"}</span>
          </button>

          <button
            type="button"
            className="admin-primary-btn"
            onClick={onSaveSchema}
          >
            <AdminIcon name="save" size={14} />
            <span>{isAr ? "حفظ الإعدادات" : "Save schema"}</span>
          </button>
        </div>
      </div>

      <div
        className="admin-sports-tab-bar"
        role="tablist"
        aria-label={isAr ? "الرياضات" : "Sports"}
      >
        {sportSchemas.map((schema) => (
          <button
            key={schema.id}
            type="button"
            role="tab"
            aria-selected={selectedSportId === schema.id}
            className={`admin-sport-tab-btn ${selectedSportId === schema.id ? "active" : ""}`}
            onClick={() => onSelectSport(schema.id)}
          >
            <i
              className={`admin-sem-dot ${schema.is_active ? "is-ok" : "is-warn"}`}
              aria-hidden="true"
            />
            <span>{schema.name}</span>
            <span className="admin-sport-tab-count admin-num">
              {schema.metrics.length}
            </span>
          </button>
        ))}
      </div>

      {activeSportSchema && (
        <div className="admin-metrics-editor-card">
          <div className="admin-metrics-editor-header">
            <h3>
              <span>
                {isAr
                  ? `مؤشرات ${activeSportSchema.name}`
                  : `${activeSportSchema.name} Performance Metrics`}
              </span>
              <span className="admin-metrics-count-badge admin-num">
                {activeSportSchema.metrics.filter((m) => m.isVisible).length} /{" "}
                {activeSportSchema.metrics.length}{" "}
                {isAr ? "ظاهر" : "visible"}
              </span>
              <button
                type="button"
                className="admin-sm-btn"
                onClick={() => onToggleSportActive(activeSportSchema.id)}
              >
                <i
                  className={`admin-sem-dot ${
                    activeSportSchema.is_active ? "is-ok" : "is-warn"
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {activeSportSchema.is_active
                    ? isAr
                      ? "نشطة"
                      : "Active"
                    : isAr
                      ? "قريباً"
                      : "Coming Soon"}
                </span>
              </button>
            </h3>

            <button
              type="button"
              className="admin-secondary-btn"
              onClick={onOpenAddMetric}
            >
              <AdminIcon name="plus" size={14} />
              <span>{isAr ? "إضافة مؤشر" : "Add metric"}</span>
            </button>
          </div>

          <div className="admin-table-scroll">
            <table className="admin-metrics-table">
              <thead>
                <tr>
                  <th>{isAr ? "المؤشر" : "Metric"}</th>
                  <th>{isAr ? "التصنيف" : "Category"}</th>
                  <th>{isAr ? "الوحدة" : "Unit"}</th>
                  <th>{isAr ? "القيمة الافتراضية" : "Default"}</th>
                  <th>{isAr ? "الحد الأدنى" : "Min"}</th>
                  <th>{isAr ? "الحد الأقصى" : "Max"}</th>
                  <th>{isAr ? "إظهار" : "Visible"}</th>
                  <th>{isAr ? "مميز" : "Spotlight"}</th>
                </tr>
              </thead>
              <tbody>
                {activeSportSchema.metrics.map((metric) => (
                  <tr key={metric.key}>
                    <td>
                      <div className="admin-metric-name-cell">
                        <strong>{metric.label}</strong>
                        {showTechnicalKeys && (
                          <small dir="ltr">{metric.key}</small>
                        )}
                      </div>
                    </td>

                    <td>
                      <span className="admin-metric-category-tag">
                        {metric.category}
                      </span>
                    </td>

                    <td>
                      <span className="code-pill" dir="ltr">
                        {metric.unit}
                      </span>
                    </td>

                    <td>
                      <input
                        type="number"
                        dir="ltr"
                        aria-label={`${metric.label} default`}
                        className="admin-threshold-input"
                        value={metric.defaultValue}
                        onChange={(e) =>
                          onThresholdChange(
                            metric.key,
                            "defaultValue",
                            parseFloat(e.target.value) || 0,
                          )
                        }
                      />
                    </td>

                    <td>
                      <input
                        type="number"
                        dir="ltr"
                        aria-label={`${metric.label} min`}
                        className="admin-threshold-input"
                        value={metric.minThreshold}
                        onChange={(e) =>
                          onThresholdChange(
                            metric.key,
                            "minThreshold",
                            parseFloat(e.target.value) || 0,
                          )
                        }
                      />
                    </td>

                    <td>
                      <input
                        type="number"
                        dir="ltr"
                        aria-label={`${metric.label} max`}
                        className="admin-threshold-input"
                        value={metric.maxThreshold}
                        onChange={(e) =>
                          onThresholdChange(
                            metric.key,
                            "maxThreshold",
                            parseFloat(e.target.value) || 0,
                          )
                        }
                      />
                    </td>

                    <td>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={metric.isVisible}
                        aria-label={`${metric.label} visibility`}
                        className={`admin-switch-btn ${metric.isVisible ? "on" : ""}`}
                        onClick={() => onToggleVisibility(metric.key)}
                      >
                        <span className="admin-switch-handle" />
                      </button>
                    </td>

                    <td>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={Boolean(metric.isHighlighted)}
                        aria-label={`${metric.label} spotlight`}
                        className={`admin-switch-btn ${metric.isHighlighted ? "on" : ""}`}
                        onClick={() => onToggleHighlight(metric.key)}
                      >
                        <span className="admin-switch-handle" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

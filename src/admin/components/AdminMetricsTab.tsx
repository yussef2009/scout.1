import type { SportSchemaRow } from "../../supabase"
import { AdminIcon } from "../AdminIcons"

interface AdminMetricsTabProps {
  lang: "en" | "ar"
  sportSchemas: SportSchemaRow[]
  selectedSportId: string
  activeSportSchema: SportSchemaRow | undefined
  onSelectSport: (id: string) => void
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
  onSelectSport,
  onOpenAddSport,
  onOpenAddMetric,
  onSaveSchema,
  onToggleVisibility,
  onToggleHighlight,
  onThresholdChange,
}: AdminMetricsTabProps) {
  const isAr = lang === "ar"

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
              ? "حدّد القيم المرجعية وحدود الأداء وإظهار المؤشرات داخل لوحات اللاعبين والأندية."
              : "Configure baseline defaults, min/max thresholds, visibility, and spotlight badges across sport dashboards."}
          </p>
        </div>

        <div className="admin-header-actions-group">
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

      <div className="admin-sports-tab-bar" role="tablist" aria-label={isAr ? "الرياضات" : "Sports"}>
        {sportSchemas.map((schema) => (
          <button
            key={schema.id}
            type="button"
            role="tab"
            aria-selected={selectedSportId === schema.id}
            className={`admin-sport-tab-btn ${selectedSportId === schema.id ? "active" : ""}`}
            onClick={() => onSelectSport(schema.id)}
          >
            <span>{schema.name}</span>
            <span className="admin-sport-tab-count">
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
              <span className="admin-metrics-count-badge">
                {activeSportSchema.metrics.filter((m) => m.isVisible).length} /{" "}
                {activeSportSchema.metrics.length}{" "}
                {isAr ? "ظاهر" : "visible"}
              </span>
            </h3>

            <button
              type="button"
              className="admin-secondary-btn"
              onClick={onOpenAddMetric}
            >
              <AdminIcon name="plus" size={14} />
              <span>
                {isAr
                  ? `إضافة مؤشر لـ ${activeSportSchema.name}`
                  : `Add metric`}
              </span>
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
                        <small dir="ltr">{metric.key}</small>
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

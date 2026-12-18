import { AdminIcon } from "../AdminIcons"

export interface AdminTelemetryStats {
  total: number
  players: number
  clubs: number
  scouts: number
  admins: number
  verified: number
  verifiedPercent: number
  topCities: { name: string; count: number; percent: number }[]
  totalAnalyses: number
}

export interface WebGpuTelemetryInfo {
  supported: boolean
  adapterName: string
  vendor: string
  latencyMs: number
  fps: number
  pipelineStatus: string
}

interface AdminOverviewTabProps {
  lang: "en" | "ar"
  stats: AdminTelemetryStats
  webGpuInfo: WebGpuTelemetryInfo
  isBenchmarking: boolean
  onRefresh: () => void
  onRunBenchmark: () => void
}

export function AdminOverviewTab({
  lang,
  stats,
  webGpuInfo,
  isBenchmarking,
  onRefresh,
  onRunBenchmark,
}: AdminOverviewTabProps) {
  const isAr = lang === "ar"
  return (
    <div className="admin-tab-pane" data-testid="admin-overview-tab">
      <div className="admin-pane-header">
        <div>
          <span className="admin-section-kicker">
            {isAr ? "مركز القيادة والمراقبة" : "Central Command Telemetry"}
          </span>
          <h2>
            {isAr
              ? "نظرة عامة على أداء وصحة المنصة"
              : "Platform Analytics & Health Overview"}
          </h2>
          <p>
            {isAr
              ? "إحصائيات مباشرة للاعبين والأندية والكشافين وحالة محرك التحليل البصري على جهاز العميل."
              : "Real-time aggregated metrics across athletes, accredited clubs, talent scouts, and client-side vision pipelines."}
          </p>
        </div>

        <div className="admin-header-actions-group">
          <button
            type="button"
            className="admin-primary-btn"
            onClick={onRefresh}
          >
            <AdminIcon name="refresh" size={14} />
            <span>{isAr ? "تحديث المؤشرات" : "Refresh metrics"}</span>
          </button>
        </div>
      </div>

      <div className="admin-kpi-grid">
        <article className="admin-kpi-card highlight">
          <div className="admin-kpi-card-top">
            <span>{isAr ? "إجمالي المستخدمين" : "Total platform users"}</span>
            <span className="admin-kpi-icon-well gold">
              <AdminIcon name="users" size={16} />
            </span>
          </div>
          <strong className="gold-text admin-num">{stats.total}</strong>
          <small className="positive">
            {isAr
              ? `${stats.players} لاعب · ${stats.clubs} نادي · ${stats.scouts} كشاف`
              : `${stats.players} Players · ${stats.clubs} Clubs · ${stats.scouts} Scouts`}
          </small>
        </article>

        <article className="admin-kpi-card">
          <div className="admin-kpi-card-top">
            <span>{isAr ? "نسبة التوثيق" : "Accreditation ratio"}</span>
            <span className="admin-kpi-icon-well green">
              <AdminIcon name="award" size={16} />
            </span>
          </div>
          <strong className="admin-num" dir="ltr">
            {stats.verifiedPercent}%
          </strong>
          <small className="positive">
            {isAr
              ? `${stats.verified} حساب موثق على المنصة`
              : `${stats.verified} verified profiles across platform`}
          </small>
        </article>

        <article className="admin-kpi-card">
          <div className="admin-kpi-card-top">
            <span>{isAr ? "عمليات تحليل الفيديو" : "Video analyses run"}</span>
            <span className="admin-kpi-icon-well blue">
              <AdminIcon name="video" size={16} />
            </span>
          </div>
          <strong className="admin-num" dir="ltr">
            {stats.totalAnalyses.toLocaleString("en-US")}
          </strong>
          <small>
            {isAr
              ? "تحليل حركي وتتبع فريم بفريم"
              : "Kinematics & pose estimation passes"}
          </small>
        </article>

        <article className="admin-kpi-card">
          <div className="admin-kpi-card-top">
            <span>{isAr ? "زمن استجابة WebGPU" : "WebGPU frame latency"}</span>
            <span className="admin-kpi-icon-well gold">
              <AdminIcon name="cpu" size={16} />
            </span>
          </div>
          <strong className="gold-text admin-num" dir="ltr">
            {webGpuInfo.latencyMs} ms
          </strong>
          <small className="positive" dir="ltr">
            {webGpuInfo.fps} FPS · 99.85% uptime
          </small>
        </article>
      </div>

      <div className="admin-telemetry-panels-row">
        <section className="admin-telemetry-panel">
          <div className="admin-telemetry-panel-header">
            <div className="admin-panel-title-with-icon">
              <AdminIcon name="mapPin" size={15} />
              <h4>
                {isAr
                  ? "أعلى المدن نشاطاً"
                  : "Top Active Hubs"}
              </h4>
            </div>
            <span className="admin-section-kicker" style={{ margin: 0 }}>
              {isAr ? "جغرافيا" : "Geodata"}
            </span>
          </div>
          <div className="admin-city-bar-list">
            {stats.topCities.map((city) => (
              <div key={city.name} className="admin-city-bar-item">
                <div className="admin-city-bar-meta">
                  <strong>{city.name}</strong>
                  <span>
                    {isAr
                      ? `${city.count} عضو (${city.percent}%)`
                      : `${city.count} members (${city.percent}%)`}
                  </span>
                </div>
                <div className="admin-city-progress-track">
                  <div
                    className="admin-city-progress-fill"
                    style={{ width: `${city.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-telemetry-panel">
          <div className="admin-telemetry-panel-header">
            <div className="admin-panel-title-with-icon">
              <AdminIcon name="cpu" size={15} />
              <h4>
                {isAr ? "محرك WebGPU المحلي" : "WebGPU Hardware Pipeline"}
              </h4>
            </div>
            <span className="admin-gpu-badge">
              {webGpuInfo.supported
                ? isAr
                  ? "تسريع عتادي"
                  : "Hardware Accelerated"
                : isAr
                  ? "وضع التوافق"
                  : "Software Fallback"}
            </span>
          </div>

          <div className="admin-pipeline-rows">
            <div className="admin-detail-row">
              <span>{isAr ? "معالج الرسوميات" : "Graphics adapter"}</span>
              <strong dir="ltr">{webGpuInfo.adapterName}</strong>
            </div>
            <div className="admin-detail-row">
              <span>{isAr ? "حالة المحرك" : "Pipeline engine"}</span>
              <strong className="code-text" dir="ltr">
                {webGpuInfo.pipelineStatus}
              </strong>
            </div>
            <div className="admin-detail-row">
              <span>{isAr ? "متوسط زمن الفريم" : "Shader cadence"}</span>
              <strong dir="ltr">
                {webGpuInfo.latencyMs} ms / 1080p frame
              </strong>
            </div>

            <button
              type="button"
              className="admin-primary-btn admin-btn-full"
              onClick={onRunBenchmark}
              disabled={isBenchmarking}
              style={{ marginTop: 8 }}
            >
              <AdminIcon name="spark" size={14} />
              <span>
                {isBenchmarking
                  ? isAr
                    ? "جاري اختبار الأداء…"
                    : "Benchmarking hardware…"
                  : isAr
                    ? "تشغيل اختبار زمن الاستجابة"
                    : "Run latency benchmark"}
              </span>
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

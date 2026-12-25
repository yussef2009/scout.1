import { useState } from "react"
import type { WebGpuTelemetryInfo } from "./AdminOverviewTab"
import { AdminIcon } from "../AdminIcons"

interface AdminTelemetryTabProps {
  lang: "en" | "ar"
  webGpuInfo: WebGpuTelemetryInfo
  latencyHistory: number[]
  isBenchmarking: boolean
  isLocalFallback: boolean
  isWebGpuBenchmarked: boolean
  totalClipsStored: number
  roleCounts?: { players: number; clubs: number; scouts: number; admins: number }
  storageSummary?: {
    clips: number
    vault: number
    posts: number
    tickets: number
    codes: number
    auditLogs: number
  }
  onRunBenchmark: () => void
}

export function AdminTelemetryTab({
  lang,
  webGpuInfo,
  latencyHistory,
  isBenchmarking,
  isLocalFallback,
  isWebGpuBenchmarked,
  totalClipsStored,
  roleCounts,
  storageSummary,
  onRunBenchmark,
}: AdminTelemetryTabProps) {
  const isAr = lang === "ar"
  const [showShaderLog, setShowShaderLog] = useState(false)
  const MAX_SCALE_MS = 20
  const budgetPct = (16.6 / MAX_SCALE_MS) * 100

  const sourceTagText = isWebGpuBenchmarked
    ? isAr
      ? "المصدر: اختبار المتصفح"
      : "Source: Browser Probe"
    : isAr
      ? "المصدر: عينة مرجعية"
      : "Source: Reference Sample"

  const sourceDot = isWebGpuBenchmarked ? "is-ok" : "is-warn"

  return (
    <div className="admin-tab-pane" data-testid="admin-telemetry-tab">
      <div className="admin-pane-header">
        <div>
          <span className="admin-section-kicker">
            {isLocalFallback
              ? isAr
                ? "تشخيص محلي على المتصفح"
                : "Local Browser Diagnostics"
              : isAr
                ? "تشخيص العتاد والرسوميات"
                : "Hardware Subsystem"}
          </span>
          <h2>
            {isAr
              ? "التحليلات وتشخيص WebGPU المحلي"
              : "Analytics & WebGPU Diagnostics"}
          </h2>
          <p>
            {isAr
              ? "اختبر زمن معالجة الإطارات مقارنةً بميزانية 16.6 مللي ثانية لكل إطار."
              : "Inspect client-side frame latency readings against the 16.6 ms target budget."}
          </p>
        </div>

        <div className="admin-header-actions-group">
          <button
            type="button"
            className="admin-primary-btn"
            onClick={onRunBenchmark}
            disabled={isBenchmarking}
          >
            <AdminIcon name="spark" size={14} />
            <span>
              {isBenchmarking
                ? isAr
                  ? "جاري الاختبار…"
                  : "Running stress test…"
                : isAr
                  ? "تشغيل اختبار الأداء"
                  : "Run latency test"}
            </span>
          </button>
        </div>
      </div>

      <div className="admin-diagnostics-grid">
        <article className="admin-stat-card">
          <span>{isAr ? "زمن الإطار" : "Frame latency"}</span>
          <strong className="gold-text admin-num" dir="ltr">
            {isWebGpuBenchmarked ? `${webGpuInfo.latencyMs} ms` : "—"}
          </strong>
          <small>
            {isWebGpuBenchmarked
              ? isAr
                ? "مقارنة بميزانية 16.6 مللي ثانية"
                : "Compared against 16.6 ms target"
              : isAr
                ? "شغّل اختبار الأداء لقياس القيمة"
                : "Run latency test to capture reading"}
          </small>
          <span className="admin-source-tag">
            <i className={`admin-sem-dot ${sourceDot}`} aria-hidden="true" />
            <span>{sourceTagText}</span>
          </span>
        </article>

        <article className="admin-stat-card">
          <span>{isAr ? "معدل الإطارات" : "Estimated FPS"}</span>
          <strong className="gold-text admin-num" dir="ltr">
            {isWebGpuBenchmarked ? `${webGpuInfo.fps} FPS` : "—"}
          </strong>
          <small>
            {isWebGpuBenchmarked
              ? isAr
                ? "محسوب من آخر قراءة محلية"
                : "Derived from latest browser probe"
              : isAr
                ? "غير مقاس بعد"
                : "Not measured yet"}
          </small>
          <span className="admin-source-tag">
            <i className={`admin-sem-dot ${sourceDot}`} aria-hidden="true" />
            <span>{sourceTagText}</span>
          </span>
        </article>

        <article className="admin-stat-card">
          <span>{isAr ? "المقاطع المحفوظة محلياً" : "Stored local clips"}</span>
          <strong className="gold-text admin-num" dir="ltr">
            {totalClipsStored}
          </strong>
          <small>
            {isAr
              ? "مقاطع وتقارير مسجّلة في المتصفح"
              : "Clips & reports stored in this browser"}
          </small>
          <span className="admin-source-tag">
            <i className="admin-sem-dot is-warn" aria-hidden="true" />
            <span>
              {isAr ? "المصدر: تخزين محلي" : "Source: Local Storage"}
            </span>
          </span>
        </article>

        <article className="admin-stat-card">
          <span>{isAr ? "حالة التسريع" : "Acceleration"}</span>
          <strong
            className="gold-text"
            style={{ fontSize: 18, lineHeight: 1.25 }}
          >
            {webGpuInfo.supported
              ? isAr
                ? "WebGPU متاح"
                : "WebGPU Available"
              : isAr
                ? "وضع CPU البديل"
                : "CPU Fallback"}
          </strong>
          <small dir="ltr">{webGpuInfo.adapterName}</small>
          <span className="admin-source-tag">
            <i
              className={`admin-sem-dot ${
                webGpuInfo.supported ? "is-ok" : "is-warn"
              }`}
              aria-hidden="true"
            />
            <span>
              {isAr ? "المصدر: المتصفح" : "Source: Browser Adapter"}
            </span>
          </span>
        </article>
      </div>

      <section
        className="admin-log-console"
        style={{ marginBottom: 20 }}
        data-testid="admin-latency-chart"
      >
        <div className="admin-log-console-header">
          <span>
            {isAr
              ? "زمن معالجة الإطارات (مللي ثانية)"
              : "Frame processing latency (ms)"}
          </span>
          <span className="admin-source-tag">
            <i className={`admin-sem-dot ${sourceDot}`} aria-hidden="true" />
            <span>
              {isWebGpuBenchmarked
                ? isAr
                  ? "نتائج اختبار محلي"
                  : "LOCAL BENCHMARK"
                : isAr
                  ? "عينة مرجعية"
                  : "REFERENCE SAMPLE"}
            </span>
          </span>
        </div>

        <div className="admin-chart-frame" dir="ltr">
          <div className="admin-chart-yaxis" aria-label="Latency scale in milliseconds">
            <span>20ms</span>
            <span>15ms</span>
            <span>10ms</span>
            <span>5ms</span>
            <span>0ms</span>
          </div>

          <div className="admin-chart-body">
            <div className="admin-chart-plot">
              <div
                className="admin-latency-budget-line"
                style={{ bottom: `${budgetPct}%` }}
                data-testid="admin-chart-budget-line"
              >
                <span>Target 16.6ms</span>
              </div>

              {latencyHistory.map((val, idx) => {
                const heightPercent = Math.min(
                  100,
                  Math.max(4, (val / MAX_SCALE_MS) * 100),
                )
                const barClass =
                  val > 16.6 ? "over" : val < 12 ? "fast" : "normal"
                return (
                  <div key={idx} className="admin-latency-bar-col">
                    <span className="admin-latency-val admin-num">{val}</span>
                    <div
                      className={`admin-latency-bar ${barClass}`}
                      style={{ height: `${heightPercent}%` }}
                      title={`Pass P${idx + 1}: ${val} ms`}
                    />
                  </div>
                )
              })}
            </div>

            <div className="admin-chart-xaxis" aria-label="Sample passes">
              {latencyHistory.map((_, idx) => (
                <span key={idx}>P{idx + 1}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="admin-chart-legend" data-testid="admin-chart-legend">
          <span className="admin-chart-legend-item">
            <i className="admin-legend-swatch fast" aria-hidden="true" />
            <span>{isAr ? "ممتاز (< 12 م.ث)" : "Optimal (< 12 ms)"}</span>
          </span>
          <span className="admin-chart-legend-item">
            <i className="admin-legend-swatch normal" aria-hidden="true" />
            <span>
              {isAr ? "ضمن الميزانية (12–16.6 م.ث)" : "Within budget (12–16.6 ms)"}
            </span>
          </span>
          <span className="admin-chart-legend-item">
            <i className="admin-legend-swatch budget" aria-hidden="true" />
            <span>{isAr ? "خط الهدف (16.6 م.ث)" : "Target baseline (16.6 ms)"}</span>
          </span>
        </div>
      </section>

      {storageSummary && (
        <div className="admin-telemetry-panels-row" style={{ marginBottom: 20 }}>
          <section className="admin-telemetry-panel">
            <div className="admin-telemetry-panel-header">
              <div className="admin-panel-title-with-icon">
                <AdminIcon name="database" size={16} />
                <h4>
                  {isAr ? "ملخص تخزين المتصفح المحلي" : "Workspace Storage Telemetry"}
                </h4>
              </div>
              <span className="admin-source-tag">
                <i className="admin-sem-dot is-warn" aria-hidden="true" />
                <span>{isAr ? "تخزين محلي" : "Local Storage"}</span>
              </span>
            </div>
            <div className="admin-storage-grid">
              <div className="admin-storage-stat">
                <strong className="gold-text admin-num">{storageSummary.clips}</strong>
                <span>{isAr ? "مقاطع الفيديو" : "Media Clips"}</span>
              </div>
              <div className="admin-storage-stat">
                <strong className="gold-text admin-num">{storageSummary.vault}</strong>
                <span>{isAr ? "خزنة التقارير" : "Vault Items"}</span>
              </div>
              <div className="admin-storage-stat">
                <strong className="gold-text admin-num">{storageSummary.posts}</strong>
                <span>{isAr ? "منشورات المجتمع" : "Feed Posts"}</span>
              </div>
              <div className="admin-storage-stat">
                <strong className="gold-text admin-num">{storageSummary.tickets}</strong>
                <span>{isAr ? "تذاكر الدعم" : "Support Tickets"}</span>
              </div>
              <div className="admin-storage-stat">
                <strong className="gold-text admin-num">{storageSummary.codes}</strong>
                <span>{isAr ? "أكواد الاعتماد" : "Access Codes"}</span>
              </div>
              <div className="admin-storage-stat">
                <strong className="gold-text admin-num">{storageSummary.auditLogs}</strong>
                <span>{isAr ? "أحداث السجل" : "Audit Events"}</span>
              </div>
            </div>
          </section>

          {roleCounts && (
            <section className="admin-telemetry-panel">
              <div className="admin-telemetry-panel-header">
                <div className="admin-panel-title-with-icon">
                  <AdminIcon name="users" size={16} />
                  <h4>{isAr ? "توزيع الأدوار" : "Member Role Mix"}</h4>
                </div>
                <span className="admin-source-tag">
                  <i
                    className={`admin-sem-dot ${isLocalFallback ? "is-warn" : "is-ok"}`}
                    aria-hidden="true"
                  />
                  <span>
                    {isLocalFallback
                      ? isAr
                        ? "بديل محلي"
                        : "Local Fallback"
                      : isAr
                        ? "قاعدة البيانات"
                        : "Supabase Live"}
                  </span>
                </span>
              </div>
              <div className="admin-city-bar-list">
                {[
                  { label: isAr ? "اللاعبون" : "Athletes", value: roleCounts.players },
                  { label: isAr ? "الأندية" : "Clubs", value: roleCounts.clubs },
                  { label: isAr ? "الكشافون" : "Scouts", value: roleCounts.scouts },
                  { label: isAr ? "الإدارة (يوسف فقط)" : "Admin (Yussef only)", value: roleCounts.admins },
                ].map((item) => {
                  const total = Math.max(
                    1,
                    roleCounts.players +
                      roleCounts.clubs +
                      roleCounts.scouts +
                      roleCounts.admins,
                  )
                  const pct = Math.round((item.value / total) * 100)
                  return (
                    <div key={item.label} className="admin-city-bar-item">
                      <div className="admin-city-bar-meta">
                        <strong>{item.label}</strong>
                        <span className="admin-num">
                          {item.value} ({pct}%)
                        </span>
                      </div>
                      <div className="admin-city-progress-track">
                        <div
                          className="admin-city-progress-fill"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}
        </div>
      )}

      <section className="admin-log-console">
        <div className="admin-log-console-header" style={{ marginBottom: 0 }}>
          <span>
            {isAr
              ? "تفاصيل تشخيص محرك الرسوميات"
              : "Technical Shader Diagnostics"}
          </span>
          <button
            type="button"
            className="admin-secondary-btn"
            aria-expanded={showShaderLog}
            onClick={() => setShowShaderLog((prev) => !prev)}
          >
            <AdminIcon
              name={showShaderLog ? "chevronUp" : "chevronDown"}
              size={14}
            />
            <span>
              {showShaderLog
                ? isAr
                  ? "إخفاء سجل الـ Shader"
                  : "Hide technical shader log"
                : isAr
                  ? "عرض سجل الـ Shader"
                  : "Show technical shader log"}
            </span>
          </button>
        </div>

        {showShaderLog && (
          <div className="admin-log-lines" dir="ltr">
            <div>
              [00.012] Adapter detected: {webGpuInfo.adapterName} (
              {webGpuInfo.vendor})
            </div>
            <div>
              [00.045] Shader pipeline: {webGpuInfo.pipelineStatus}
            </div>
            <div>
              [00.078] Mode:{" "}
              {webGpuInfo.supported ? "WebGPU hardware adapter" : "CPU fallback"}
            </div>
            <div>
              [00.104] Benchmark status:{" "}
              {isWebGpuBenchmarked
                ? `Completed (${webGpuInfo.latencyMs}ms)`
                : "Not executed in this session"}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

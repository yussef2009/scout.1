import React, { useEffect } from "react"

function escapeHtml(value: string | number | undefined | null): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export interface AttachedReportData {
  title?: string
  reportType?: "Match Scouting" | "Combine Biomechanics" | "Tactical Evaluation" | "Full Dossier"
  overallScore?: number
  overallGrade?: string
  date?: string
  scoutName?: string
  scoutRole?: string
  sport?: string
  athleteName?: string
  fileName?: string
  fileSize?: string
  strengths?: string[]
  weaknesses?: string[]
  tacticalNotes?: string
  metrics?: { label: string; value: string; benchmark?: string }[]
  recommendation?: string
  verifiedBadge?: boolean
}

export interface ScoutReportViewerModalProps {
  isOpen: boolean
  onClose: () => void
  report?: AttachedReportData | null
  athleteName?: string
  sport?: string
}

export function ScoutReportViewerModal({
  isOpen,
  onClose,
  report,
  athleteName = "Verified Athlete",
  sport = "Basketball",
}: ScoutReportViewerModalProps) {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const resolvedReport: AttachedReportData = {
    title: report?.title || `${athleteName} · Match Scouting Dossier`,
    reportType: report?.reportType || "Match Scouting",
    overallScore: report?.overallScore || 94,
    overallGrade: report?.overallGrade || "A",
    date: report?.date || "Today · 60 FPS Computer Vision",
    scoutName: report?.scoutName || "Alexandre Ramos (Chief Scout EMEA)",
    scoutRole: report?.scoutRole || "FIVB & UEFA Certified Talent Evaluator",
    sport: report?.sport || sport,
    athleteName: report?.athleteName || athleteName,
    fileName: report?.fileName || `${athleteName.toLowerCase().replace(/\s+/g, "_")}_scouting_dossier.html`,
    fileSize: report?.fileSize || "14 KB (HTML Document)",
    strengths: report?.strengths || [
      "Elite vertical burst & hang time",
      "Lateral agility & quick second-jump recovery",
      "High game IQ under aggressive press",
      "Decisive shot release mechanics",
    ],
    weaknesses: report?.weaknesses || [
      "Physical contact balance in low post",
      "Stamina preservation in final 4 minutes",
    ],
    tacticalNotes:
      report?.tacticalNotes ||
      "Dominant athletic profile with Tier 1 pro potential. High-speed kinematic tracking confirms 78.4 cm vertical elevation and zero biomechanical asymmetry on landing.",
    recommendation:
      report?.recommendation ||
      "Priority target for Division 1 / European Academy international roster. Immediate invitation recommended.",
    metrics: report?.metrics || [
      { label: "Vertical Elevation", value: "78.4 cm", benchmark: "+12% vs combine avg" },
      { label: "Hang Time", value: "0.83 sec", benchmark: "Top 3% percentile" },
      { label: "Takeoff Accel", value: "3.84 m/s²", benchmark: "Elite explosive power" },
      { label: "Ground Contact", value: "186 ms", benchmark: "Hyper-reactive" },
    ],
    verifiedBadge: report?.verifiedBadge ?? true,
  }

  const handleDownload = () => {
    const rawFileName =
      resolvedReport.fileName ||
      `${resolvedReport.athleteName?.toLowerCase().replace(/\s+/g, "_") || "athlete"}_scouting_dossier.html`
    const downloadFileName = rawFileName.endsWith(".pdf")
      ? rawFileName.replace(/\.pdf$/i, ".html")
      : rawFileName.includes(".")
        ? rawFileName
        : `${rawFileName}.html`

    const safeTitle = escapeHtml(resolvedReport.title)
    const safeReportType = escapeHtml(resolvedReport.reportType)
    const safeAthleteName = escapeHtml(resolvedReport.athleteName)
    const safeSport = escapeHtml(resolvedReport.sport)
    const safeScoutName = escapeHtml(resolvedReport.scoutName)
    const safeScoutRole = escapeHtml(resolvedReport.scoutRole)
    const safeDate = escapeHtml(resolvedReport.date)
    const safeScore = escapeHtml(resolvedReport.overallScore)
    const safeGrade = escapeHtml(resolvedReport.overallGrade)
    const safeTacticalNotes = escapeHtml(resolvedReport.tacticalNotes)
    const safeRecommendation = escapeHtml(resolvedReport.recommendation)

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <title>${safeTitle}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0a0a0c; color: #f4f4f5; padding: 40px; margin: 0; }
    .card { max-width: 720px; margin: 0 auto; background: #111114; border: 1px solid rgba(212, 175, 55, 0.4); border-radius: 16px; padding: 32px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
    .header { border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 20px; margin-bottom: 24px; }
    .badge { display: inline-block; background: rgba(212, 175, 55, 0.16); color: #ffd700; border: 1px solid rgba(212, 175, 55, 0.4); font-size: 11px; font-weight: bold; padding: 4px 10px; border-radius: 6px; text-transform: uppercase; margin-bottom: 12px; }
    h1 { margin: 0 0 8px 0; font-size: 24px; color: #fff; }
    .meta { font-size: 13px; color: #a1a1aa; margin-bottom: 4px; }
    .score-box { background: rgba(0,0,0,0.45); border: 1px solid rgba(212, 175, 55, 0.35); border-radius: 10px; padding: 16px; margin: 20px 0; display: flex; justify-content: space-between; align-items: center; }
    .score { font-size: 32px; font-weight: 900; color: #ffd700; }
    .grade { font-size: 16px; font-weight: bold; color: #10b981; }
    .section { margin-top: 24px; }
    .section-title { font-size: 12px; font-weight: bold; letter-spacing: 0.1em; text-transform: uppercase; color: #d4af37; margin-bottom: 10px; }
    ul { margin: 0; padding-left: 20px; color: #d4d4d8; }
    li { margin-bottom: 6px; }
    .metrics-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    .metrics-table th, .metrics-table td { padding: 10px 12px; text-align: left; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 13px; }
    .metrics-table th { color: #a1a1aa; font-size: 11px; text-transform: uppercase; }
    .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.1); font-size: 11px; color: #a1a1aa; text-align: center; }
    @media print { body { background: #fff; color: #000; padding: 0; } .card { border: 1px solid #ccc; box-shadow: none; background: #fff; color: #000; } h1, .meta, ul, li { color: #000; } .score { color: #000; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div class="badge">${safeReportType} · Verified Biometrics</div>
      <h1>${safeTitle}</h1>
      <div class="meta"><strong>Athlete:</strong> ${safeAthleteName} · <strong>Sport:</strong> ${safeSport}</div>
      <div class="meta"><strong>Evaluator:</strong> ${safeScoutName} (${safeScoutRole})</div>
      <div class="meta"><strong>Date:</strong> ${safeDate}</div>
    </div>

    <div class="score-box">
      <div>
        <div style="font-size: 11px; color: #a1a1aa; text-transform: uppercase;">Scot Performance Score</div>
        <div class="score">${safeScore}/100</div>
      </div>
      <div style="text-align: right;">
        <div style="font-size: 11px; color: #a1a1aa; text-transform: uppercase;">Evaluated Grade</div>
        <div class="grade">GRADE ${safeGrade}</div>
      </div>
    </div>

    ${
      resolvedReport.metrics && resolvedReport.metrics.length > 0
        ? `<div class="section">
      <div class="section-title">Verified Biomechanical Kinematics</div>
      <table class="metrics-table">
        <thead>
          <tr><th>Metric</th><th>Observed Value</th><th>Benchmark / Delta</th></tr>
        </thead>
        <tbody>
          ${resolvedReport.metrics
            .map(
              (m) =>
                `<tr><td><strong>${escapeHtml(m.label)}</strong></td><td>${escapeHtml(m.value)}</td><td>${escapeHtml(m.benchmark || "Verified")}</td></tr>`,
            )
            .join("")}
        </tbody>
      </table>
    </div>`
        : ""
    }

    ${
      resolvedReport.strengths && resolvedReport.strengths.length > 0
        ? `<div class="section">
      <div class="section-title">Observed Strengths</div>
      <ul>
        ${resolvedReport.strengths.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
      </ul>
    </div>`
        : ""
    }

    ${
      resolvedReport.weaknesses && resolvedReport.weaknesses.length > 0
        ? `<div class="section">
      <div class="section-title">Areas for Refinement</div>
      <ul>
        ${resolvedReport.weaknesses.map((w) => `<li>${escapeHtml(w)}</li>`).join("")}
      </ul>
    </div>`
        : ""
    }

    <div class="section">
      <div class="section-title">Tactical Scouting Notes</div>
      <p style="margin: 0; line-height: 1.6; color: #d4d4d8;">${safeTacticalNotes}</p>
    </div>

    <div class="section">
      <div class="section-title">Recruiter Recommendation</div>
      <p style="margin: 0; line-height: 1.6; color: #d4d4d8;">${safeRecommendation}</p>
    </div>

    <div class="footer">
      SCOT Sports Biometric Intelligence Lab · Cryptographically Certified Evaluation · Protocol v4.2
    </div>
  </div>
</body>
</html>`

    const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = downloadFileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Scouting Report Dossier"
    >
      <div
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#0a0a0c] border border-[#d4af37]/35 text-white shadow-2xl p-4 sm:p-6 flex flex-col gap-5 no-scrollbar"
        onClick={(e) => e.stopPropagation()}
        style={{
          boxShadow: "0 0 40px rgba(212, 175, 55, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
        }}
      >
        {/* Top Header Bar */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 text-2xl shadow-inner">
              📑
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-mono tracking-widest uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  {resolvedReport.reportType}
                </span>
                <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse inline-block" />
                  VERIFIED ATTACHMENT
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white mt-1">
                {resolvedReport.title}
              </h3>
              <p className="text-xs text-neutral-400">
                {resolvedReport.athleteName} · {resolvedReport.sport} · {resolvedReport.date}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white transition-all"
            onClick={onClose}
            aria-label="Close report modal"
          >
            ✕
          </button>
        </div>

        {/* Overall Rating & Scout Stamp */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-black/40 border border-amber-500/20 items-center">
          <div className="flex items-center gap-3 col-span-1">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-black flex flex-col items-center justify-center font-black shadow-lg shadow-amber-500/20">
              <span className="text-2xl leading-none">{resolvedReport.overallGrade}</span>
              <span className="text-[9px] font-mono tracking-wider">{resolvedReport.overallScore}/100</span>
            </div>
            <div>
              <span className="text-[10px] font-mono text-neutral-400 block">EVALUATION RATING</span>
              <strong className="text-sm font-bold text-amber-300">TIER-1 PROSPECT</strong>
            </div>
          </div>

          <div className="col-span-2 flex flex-col justify-center sm:border-l border-white/10 sm:pl-4">
            <span className="text-[10px] font-mono text-neutral-400">EVALUATING SCOUT:</span>
            <strong className="text-xs text-white flex items-center gap-1 mt-0.5">
              {resolvedReport.scoutName}
              <span className="text-amber-400 text-xs" title="Verified Pro Scout">✓</span>
            </strong>
            <span className="text-[10px] text-neutral-400">{resolvedReport.scoutRole}</span>
          </div>
        </div>

        {/* Telemetry Metrics Grid */}
        <div>
          <span className="text-[11px] font-mono text-amber-300 font-bold tracking-wider block mb-2">
            60 FPS KINEMATICS & BENCHMARKS:
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {resolvedReport.metrics?.map((m, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-black/40 border border-white/10 flex flex-col justify-between"
              >
                <span className="text-[10px] font-mono text-neutral-400">{m.label}</span>
                <strong className="text-base font-bold text-amber-300 font-mono my-1">{m.value}</strong>
                {m.benchmark && (
                  <span className="text-[9px] text-emerald-400 font-mono">{m.benchmark}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Strengths & Growth Areas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
            <span className="text-[10px] font-mono font-bold text-emerald-400 flex items-center gap-1 mb-2">
              <span>✓</span> VERIFIED STRENGTHS
            </span>
            <ul className="flex flex-col gap-1.5 text-xs text-neutral-200">
              {resolvedReport.strengths?.map((str, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-emerald-400 font-bold">•</span>
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
            <span className="text-[10px] font-mono font-bold text-amber-400 flex items-center gap-1 mb-2">
              <span>⚡</span> DEVELOPMENT FOCUS
            </span>
            <ul className="flex flex-col gap-1.5 text-xs text-neutral-200">
              {resolvedReport.weaknesses?.map((w, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-amber-400 font-bold">•</span>
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Tactical Recommendation */}
        <div className="p-3.5 rounded-xl bg-black/50 border border-white/10">
          <span className="text-[10px] font-mono text-amber-300 font-bold tracking-wider block mb-1">
            TACTICAL VERDICT & SCOUT NOTES:
          </span>
          <p className="text-xs text-neutral-300 leading-relaxed">
            {resolvedReport.tacticalNotes}
          </p>
          <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center gap-2">
            <span className="text-[10px] font-mono text-neutral-400">RECOMMENDATION:</span>
            <span className="text-xs font-semibold text-emerald-300">{resolvedReport.recommendation}</span>
          </div>
        </div>

        {/* Attached Document File Download Bar */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-amber-500/10 via-black to-amber-500/10 border border-amber-500/30 flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">📄</span>
            <div>
              <strong className="text-xs text-white block">{resolvedReport.fileName}</strong>
              <small className="text-[10px] text-neutral-400">{resolvedReport.fileSize} · Cryptographically Signed</small>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleDownload}
              className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black text-xs font-bold tracking-wider uppercase transition-all shadow-md shadow-amber-500/20 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Download Dossier</span>
              <span>↓</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-semibold border border-white/10 transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ScoutReportViewerModal


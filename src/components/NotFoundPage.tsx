import React from "react"
import { Logo } from "../App"

export interface NotFoundPageProps {
  lang: "en" | "ar"
  attemptedPath: string
  onGoHome: () => void
  onOpenRankings: () => void
  onOpenSupport: () => void
}

export function NotFoundPage({
  lang,
  attemptedPath,
  onGoHome,
  onOpenRankings,
  onOpenSupport,
}: NotFoundPageProps) {
  const isAr = lang === "ar"

  return (
    <section
      className="page-shell scot-notfound-shell"
      dir={isAr ? "rtl" : "ltr"}
      aria-label={isAr ? "صفحة غير موجودة 404" : "404 Page Not Found"}
    >
      <div className="scot-notfound-card">
        <div className="scot-notfound-brand">
          <Logo onClick={onGoHome} />
        </div>

        <span className="section-kicker">
          {isAr ? "خطأ في المسار · SCOT" : "ROUTE SIGNAL MISSING · SCOT"}
        </span>

        <div className="scot-notfound-code" aria-hidden="true">
          404
        </div>

        <h1 className="scot-notfound-title">
          {isAr ? "تعذّر العثور على الصفحة المطلوبة" : "Signal Lost — Page Not Found"}
        </h1>

        <p className="scot-notfound-desc">
          {isAr ? (
            <>
              المسار <code className="scot-notfound-path">{attemptedPath || "/"}</code> غير موجود في
              منصة SCOT للتحليل الرياضي. يمكنك العودة إلى الرئيسية أو تصفح التصنيفات أو التواصل مع
              الدعم.
            </>
          ) : (
            <>
              The route <code className="scot-notfound-path">{attemptedPath || "/"}</code> does not
              match an active SCOT workspace view. Return to the main dashboard, browse verified
              rankings, or reach out to support.
            </>
          )}
        </p>

        <div className="scot-notfound-actions">
          <button type="button" className="primary-button" onClick={onGoHome}>
            {isAr ? "العودة إلى الرئيسية" : "Back to Home"}
          </button>
          <button type="button" className="outline-button" onClick={onOpenRankings}>
            {isAr ? "استكشاف التصنيفات" : "Explore Rankings"}
          </button>
          <button type="button" className="outline-button" onClick={onOpenSupport}>
            {isAr ? "الدعم والملاحظات" : "Support & Feedback"}
          </button>
        </div>
      </div>
    </section>
  )
}

export default NotFoundPage

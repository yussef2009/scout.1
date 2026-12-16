import { Icon } from "../App"

export interface LandingHeroSectionProps {
  sport: string
  lang: "en" | "ar"
  demoMode: boolean
  authenticated: boolean
  userName: string
  networkStatValue: string
  networkStatLabel: string
  networkStatBadge: string
  onGetStarted: () => void
  onExploreRankings: () => void
  onSearchAthletes: () => void
}

const AUDIENCE_PILLS = [
  { en: "Athletes", ar: "الرياضيون" },
  { en: "Coaches", ar: "المدربون" },
  { en: "Clubs", ar: "الأندية" },
  { en: "Scouts", ar: "الكشافون" },
] as const

const HOW_IT_WORKS_STEPS = [
  {
    num: "01",
    titleEn: "Capture Match Film",
    titleAr: "التقاط فيديو المباراة",
    descEn:
      "Upload match or training clips directly from your device without proprietary hardware.",
    descAr:
      "ارفع مقاطع المباريات أو التدريبات مباشرة من جهازك دون الحاجة لأجهزة خاصة.",
  },
  {
    num: "02",
    titleEn: "AI Biomechanical Scoring",
    titleAr: "التقييم الميكانيكي بالذكاء الاصطناعي",
    descEn:
      "Computer-vision tracking extracts movement velocity, jump mechanics, and consistency signals.",
    descAr:
      "يستخرج التتبع البصري سرعة الحركة، وميكانيكا القفز، ومؤشرات الثبات.",
  },
  {
    num: "03",
    titleEn: "Verified Rankings & Scouting",
    titleAr: "التصنيفات الموثقة والاستكشاف",
    descEn:
      "Athletes earn comparable profile scores while clubs and scouts inspect audited metrics.",
    descAr:
      "يحصل الرياضيون على درجات ملف قابلة للمقارنة بينما تراجع الأندية والكشافون المقاييس المدققة.",
  },
] as const

export function LandingHeroSection({
  sport,
  lang,
  demoMode,
  authenticated,
  userName,
  networkStatValue,
  networkStatLabel,
  networkStatBadge,
  onGetStarted,
  onExploreRankings,
  onSearchAthletes,
}: LandingHeroSectionProps) {
  const isArabic = lang === "ar"

  return (
    <>
      <section className="hero-heading scot-hero-banner" aria-label="SCOT overview">
        <div>
          <p className="eyebrow">
            <span /> {sport.toUpperCase()} ·{" "}
            {isArabic ? "ذكاء الأداء الرياضي" : "ATHLETIC PERFORMANCE INTELLIGENCE"}
          </p>
          <div className="scot-sport-scope-row">
            <span className="scot-sport-live-pill">
              <span className="scot-sport-live-dot" aria-hidden="true" />
              <span>{isArabic ? "كرة الطائرة نشطة" : "Volleyball Active"}</span>
            </span>
            <span className="scot-sport-soon-pill">
              {isArabic ? "الرياضات الأخرى قريباً" : "Other sports coming soon"}
            </span>
          </div>
          <h1>
            {isArabic ? "اكتشف الأفضلية" : "Find the edge"}
            <br />
            <em>{isArabic ? "أثبت التأثير الرياضي" : "Prove the impact"}</em>
          </h1>
          <p className="scot-hero-subtitle">
            {isArabic ? (
              <>
                مصمم لـ <strong>الرياضيين والمدربين والأندية والكشافين</strong> —
                تحليل فيديو ميكانيكي حيوي عبر المتصفح، وتوثيق القياسات، واستكشاف
                شفاف للأداء الرياضي.
              </>
            ) : (
              <>
                Built for <strong>Athletes, Coaches, Clubs &amp; Scouts</strong> —
                browser-native biomechanical video analysis, telemetry verification,
                and transparent performance scouting.
              </>
            )}
          </p>
          <div className="scot-audience-pills">
            {AUDIENCE_PILLS.map((pill) => (
              <span key={pill.en}>{isArabic ? pill.ar : pill.en}</span>
            ))}
          </div>
          <div className="scot-hero-actions">
            <button
              type="button"
              className="primary-button"
              onClick={onGetStarted}
              title={
                authenticated && userName
                  ? isArabic
                    ? `ملف ${userName}`
                    : `${userName} profile`
                  : undefined
              }
            >
              <span>
                {authenticated
                  ? isArabic
                    ? "افتح ملفي"
                    : "Open My Profile"
                  : isArabic
                    ? "ابدأ الآن"
                    : "Get Started"}
              </span>
              <Icon name="arrow" size={14} />
            </button>
            <button
              type="button"
              className="outline-button"
              onClick={onExploreRankings}
            >
              {isArabic ? "استكشف التصنيفات" : "Explore Rankings"}
            </button>
            <button
              type="button"
              className="scot-ghost-button"
              onClick={onSearchAthletes}
            >
              <Icon name="search" size={14} />
              <span>{isArabic ? "ابحث عن الرياضيين" : "Search Athletes"}</span>
            </button>
          </div>
        </div>

        <div className="network-stat scot-hero-stat">
          <span>{isArabic ? "إشارات الشبكة" : "NETWORK SIGNAL"}</span>
          <strong>{networkStatValue}</strong>
          <small>
            {networkStatLabel} <b>{networkStatBadge}</b>
          </small>
          {demoMode && (
            <span className="scot-sample-badge">
              {isArabic ? "بيانات عرض تجريبية" : "Sample preview data"}
            </span>
          )}
        </div>
      </section>

      <section
        id="how-scot-works"
        className="scot-how-it-works"
        aria-label="How SCOT works"
      >
        <div className="scot-how-header">
          <span className="section-kicker">
            {isArabic
              ? "كيف يعمل التوثيق والتصنيف"
              : "HOW VERIFICATION & RANKING WORK"}
          </span>
          <h2>
            {isArabic
              ? "مصمم لتقييم رياضي شفاف وموثوق"
              : "Built for transparent athletic evaluation"}
          </h2>
        </div>
        <div className="scot-step-grid">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <article key={step.num} className="scot-step-card">
              <span className="scot-step-num">{step.num}</span>
              <h3>{isArabic ? step.titleAr : step.titleEn}</h3>
              <p>{isArabic ? step.descAr : step.descEn}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}

export default LandingHeroSection

export interface HomeHeroProps {
  lang: "en" | "ar"
  onAnalyzeFree: () => void
}

const STEPS = [
  {
    index: "01",
    titleEn: "Upload volleyball clip",
    titleAr: "ارفع فيديو الكرة الطائرة",
    bodyEn: "MP4, MOV, or WebM from a phone, tripod, or match camera.",
    bodyAr: "ملفات MP4 أو MOV أو WebM من الهاتف أو كاميرا الملعب.",
  },
  {
    index: "02",
    titleEn: "AI tracks players & jumps",
    titleAr: "الذكاء الاصطناعي يتتبع اللاعبين",
    bodyEn: "Measures approach jump, hang time, ground contact, and court zones.",
    bodyAr: "يحسب ارتفاع القفز وزمن الطيران ووقت التلامس ومناطق الملعب.",
  },
  {
    index: "03",
    titleEn: "Review your report",
    titleAr: "راجع التقرير الكشفي",
    bodyEn: "Get an actionable volleyball scouting breakdown ready to share.",
    bodyAr: "احصل على تحليل واضح ومخصص للكرة الطائرة جاهز للمشاركة.",
  },
] as const

export function HomeHero({ lang, onAnalyzeFree }: HomeHeroProps) {
  const isAr = lang === "ar"

  return (
    <section
      className="scot-hero"
      aria-labelledby="scot-hero-title"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="scot-hero-primary">
        <p className="scot-hero-eyebrow">
          <span aria-hidden="true" />
          {isAr ? "تحليل فيديو الكرة الطائرة" : "VOLLEYBALL VIDEO ANALYSIS"}
        </p>

        <h1 id="scot-hero-title" className="scot-hero-title">
          {isAr ? "ارفع فيديو كرة طائرة." : "Upload a volleyball clip."}
          <br />
          <em>
            {isAr
              ? "احصل على تحليل فوري بالذكاء الاصطناعي."
              : "Get instant AI analysis."}
          </em>
        </h1>

        <p className="scot-hero-lead">
          {isAr
            ? "ارفع أي فيديو مباراة أو تدريب للكرة الطائرة (MP4 أو MOV أو WebM) لقياس ارتفاع القفز وزمن الطيران وإيقاع الهجوم وتمركز اللاعبين — بدون مستشعرات أو إعداد معقد."
            : "Drop any volleyball match or practice video (MP4, MOV, or WebM) to measure approach jump, hang time, attack tempo, and court positioning — no sensors or manual setup required."}
        </p>

        <div className="scot-hero-cta-row">
          <button
            type="button"
            className="primary-button scot-hero-cta"
            data-testid="hero-analyze-cta"
            onClick={onAnalyzeFree}
          >
            <span>{isAr ? "حلّل مجاناً" : "Analyze free"}</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m14 7 5 5-5 5" />
            </svg>
          </button>

          <p className="scot-hero-note">
            {isAr
              ? "الباقة المجانية تشمل 3 مقاطع · MP4 و MOV و WebM · تقرير فوري للكرة الطائرة"
              : "Free plan includes 3 match uploads · MP4, MOV & WebM · Instant volleyball scouting report"}
          </p>
        </div>
      </div>

      <ol
        className="scot-hero-steps"
        aria-label={
          isAr
            ? "كيف يعمل تحليل فيديو الكرة الطائرة"
            : "How volleyball video upload works"
        }
      >
        {STEPS.map((step) => (
          <li key={step.index} className="scot-hero-step">
            <span className="scot-hero-step-index">{step.index}</span>
            <strong className="scot-hero-step-title">
              {isAr ? step.titleAr : step.titleEn}
            </strong>
            <p className="scot-hero-step-body">
              {isAr ? step.bodyAr : step.bodyEn}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default HomeHero

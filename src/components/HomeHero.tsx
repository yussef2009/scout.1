import type { CSSProperties } from "react"
import {
  usePrefersReducedMotion,
  useScrollReveal,
  useSubtleParallax,
} from "../hooks/useScrollMotion"

export interface HomeHeroProps {
  lang: "en" | "ar"
  onAnalyzeFree: () => void
  onOpenDashboard?: () => void
  onOpenPricing?: () => void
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

const TELEMETRY_HIGHLIGHTS = [
  {
    labelEn: "Approach Jump",
    labelAr: "ارتفاع القفز الهجومي",
    valueEn: "81.2",
    valueAr: "81.2",
    unitEn: "cm",
    unitAr: "سم",
    badgeEn: "+4.1% vs baseline",
    badgeAr: "+4.1% عن المعدل",
    detailEn: "Frame-accurate takeoff-to-peak elevation across spike and block reps.",
    detailAr: "قياس دقيق لأقصى ارتفاع من لحظة الارتقاء في الضرب الساحق والصد.",
  },
  {
    labelEn: "Hang Time",
    labelAr: "زمن الطيران",
    valueEn: "0.86",
    valueAr: "0.86",
    unitEn: "s",
    unitAr: "ث",
    badgeEn: "Peak apex window",
    badgeAr: "نافذة الذروة",
    detailEn: "Airborne suspension timing paired with contact-height timing cues.",
    detailAr: "حساب مدة البقاء في الهواء ومزامنتها مع لحظة لمس الكرة.",
  },
  {
    labelEn: "Ground Contact",
    labelAr: "زمن التلامس الأرضي",
    valueEn: "192",
    valueAr: "192",
    unitEn: "ms",
    unitAr: "م.ث",
    badgeEn: "Optimal elasticity",
    badgeAr: "مرونة مثالية",
    detailEn: "Transition speed from plant step to explosive vertical impulse.",
    detailAr: "سرعة التحول من خطوة الارتكاز إلى الدفع العمودي الانفجاري.",
  },
  {
    labelEn: "Court Zones",
    labelAr: "مناطق الملعب",
    valueEn: "6 Zones",
    valueAr: "6 مناطق",
    unitEn: "mapped",
    unitAr: "مغطاة",
    badgeEn: "Full rotation sync",
    badgeAr: "تتبع الدوران الكامل",
    detailEn: "Attack lanes, setter tempo, and landing distribution heatmaps.",
    detailAr: "خرائط حرارية لمسارات الهجوم وإيقاع الإعداد ونقاط الهبوط.",
  },
] as const

const ROLE_CARDS = [
  {
    kickerEn: "ATHLETES",
    kickerAr: "اللاعبون",
    titleEn: "Players",
    titleAr: "اللاعبون",
    bodyEn:
      "Track vertical progression across sessions, verify landing mechanics, and export shareable highlight cards.",
    bodyAr:
      "تابع تطور قفزك عبر الجلسات، وتحقق من سلامة الهبوط، وصدّر تقارير قابلة للمشاركة.",
  },
  {
    kickerEn: "STAFF & ACADEMIES",
    kickerAr: "المدربون والأكاديميات",
    titleEn: "Coaches & Clubs",
    titleAr: "المدربون والأندية",
    bodyEn:
      "Compare jump load, attack tempo, and rotation spacing across your full squad from a single match clip.",
    bodyAr:
      "قارن حمل القفز وإيقاع الهجوم وتمركز التشكيلة كاملة من مقطع مباراة واحد.",
  },
  {
    kickerEn: "TALENT DISCOVERY",
    kickerAr: "اكتشاف المواهب",
    titleEn: "Scouts & Agents",
    titleAr: "الكشافون والوكلاء",
    bodyEn:
      "Standardize player evaluation with verified biomechanical benchmarks before scheduling live tryouts.",
    bodyAr:
      "وحّد تقييم اللاعبين بمؤشرات بيوميكانيكية موثقة قبل دعوة المواهب للاختبارات.",
  },
] as const

export function HomeHero({
  lang,
  onAnalyzeFree,
  onOpenDashboard,
  onOpenPricing,
}: HomeHeroProps) {
  const isAr = lang === "ar"
  const reducedMotion = usePrefersReducedMotion()

  const heroReveal = useScrollReveal<HTMLElement>({ initialVisible: true })
  const metricsReveal = useScrollReveal<HTMLElement>({
    threshold: 0.14,
    rootMargin: "0px 0px -40px 0px",
  })
  const rolesReveal = useScrollReveal<HTMLElement>({
    threshold: 0.14,
    rootMargin: "0px 0px -40px 0px",
  })
  const ctaReveal = useScrollReveal<HTMLElement>({
    threshold: 0.16,
    rootMargin: "0px 0px -32px 0px",
  })

  const orbParallax = useSubtleParallax<HTMLDivElement>({
    speed: 0.08,
    maxOffset: 22,
  })
  const gridParallax = useSubtleParallax<HTMLDivElement>({
    speed: -0.04,
    maxOffset: 12,
  })
  const stepsParallax = useSubtleParallax<HTMLDivElement>({
    speed: 0.04,
    maxOffset: 10,
  })
  const rolesParallax = useSubtleParallax<HTMLDivElement>({
    speed: 0.06,
    maxOffset: 18,
  })

  return (
    <div
      className="scot-landing"
      dir={isAr ? "rtl" : "ltr"}
      data-reduced-motion={reducedMotion ? "true" : "false"}
    >
      <section
        ref={heroReveal.ref}
        className={`scot-hero scot-reveal${heroReveal.isVisible ? " is-visible" : ""}`}
        aria-labelledby="scot-hero-title"
        dir={isAr ? "rtl" : "ltr"}
        data-scroll-reveal="hero"
        data-scroll-visible={heroReveal.isVisible ? "true" : "false"}
      >
        <div
          ref={orbParallax.ref}
          className="scot-hero-parallax-orb scot-parallax-layer"
          data-testid="hero-parallax-orb"
          aria-hidden="true"
        />
        <div
          ref={gridParallax.ref}
          className="scot-hero-parallax-grid scot-parallax-layer"
          data-testid="hero-parallax-grid"
          aria-hidden="true"
        />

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
            <div className="scot-hero-action-group">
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

              {onOpenDashboard && (
                <button
                  type="button"
                  className="outline-button scot-hero-secondary-cta"
                  data-testid="hero-dashboard-cta"
                  onClick={onOpenDashboard}
                >
                  <span>{isAr ? "افتح لوحة التحكم" : "Open Dashboard"}</span>
                </button>
              )}

              {onOpenPricing && (
                <button
                  type="button"
                  className="text-button scot-hero-pricing-cta"
                  data-testid="hero-pricing-cta"
                  onClick={onOpenPricing}
                >
                  <span>{isAr ? "عرض الأسعار" : "View pricing"}</span>
                  <svg
                    width="14"
                    height="14"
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
              )}
            </div>

            <p className="scot-hero-note">
              {isAr
                ? "سجّل الدخول للبدء · الباقة المجانية تشمل 3 مقاطع · MP4 و MOV و WebM"
                : "Sign in to start · Free plan includes 3 match uploads · MP4, MOV & WebM"}
            </p>
          </div>
        </div>

        <div
          ref={stepsParallax.ref}
          className="scot-hero-steps-parallax scot-parallax-layer"
          data-testid="hero-parallax-steps"
        >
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
        </div>
      </section>

      <section
        ref={metricsReveal.ref}
        className={`scot-landing-section scot-reveal${metricsReveal.isVisible ? " is-visible" : ""}`}
        aria-labelledby="scot-landing-metrics-title"
        data-testid="hero-reveal-metrics"
        data-scroll-reveal="metrics"
        data-scroll-visible={metricsReveal.isVisible ? "true" : "false"}
      >
        <div className="scot-landing-section-header scot-reveal-item">
          <p className="scot-hero-eyebrow">
            <span aria-hidden="true" />
            {isAr ? "القياس الحيوي للكرة الطائرة" : "VOLLEYBALL TELEMETRY"}
          </p>
          <h2 id="scot-landing-metrics-title" className="scot-landing-heading">
            {isAr
              ? "مؤشرات الأداء المستخرجة من كل لقطة"
              : "Every jump and court cue, quantified"}
          </h2>
        </div>

        <div className="scot-landing-metrics-grid">
          {TELEMETRY_HIGHLIGHTS.map((item, idx) => (
            <article
              key={item.labelEn}
              className="scot-landing-metric-card scot-reveal-item"
              style={{ "--reveal-delay": `${idx * 75}ms` } as CSSProperties}
            >
              <span className="scot-landing-metric-label">
                {isAr ? item.labelAr : item.labelEn}
              </span>
              <strong className="scot-landing-metric-value">
                {isAr ? item.valueAr : item.valueEn}{" "}
                <small>{isAr ? item.unitAr : item.unitEn}</small>
              </strong>
              <span className="scot-landing-metric-badge">
                {isAr ? item.badgeAr : item.badgeEn}
              </span>
              <p className="scot-landing-metric-detail">
                {isAr ? item.detailAr : item.detailEn}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section
        ref={rolesReveal.ref}
        className={`scot-landing-section scot-landing-roles scot-reveal${rolesReveal.isVisible ? " is-visible" : ""}`}
        aria-labelledby="scot-landing-roles-title"
        data-testid="hero-reveal-roles"
        data-scroll-reveal="roles"
        data-scroll-visible={rolesReveal.isVisible ? "true" : "false"}
      >
        <div
          ref={rolesParallax.ref}
          className="scot-landing-parallax-glow scot-parallax-layer"
          data-testid="roles-parallax-glow"
          aria-hidden="true"
        />

        <div className="scot-landing-section-header scot-reveal-item">
          <p className="scot-hero-eyebrow">
            <span aria-hidden="true" />
            {isAr ? "مصمم لكل الأدوار" : "BUILT FOR EVERY ROLE"}
          </p>
          <h2 id="scot-landing-roles-title" className="scot-landing-heading">
            {isAr
              ? "مساحة عمل موحدة للاعبين والأندية والكشافين"
              : "One scouting engine from practice court to draft board"}
          </h2>
        </div>

        <div className="scot-landing-roles-grid">
          {ROLE_CARDS.map((card, idx) => (
            <article
              key={card.titleEn}
              className="scot-landing-role-card scot-reveal-item"
              style={{ "--reveal-delay": `${idx * 85}ms` } as CSSProperties}
            >
              <span className="scot-landing-role-kicker">
                {isAr ? card.kickerAr : card.kickerEn}
              </span>
              <h3 className="scot-landing-role-title">
                {isAr ? card.titleAr : card.titleEn}
              </h3>
              <p className="scot-landing-role-body">
                {isAr ? card.bodyAr : card.bodyEn}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section
        ref={ctaReveal.ref}
        className={`scot-landing-section scot-landing-cta scot-reveal${ctaReveal.isVisible ? " is-visible" : ""}`}
        aria-labelledby="scot-landing-cta-title"
        data-testid="hero-reveal-cta"
        data-scroll-reveal="cta"
        data-scroll-visible={ctaReveal.isVisible ? "true" : "false"}
      >
        <div className="scot-landing-cta-copy scot-reveal-item">
          <p className="scot-hero-eyebrow">
            <span aria-hidden="true" />
            {isAr ? "ابدأ الآن" : "READY IN SECONDS"}
          </p>
          <h2 id="scot-landing-cta-title" className="scot-landing-heading">
            {isAr
              ? "حوّل مقطع المباراة القادم إلى تقرير كشفي متكامل"
              : "Turn your next match clip into a verified scouting breakdown"}
          </h2>
          <p className="scot-hero-lead">
            {isAr
              ? "ابدأ بالباقة المجانية لثلاثة مقاطع فيديو، أو استعرض باقات الأندية والكشافين."
              : "Start with 3 complimentary video uploads, or explore club and scout workspace tiers."}
          </p>
        </div>

        <div
          className="scot-landing-cta-actions scot-reveal-item"
          style={{ "--reveal-delay": "90ms" } as CSSProperties}
        >
          <button
            type="button"
            className="primary-button scot-hero-cta"
            data-testid="hero-bottom-analyze-cta"
            onClick={onAnalyzeFree}
          >
            <span>{isAr ? "ابدأ التحليل المجاني" : "Start free analysis"}</span>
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

          {onOpenPricing && (
            <button
              type="button"
              className="outline-button scot-hero-secondary-cta"
              data-testid="hero-bottom-pricing-cta"
              onClick={onOpenPricing}
            >
              <span>{isAr ? "قارن الباقات" : "Compare plans"}</span>
            </button>
          )}
        </div>
      </section>
    </div>
  )
}

export default HomeHero

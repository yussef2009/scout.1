import { useState, type CSSProperties } from "react"
import {
  usePrefersReducedMotion,
  useScrollProgress,
  useScrollReveal,
  useSubtleParallax,
} from "../hooks/useScrollMotion"
import { LandingIcon } from "./landing/LandingIcons"
import {
  FEATURE_CARDS,
  HERO_PROOF_PILLS,
  HOW_IT_WORKS_STEPS,
  LANDING_PRICING_PLANS,
  ROLE_CARDS,
} from "./landing/landingData"
import { VolleyballHeroShowcase } from "./landing/VolleyballHeroShowcase"

export interface HomeHeroProps {
  lang: "en" | "ar"
  onAnalyzeFree: () => void
  onOpenDashboard?: () => void
  onOpenPricing?: () => void
}

export function HomeHero({
  lang,
  onAnalyzeFree,
  onOpenDashboard,
  onOpenPricing,
}: HomeHeroProps) {
  const isAr = lang === "ar"
  const reducedMotion = usePrefersReducedMotion()
  const scrollProgress = useScrollProgress()

  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly")
  const [currency, setCurrency] = useState<"USD" | "EGP">("USD")

  const heroReveal = useScrollReveal<HTMLElement>({ initialVisible: true })
  const metricsReveal = useScrollReveal<HTMLElement>({
    threshold: 0.12,
    rootMargin: "0px 0px -40px 0px",
  })
  const howReveal = useScrollReveal<HTMLElement>({
    threshold: 0.12,
    rootMargin: "0px 0px -40px 0px",
  })
  const rolesReveal = useScrollReveal<HTMLElement>({
    threshold: 0.12,
    rootMargin: "0px 0px -40px 0px",
  })
  const pricingReveal = useScrollReveal<HTMLElement>({
    threshold: 0.12,
    rootMargin: "0px 0px -40px 0px",
  })
  const ctaReveal = useScrollReveal<HTMLElement>({
    threshold: 0.14,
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
  const showcaseParallax = useSubtleParallax<HTMLDivElement>({
    speed: 0.04,
    maxOffset: 10,
  })
  const rolesParallax = useSubtleParallax<HTMLDivElement>({
    speed: 0.06,
    maxOffset: 18,
  })

  const scrollToPricing = () => {
    if (onOpenPricing) {
      onOpenPricing()
      return
    }
    const target = document.getElementById("pricing")
    if (target && typeof target.scrollIntoView === "function") {
      target.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      })
    }
  }

  return (
    <div
      className="scot-landing"
      dir={isAr ? "rtl" : "ltr"}
      data-reduced-motion={reducedMotion ? "true" : "false"}
    >
      <div
        className="scot-scroll-progress"
        data-testid="landing-scroll-progress"
        aria-hidden="true"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />

      {/* 1. HERO SECTION */}
      <section
        id="hero"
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
            {isAr ? "ذكاء تحليل فيديو الكرة الطائرة" : "VOLLEYBALL VIDEO INTELLIGENCE"}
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
              ? "حوّل أي مقطع مباراة أو تدريب (MP4 أو MOV أو WebM) إلى مؤشرات احترافية لارتفاع القفز وزمن الطيران والتلامس الأرضي ومناطق الملعب الست — بدون مستشعرات أو إعداد معقد."
              : "Turn any volleyball match or practice video (MP4, MOV, or WebM) into pro-grade approach jump, hang time, ground contact, and 6-zone court intelligence — without sensors or manual tagging."}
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
                <LandingIcon name="arrow" size={16} />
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

              <button
                type="button"
                className="text-button scot-hero-pricing-cta"
                data-testid="hero-pricing-cta"
                onClick={scrollToPricing}
              >
                <span>{isAr ? "عرض الأسعار" : "View pricing"}</span>
                <LandingIcon name="arrow" size={14} />
              </button>
            </div>

            <p className="scot-hero-note">
              {isAr
                ? "سجّل الدخول للبدء · الباقة المجانية تشمل 3 مقاطع · MP4 و MOV و WebM"
                : "Sign in to start · Free plan includes 3 match uploads · MP4, MOV & WebM"}
            </p>
          </div>

          <ul
            className="scot-hero-proof-list"
            aria-label={isAr ? "مزايا المنصة الأساسية" : "Platform highlights"}
          >
            {HERO_PROOF_PILLS.map((pill) => (
              <li key={pill.id} className="scot-hero-proof-pill">
                <LandingIcon name={pill.icon} size={14} />
                <span>{isAr ? pill.labelAr : pill.labelEn}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          ref={showcaseParallax.ref}
          className="scot-hero-steps-parallax scot-parallax-layer"
          data-testid="hero-parallax-steps"
        >
          <VolleyballHeroShowcase lang={lang} />
        </div>
      </section>

      {/* 2. FEATURES SECTION */}
      <section
        id="features"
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
            {isAr ? "المميزات والقياس الحيوي" : "FEATURES & VOLLEYBALL TELEMETRY"}
          </p>
          <h2 id="scot-landing-metrics-title" className="scot-landing-heading">
            {isAr
              ? "مؤشرات الأداء المستخرجة من كل لقطة"
              : "Every jump, tempo, and court zone quantified"}
          </h2>
          <p className="scot-landing-subheading">
            {isAr
              ? "رؤية حاسوبية متخصصة للكرة الطائرة تلتقط الارتقاء والهبوط وحركة الفريق بدقة الإطار."
              : "Purpose-built volleyball computer vision engineered for frame-accurate biomechanical and tactical analysis."}
          </p>
        </div>

        <div className="scot-landing-features-grid">
          {FEATURE_CARDS.map((item, idx) => (
            <article
              key={item.id}
              className="scot-landing-metric-card scot-reveal-item"
              style={{ "--reveal-delay": `${idx * 65}ms` } as CSSProperties}
            >
              <div className="scot-landing-feature-top">
                <span className="scot-landing-feature-icon">
                  <LandingIcon name={item.icon} size={18} />
                </span>
                <span className="scot-landing-metric-badge">
                  {isAr ? item.badgeAr : item.badgeEn}
                </span>
              </div>

              <span className="scot-landing-metric-label">
                {isAr ? item.labelAr : item.labelEn}
              </span>
              <strong className="scot-landing-metric-value">
                {isAr ? item.valueAr : item.valueEn}{" "}
                <small>{isAr ? item.unitAr : item.unitEn}</small>
              </strong>
              <p className="scot-landing-metric-detail">
                {isAr ? item.detailAr : item.detailEn}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* 3. HOW IT WORKS SECTION */}
      <section
        id="how-it-works"
        ref={howReveal.ref}
        className={`scot-landing-section scot-reveal${howReveal.isVisible ? " is-visible" : ""}`}
        aria-labelledby="scot-landing-how-title"
        data-testid="hero-reveal-how-it-works"
        data-scroll-reveal="how-it-works"
        data-scroll-visible={howReveal.isVisible ? "true" : "false"}
      >
        <div className="scot-landing-section-header scot-reveal-item">
          <p className="scot-hero-eyebrow">
            <span aria-hidden="true" />
            {isAr ? "كيف يعمل SCOT" : "HOW IT WORKS"}
          </p>
          <h2 id="scot-landing-how-title" className="scot-landing-heading">
            {isAr
              ? "من مقطع الفيديو إلى التقرير الكشفي في ثلاث خطوات"
              : "From raw match video to verified scouting report in three steps"}
          </h2>
        </div>

        <ol
          className="scot-how-grid"
          aria-label={
            isAr
              ? "خطوات عمل تحليل فيديو الكرة الطائرة"
              : "How volleyball video analysis works"
          }
        >
          {HOW_IT_WORKS_STEPS.map((step, idx) => (
            <li
              key={step.index}
              className="scot-how-step scot-reveal-item"
              style={{ "--reveal-delay": `${idx * 85}ms` } as CSSProperties}
            >
              <div className="scot-how-step-head">
                <span className="scot-hero-step-index">{step.index}</span>
                <span className="scot-how-step-icon">
                  <LandingIcon name={step.icon} size={17} />
                </span>
              </div>
              <h3 className="scot-how-step-title">
                {isAr ? step.titleAr : step.titleEn}
              </h3>
              <p className="scot-how-step-body">
                {isAr ? step.bodyAr : step.bodyEn}
              </p>
              <span className="scot-how-step-meta">
                {isAr ? step.metaAr : step.metaEn}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. ROLES SECTION */}
      <section
        id="roles"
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
              : "One scouting engine from practice court to pro roster"}
          </h2>
        </div>

        <div className="scot-landing-roles-grid">
          {ROLE_CARDS.map((card, idx) => (
            <article
              key={card.id}
              className="scot-landing-role-card scot-reveal-item"
              style={{ "--reveal-delay": `${idx * 85}ms` } as CSSProperties}
            >
              <div className="scot-role-card-head">
                <span className="scot-landing-role-kicker">
                  {isAr ? card.kickerAr : card.kickerEn}
                </span>
                <span className="scot-role-icon-wrap">
                  <LandingIcon name={card.icon} size={18} />
                </span>
              </div>

              <h3 className="scot-landing-role-title">
                {isAr ? card.titleAr : card.titleEn}
              </h3>
              <p className="scot-landing-role-body">
                {isAr ? card.bodyAr : card.bodyEn}
              </p>

              <ul className="scot-role-highlights">
                {(isAr ? card.highlightsAr : card.highlightsEn).map((bullet) => (
                  <li key={bullet}>
                    <LandingIcon name="check" size={14} />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* 5. PRICING SECTION */}
      <section
        id="pricing"
        ref={pricingReveal.ref}
        className={`scot-landing-section scot-landing-pricing scot-reveal${pricingReveal.isVisible ? " is-visible" : ""}`}
        aria-labelledby="scot-landing-pricing-title"
        data-testid="hero-reveal-pricing"
        data-scroll-reveal="pricing"
        data-scroll-visible={pricingReveal.isVisible ? "true" : "false"}
      >
        <div className="scot-pricing-header-row scot-reveal-item">
          <div className="scot-landing-section-header" style={{ marginBottom: 0 }}>
            <p className="scot-hero-eyebrow">
              <span aria-hidden="true" />
              {isAr ? "الباقات والأسعار" : "PLANS & PRICING"}
            </p>
            <h2 id="scot-landing-pricing-title" className="scot-landing-heading">
              {isAr
                ? "ابدأ مجاناً وتوسّع مع فريقك أو ناديك"
                : "Start free, then scale with your squad or academy"}
            </h2>
          </div>

          <div className="scot-pricing-controls">
            <div
              className="scot-segmented-toggle"
              role="group"
              aria-label={isAr ? "دورة الفوترة" : "Billing cycle"}
            >
              <button
                type="button"
                className={billingCycle === "monthly" ? "active" : ""}
                aria-pressed={billingCycle === "monthly"}
                data-testid="pricing-cycle-monthly"
                onClick={() => setBillingCycle("monthly")}
              >
                {isAr ? "شهري" : "Monthly"}
              </button>
              <button
                type="button"
                className={billingCycle === "annual" ? "active" : ""}
                aria-pressed={billingCycle === "annual"}
                data-testid="pricing-cycle-annual"
                onClick={() => setBillingCycle("annual")}
              >
                <span>{isAr ? "سنوي" : "Annual"}</span>
                <span className="scot-save-pill">
                  {isAr ? "وفّر 17%" : "Save 17%"}
                </span>
              </button>
            </div>

            <div
              className="scot-segmented-toggle"
              role="group"
              aria-label={isAr ? "العملة" : "Currency"}
            >
              <button
                type="button"
                className={currency === "USD" ? "active" : ""}
                aria-pressed={currency === "USD"}
                data-testid="pricing-currency-usd"
                onClick={() => setCurrency("USD")}
              >
                USD ($)
              </button>
              <button
                type="button"
                className={currency === "EGP" ? "active" : ""}
                aria-pressed={currency === "EGP"}
                data-testid="pricing-currency-egp"
                onClick={() => setCurrency("EGP")}
              >
                EGP (ج.م)
              </button>
            </div>
          </div>
        </div>

        <div className="scot-pricing-grid">
          {LANDING_PRICING_PLANS.map((plan, idx) => {
            const amount =
              currency === "USD"
                ? plan.priceUsd[billingCycle]
                : plan.priceEgp[billingCycle]
            const periodLabel =
              amount === 0
                ? isAr
                  ? "مجاناً"
                  : "forever"
                : billingCycle === "monthly"
                  ? isAr
                    ? "/ شهر"
                    : "/ mo"
                  : isAr
                    ? "/ سنة"
                    : "/ yr"

            return (
              <article
                key={plan.id}
                className={`scot-pricing-card scot-reveal-item${plan.popular ? " is-popular" : ""}`}
                style={{ "--reveal-delay": `${idx * 70}ms` } as CSSProperties}
                data-testid={`landing-plan-${plan.id.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <div className="scot-pricing-card-top">
                  <span className="scot-pricing-badge">
                    {isAr ? plan.badgeAr : plan.badgeEn}
                  </span>
                  <h3 className="scot-pricing-title">
                    {isAr ? plan.titleAr : plan.titleEn}
                  </h3>
                  <p className="scot-pricing-tagline">
                    {isAr ? plan.taglineAr : plan.taglineEn}
                  </p>
                </div>

                <div className="scot-pricing-amount-row">
                  <strong className="scot-pricing-amount">
                    {currency === "USD"
                      ? `$${amount.toLocaleString("en-US")}`
                      : `${amount.toLocaleString("en-US")} EGP`}
                  </strong>
                  <span className="scot-pricing-period">{periodLabel}</span>
                </div>

                <ul className="scot-pricing-limits">
                  {(isAr ? plan.limitsAr : plan.limitsEn).map((limit) => (
                    <li key={limit}>
                      <LandingIcon name="check" size={14} />
                      <span>{limit}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  className={
                    plan.popular
                      ? "primary-button scot-pricing-cta"
                      : "outline-button scot-pricing-cta-secondary"
                  }
                  data-testid={`pricing-cta-${plan.id.toLowerCase().replace(/\s+/g, "-")}`}
                  onClick={onAnalyzeFree}
                >
                  <span>{isAr ? plan.ctaAr : plan.ctaEn}</span>
                  <LandingIcon name="arrow" size={14} />
                </button>
              </article>
            )
          })}
        </div>

        {onOpenPricing && (
          <div className="scot-pricing-manage-row">
            <button
              type="button"
              className="text-button scot-hero-pricing-cta"
              onClick={onOpenPricing}
            >
              <span>
                {isAr
                  ? "فتح صفحة إدارة الاشتراك والفوترة"
                  : "Open full subscription & billing portal"}
              </span>
              <LandingIcon name="arrow" size={14} />
            </button>
          </div>
        )}
      </section>

      {/* 6. CLOSING CTA SECTION */}
      <section
        id="cta"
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
              : "Start with 3 complimentary video uploads, or compare coach and academy workspace plans."}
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
            <LandingIcon name="arrow" size={16} />
          </button>

          <button
            type="button"
            className="outline-button scot-hero-secondary-cta"
            data-testid="hero-bottom-pricing-cta"
            onClick={scrollToPricing}
          >
            <span>{isAr ? "قارن الباقات" : "Compare plans"}</span>
          </button>
        </div>
      </section>
    </div>
  )
}

export default HomeHero

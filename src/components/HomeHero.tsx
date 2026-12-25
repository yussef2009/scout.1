import { useEffect, useState, type CSSProperties } from "react"
import {
  usePrefersReducedMotion,
  useScrollProgress,
  useScrollReveal,
  useSubtleParallax,
} from "../hooks/useScrollMotion"
import { LandingIcon } from "./landing/LandingIcons"
import {
  HERO_PROOF_PILLS,
  LANDING_PRICING_PLANS,
  MOCKUP_FEATURE_PILLARS,
  type LandingPricingPlan,
} from "./landing/landingData"
import { VolleyballHeroShowcase } from "./landing/VolleyballHeroShowcase"
import {
  getAdminSiteConfig,
  subscribeSiteConfig,
  type PlanTierId,
} from "../admin/adminSiteConfig"

export interface HomeHeroProps {
  lang: "en" | "ar"
  onAnalyzeFree: () => void
  onSelectPlan?: (
    planId: LandingPricingPlan["id"],
    billingCycle: "monthly" | "annual",
  ) => void
  onOpenDashboard?: () => void
  onOpenPricing?: () => void
}

const PREVIEW_PLAN_IDS: ReadonlySet<LandingPricingPlan["id"]> = new Set([
  "FREE",
  "STARTER",
  "PRO ACADEMY",
])

export function HomeHero({
  lang,
  onAnalyzeFree,
  onSelectPlan,
  onOpenPricing,
}: HomeHeroProps) {
  const isAr = lang === "ar"
  const reducedMotion = usePrefersReducedMotion()
  const scrollProgress = useScrollProgress()

  const [demoPlaying, setDemoPlaying] = useState(false)
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly")
  const [currency, setCurrency] = useState<"EGP" | "USD">("EGP")
  const [siteConfig, setSiteConfig] = useState(() => getAdminSiteConfig())

  useEffect(() => {
    return subscribeSiteConfig(() => {
      setSiteConfig(getAdminSiteConfig())
    })
  }, [])

  const heroReveal = useScrollReveal<HTMLElement>({ initialVisible: true })
  const pillarsReveal = useScrollReveal<HTMLElement>({
    threshold: 0.1,
    rootMargin: "0px 0px -30px 0px",
  })
  const pricingReveal = useScrollReveal<HTMLElement>({
    threshold: 0.1,
    rootMargin: "0px 0px -30px 0px",
  })
  const ctaReveal = useScrollReveal<HTMLElement>({
    threshold: 0.12,
    rootMargin: "0px 0px -24px 0px",
  })

  const orbParallax = useSubtleParallax<HTMLDivElement>({
    speed: 0.08,
    maxOffset: 22,
  })
  const showcaseParallax = useSubtleParallax<HTMLDivElement>({
    speed: 0.03,
    maxOffset: 8,
  })

  const scrollToPricing = () => {
    if (onOpenPricing) {
      onOpenPricing()
      return
    }
    try {
      window.history.replaceState(null, "", "#pricing")
    } catch {}
    const target = document.getElementById("pricing")
    if (target && typeof target.scrollIntoView === "function") {
      target.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      })
    }
  }

  const handleWatchDemo = () => {
    setDemoPlaying((prev) => !prev)
    const card = document.querySelector('[data-testid="volleyball-hero-showcase"]')
    if (card && typeof card.scrollIntoView === "function") {
      card.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "nearest",
      })
    }
  }

  const previewPlans = LANDING_PRICING_PLANS.filter((p) => {
    if (!PREVIEW_PLAN_IDS.has(p.id)) return false
    const override = siteConfig.planOverrides[p.id as PlanTierId]
    return override ? override.enabled : true
  })

  const popularPlanId = previewPlans.find((p) => {
    const override = siteConfig.planOverrides[p.id as PlanTierId]
    return override ? override.popular : Boolean(p.popular)
  })?.id

  return (
    <div
      className="scot-landing scot-landing-v2"
      dir={isAr ? "rtl" : "ltr"}
      data-reduced-motion={reducedMotion ? "true" : "false"}
    >
      <div
        className="scot-scroll-progress"
        data-testid="landing-scroll-progress"
        aria-hidden="true"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />

      {/* 1. OPEN FULL-BLEED HERO SECTION (Mockup ce4deb35) */}
      <section
        id="hero"
        ref={heroReveal.ref}
        className={`scot-hero-open scot-reveal${heroReveal.isVisible ? " is-visible" : ""}`}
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

        <div className="scot-hero-primary scot-hero-v2-copy">
          <p className="scot-hero-pill-eyebrow">
            <span className="scot-eyebrow-dot" aria-hidden="true" />
            <span>
              {isAr
                ? "منصة تحليل الكرة الطائرة بالذكاء الاصطناعي"
                : "AI VOLLEYBALL SCOUTING PLATFORM"}
            </span>
          </p>

          <h1 id="scot-hero-title" className="scot-hero-v2-title">
            {isAr ? (
              <>
                شوف كل لاعب.
                <br />
                افهم
                <br />
                <em className="scot-gold-text">كل نقطة.</em>
              </>
            ) : (
              <>
                See every player.
                <br />
                Understand
                <br />
                <em className="scot-gold-text">every rally.</em>
              </>
            )}
          </h1>

          <p className="scot-hero-lead">
            {isAr
              ? "تحليل ذكي لماتشات الكرة الطائرة من أي كاميرا. حوّل فيديو الماتش الخام لبيانات لاعبين، تفكيك لكل نقطة، وتقارير كشفية — في دقايق مش ساعات."
              : "AI volleyball analysis from any camera. Turn raw match footage into player insights, rally breakdowns and scouting reports — in minutes, not hours."}
          </p>

          <div className="scot-hero-v2-cta-row">
            <button
              type="button"
              className="scot-btn-gold-pill scot-hero-cta"
              data-testid="hero-analyze-cta"
              onClick={onAnalyzeFree}
            >
              <span>{isAr ? "حلّل مجاناً" : "Analyze free"}</span>
              <LandingIcon name="arrow" size={16} />
            </button>

            <button
              type="button"
              className="scot-hero-v2-demo-btn"
              data-testid="hero-watch-demo-cta"
              aria-pressed={demoPlaying}
              onClick={handleWatchDemo}
            >
              <span className="scot-demo-play-ring" aria-hidden="true">
                <LandingIcon name={demoPlaying ? "pause" : "play"} size={11} />
              </span>
              <span>
                {demoPlaying
                  ? isAr
                    ? "إيقاف العينة"
                    : "Pause sample"
                  : isAr
                    ? "شاهد عينة"
                    : "See sample"}
              </span>
              <span className="scot-demo-duration">{isAr ? "عينة" : "Sample"}</span>
            </button>
          </div>

          <div className="scot-hero-v2-reassurance">
            <span>
              <LandingIcon name="check" size={13} />
              {isAr ? "باقة مجانية متاحة" : "Free plan included"}
            </span>
            <span className="scot-reassurance-dot" aria-hidden="true">•</span>
            <span>
              <LandingIcon name="check" size={13} />
              {isAr ? "بدون بطاقة بنكية" : "No credit card required"}
            </span>
            <span className="scot-reassurance-dot" aria-hidden="true">•</span>
            <span>
              <LandingIcon name="check" size={13} />
              {isAr ? "ارفع أي فيديو ماتش" : "Upload any match video"}
            </span>
          </div>
        </div>

        <div
          ref={showcaseParallax.ref}
          className="scot-hero-v2-showcase scot-parallax-layer"
          data-testid="hero-parallax-steps"
        >
          <VolleyballHeroShowcase
            lang={lang}
            demoPlaying={demoPlaying}
            onToggleDemo={() => setDemoPlaying((prev) => !prev)}
          />
        </div>
      </section>

      {/* 2. EDITORIAL CAPABILITY STRIP (Honest, no fabricated club endorsements) */}
      <section
        className="scot-trust-strip-v2"
        aria-label={isAr ? "قدرات المنصة للبرامج والفرق" : "Platform capabilities for teams and programs"}
      >
        <span className="scot-trust-strip-label">
          {isAr ? "موثوق لفرق وبرامج الطائرة" : "BUILT FOR TEAMS & PROGRAMS"}
        </span>
        <ul className="scot-trust-strip-list">
          {HERO_PROOF_PILLS.map((pill) => (
            <li key={pill.id} className="scot-trust-strip-item">
              <LandingIcon name={pill.icon} size={16} />
              <span>{isAr ? pill.labelAr : pill.labelEn}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. THREE ILLUSTRATED FEATURE CARDS (Mockup ce4deb35: Positions / Speed / Movement review) */}
      <section
        id="features"
        ref={pillarsReveal.ref}
        className={`scot-pillars-section scot-reveal${pillarsReveal.isVisible ? " is-visible" : ""}`}
        aria-labelledby="scot-pillars-title"
        data-testid="hero-reveal-metrics"
        data-scroll-reveal="metrics"
        data-scroll-visible={pillarsReveal.isVisible ? "true" : "false"}
      >
        <h2 id="scot-pillars-title" className="sr-only">
          {isAr ? "المميزات الأساسية" : "Core platform features"}
        </h2>

        <div className="scot-pillars-grid">
          {MOCKUP_FEATURE_PILLARS.map((pillar, idx) => (
            <article
              key={pillar.id}
              className="scot-pillar-card scot-reveal-item"
              style={{ "--reveal-delay": `${idx * 70}ms` } as CSSProperties}
            >
              <div className="scot-pillar-head">
                <span className="scot-pillar-icon-plain" aria-hidden="true">
                  <LandingIcon name={pillar.icon} size={28} />
                </span>
                <div className="scot-pillar-copy">
                  <h3>{isAr ? pillar.titleAr : pillar.titleEn}</h3>
                  <p>{isAr ? pillar.bodyAr : pillar.bodyEn}</p>
                </div>
              </div>

              <div className="scot-pillar-visual" dir="ltr">
                <span className="scot-sample-pill scot-pillar-sample-tag">
                  {isAr ? "عينة" : "SAMPLE"}
                </span>
                {pillar.id === "positions" && (
                  <svg
                    viewBox="0 0 320 156"
                    className="scot-pillar-svg"
                    aria-hidden="true"
                  >
                    <rect x="8" y="8" width="304" height="140" rx="10" fill="#0B0B0C" stroke="rgba(212,175,55,0.22)" />
                    <line x1="160" y1="8" x2="160" y2="148" stroke="rgba(242,215,133,0.6)" strokeWidth="1.5" strokeDasharray="4 3" />
                    <line x1="88" y1="8" x2="88" y2="148" stroke="rgba(255,255,255,0.16)" />
                    <line x1="232" y1="8" x2="232" y2="148" stroke="rgba(255,255,255,0.16)" />
                    <line x1="8" y1="56" x2="312" y2="56" stroke="rgba(255,255,255,0.1)" />
                    <line x1="8" y1="102" x2="312" y2="102" stroke="rgba(255,255,255,0.1)" />
                    <g fill="#F2D785" fontSize="10.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif" textAnchor="middle">
                      <text x="52" y="28">OH</text>
                      <text x="124" y="28">MB</text>
                      <text x="196" y="28">S</text>
                      <text x="268" y="28">OP</text>
                    </g>
                    <path d="M52,118 Q84,64 118,46" fill="none" stroke="#DFB84B" strokeWidth="1.4" strokeDasharray="4 3" />
                    <path d="M124,116 Q142,72 156,42" fill="none" stroke="#F2D785" strokeWidth="1.4" strokeDasharray="3 3" />
                    <path d="M196,104 Q228,70 264,52" fill="none" stroke="#DFB84B" strokeWidth="1.4" strokeDasharray="4 3" />
                    <path d="M268,120 Q232,82 192,48" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" strokeDasharray="3 3" />
                    {[
                      { cx: 52, cy: 118, t: "1" },
                      { cx: 124, cy: 78, t: "1" },
                      { cx: 196, cy: 62, t: "S" },
                      { cx: 196, cy: 104, t: "S" },
                      { cx: 268, cy: 120, t: "L" },
                    ].map((n) => (
                      <g key={`${n.cx}-${n.cy}`}>
                        <circle cx={n.cx} cy={n.cy} r="10" fill="#17171c" stroke="#DFB84B" strokeWidth="1.4" />
                        <text x={n.cx} y={n.cy + 3.5} textAnchor="middle" fill="#F2D785" fontSize="9" fontWeight="700">
                          {n.t}
                        </text>
                      </g>
                    ))}
                  </svg>
                )}

                {pillar.id === "speed" && (
                  <svg
                    viewBox="0 0 320 156"
                    className="scot-pillar-svg"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="pillarSpeedFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="rgba(223, 184, 75, 0.36)" />
                        <stop offset="100%" stopColor="rgba(223, 184, 75, 0.02)" />
                      </linearGradient>
                    </defs>
                    <rect x="8" y="8" width="304" height="140" rx="10" fill="#0d0d10" stroke="rgba(223,184,75,0.18)" />
                    {[38, 66, 94, 122].map((gy) => (
                      <line key={gy} x1="20" y1={gy} x2="300" y2={gy} stroke="rgba(255,255,255,0.06)" />
                    ))}
                    <path
                      d="M24,118 C52,114 68,84 96,92 C122,100 136,52 166,54 C196,56 212,82 242,76 C268,70 282,92 296,86 L296,128 L24,128 Z"
                      fill="url(#pillarSpeedFill)"
                    />
                    <path
                      d="M24,118 C52,114 68,84 96,92 C122,100 136,52 166,54 C196,56 212,82 242,76 C268,70 282,92 296,86"
                      fill="none"
                      stroke="#F2D785"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <line x1="166" y1="54" x2="166" y2="128" stroke="rgba(242,215,133,0.35)" strokeDasharray="3 3" />
                    <circle cx="166" cy="54" r="5" fill="#F2D785" />
                    <circle cx="166" cy="54" r="9.5" fill="rgba(242,215,133,0.2)" />
                    <text x="166" y="38" textAnchor="middle" fill="#F2D785" fontSize="11" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
                      89 km/h
                    </text>
                    <rect x="206" y="18" width="96" height="22" rx="6" fill="rgba(17,19,25,0.92)" stroke="rgba(223,184,75,0.3)" />
                    <text x="254" y="32.5" textAnchor="middle" fill="#D4D4D8" fontSize="9.5" fontWeight="600">
                      Avg 82.4 km/h
                    </text>
                    <g fill="#a8a8b3" fontSize="9.5" textAnchor="middle" fontFamily="Space Grotesk, sans-serif">
                      <text x="30" y="140">R1</text>
                      <text x="82" y="140">R2</text>
                      <text x="134" y="140">R3</text>
                      <text x="186" y="140">R4</text>
                      <text x="238" y="140">R5</text>
                      <text x="290" y="140">R6</text>
                    </g>
                  </svg>
                )}

                {pillar.id === "movement" && (
                  <div className="scot-pillar-filmstrip">
                    <div className="scot-filmstrip-frames">
                      {[
                        { labelEn: "Approach", labelAr: "الاقتراب", active: false, arc: "M12,48 Q28,36 44,44" },
                        { labelEn: "Jump", labelAr: "الارتقاء", active: true, arc: "M12,46 Q34,12 58,36" },
                        { labelEn: "Contact", labelAr: "اللمسة", active: false, arc: "M16,28 Q42,16 66,46" },
                      ].map((stage) => (
                        <div
                          key={stage.labelEn}
                          className={`scot-filmstrip-frame${stage.active ? " is-active" : ""}`}
                        >
                          <svg viewBox="0 0 80 58" aria-hidden="true">
                            <rect width="80" height="58" fill="#0A0A0B" />
                            <rect x="0" y="34" width="80" height="24" fill="#261a14" opacity="0.82" />
                            <line x1="0" y1="22" x2="80" y2="22" stroke="rgba(255,255,255,0.28)" strokeWidth="1" strokeDasharray="3 2" />
                            <path d={stage.arc} fill="none" stroke="#F2D785" strokeWidth="1.8" strokeDasharray="2.5 2.5" />
                            <circle cx={stage.active ? 36 : 44} cy={stage.active ? 22 : 30} r="4" fill="#F2D785" />
                            <rect x={stage.active ? 24 : 30} y={stage.active ? 16 : 24} width="24" height="32" fill="none" stroke="rgba(223,184,75,0.68)" strokeWidth="1" />
                          </svg>
                          <span>{isAr ? stage.labelAr : stage.labelEn}</span>
                        </div>
                      ))}
                    </div>
                    <div className="scot-filmstrip-scrubber">
                      <span className="scot-filmstrip-bar">
                        <i />
                      </span>
                      <span className="scot-filmstrip-node is-active" />
                      <span className="scot-filmstrip-node" />
                      <LandingIcon name="arrow" size={12} />
                    </div>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. PRICING PREVIEW (#pricing) */}
      {siteConfig.showPricingSection && (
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
          <div className="scot-landing-section-header">
            <p className="scot-hero-pill-eyebrow">
              <span className="scot-eyebrow-dot" aria-hidden="true" />
              <span>{isAr ? "الباقات والأسعار" : "PLANS & PRICING"}</span>
            </p>
            <h2 id="scot-landing-pricing-title" className="scot-landing-heading">
              {isAr
                ? "ابدأ مجاناً وكبّر باقتك مع فريقك أو أكاديميتك"
                : "Start free, then scale with your squad or academy"}
            </h2>
          </div>

          <div className="scot-pricing-controls">
            <div
              className="scot-segmented-toggle"
              role="group"
              aria-label={isAr ? "نظام الدفع" : "Billing cycle"}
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
                  {currency === "EGP"
                    ? isAr
                      ? "وفّر 16.7٪"
                      : "Save 16.7%"
                    : isAr
                      ? "وفّر 20٪"
                      : "Save 20%"}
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
                className={currency === "EGP" ? "active" : ""}
                aria-pressed={currency === "EGP"}
                data-testid="pricing-currency-egp"
                onClick={() => setCurrency("EGP")}
              >
                {isAr ? "ج.م (EGP)" : "EGP"}
              </button>
              <button
                type="button"
                className={currency === "USD" ? "active" : ""}
                aria-pressed={currency === "USD"}
                data-testid="pricing-currency-usd"
                onClick={() => setCurrency("USD")}
              >
                USD ($)
              </button>
            </div>
          </div>
        </div>

        <div className="scot-pricing-grid scot-pricing-grid-3">
          {previewPlans.map((plan, idx) => {
            const override = siteConfig.planOverrides[plan.id as PlanTierId]
            const isHighlighted = plan.id === popularPlanId
            const amount = override
              ? currency === "USD"
                ? billingCycle === "monthly"
                  ? override.usdMonthly
                  : override.usdAnnual
                : billingCycle === "monthly"
                  ? override.egpMonthly
                  : override.egpAnnual
              : currency === "USD"
                ? plan.priceUsd[billingCycle]
                : plan.priceEgp[billingCycle]
            const periodLabel =
              amount === 0
                ? isAr
                  ? "مجاني"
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
                className={`scot-pricing-card scot-reveal-item${isHighlighted ? " is-popular" : ""}`}
                style={{ "--reveal-delay": `${idx * 70}ms` } as CSSProperties}
                data-testid={`landing-plan-${plan.id.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <div className="scot-pricing-card-top">
                  <span className="scot-pricing-badge">
                    {isHighlighted
                      ? isAr
                        ? "الأكثر طلباً"
                        : "Most Popular"
                      : isAr
                        ? plan.badgeAr
                        : plan.badgeEn}
                  </span>
                  <h3 className="scot-pricing-title">
                    {isAr ? plan.titleAr : plan.titleEn}
                  </h3>
                  <p className="scot-pricing-tagline">
                    {isAr ? plan.taglineAr : plan.taglineEn}
                  </p>
                </div>

                <div className="scot-pricing-amount-row">
                  <strong className="scot-pricing-amount" dir="ltr">
                    {currency === "USD"
                      ? `$${amount.toLocaleString("en-US")}`
                      : `${amount.toLocaleString("en-US")} ${isAr ? "ج.م" : "EGP"}`}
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
                    isHighlighted
                      ? "scot-btn-gold-pill scot-pricing-cta"
                      : "outline-button scot-pricing-cta-secondary"
                  }
                  data-testid={`pricing-cta-${plan.id.toLowerCase().replace(/\s+/g, "-")}`}
                  onClick={() =>
                    onSelectPlan
                      ? onSelectPlan(plan.id, billingCycle)
                      : onAnalyzeFree()
                  }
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
                  ? "اعرض جميع الباقات ومقارنة المميزات والأسئلة الشائعة"
                  : "View all plans, feature comparison & FAQ"}
              </span>
              <LandingIcon name="arrow" size={14} />
            </button>
          </div>
        )}
      </section>
      )}

      {/* 5. CLOSING CTA BANNER */}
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
          <p className="scot-hero-pill-eyebrow">
            <span className="scot-eyebrow-dot" aria-hidden="true" />
            <span>{isAr ? "جاهز في ثواني" : "READY IN SECONDS"}</span>
          </p>
          <h2 id="scot-landing-cta-title" className="scot-landing-heading">
            {isAr
              ? "حوّل فيديو الماتش الجاي لتقرير كشفي متكامل"
              : "Turn your next match clip into a scouting breakdown"}
          </h2>
          <p className="scot-hero-lead">
            {isAr
              ? "ابدأ مجاناً بـ 3 فيديوهات، أو قارن باقات المدربين والأكاديميات."
              : "Start with 3 complimentary video uploads, or compare coach and academy plans."}
          </p>
        </div>

        <div
          className="scot-landing-cta-actions scot-reveal-item"
          style={{ "--reveal-delay": "90ms" } as CSSProperties}
        >
          <button
            type="button"
            className="scot-btn-gold-pill scot-hero-cta"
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

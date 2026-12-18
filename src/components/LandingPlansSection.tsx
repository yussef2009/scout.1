import type { CSSProperties } from "react"
import { Icon } from "../App"
import { SCOT_PLANS } from "../config/plans"

export interface LandingPlansSectionProps {
  lang: "en" | "ar"
  currentPlan: string
  authenticated: boolean
  onOpenPlans: () => void
}

export function LandingPlansSection({
  lang,
  currentPlan,
  authenticated,
  onOpenPlans,
}: LandingPlansSectionProps) {
  const isAr = lang === "ar"

  return (
    <section
      className="landing-plans-section"
      data-testid="landing-plans-section"
      dir={isAr ? "rtl" : "ltr"}
      aria-label={isAr ? "باقات الاشتراك" : "Subscription plans"}
    >
      <div className="landing-plans-header" data-scroll-reveal="fade-up">
        <div>
          <p className="eyebrow">
            <span />{" "}
            {isAr
              ? "باقات واضحة للرياضيين والمدربين والأندية"
              : "TRANSPARENT TIERS FOR ATHLETES, COACHES & CLUBS"}
          </p>
          <h2>
            {isAr
              ? "اختر خطة تناسب حجم مراجعاتك"
              : "Plans built for your Volleyball workflow"}
          </h2>
          <p className="landing-plans-subtitle">
            {isAr
              ? "ابدأ مجاناً على مقاطع كرة الطائرة أو قم بالترقية لإدارة الفرق، مع دعم السداد بالجنيه المصري والدولار عبر فوري وميزة."
              : "Start on Volleyball film for free or scale to full club rosters with EGP & USD billing via Fawry and Meeza."}
          </p>
        </div>

        <button
          type="button"
          className="outline-button"
          onClick={onOpenPlans}
        >
          <span>
            {isAr ? "مقارنة كل الخطط والأسعار" : "Compare All Plans & Pricing"}
          </span>
          <Icon name="arrow" size={14} />
        </button>
      </div>

      <div className="landing-plans-grid">
        {SCOT_PLANS.map((plan, idx) => {
          const isCurrent =
            authenticated &&
            currentPlan.toUpperCase() === plan.id.toUpperCase()
          const priceLabel =
            plan.priceEgp.monthly === 0
              ? isAr
                ? "مجاني"
                : "Free"
              : `${plan.priceEgp.monthly.toLocaleString()} ${isAr ? "ج.م / شهرياً" : "EGP / mo"}`

          return (
            <article
              key={plan.id}
              className={`landing-plan-card ${plan.popular ? "popular" : ""}`}
              data-scroll-reveal="fade-up"
              style={{ "--reveal-delay": `${idx * 80}ms` } as CSSProperties}
            >
              <div className="landing-plan-top">
                <span className="landing-plan-badge">
                  {isAr ? plan.badgeAr : plan.badgeEn}
                </span>
                {isCurrent && (
                  <span className="landing-plan-active-pill">
                    {isAr ? "باقتك الحالية" : "Current"}
                  </span>
                )}
              </div>

              <h3>{isAr ? plan.titleAr : plan.titleEn}</h3>
              <p className="landing-plan-tagline">
                {isAr ? plan.taglineAr : plan.taglineEn}
              </p>

              <div className="landing-plan-price">
                <strong>{priceLabel}</strong>
                {plan.priceUsd.monthly > 0 && (
                  <span>
                    {isAr
                      ? `أو ${plan.priceUsd.monthly}$ عالمياً`
                      : `or $${plan.priceUsd.monthly} USD global`}
                  </span>
                )}
              </div>

              <ul className="landing-plan-limits">
                {(isAr ? plan.limitsAr : plan.limitsEn).map((item) => (
                  <li key={item}>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className={plan.popular ? "primary-button" : "outline-button"}
                onClick={onOpenPlans}
              >
                <span>
                  {isCurrent
                    ? isAr
                      ? "إدارة الباقة"
                      : "Manage Plan"
                    : isAr
                      ? "عرض الباقة"
                      : "View Plan"}
                </span>
                <Icon name="arrow" size={14} />
              </button>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default LandingPlansSection

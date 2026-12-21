import { useEffect, useState } from "react"
import { LandingIcon, type LandingIconName } from "../components/landing/LandingIcons"
import {
  getAdminSiteConfig,
  subscribeSiteConfig,
  type PlanTierId,
} from "../admin/adminSiteConfig"

export interface PlansPageProps {
  onBack: () => void
  currentPlan?: string
  onSelectPlan?: (planId: string) => void
  lang?: "en" | "ar"
  backLabel?: string
  authenticated?: boolean
  onRequireAuth?: () => void
  onOpenSupport?: () => void
}

interface PlanDefinition {
  id: string
  icon: LandingIconName
  titleEn: string
  titleAr: string
  taglineEn: string
  taglineAr: string
  priceEgp: { monthly: number; annual: number }
  priceUsd: { monthly: number; annual: number }
  badgeEn: string
  badgeAr: string
  footnoteEn: string
  footnoteAr: string
  limits: string[]
  popular: boolean
}

export function PlansPage({
  onBack,
  currentPlan = "PRO ACADEMY",
  onSelectPlan,
  lang = "en",
  backLabel,
  authenticated = true,
  onRequireAuth,
  onOpenSupport,
}: PlansPageProps) {
  const isAr = lang === "ar"
  const [currency, setCurrency] = useState<"EGP" | "USD">("EGP")
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly")
  const [activePlan, setActivePlan] = useState(currentPlan)
  const [fawryModal, setFawryModal] = useState<{ code: string; plan: string; amount: number } | null>(null)
  const [checkoutModal, setCheckoutModal] = useState<{ plan: PlanDefinition; amount: number } | null>(null)
  const [authError, setAuthError] = useState("")
  const [successToast, setSuccessToast] = useState("")
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0)
  const [siteConfig, setSiteConfig] = useState(() => getAdminSiteConfig())

  useEffect(() => {
    return subscribeSiteConfig(() => {
      setSiteConfig(getAdminSiteConfig())
    })
  }, [])

  useEffect(() => {
    setActivePlan(currentPlan)
  }, [currentPlan])

  useEffect(() => {
    if (!fawryModal && !checkoutModal) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFawryModal(null)
        setCheckoutModal(null)
      }
    }
    document.addEventListener("keydown", handleKey)
    return () => document.removeEventListener("keydown", handleKey)
  }, [fawryModal, checkoutModal])

  const basePlans: PlanDefinition[] = [
    {
      id: "FREE",
      icon: "user",
      titleEn: "Free Scout",
      titleAr: "المستكشف المجاني",
      taglineEn: "For players and scouts getting started",
      taglineAr: "للاعبين والمستكشفين المبتدئين وتجربة التحليل الذكي",
      priceEgp: { monthly: 0, annual: 0 },
      priceUsd: { monthly: 0, annual: 0 },
      badgeEn: "Free Forever",
      badgeAr: "مجاني دائماً",
      footnoteEn: "For individual athletes",
      footnoteAr: "للاعب الفردي",
      limits: [
        isAr ? "3 مباريات شهرياً" : "3 match uploads / month",
        isAr ? "15 دقيقة فيديو كحد أقصى" : "15 mins video max",
        isAr ? "3 تقارير بالذكاء الاصطناعي" : "3 AI scouting reports",
        isAr ? "حتى 5 ملفات لاعبين" : "5 athlete profiles",
        isAr ? "مراجعة أساسية للملعب" : "Basic 6-zone overview",
      ],
      popular: false,
    },
    {
      id: "STARTER",
      icon: "barChart",
      titleEn: "Starter Coach",
      titleAr: "المدرب المستقل",
      taglineEn: "For serious players, trainers & coaches",
      taglineAr: "للمدربين الخصوصيين ومحللي الأداء ومستكشفي المواهب",
      priceEgp: { monthly: 499, annual: 4990 },
      priceUsd: { monthly: 15, annual: 144 },
      badgeEn: "MOST POPULAR",
      badgeAr: "الأكثر طلباً",
      footnoteEn: "No hidden fees • Cancel anytime",
      footnoteAr: "إلغاء أو تغيير في أي وقت",
      limits: [
        isAr ? "15 مباراة شهرياً" : "15 matches / month",
        isAr ? "90 دقيقة تحليل فيديو" : "90 mins video processing",
        isAr ? "15 تقرير تكتيكي متعمق" : "15 deep AI reports",
        isAr ? "حتى 25 ملف لاعب" : "25 athlete profiles",
        isAr ? "خرائط 6 مناطق والسرعة" : "6-zone maps & speed review",
        isAr ? "تقارير ثنائية اللغة (عربي / إنجليزي)" : "Bilingual EN / AR dossiers",
        isAr ? "دعم الدفع عبر ميزة وفوري كاش" : "Meeza & Fawry cash supported",
      ],
      popular: true,
    },
    {
      id: "PRO ACADEMY",
      icon: "users",
      titleEn: "Pro Academy",
      titleAr: "الأكاديمية المحترفة",
      taglineEn: "Tailored for teams, clubs & academies",
      taglineAr: "مصمم لأكاديميات الكرة الطائرة والأندية التنافسية",
      priceEgp: { monthly: 1999, annual: 19990 },
      priceUsd: { monthly: 49, annual: 470 },
      badgeEn: "ACADEMY",
      badgeAr: "للأكاديميات",
      footnoteEn: "For clubs & academies",
      footnoteAr: "للأندية والأكاديميات",
      limits: [
        isAr ? "60 مباراة شهرياً لتغطية المسابقات" : "60 match uploads / month",
        isAr ? "مسح فوري للاعبي الفريق والقمصان" : "Multi-player CV court scanning",
        isAr ? "60 ملف تكتيكي موثق" : "60 verified tactical dossiers",
        isAr ? "إدارة حتى 100 لاعب" : "100 athlete profiles",
        isAr ? "تقارير ثنائية اللغة (عربي / إنجليزي)" : "Bilingual dossiers (Arabic & English)",
        isAr ? "تتبع جماعي للأشواط والمناطق" : "Squad-wide ratings & trends",
        isAr ? "أولوية في الدعم الفني" : "Priority academy support",
      ],
      popular: false,
    },
    {
      id: "ENTERPRISE",
      icon: "shield",
      titleEn: "Enterprise Club",
      titleAr: "الأندية والاتحادات",
      taglineEn: "Complete infrastructure for premier clubs & national federations",
      taglineAr: "بنية تحتية متكاملة لأندية الدوري الممتاز والاتحادات الرياضية",
      priceEgp: { monthly: 6999, annual: 69990 },
      priceUsd: { monthly: 199, annual: 1910 },
      badgeEn: "Premier League Tier",
      badgeAr: "للأندية الكبرى",
      footnoteEn: "Custom federation SLA",
      footnoteAr: "دعم فني مخصص",
      limits: [
        isAr ? "500+ مباراة شهرياً (تغطية كامل القطاع)" : "500+ matches / month",
        isAr ? "تقارير ذكاء اصطناعي غير محدودة" : "Unlimited AI scouting reports",
        isAr ? "إدارة كامل قطاع النادي (1,000+)" : "Full club roster (1,000+ athletes)",
        isAr ? "خادم GPU مخصص + ربط مستشعرات ESP32" : "Dedicated GPU queue + ESP32 IoT API",
        isAr ? "مدير حسابات ودعم فني بالقاهرة" : "Dedicated Cairo account manager",
      ],
      popular: false,
    },
  ]

  const plans: PlanDefinition[] = basePlans
    .map((p) => {
      const ov = siteConfig.planOverrides[p.id as PlanTierId]
      if (!ov) return p
      return {
        ...p,
        priceEgp: { monthly: ov.egpMonthly, annual: ov.egpAnnual },
        priceUsd: { monthly: ov.usdMonthly, annual: ov.usdAnnual },
        popular: ov.popular,
      }
    })
    .filter((p) => {
      const ov = siteConfig.planOverrides[p.id as PlanTierId]
      return ov ? ov.enabled : true
    })

  const primaryPlans = plans.slice(0, 3)
  const enterprisePlan = plans.find((p) => p.id === "ENTERPRISE") || basePlans[3]

  const comparisonRows = [
    {
      label: isAr ? "تحليل الفيديو الشهري" : "Video analysis",
      free: isAr ? "3 / شهر" : "3 / month",
      starter: isAr ? "15 / شهر" : "15 / month",
      academy: isAr ? "60 / شهر" : "60 / month",
    },
    {
      label: isAr ? "المدة المتاحة للفيديو" : "Video duration quota",
      free: isAr ? "15 دقيقة" : "15 mins",
      starter: isAr ? "90 دقيقة" : "90 mins",
      academy: isAr ? "متعدد المباريات" : "Multi-match",
    },
    {
      label: isAr ? "تقييمات اللاعبين" : "Player ratings",
      free: isAr ? "أساسي" : "Basic",
      starter: isAr ? "مفصّل + اتجاهات" : "Detailed + Trends",
      academy: isAr ? "للفريق كامل + اتجاهات" : "Squad-wide + Trends",
    },
    {
      label: isAr ? "خريطة 6 مناطق الملعب" : "6-Zone court mapping",
      free: isAr ? "أساسي" : "Basic",
      starter: "check",
      academy: "check",
    },
    {
      label: isAr ? "التقارير الذكية" : "AI scouting reports",
      free: isAr ? "3 تقارير" : "3 reports",
      starter: isAr ? "15 تقريراً" : "15 reports",
      academy: isAr ? "60 تقريراً" : "60 reports",
    },
    {
      label: isAr ? "ملفات اللاعبين" : "Player profiles",
      free: "5",
      starter: "25",
      academy: "100",
    },
    {
      label: isAr ? "مسح متعدد للاعبين" : "Multi-player CV scanning",
      free: "—",
      starter: "—",
      academy: "check",
    },
    {
      label: isAr ? "تقارير عربي / إنجليزي" : "Bilingual EN / AR dossiers",
      free: "—",
      starter: "check",
      academy: "check",
    },
    {
      label: isAr ? "الدعم الفني" : "Support",
      free: isAr ? "مجتمعي" : "Community",
      starter: isAr ? "أولوية" : "Priority",
      academy: isAr ? "مدير حساب" : "Dedicated manager",
    },
  ]

  const faqItems = [
    {
      qEn: "How does annual billing work?",
      qAr: "إزاي الدفع السنوي بيشتغل؟",
      aEn: "Switch to Yearly to see annual billing totals in EGP or USD (save ~20% compared to monthly billing). You can change or cancel anytime.",
      aAr: "بدّل للاشتراك السنوي لعرض السعر السنوي بالجنيه المصري أو الدولار. يمكنك تغيير الباقة أو إلغاؤها في أي وقت.",
    },
    {
      qEn: "Can I switch plans later?",
      qAr: "هل أقدر أغير باقتي بعدين؟",
      aEn: "Yes. Start on the Free Scout tier with 3 match uploads per month, then upgrade or downgrade as your season needs change.",
      aAr: "أيوه، ابدأ بالباقة المجانية (3 مباريات شهرياً) وغيّر باقتك في أي وقت حسب احتياج الموسم.",
    },
    {
      qEn: "Is Pro Academy suitable for multiple squads?",
      qAr: "هل باقة الأكاديمية مناسبة لأكثر من فريق؟",
      aEn: "Yes. Pro Academy supports up to 100 athlete profiles and 60 match uploads per month with bilingual EN/AR scouting dossiers.",
      aAr: "أيوه، باقة الأكاديمية المحترفة تدعم حتى 100 لاعب و60 مباراة شهرياً مع تقارير بالعربي والإنجليزي.",
    },
    {
      qEn: "Which payment methods do you accept in Egypt?",
      qAr: "ما طرق الدفع المتاحة في مصر؟",
      aEn: "We support Meeza, Fawry Cash (service code 788), Vodafone Cash / InstaPay, and Visa / Mastercard.",
      aAr: "ندعم بطاقة ميزة، فوري كاش (كود الخدمة 788)، فودافون كاش / إنستاباي، وفيزا / ماستركارد.",
    },
    {
      qEn: "Can I cancel my subscription anytime?",
      qAr: "هل يمكن إلغاء الاشتراك في أي وقت؟",
      aEn: "Yes — switch plans or cancel anytime directly from your workspace without hidden fees.",
      aAr: "أيوه، يمكنك تغيير باقتك أو الإلغاء في أي وقت بدون أي رسوم خفية.",
    },
  ]

  const handleSelect = (plan: PlanDefinition) => {
    setAuthError("")
    if (!authenticated) {
      setAuthError(
        isAr
          ? "يرجى تسجيل الدخول أولاً لاختيار الباقة أو ترقيتها."
          : "Please sign in first to select or upgrade a plan.",
      )
      onRequireAuth?.()
      return
    }

    const priceObj = currency === "EGP" ? plan.priceEgp : plan.priceUsd
    const amount = cycle === "annual" ? priceObj.annual : priceObj.monthly
    if (amount > 0) {
      setCheckoutModal({ plan, amount })
      return
    }

    setActivePlan(plan.id)
    if (onSelectPlan) onSelectPlan(plan.id)

    setSuccessToast(
      isAr
        ? `تم تحديث الباقة بنجاح إلى: ${plan.titleAr}`
        : `Subscription successfully updated to: ${plan.titleEn}`,
    )
    setTimeout(() => setSuccessToast(""), 4000)
  }

  const handleFawryCheckout = (plan: PlanDefinition) => {
    setAuthError("")
    if (!authenticated) {
      setAuthError(
        isAr
          ? "يرجى تسجيل الدخول أولاً لإنشاء كود فوري كاش."
          : "Please sign in first to generate a Fawry payment reference.",
      )
      onRequireAuth?.()
      return
    }
    const code = Math.floor(1000000000 + Math.random() * 9000000000).toString()
    setFawryModal({
      code,
      plan: isAr ? plan.titleAr : plan.titleEn,
      amount: cycle === "annual" ? plan.priceEgp.annual : plan.priceEgp.monthly,
    })
  }

  const sym = currency === "EGP" ? (isAr ? "ج.م" : "EGP") : "$"

  return (
    <div className="page-shell subpage-shell scot-plans-v2" dir={isAr ? "rtl" : "ltr"}>
      {/* Decorative Golden Dot-Arc Glow behind pricing hero */}
      <div className="scot-plans-bg-arc" aria-hidden="true" />

      {/* Top Utility Bar */}
      <div className="scot-plans-v2-topbar">
        <button
          type="button"
          onClick={onBack}
          className="scot-plans-back-btn"
        >
          <span>{backLabel ?? (isAr ? "→ العودة للملف الشخصي" : "← Back to Profile")}</span>
        </button>

        <div className="scot-plans-active-pill">
          <LandingIcon name="bolt" size={14} />
          <div>
            <span className="scot-plans-active-kicker">
              {isAr ? "باقتك النشطة حالياً" : "Current Active Plan"}
            </span>
            <strong>{activePlan}</strong>
          </div>
        </div>
      </div>

      {/* Centered Hero Header (Mockup b941b3ed) */}
      <header className="scot-plans-v2-hero">
        <p className="scot-hero-pill-eyebrow">
          <span className="scot-eyebrow-dot" aria-hidden="true" />
          <span>{isAr ? "أسعار واضحة وشفافة" : "SIMPLE, TRANSPARENT PRICING"}</span>
        </p>

        <h1 className="scot-plans-v2-title">
          {isAr ? (
            <>
              باقات للاعبين والمدربين
              <br />
              <em className="scot-gold-text">والأكاديميات</em>
            </>
          ) : (
            <>
              Plans for players, coaches
              <br />
              <em className="scot-gold-text">and academies</em>
            </>
          )}
        </h1>

        <p className="scot-plans-v2-subtitle">
          {isAr
            ? "ابدأ مجاناً وكبّر باقتك مع تطور فريقك. تحليل فيديو متقدم للكرة الطائرة بالجنيه المصري أو الدولار — تقدر تغيّر أو تلغي في أي وقت."
            : "Start free and scale as you grow. Advanced video analysis, player ratings and movement intelligence — in EGP or USD, cancel anytime."}
        </p>

        {/* Unified Billing Toggle Pill + Currency Toggle */}
        <div className="scot-plans-v2-controls">
          <div className="scot-plans-cycle-pill" role="group" aria-label={isAr ? "دورة الفوترة" : "Billing cycle"}>
            <button
              type="button"
              className={cycle === "monthly" ? "active" : ""}
              aria-pressed={cycle === "monthly"}
              onClick={() => setCycle("monthly")}
            >
              {isAr ? "شهري" : "Monthly"}
            </button>
            <button
              type="button"
              className={cycle === "annual" ? "active" : ""}
              aria-pressed={cycle === "annual"}
              onClick={() => setCycle("annual")}
            >
              {isAr ? "سنوي" : "Annual"}
            </button>
            <span className="scot-plans-save-badge">
              {isAr ? "وفّر 20%" : "Save 20%"}
            </span>
          </div>

          <div className="scot-segmented-toggle" role="group" aria-label={isAr ? "العملة" : "Currency"}>
            <button
              type="button"
              className={currency === "EGP" ? "active" : ""}
              aria-pressed={currency === "EGP"}
              onClick={() => setCurrency("EGP")}
            >
              {isAr ? "الجنيه المصري (EGP)" : "EGP (Egypt PPP)"}
            </button>
            <button
              type="button"
              className={currency === "USD" ? "active" : ""}
              aria-pressed={currency === "USD"}
              onClick={() => setCurrency("USD")}
            >
              {isAr ? "دولار أمريكي (USD)" : "USD (Global)"}
            </button>
          </div>
        </div>

        <p className="scot-plans-v2-note">
          {cycle === "annual"
            ? isAr
              ? "يُعرض السعر السنوي بالجنيه المصري أو الدولار. يمكنك التبديل في أي وقت."
              : "Showing annual billing totals in EGP or USD. Switch anytime."
            : isAr
              ? "أسعار شهرية واضحة بالجنيه المصري (EGP) أو الدولار (USD)."
              : "Billed monthly in Egyptian Pounds (EGP) or USD. Switch anytime."}
        </p>
      </header>

      {authError && (
        <div className="scot-plans-toast is-alert" role="alert">
          <LandingIcon name="shield" size={16} />
          <span>{authError}</span>
        </div>
      )}

      {successToast && (
        <div className="scot-plans-toast" role="status">
          <LandingIcon name="check" size={16} />
          <span>{successToast}</span>
        </div>
      )}

      {/* 3 Tall Luxury Cards (Free / Pro MOST POPULAR elevated gold glow / Academy) */}
      <section className="scot-plans-grid-3" aria-label={isAr ? "الباقات الأساسية" : "Primary subscription plans"}>
        {primaryPlans.map((p) => {
          const isCurrent = activePlan.toUpperCase() === p.id.toUpperCase()
          const priceObj = currency === "EGP" ? p.priceEgp : p.priceUsd
          const price = cycle === "annual" ? priceObj.annual : priceObj.monthly

          return (
            <article
              key={p.id}
              className={`scot-plan-card-v2${p.popular ? " is-featured" : ""}`}
            >
              {p.popular && (
                <div className="scot-plan-popular-badge">
                  <LandingIcon name="star" size={12} />
                  <span>{isAr ? p.badgeAr : p.badgeEn}</span>
                </div>
              )}

              <div className="scot-plan-card-head">
                <span className="scot-plan-icon-box" aria-hidden="true">
                  <LandingIcon name={p.icon} size={22} />
                </span>

                <div className="scot-plan-title-row">
                  <h3>{isAr ? p.titleAr : p.titleEn}</h3>
                  {isCurrent && (
                    <span className="scot-plan-current-chip">
                      {isAr ? "نشطة" : "Active"}
                    </span>
                  )}
                </div>

                <p className="scot-plan-tagline">
                  {isAr ? p.taglineAr : p.taglineEn}
                </p>

                <div className="scot-plan-price-block" dir="ltr">
                  <strong className="scot-plan-price-num">
                    {price.toLocaleString()}
                  </strong>
                  <span className="scot-plan-price-sym">{sym}</span>
                  <span className="scot-plan-price-period">
                    {price === 0
                      ? isAr
                        ? "/ دائم"
                        : "/ forever"
                      : cycle === "annual"
                        ? isAr
                          ? "/ سنة"
                          : "/ yr"
                        : isAr
                          ? "/ شهر"
                          : "/ mo"}
                  </span>
                </div>

                <span className="scot-plan-billing-sub">
                  {price === 0
                    ? isAr
                      ? "بدون بطاقة بنكية"
                      : "No credit card required"
                    : cycle === "annual"
                      ? isAr
                        ? `أو ${priceObj.monthly.toLocaleString()} ${sym} شهرياً`
                        : `or ${priceObj.monthly.toLocaleString()} ${sym} monthly`
                      : isAr
                        ? `${priceObj.annual.toLocaleString()} ${sym} سنوياً`
                        : `${priceObj.annual.toLocaleString()} ${sym} billed yearly`}
                </span>
              </div>

              <ul className="scot-plan-feature-list">
                {p.limits.map((lim) => (
                  <li key={lim}>
                    <LandingIcon name="check" size={14} />
                    <span>{lim}</span>
                  </li>
                ))}
              </ul>

              <div className="scot-plan-card-actions">
                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => handleSelect(p)}
                  className={
                    isCurrent
                      ? "scot-plan-btn-disabled"
                      : p.popular
                        ? "scot-btn-gold-pill scot-plan-btn-gold"
                        : "scot-plan-btn-outline"
                  }
                >
                  <span>
                    {isCurrent
                      ? isAr
                        ? "باقتك الحالية"
                        : "Current Plan"
                      : isAr
                        ? "تفعيل الباقة الآن"
                        : "Select & Activate"}
                  </span>
                  {!isCurrent && <LandingIcon name="arrow" size={14} />}
                </button>

                {currency === "EGP" && price > 0 && !isCurrent && (
                  <button
                    type="button"
                    onClick={() => handleFawryCheckout(p)}
                    className="scot-plan-fawry-btn"
                  >
                    <LandingIcon name="shield" size={13} />
                    <span>
                      {isAr ? "كود فوري كاش للدفع" : "Pay Cash via Fawry Code"}
                    </span>
                  </button>
                )}

                <span className="scot-plan-footnote">
                  {isAr ? p.footnoteAr : p.footnoteEn}
                </span>
              </div>
            </article>
          )
        })}
      </section>

      {/* Payment Trust Row directly beneath the 3 cards (Mockup b941b3ed) */}
      <section className="scot-plans-trust-strip" aria-label={isAr ? "طرق الدفع" : "Payment methods"}>
        <div className="scot-plans-trust-item">
          <LandingIcon name="shield" size={16} />
          <span>{isAr ? "دفع آمن بالجنيه المصري (EGP)" : "Secure payment in EGP"}</span>
        </div>
        <span className="scot-plans-trust-dot" aria-hidden="true">•</span>
        <div className="scot-plans-trust-item">
          <LandingIcon name="layers" size={16} />
          <span>{isAr ? "Visa · Mastercard · ميزة · فوري · InstaPay" : "Visa · Mastercard · Meeza · Fawry · InstaPay"}</span>
        </div>
        <span className="scot-plans-trust-dot" aria-hidden="true">•</span>
        <div className="scot-plans-trust-item">
          <LandingIcon name="clock" size={16} />
          <span>{isAr ? "تغيير أو إلغاء في أي وقت" : "Cancel or change anytime"}</span>
        </div>
        <span className="scot-plans-trust-dot" aria-hidden="true">•</span>
        <div className="scot-plans-trust-item">
          <LandingIcon name="globe" size={16} />
          <span>{isAr ? "دعم بالعربي والإنجليزي" : "Support in Arabic & English"}</span>
        </div>
      </section>

      {/* Compare All Features Table with continuous Pro gold column tint */}
      <section className="scot-plans-compare-section" aria-labelledby="compare-features-heading">
        <div className="scot-plans-section-head">
          <h2 id="compare-features-heading">
            {isAr ? "مقارنة جميع المميزات" : "Compare all features"}
          </h2>
          <p>
            {isAr
              ? "كل التفاصيل اللي تحتاجها لاختيار الباقة المناسبة."
              : "Everything you need to choose the right plan."}
          </p>
        </div>

        <div className="scot-plans-compare-scroll">
          <table className="scot-plans-compare-table">
            <thead>
              <tr>
                <th>{isAr ? "الميزة" : "FEATURE"}</th>
                <th>
                  <span className="scot-compare-col-head">
                    <LandingIcon name="user" size={14} />
                    {isAr ? "المجانية" : "Free"}
                  </span>
                </th>
                <th className="is-featured-col is-featured-head">
                  <span className="scot-compare-col-head is-gold">
                    <LandingIcon name="barChart" size={14} />
                    {isAr ? "المدرب" : "Pro"}
                  </span>
                </th>
                <th>
                  <span className="scot-compare-col-head">
                    <LandingIcon name="users" size={14} />
                    {isAr ? "الأكاديمية" : "Academy"}
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((row) => {
                const renderCell = (val: string) => {
                  if (val === "check") {
                    return (
                      <span className="scot-compare-check" aria-label={isAr ? "متوفر" : "Included"}>
                        <LandingIcon name="check" size={15} />
                      </span>
                    )
                  }
                  return <span>{val}</span>
                }

                return (
                  <tr key={row.label}>
                    <td>{row.label}</td>
                    <td>{renderCell(row.free)}</td>
                    <td className="is-featured-col">{renderCell(row.starter)}</td>
                    <td>{renderCell(row.academy)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Enterprise Club Horizontal Card (preserves existing 4th plan & tests) */}
      <section className="scot-plans-enterprise-banner" aria-label={isAr ? "الأندية والاتحادات" : "Enterprise Club plan"}>
        <div className="scot-enterprise-left">
          <span className="scot-plan-icon-box" aria-hidden="true">
            <LandingIcon name={enterprisePlan.icon} size={22} />
          </span>
          <div>
            <div className="scot-plan-title-row">
              <h3>{isAr ? enterprisePlan.titleAr : enterprisePlan.titleEn}</h3>
              <span className="scot-pricing-badge">
                {isAr ? enterprisePlan.badgeAr : enterprisePlan.badgeEn}
              </span>
            </div>
            <p>{isAr ? enterprisePlan.taglineAr : enterprisePlan.taglineEn}</p>
            <ul className="scot-enterprise-features">
              {enterprisePlan.limits.map((lim) => (
                <li key={lim}>
                  <LandingIcon name="check" size={13} />
                  <span>{lim}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="scot-enterprise-right">
          <div className="scot-plan-price-block" dir="ltr">
            <strong className="scot-plan-price-num">
              {(cycle === "annual"
                ? currency === "EGP"
                  ? enterprisePlan.priceEgp.annual
                  : enterprisePlan.priceUsd.annual
                : currency === "EGP"
                  ? enterprisePlan.priceEgp.monthly
                  : enterprisePlan.priceUsd.monthly
              ).toLocaleString()}
            </strong>
            <span className="scot-plan-price-sym">{sym}</span>
            <span className="scot-plan-price-period">
              {cycle === "annual" ? (isAr ? "/ سنة" : "/ yr") : (isAr ? "/ شهر" : "/ mo")}
            </span>
          </div>

          <button
            type="button"
            disabled={activePlan.toUpperCase() === enterprisePlan.id.toUpperCase()}
            onClick={() => handleSelect(enterprisePlan)}
            className={
              activePlan.toUpperCase() === enterprisePlan.id.toUpperCase()
                ? "scot-plan-btn-disabled"
                : "scot-plan-btn-outline"
            }
          >
            <span>
              {activePlan.toUpperCase() === enterprisePlan.id.toUpperCase()
                ? isAr
                  ? "باقتك الحالية"
                  : "Current Plan"
                : isAr
                  ? "تفعيل الباقة الآن"
                  : "Select & Activate"}
            </span>
            <LandingIcon name="arrow" size={14} />
          </button>

          {currency === "EGP" &&
            activePlan.toUpperCase() !== enterprisePlan.id.toUpperCase() && (
              <button
                type="button"
                onClick={() => handleFawryCheckout(enterprisePlan)}
                className="scot-plan-fawry-btn"
              >
                <LandingIcon name="shield" size={13} />
                <span>
                  {isAr ? "كود فوري كاش للدفع" : "Pay Cash via Fawry Code"}
                </span>
              </button>
            )}
        </div>
      </section>

      {/* 2-Column FAQ Section */}
      <section className="scot-plans-faq-section" aria-labelledby="plans-faq-heading">
        <div className="scot-plans-faq-intro">
          <h2 id="plans-faq-heading">
            {isAr ? "الأسئلة الشائعة" : "Frequently asked questions"}
          </h2>
          <p>
            {isAr
              ? "مش لاقي إجابة سؤالك؟ تواصل مع فريق الدعم على support@scot.app"
              : "Can't find an answer? Talk to our team at support@scot.app"}
          </p>
          <button
            type="button"
            className="scot-plan-btn-outline"
            onClick={() => (onOpenSupport ? onOpenSupport() : onBack())}
          >
            <span>{isAr ? "تواصل مع الدعم" : "Contact Support"}</span>
            <LandingIcon name="arrow" size={14} />
          </button>
        </div>

        <div className="scot-plans-faq-list">
          {faqItems.map((item, idx) => {
            const isOpen = openFaqIndex === idx
            return (
              <div
                key={item.qEn}
                className={`scot-plans-faq-item${isOpen ? " is-open" : ""}`}
              >
                <button
                  type="button"
                  className="scot-plans-faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                >
                  <span>{isAr ? item.qAr : item.qEn}</span>
                  <span className="scot-plans-faq-toggle" aria-hidden="true">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && (
                  <p className="scot-plans-faq-answer">
                    {isAr ? item.aAr : item.aEn}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* Final CTA Banner with warm right golden spotlight & subtle silhouette */}
      <section className="scot-plans-cta-banner">
        <svg
          className="scot-plans-cta-art"
          viewBox="0 0 380 180"
          preserveAspectRatio="xMaxYMid slice"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="ctaGoldAura" cx="72%" cy="55%" r="60%">
              <stop offset="0%" stopColor="rgba(242,215,133,0.42)" />
              <stop offset="50%" stopColor="rgba(223,184,75,0.12)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
          </defs>
          <rect width="380" height="180" fill="url(#ctaGoldAura)" />
          <g fill="rgba(242,215,133,0.22)" stroke="rgba(242,215,133,0.45)" strokeWidth="1.2">
            <circle cx="268" cy="52" r="14" />
            <path d="M242,74 L294,74 L302,126 L236,126 Z" />
            <path d="M242,76 L204,104 L196,96 L234,68 Z" />
            <path d="M294,76 L332,96 L326,106 L288,88 Z" />
            <path d="M248,126 L232,178 L252,178 L266,136 Z" />
            <path d="M284,126 L306,178 L286,178 L272,136 Z" />
          </g>
          <g stroke="rgba(242,215,133,0.18)" strokeDasharray="3 5">
            <path d="M120,170 Q240,80 370,110" fill="none" />
            <path d="M160,180 Q270,110 380,140" fill="none" />
          </g>
        </svg>

        <div className="scot-plans-cta-copy">
          <h2>
            {isAr
              ? "جاهز ترفع مستوى أدائك؟"
              : "Ready to elevate your performance?"}
          </h2>
          <p>
            {isAr
              ? "ابدأ بالباقة المجانية وجرّب تحليل 3 فيديوهات كرة طائرة."
              : "Start free with 3 volleyball match uploads on SCOT intelligence."}
          </p>
          <button
            type="button"
            className="scot-btn-gold-pill scot-plan-btn-gold-auto"
            onClick={() => {
              if (activePlan.toUpperCase() !== "FREE") {
                handleSelect(primaryPlans[0])
              }
              onBack()
            }}
          >
            <span>{isAr ? "ابدأ مجاناً اليوم" : "Start Free Today"}</span>
            <LandingIcon name="arrow" size={14} />
          </button>
        </div>
      </section>

      {/* Checkout Confirmation Modal (paid plans require verification) */}
      {checkoutModal && (
        <div
          className="scot-fawry-backdrop"
          onClick={() => setCheckoutModal(null)}
        >
          <div
            className="scot-fawry-modal"
            role="dialog"
            aria-modal="true"
            aria-label={isAr ? "تأكيد طلب الاشتراك" : "Checkout confirmation"}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="scot-modal-x-btn"
              aria-label={isAr ? "إغلاق نافذة التأكيد" : "Close checkout dialog"}
              onClick={() => setCheckoutModal(null)}
            >
              <LandingIcon name="close" size={16} />
            </button>
            <span className="scot-fawry-icon" aria-hidden="true">
              <LandingIcon name="bolt" size={24} />
            </span>
            <h3>
              {isAr ? "تأكيد طلب الاشتراك" : "Confirm Plan Request"}
            </h3>
            <p className="scot-fawry-sub">
              {isAr
                ? `${checkoutModal.plan.titleAr} — ${checkoutModal.amount.toLocaleString()} ${sym} / ${cycle === "annual" ? "سنة" : "شهر"}`
                : `${checkoutModal.plan.titleEn} — ${checkoutModal.amount.toLocaleString()} ${sym} / ${cycle === "annual" ? "yr" : "mo"}`}
            </p>
            <p className="scot-fawry-instructions">
              {isAr
                ? "لن يتم تفعيل الباقة المدفوعة تلقائياً إلا بعد تأكيد التحقق من الدفع."
                : "Paid plans are not activated until payment verification is confirmed by our billing team."}
            </p>
            <div className="scot-fawry-actions">
              <button
                type="button"
                className="scot-plan-btn-outline"
                onClick={() => setCheckoutModal(null)}
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="button"
                className="scot-btn-gold-pill scot-plan-btn-gold"
                onClick={() => {
                  const chosen = isAr ? checkoutModal.plan.titleAr : checkoutModal.plan.titleEn
                  setCheckoutModal(null)
                  setSuccessToast(
                    isAr
                      ? `تم إرسال طلب ${chosen}. مطلوب التحقق من الدفع قبل التفعيل.`
                      : `Payment verification required before activating ${chosen}. Request logged.`,
                  )
                }}
              >
                {isAr ? "إرسال طلب الدفع" : "Submit Payment Request"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fawry Cash Code Modal */}
      {fawryModal && (
        <div
          className="scot-fawry-backdrop"
          onClick={() => setFawryModal(null)}
        >
          <div
            className="scot-fawry-modal"
            role="dialog"
            aria-modal="true"
            aria-label={isAr ? "كود فوري كاش" : "Fawry payment reference"}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="scot-modal-x-btn"
              aria-label={isAr ? "إغلاق نافذة فوري" : "Close Fawry dialog"}
              onClick={() => setFawryModal(null)}
            >
              <LandingIcon name="close" size={16} />
            </button>
            <span className="scot-fawry-icon" aria-hidden="true">
              <LandingIcon name="shield" size={24} />
            </span>
            <h3>
              {isAr ? "كود السداد النقدي عبر فوري" : "Fawry Cash Payment Reference"}
            </h3>
            <p className="scot-fawry-sub">
              {isAr
                ? `لسداد باقة ${fawryModal.plan} بمبلغ ${fawryModal.amount.toLocaleString()} ج.م`
                : `For ${fawryModal.plan} (${fawryModal.amount.toLocaleString()} EGP)`}
            </p>

            <div className="scot-fawry-code-box">
              <span>{isAr ? "الرقم المرجعي للدفع:" : "Reference Code:"}</span>
              <strong dir="ltr">{fawryModal.code}</strong>
            </div>

            <p className="scot-fawry-instructions">
              {isAr
                ? "توجه لأي سوبرماركت أو كشك به ماكينة فوري واطلب الدفع على كود الخدمة (788) برقم الكود أعلاه."
                : "Present this 10-digit code at any Fawry retail kiosk or supermarket. Pay under service code 788."}
            </p>

            <div className="scot-fawry-actions">
              <button
                type="button"
                className="scot-plan-btn-outline"
                onClick={() => setFawryModal(null)}
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="button"
                className="scot-btn-gold-pill scot-plan-btn-gold"
                onClick={() => {
                  const chosen = fawryModal.plan
                  setFawryModal(null)
                  setSuccessToast(
                    isAr
                      ? `تم حفظ كود فوري لباقة ${chosen}. تظل الباقة معلّقة حتى التحقق من الدفع.`
                      : `Fawry reference saved for ${chosen}. Plan remains pending until payment verification is confirmed.`,
                  )
                }}
              >
                {isAr ? "تم حفظ الكود المرجعي" : "I Saved the Reference Code"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PlansPage

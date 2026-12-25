import { useEffect, useState } from "react"
import { Icon } from "../components/ui/Icons"
import { Accordion } from "../components/ui/Accordion"

export interface PlansPageProps {
  onBack: () => void
  currentPlan?: string
  onSelectPlan?: (planId: string) => void
  lang?: "en" | "ar"
  authenticated?: boolean
  onRequireAuth?: () => void
}

type BillingCycle = "monthly" | "yearly"

export function PlansPage({
  onBack,
  currentPlan = "FREE",
  lang = "en",
  authenticated = false,
  onRequireAuth,
}: PlansPageProps) {
  const isAr = lang === "ar"
  const [billing, setBilling] = useState<BillingCycle>("monthly")
  const [notice, setNotice] = useState<string>("")

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(""), 5500)
    return () => window.clearTimeout(timer)
  }, [notice])

  const normalizedCurrent = (authenticated ? currentPlan : "FREE").trim().toUpperCase()

  const plans = [
    {
      id: "FREE",
      name: isAr ? "مجاني" : "Free",
      tagline: isAr
        ? "للاعبين والمستكشفين اللي بيجربوا SCOT لأول مرة"
        : "For athletes and scouts trying SCOT for the first time",
      monthlyEgp: 0,
      yearlyTotalEgp: 0,
      yearlyPerMonthEgp: 0,
      badge: isAr ? "مجاني دائماً" : "Free forever",
      popular: false,
      ctaLabel: isAr ? "ابدأ مجاناً" : "Start Free",
      features: isAr
        ? [
            "تحليل 3 فيديوهات شهرياً",
            "اكتشاف اللاعبين والقفز والسرعة",
            "خريطة حركة الملعب الأساسية",
            "الوصول لعينة التصنيفات",
            "دعم عبر المجتمع",
          ]
        : [
            "3 match video analyses / month",
            "Player detection, jump & speed metrics",
            "Basic court movement heatmap",
            "Sample rankings preview",
            "Community support",
          ],
    },
    {
      id: "PRO",
      name: isAr ? "برو" : "Pro",
      tagline: isAr
        ? "للمدربين واللاعبين اللي عايزين تحليل متقدم وتقارير جاهزة"
        : "For serious athletes, analysts and independent coaches",
      monthlyEgp: 300,
      yearlyTotalEgp: 3000,
      yearlyPerMonthEgp: 250,
      badge: isAr ? "الأكثر طلباً" : "Most Popular",
      popular: true,
      ctaLabel: isAr ? "الترقية إلى برو" : "Choose Pro",
      features: isAr
        ? [
            "تحليل 30 فيديو مباراة شهرياً",
            "تتبع كامل للقفز والسرعة ومناطق الملعب",
            "تقارير أداء ثنائية اللغة (عربي / إنجليزي)",
            "مقارنة اللاعبين وقائمة المتابعة",
            "تصدير تقارير PDF و CSV",
            "أولوية في معالجة الفيديو",
          ]
        : [
            "30 match video analyses / month",
            "Full jump, speed & 6-zone tracking",
            "Bilingual scouting reports (EN / AR)",
            "Player comparisons & watchlist",
            "Export PDF & CSV reports",
            "Priority processing queue",
          ],
    },
    {
      id: "ACADEMY",
      name: isAr ? "أكاديمية" : "Academy",
      tagline: isAr
        ? "للأندية والأكاديميات والاتحادات بفرق متعددة"
        : "For clubs, academies and multi-squad federations",
      monthlyEgp: 1800,
      yearlyTotalEgp: 18000,
      yearlyPerMonthEgp: 1500,
      badge: isAr ? "للفرق والأندية" : "Multi-squad",
      popular: false,
      ctaLabel: isAr ? "تواصل للمبيعات" : "Contact Academy Sales",
      features: isAr
        ? [
            "تحليل 200+ مباراة شهرياً لجميع الفرق",
            "حتى 150 ملف لاعب عبر الفئات العمرية",
            "حسابات مدربين ومحللين متعددة",
            "مقارنات موسمية ولوحة إدارة موحدة",
            "دعم فني مباشر بالعربي والإنجليزي",
            "إعداد وتدريب الفريق على المنصة",
          ]
        : [
            "200+ match analyses / month across squads",
            "Up to 150 athlete profiles across age groups",
            "Multi-coach & analyst workspace seats",
            "Season comparisons & unified admin panel",
            "Direct support in Arabic & English",
            "Onboarding & team training session",
          ],
    },
  ]

  const comparisonRows = [
    {
      feature: isAr ? "تحليل الفيديوهات شهرياً" : "Match analyses / month",
      free: "3",
      pro: "30",
      academy: "200+",
    },
    {
      feature: isAr ? "تتبع القفز والسرعة" : "Jump & speed telemetry",
      free: "✓",
      pro: "✓",
      academy: "✓",
    },
    {
      feature: isAr ? "تحليل 6 مناطق في الملعب" : "6-zone court analytics",
      free: isAr ? "أساسي" : "Basic",
      pro: isAr ? "كامل" : "Full",
      academy: isAr ? "كامل" : "Full",
    },
    {
      feature: isAr ? "تقارير عربي / إنجليزي" : "Bilingual EN / AR reports",
      free: "—",
      pro: "✓",
      academy: "✓",
    },
    {
      feature: isAr ? "تصدير التقارير (PDF / CSV)" : "Export reports (PDF / CSV)",
      free: "—",
      pro: "✓",
      academy: "✓",
    },
    {
      feature: isAr ? "ملفات اللاعبين والفرق" : "Athlete roster profiles",
      free: "5",
      pro: "25",
      academy: "150",
    },
    {
      feature: isAr ? "حسابات المدربين" : "Coach & analyst seats",
      free: "1",
      pro: "1",
      academy: isAr ? "متعدد" : "Multi-seat",
    },
    {
      feature: isAr ? "الدعم الفني" : "Support channel",
      free: isAr ? "المجتمع" : "Community",
      pro: isAr ? "أولوية" : "Priority",
      academy: isAr ? "مباشر مخصص" : "Dedicated",
    },
  ]

  const faqItems = [
    {
      id: "yearly-billing",
      question: isAr ? "إزاي بيشتغل الدفع السنوي؟" : "How does yearly billing work?",
      answer: isAr
        ? "في الباقة السنوية بتدفع قيمة 10 شهور فقط مقابل 12 شهر كامل (توفير 16.7%). باقة برو تساوي 250 ج.م/شهر تُدفع 3,000 ج.م سنوياً، وباقة الأكاديمية 1,500 ج.م/شهر تُدفع 18,000 ج.م سنوياً."
        : "Yearly billing charges 10 months for 12 full months of access — saving 16.7%. Pro works out to 250 EGP/mo billed 3,000 EGP/yr, and Academy is 1,500 EGP/mo billed 18,000 EGP/yr.",
    },
    {
      id: "checkout-live",
      question: isAr ? "هل الدفع مفعّل داخل الصفحة دي؟" : "Is payment processed on this preview page?",
      answer: isAr
        ? "لأ — مفيش أي خصم أو كود دفع بيتولد هنا. الدفع الموثق من السيرفر بيشتغل فقط على scottech.tech بعد مراجعة الطلب وتأكيده."
        : "No — no payment is taken and no payment codes are generated here. Server-verified checkout launches on scottech.tech so every transaction is verified before activation.",
    },
    {
      id: "payment-methods",
      question: isAr ? "إيه طرق الدفع المتاحة بالجنيه المصري؟" : "Which EGP payment methods are supported?",
      answer: isAr
        ? "عند فتح الدفع على scottech.tech: فيزا وماستركارد وفوري وإنستاباي بالجنيه المصري، وأكواد الدفع بتتولد وقت الدفع فقط."
        : "At checkout on scottech.tech, Visa, Mastercard, Fawry, and InstaPay are supported in EGP. Payment codes are generated at checkout — never shared in advance.",
    },
    {
      id: "cancel",
      question: isAr ? "أقدر أغير أو ألغي الباقة في أي وقت؟" : "Can I change or cancel my plan anytime?",
      answer: isAr
        ? "أكيد. تقدر تترقى أو ترجع للباقة المجانية في أي وقت من إعدادات الحساب بدون أي التزام."
        : "Yes. You can switch tiers or cancel anytime from your account settings with zero lock-in.",
    },
  ]

  const handleFreeClick = () => {
    if (!authenticated) {
      onRequireAuth?.()
      setNotice(
        isAr
          ? "سجّل دخول أو اعمل حساب مجاني عشان تبدأ بالباقة المجانية."
          : "Sign in or create a free account to get started on the Free plan."
      )
      return
    }
    setNotice(
      isAr
        ? "أنت بالفعل على المساحة المجانية — تقدر تبدأ تحليل فيديو دلوقتي."
        : "You are ready on the Free tier — head to Analyze to inspect your match footage."
    )
  }

  const handleProClick = () => {
    setNotice(
      isAr
        ? "الدفع الموثق من السيرفر هيتاح على scottech.tech — لم يتم تحصيل أي مبلغ هنا."
        : "Server-verified checkout launches on scottech.tech — no payment is taken here yet."
    )
  }

  const handleAcademyClick = () => {
    setNotice(
      isAr
        ? "تواصل مع فريق الأكاديميات عبر support@scottech.tech لتفعيل باقة النادي."
        : "Reach out to support@scottech.tech to set up an Academy workspace for your club."
    )
  }

  return (
    <div className="page-shell subpage-shell" dir={isAr ? "rtl" : "ltr"}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 18,
        }}
      >
        <button type="button" className="scot-btn scot-btn-ghost" onClick={onBack}>
          {isAr ? "→ العودة" : "← Back"}
        </button>

        <span className="scot-pill">
          <Icon name="bolt" size={13} />
          <span>{isAr ? "الباقة الحالية:" : "Current plan:"}</span>
          <strong className="num">{normalizedCurrent}</strong>
        </span>
      </div>

      {/* Centered Hero */}
      <section className="scot-plans-hero">
        <span className="scot-eyebrow">
          {isAr ? "أسعار واضحة وشفافة" : "Simple, transparent pricing"}
        </span>
        <h1>
          {isAr ? (
            <>
              باقات للاعبين والمدربين{" "}
              <em style={{ fontFamily: "'Marcellus', serif", fontStyle: "normal" }}>
                والأكاديميات
              </em>
            </>
          ) : (
            <>
              Plans for athletes, coaches{" "}
              <em style={{ fontFamily: "'Marcellus', serif", fontStyle: "normal" }}>
                and academies
              </em>
            </>
          )}
        </h1>
        <p>
          {isAr
            ? "ابدأ مجاناً بالجنيه المصري وتوسع مع فريقك لما تحتاج تحليلات وتقارير أكتر."
            : "Start free in EGP and scale only when your squad needs deeper video scouting and exports."}
        </p>

        {/* Billing Toggle */}
        <div
          className="scot-billing-toggle"
          role="group"
          aria-label={isAr ? "دورة الفوترة" : "Billing cycle"}
        >
          <button
            type="button"
            className={billing === "monthly" ? "active" : ""}
            aria-pressed={billing === "monthly"}
            onClick={() => setBilling("monthly")}
          >
            {isAr ? "شهري" : "Monthly"}
          </button>
          <button
            type="button"
            className={billing === "yearly" ? "active" : ""}
            aria-pressed={billing === "yearly"}
            onClick={() => setBilling("yearly")}
          >
            <span>{isAr ? "سنوي" : "Yearly"}</span>
            <span className="scot-sample-tag" style={{ fontSize: 10 }}>
              {isAr ? "وفّر 16.7%" : "Save 16.7%"}
            </span>
          </button>
        </div>
      </section>

      {/* Honest status banner */}
      {notice && (
        <div
          role="status"
          className="scot-card"
          style={{
            marginTop: 18,
            padding: "13px 18px",
            borderColor: "var(--gold, #d4af37)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <Icon name="shield" size={16} />
            <span>{notice}</span>
          </span>
          <button
            type="button"
            className="scot-btn scot-btn-ghost"
            style={{ padding: "4px 10px", minHeight: 30, fontSize: 12 }}
            onClick={() => setNotice("")}
            aria-label={isAr ? "إغلاق التنبيه" : "Dismiss notice"}
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      )}

      {/* 3-Tier EGP Pricing Grid */}
      <section className="scot-plans-grid" aria-label={isAr ? "باقات الاشتراك" : "Subscription plans"}>
        {plans.map((plan) => {
          const isCurrent = normalizedCurrent === plan.id
          const displayPrice =
            billing === "yearly" ? plan.yearlyPerMonthEgp : plan.monthlyEgp

          return (
            <article
              key={plan.id}
              className={`scot-plan ${plan.popular ? "featured is-popular" : ""}`}
            >
              {plan.popular && (
                <div className="scot-pop-tag">
                  ★ {isAr ? "الأكثر طلباً" : "MOST POPULAR"}
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <h2
                  style={{
                    margin: 0,
                    fontFamily: "'Marcellus', serif",
                    fontSize: 26,
                    color: "var(--text, #f6f0dd)",
                  }}
                >
                  {plan.name}
                </h2>
                {isCurrent ? (
                  <span className="scot-pill">{isAr ? "نشطة" : "Active"}</span>
                ) : (
                  <span className="scot-pill" style={{ opacity: 0.85 }}>
                    {plan.badge}
                  </span>
                )}
              </div>

              <p style={{ margin: 0, color: "var(--muted, #b3a888)", fontSize: 13.5, lineHeight: 1.55 }}>
                {plan.tagline}
              </p>

              <div style={{ padding: "14px 0", borderTop: "1px solid var(--line, #2b2517)", borderBottom: "1px solid var(--line, #2b2517)" }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 6, flexWrap: "wrap" }}>
                  <strong
                    className="num"
                    style={{
                      fontFamily: "'Marcellus', serif",
                      fontSize: 40,
                      lineHeight: 1,
                      color: plan.popular ? "var(--gold2, #eccd72)" : "var(--text, #f6f0dd)",
                    }}
                  >
                    {displayPrice.toLocaleString()}
                  </strong>
                  <span style={{ fontSize: 14, color: "var(--muted, #b3a888)", fontWeight: 600 }}>
                    {isAr ? "ج.م" : "EGP"}
                  </span>
                  <span style={{ fontSize: 13, color: "var(--muted, #b3a888)" }}>
                    {plan.monthlyEgp === 0
                      ? isAr
                        ? "/ للأبد"
                        : "/ forever"
                      : isAr
                        ? "/ شهر"
                        : "/ mo"}
                  </span>
                </div>

                {plan.monthlyEgp > 0 && billing === "yearly" ? (
                  <div style={{ marginTop: 6, fontSize: 12, color: "var(--good, #cfe08a)" }}>
                    {isAr
                      ? `تُدفع ${plan.yearlyTotalEgp.toLocaleString()} ج.م / سنة (وفّر 16.7%)`
                      : `Billed ${plan.yearlyTotalEgp.toLocaleString()} EGP/yr (save 16.7%)`}
                  </div>
                ) : plan.monthlyEgp > 0 ? (
                  <div style={{ marginTop: 6, fontSize: 12, color: "var(--faint, #857c63)" }}>
                    {isAr
                      ? `أو ${plan.yearlyPerMonthEgp.toLocaleString()} ج.م/شهر سنوياً`
                      : `Or ${plan.yearlyPerMonthEgp.toLocaleString()} EGP/mo billed yearly`}
                  </div>
                ) : (
                  <div style={{ marginTop: 6, fontSize: 12, color: "var(--faint, #857c63)" }}>
                    {isAr ? "بدون بطاقة بنكية" : "No credit card required"}
                  </div>
                )}
              </div>

              <ul
                style={{
                  listStyle: "none",
                  margin: 0,
                  padding: 0,
                  display: "grid",
                  gap: 10,
                  flex: 1,
                }}
              >
                {plan.features.map((feat) => (
                  <li
                    key={feat}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 8,
                      fontSize: 13.5,
                      lineHeight: 1.5,
                      color: "var(--text, #f6f0dd)",
                    }}
                  >
                    <span style={{ color: "var(--gold, #d4af37)", flexShrink: 0, marginTop: 2 }}>
                      <Icon name="check" size={15} />
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div style={{ marginTop: "auto", paddingTop: 10 }}>
                {plan.id === "FREE" && (
                  <button
                    type="button"
                    className="scot-btn scot-btn-ghost"
                    style={{ width: "100%" }}
                    onClick={handleFreeClick}
                  >
                    {plan.ctaLabel}
                    <Icon name="arrow" size={14} />
                  </button>
                )}
                {plan.id === "PRO" && (
                  <button
                    type="button"
                    className="scot-btn scot-btn-gold"
                    style={{ width: "100%" }}
                    onClick={handleProClick}
                  >
                    {plan.ctaLabel}
                    <Icon name="arrow" size={14} />
                  </button>
                )}
                {plan.id === "ACADEMY" && (
                  <a
                    href="mailto:support@scottech.tech?subject=SCOT%20Academy%20Plan"
                    className="scot-btn scot-btn-ghost"
                    style={{ width: "100%", textDecoration: "none" }}
                    onClick={handleAcademyClick}
                  >
                    <Icon name="mail" size={14} />
                    <span>{plan.ctaLabel}</span>
                  </a>
                )}
              </div>
            </article>
          )
        })}
      </section>

      {/* Honest Payment Strip */}
      <div className="scot-pay-strip">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px 18px",
            fontSize: 13,
          }}
        >
          <strong style={{ color: "var(--text, #f6f0dd)" }}>
            {isAr ? "دفع آمن بالجنيه المصري" : "Secure payment in EGP"}
          </strong>
          <span>·</span>
          <span>Visa</span>
          <span>·</span>
          <span>Mastercard</span>
          <span>·</span>
          <span>Fawry</span>
          <span>·</span>
          <span>InstaPay</span>
          <span>·</span>
          <span>{isAr ? "إلغاء أو تغيير في أي وقت" : "Cancel or change anytime"}</span>
          <span>·</span>
          <span>{isAr ? "دعم عربي وإنجليزي" : "Support in Arabic & English"}</span>
        </div>
        <p
          style={{
            margin: "8px 0 0",
            fontSize: 12,
            color: "var(--muted, #b3a888)",
            textAlign: "center",
          }}
        >
          {isAr
            ? "أكواد الدفع بتتولد وقت إتمام الشراء على scottech.tech — عمرنا ما بنبعتها مسبقاً."
            : "Payment codes are generated at checkout on scottech.tech — never shared in advance."}
        </p>
      </div>

      {/* Compare all features 4-column matrix */}
      <section className="scot-compare" aria-label={isAr ? "مقارنة جميع الميزات" : "Compare all features"}>
        <div style={{ marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontFamily: "'Marcellus', serif", fontSize: 28 }}>
            {isAr ? "قارن جميع الميزات" : "Compare all features"}
          </h2>
          <p style={{ margin: "6px 0 0", fontSize: 13.5, color: "var(--muted, #b3a888)" }}>
            {isAr
              ? "مقارنة واضحة بين الباقة المجانية وبرو والأكاديمية."
              : "A clear breakdown across Free, Pro, and Academy plans."}
          </p>
        </div>

        <div className="scot-card" style={{ overflowX: "auto", padding: 0 }}>
          <div style={{ minWidth: 620 }}>
            <div
              className="scot-cmp-row is-head"
              style={{
                background: "var(--panel2, #17140e)",
                fontWeight: 700,
                fontSize: 12,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: "var(--muted, #b3a888)",
              }}
            >
              <div>{isAr ? "الميزة" : "Feature"}</div>
              <div style={{ textAlign: "center" }}>{isAr ? "مجاني" : "Free"}</div>
              <div
                className="is-pro"
                style={{
                  textAlign: "center",
                  color: "var(--gold2, #eccd72)",
                  background: "rgba(212, 175, 55, 0.10)",
                }}
              >
                ★ {isAr ? "برو" : "Pro"}
              </div>
              <div style={{ textAlign: "center" }}>{isAr ? "أكاديمية" : "Academy"}</div>
            </div>
            {comparisonRows.map((row) => (
              <div key={row.feature} className="scot-cmp-row">
                <div style={{ color: "var(--text, #f6f0dd)", fontWeight: 500 }}>{row.feature}</div>
                <div className="num" style={{ textAlign: "center", color: "var(--muted, #b3a888)" }}>
                  {row.free}
                </div>
                <div
                  className="num is-pro"
                  style={{
                    textAlign: "center",
                    color: "var(--gold2, #eccd72)",
                    fontWeight: 700,
                    background: "rgba(212, 175, 55, 0.08)",
                  }}
                >
                  {row.pro}
                </div>
                <div className="num" style={{ textAlign: "center", color: "var(--text, #f6f0dd)" }}>
                  {row.academy}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2-Column FAQ using Animate UI Accordion */}
      <section className="scot-faq-grid" aria-label={isAr ? "الأسئلة الشائعة" : "Frequently asked questions"}>
        <div>
          <span className="scot-eyebrow">{isAr ? "أسئلة شائعة" : "FAQ"}</span>
          <h2 style={{ margin: "12px 0 8px", fontFamily: "'Marcellus', serif", fontSize: 28 }}>
            {isAr ? "الأسئلة الشائعة" : "Frequently asked questions"}
          </h2>
          <p style={{ margin: "0 0 18px", fontSize: 14, color: "var(--muted, #b3a888)", lineHeight: 1.65 }}>
            {isAr
              ? "عندك سؤال تاني؟ ابعتلنا على support@scottech.tech وهنرد عليك بالعربي أو الإنجليزي."
              : "Have another question? Reach us at support@scottech.tech in Arabic or English."}
          </p>
          <a
            href="mailto:support@scottech.tech"
            className="scot-btn scot-btn-ghost"
            style={{ textDecoration: "none" }}
          >
            <Icon name="mail" size={14} />
            <span>support@scottech.tech</span>
          </a>
        </div>

        <Accordion items={faqItems} defaultOpenId="yearly-billing" />
      </section>

      {/* Bottom CTA Band */}
      <section className="scot-cta-band">
        <div>
          <h2 style={{ margin: 0, fontFamily: "'Marcellus', serif", fontSize: 28 }}>
            {isAr ? "جاهز تطور أداء فريقك؟" : "Ready to elevate your performance?"}
          </h2>
          <p style={{ margin: "8px 0 0", fontSize: 14, color: "var(--muted, #b3a888)" }}>
            {isAr
              ? "ابدأ مجاناً النهارده بدون بطاقة بنكية."
              : "Start free today with no credit card required."}
          </p>
        </div>
        <button type="button" className="scot-btn scot-btn-gold" onClick={handleFreeClick}>
          {isAr ? "ابدأ مجاناً النهارده" : "Start Free Today"}
          <Icon name="arrow" size={15} />
        </button>
      </section>
    </div>
  )
}

export default PlansPage

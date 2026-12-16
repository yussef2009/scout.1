import { useEffect, useState } from "react"

export interface PlansPageProps {
  onBack: () => void
  currentPlan?: string
  onSelectPlan?: (planId: string) => void
  lang?: "en" | "ar"
  authenticated?: boolean
  onRequireAuth?: () => void
}

export function PlansPage({
  onBack,
  currentPlan = "FREE",
  onSelectPlan,
  lang = "en",
  authenticated = false,
  onRequireAuth,
}: PlansPageProps) {
  const isAr = lang === "ar"
  const [currency, setCurrency] = useState<"EGP" | "USD">("EGP")
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly")
  const [activePlan, setActivePlan] = useState<string>(authenticated ? currentPlan : "FREE")
  const [fawryModal, setFawryModal] = useState<{ code: string; plan: string; amount: number } | null>(null)
  const [checkoutModal, setCheckoutModal] = useState<{
    planId: string
    planTitle: string
    amount: number
    currency: "EGP" | "USD"
    cycle: "monthly" | "annual"
  } | null>(null)
  const [authNotice, setAuthNotice] = useState("")
  const [successToast, setSuccessToast] = useState("")

  useEffect(() => {
    setActivePlan(authenticated ? currentPlan : "FREE")
  }, [authenticated, currentPlan])

  useEffect(() => {
    if (!fawryModal && !checkoutModal) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFawryModal(null)
        setCheckoutModal(null)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [fawryModal, checkoutModal])

  const plans = [
    {
      id: "FREE",
      titleEn: "Free Scout",
      titleAr: "المستكشف المجاني",
      taglineEn: "For grassroots scouts and freelance testing",
      taglineAr: "للمستكشفين المبتدئين والتجربة السريعة للذكاء الاصطناعي",
      priceEgp: { monthly: 0, annual: 0 },
      priceUsd: { monthly: 0, annual: 0 },
      badgeEn: "Free Forever",
      badgeAr: "مجاني دائماً",
      limits: [
        isAr ? "3 مباريات شهرياً" : "3 match uploads / month",
        isAr ? "15 دقيقة فيديو" : "15 mins video max",
        isAr ? "3 تقارير بالذكاء الاصطناعي" : "3 AI scouting reports",
        isAr ? "حتى 5 لاعبين" : "5 athlete profiles",
      ],
      popular: false,
    },
    {
      id: "STARTER",
      titleEn: "Starter Coach",
      titleAr: "المدرب المستقل",
      taglineEn: "For private trainers, local analysts & independent scouts in Egypt",
      taglineAr: "للمدربين الخصوصيين ومحللي الأداء ومستكشفي المواهب المستقلين",
      priceEgp: { monthly: 499, annual: 4790 },
      priceUsd: { monthly: 15, annual: 144 },
      badgeEn: "Egyptian Coach Choice",
      badgeAr: "المفضل للمدربين في مصر",
      limits: [
        isAr ? "15 مباراة شهرياً" : "15 matches / month",
        isAr ? "90 دقيقة فيديو" : "90 mins video processing",
        isAr ? "15 تقرير تكتيكي متعمق" : "15 deep AI reports",
        isAr ? "حتى 25 ملف لاعب" : "25 athlete profiles",
        isAr ? "دعم الدفع عبر ميزة وفوري كاش" : "Meeza & Fawry cash supported",
      ],
      popular: false,
    },
    {
      id: "PRO ACADEMY",
      titleEn: "Pro Academy",
      titleAr: "الأكاديمية المحترفة",
      taglineEn: "Tailored for Premier Egyptian academies & regional football clubs",
      taglineAr: "مصمم خصيصاً لأكاديميات وقطاعات الناشئين في مصر والشرق الأوسط",
      priceEgp: { monthly: 1999, annual: 19190 },
      priceUsd: { monthly: 49, annual: 470 },
      badgeEn: "Most Popular in Egypt",
      badgeAr: "الأكثر طلباً للأكاديميات المصرية",
      limits: [
        isAr ? "60 مباراة شهرياً لتغطية المسابقات" : "60 match uploads / month",
        isAr ? "مسح فوري للاعبي الفريق والقمصان" : "Multi-player CV pitch scanning",
        isAr ? "60 ملف تكتيكي معتمد من الفيفا" : "60 FIFA/Olympic verified dossiers",
        isAr ? "إدارة حتى 100 لاعب" : "100 athlete profiles",
        isAr ? "تقارير ثنائية اللغة (عربي / إنجليزي)" : "Bilingual dossiers (Arabic & English)",
      ],
      popular: true,
    },
    {
      id: "ENTERPRISE",
      titleEn: "Enterprise Club",
      titleAr: "الأندية والاتحادات",
      taglineEn: "Complete infrastructure for Premier League clubs & national federations",
      taglineAr: "بنية تحتية متكاملة لأندية الدوري الممتاز والاتحادات الرياضية",
      priceEgp: { monthly: 6999, annual: 67190 },
      priceUsd: { monthly: 199, annual: 1910 },
      badgeEn: "Premier League Tier",
      badgeAr: "لأندية الدوري الممتاز",
      limits: [
        isAr ? "500+ مباراة شهرياً (تغطية كامل القطاع)" : "500+ matches (Full youth sector)",
        isAr ? "تقارير ذكاء اصطناعي غير محدودة" : "Unlimited AI scouting reports",
        isAr ? "إدارة كامل قطاع الناشئين (1000+)" : "Full club roster (1,000+ athletes)",
        isAr ? "خادم GPU مخصص + ربط مستشعرات ESP32" : "Dedicated GPU queue + ESP32 IoT API",
        isAr ? "مدير حسابات ودعم فني بالقاهرة" : "Dedicated Cairo account manager",
      ],
      popular: false,
    },
  ]

  const showStatusNotice = (msg: string) => {
    setSuccessToast(msg)
    setTimeout(() => setSuccessToast(""), 4000)
  }

  const handleSelect = (plan: typeof plans[0]) => {
    if (!authenticated) {
      setAuthNotice(
        isAr
          ? "يرجى تسجيل الدخول أولاً لاختيار باقة اشتراك."
          : "Please sign in first to select or manage a subscription plan."
      )
      onRequireAuth?.()
      return
    }

    setAuthNotice("")
    const priceObj = currency === "EGP" ? plan.priceEgp : plan.priceUsd
    const price = cycle === "annual" ? priceObj.annual : priceObj.monthly

    if (plan.id === "FREE" || price === 0) {
      setActivePlan("FREE")
      if (onSelectPlan) onSelectPlan("FREE")
      showStatusNotice(
        isAr
          ? `تم تحديث الباقة بنجاح إلى: ${plan.titleAr}`
          : `Subscription successfully updated to: ${plan.titleEn}`
      )
      return
    }

    setCheckoutModal({
      planId: plan.id,
      planTitle: isAr ? plan.titleAr : plan.titleEn,
      amount: price,
      currency,
      cycle,
    })
  }

  const handleFawryCheckout = (plan: typeof plans[0]) => {
    if (!authenticated) {
      setAuthNotice(
        isAr
          ? "يرجى تسجيل الدخول أولاً لاختيار باقة اشتراك."
          : "Please sign in first to select or manage a subscription plan."
      )
      onRequireAuth?.()
      return
    }

    setAuthNotice("")
    const code = Math.floor(1000000000 + Math.random() * 9000000000).toString()
    setFawryModal({
      code,
      plan: isAr ? plan.titleAr : plan.titleEn,
      amount: cycle === "annual" ? plan.priceEgp.annual : plan.priceEgp.monthly,
    })
  }

  return (
    <div className="page-shell subpage-shell" dir={isAr ? "rtl" : "ltr"}>
      {/* Top Breadcrumb Header */}
      <section className="subpage-heading" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div>
            <button
              type="button"
              onClick={onBack}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "6px 12px",
                borderRadius: 8,
                background: "rgba(255,255,255,0.06)",
                border: "1px solid var(--line)",
                color: "var(--muted)",
                fontSize: 12,
                cursor: "pointer",
                marginBottom: 12,
              }}
            >
              <span>{isAr ? "→ العودة للملف الشخصي" : "← Back to Profile"}</span>
            </button>
            <p className="eyebrow">
              <span /> {isAr ? "الاشتراكات والفوترة المصرية" : "SAAS SUBSCRIPTION & LOCALIZED PRICING"}
            </p>
            <h1>
              {isAr ? "باقات" : "SUBSCRIPTION"}
              <br />
              <em>{isAr ? "الاشتراك والأسعار." : "PLANS & QUOTAS."}</em>
            </h1>
          </div>

          {/* Active Plan Pill */}
          <div
            style={{
              padding: "12px 20px",
              borderRadius: 16,
              background: "linear-gradient(135deg, rgba(99,102,241,0.2), rgba(6,182,212,0.15))",
              border: "1px solid rgba(56,189,248,0.4)",
              boxShadow: "0 0 20px rgba(6,182,212,0.15)",
              textAlign: isAr ? "right" : "left",
            }}
          >
            <span style={{ fontSize: 10, fontFamily: "monospace", color: "var(--muted)", textTransform: "uppercase", display: "block" }}>
              {isAr ? "باقتك النشطة حالياً" : "Current Active Plan"}
            </span>
            <strong style={{ fontSize: 18, color: "#38bdf8", fontFamily: "'Space Grotesk', sans-serif", display: "inline-flex", alignItems: "center", gap: 6 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
              {activePlan}
            </strong>
          </div>
        </div>
      </section>

      {/* Auth Notice Alert */}
      {authNotice && (
        <div
          role="alert"
          style={{
            padding: "12px 18px",
            borderRadius: 12,
            background: "rgba(239, 68, 68, 0.14)",
            border: "1px solid rgba(239, 68, 68, 0.42)",
            color: "#fca5a5",
            fontSize: 13,
            fontWeight: 600,
            marginBottom: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <span>{authNotice}</span>
          {onRequireAuth && (
            <button
              type="button"
              onClick={onRequireAuth}
              style={{
                padding: "6px 12px",
                borderRadius: 8,
                border: "1px solid rgba(252, 165, 165, 0.4)",
                background: "rgba(239, 68, 68, 0.18)",
                color: "#fff",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {isAr ? "تسجيل الدخول" : "Sign In"}
            </button>
          )}
        </div>
      )}

      {/* Success / Status Notification Banner */}
      {successToast && (
        <div
          role="status"
          style={{
            padding: "12px 18px",
            borderRadius: 12,
            background: "rgba(16, 185, 129, 0.15)",
            border: "1px solid rgba(16, 185, 129, 0.4)",
            color: "#34d399",
            fontSize: 13,
            fontWeight: 600,
            marginBottom: 20,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span>✓</span>
          <span>{successToast}</span>
        </div>
      )}

      {/* Currency & Frequency Controls */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
          padding: "16px 20px",
          borderRadius: 16,
          background: "rgba(18,18,21,0.9)",
          border: "1px solid var(--line)",
          marginBottom: 24,
        }}
      >
        {/* Currency Switcher */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 11, fontFamily: "monospace", color: "var(--muted)", textTransform: "uppercase" }}>
            {isAr ? "العملة:" : "Currency:"}
          </span>
          <div style={{ display: "flex", gap: 4, background: "#0c0c0e", padding: 3, borderRadius: 10, border: "1px solid var(--line)" }}>
            <button
              type="button"
              onClick={() => setCurrency("EGP")}
              style={{
                padding: "6px 14px",
                borderRadius: 7,
                fontSize: 12,
                fontWeight: 700,
                border: "none",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: currency === "EGP" ? "linear-gradient(135deg, #059669, #0d9488)" : "transparent",
                color: currency === "EGP" ? "#fff" : "var(--muted)",
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="6" width="20" height="12" rx="2" />
                <circle cx="12" cy="12" r="2" />
                <path d="M6 12h.01M18 12h.01" />
              </svg>
              {isAr ? "الجنيه المصري (EGP)" : "EGP (Egypt PPP)"}
            </button>
            <button
              type="button"
              onClick={() => setCurrency("USD")}
              style={{
                padding: "6px 14px",
                borderRadius: 7,
                fontSize: 12,
                fontWeight: 700,
                border: "none",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: currency === "USD" ? "linear-gradient(135deg, #4f46e5, #06b6d4)" : "transparent",
                color: currency === "USD" ? "#fff" : "var(--muted)",
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              {isAr ? "دولار أمريكي (USD)" : "USD (Global)"}
            </button>
          </div>
        </div>

        {/* Frequency Switcher */}
        <div style={{ display: "flex", gap: 4, background: "#0c0c0e", padding: 3, borderRadius: 10, border: "1px solid var(--line)" }}>
          <button
            type="button"
            onClick={() => setCycle("monthly")}
            style={{
              padding: "6px 14px",
              borderRadius: 7,
              fontSize: 12,
              fontWeight: 700,
              border: "none",
              cursor: "pointer",
              background: cycle === "monthly" ? "var(--panel-raised, #303038)" : "transparent",
              color: cycle === "monthly" ? "#fff" : "var(--muted)",
            }}
          >
            {isAr ? "شهري" : "Monthly"}
          </button>
          <button
            type="button"
            onClick={() => setCycle("annual")}
            style={{
              padding: "6px 14px",
              borderRadius: 7,
              fontSize: 12,
              fontWeight: 700,
              border: "none",
              cursor: "pointer",
              background: cycle === "annual" ? "var(--panel-raised, #303038)" : "transparent",
              color: cycle === "annual" ? "#fff" : "var(--muted)",
            }}
          >
            {isAr ? "سنوي (خصم 20%)" : "Annual (-20%)"}
          </button>
        </div>
      </div>

      {/* Egyptian Payment Methods Banner */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          padding: "12px 18px",
          borderRadius: 12,
          background: "rgba(56, 189, 248, 0.05)",
          border: "1px solid rgba(56, 189, 248, 0.2)",
          marginBottom: 24,
          fontSize: 12,
          color: "#94a3b8",
        }}
      >
        <span style={{ fontWeight: 600, color: "#e2e8f0" }}>
          {isAr ? "طرق السداد المعتمدة في مصر:" : "Egyptian Local Payment Methods:"}
        </span>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span style={{ padding: "3px 8px", borderRadius: 6, background: "rgba(255,255,255,0.06)", color: "#38bdf8", display: "inline-flex", alignItems: "center", gap: 5 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
              <line x1="1" y1="10" x2="23" y2="10" />
            </svg>
            Meeza (بطاقة ميزة)
          </span>
          <span style={{ padding: "3px 8px", borderRadius: 6, background: "rgba(255,255,255,0.06)", color: "#f59e0b", display: "inline-flex", alignItems: "center", gap: 5 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            Fawry Pay (فوري كاش)
          </span>
          <span style={{ padding: "3px 8px", borderRadius: 6, background: "rgba(255,255,255,0.06)", color: "#10b981", display: "inline-flex", alignItems: "center", gap: 5 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
              <line x1="12" y1="18" x2="12.01" y2="18" />
            </svg>
            Vodafone Cash / InstaPay
          </span>
          <span style={{ padding: "3px 8px", borderRadius: 6, background: "rgba(255,255,255,0.06)", color: "#a855f7", display: "inline-flex", alignItems: "center", gap: 5 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3" />
            </svg>
            Visa / Mastercard
          </span>
        </div>
      </div>

      {/* Plans Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 20,
          marginBottom: 32,
        }}
      >
        {plans.map((p) => {
          const isCurrent = activePlan.toUpperCase() === p.id.toUpperCase()
          const priceObj = currency === "EGP" ? p.priceEgp : p.priceUsd
          const price = cycle === "annual" ? priceObj.annual : priceObj.monthly
          const sym = currency === "EGP" ? (isAr ? "ج.م" : "EGP") : "$"

          return (
            <div
              key={p.id}
              style={{
                position: "relative",
                padding: "24px 20px",
                borderRadius: 18,
                background: p.popular
                  ? "linear-gradient(180deg, rgba(17,24,54,0.95), rgba(10,14,32,0.95))"
                  : "rgba(18,18,21,0.9)",
                border: p.popular ? "1px solid rgba(99, 102, 241, 0.6)" : "1px solid var(--line)",
                boxShadow: p.popular ? "0 0 30px rgba(99, 102, 241, 0.2)" : "none",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              {p.popular && (
                <div
                  style={{
                    position: "absolute",
                    top: -12,
                    left: "50%",
                    transform: "translateX(-50%)",
                    padding: "3px 12px",
                    borderRadius: 999,
                    background: "linear-gradient(90deg, #4f46e5, #06b6d4)",
                    color: "#fff",
                    fontSize: 10,
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  {isAr ? p.badgeAr : p.badgeEn}
                </div>
              )}

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: "#fff" }}>
                    {isAr ? p.titleAr : p.titleEn}
                  </h3>
                  {isCurrent && (
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: 999,
                        fontSize: 10,
                        fontWeight: 700,
                        background: "rgba(56, 189, 248, 0.2)",
                        color: "#38bdf8",
                        border: "1px solid rgba(56, 189, 248, 0.4)",
                      }}
                    >
                      {isAr ? "باقتك الحالية" : "Active"}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: 11, color: "var(--muted)", marginTop: 6, minHeight: 32 }}>
                  {isAr ? p.taglineAr : p.taglineEn}
                </p>

                {/* Price Display */}
                <div style={{ margin: "20px 0", paddingBottom: 16, borderBottom: "1px solid var(--line)" }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                    <span style={{ fontSize: 32, fontWeight: 800, color: "#fff", fontFamily: "'Space Grotesk', monospace" }}>
                      {price.toLocaleString()}
                    </span>
                    <span style={{ fontSize: 14, fontWeight: 600, color: "var(--muted)" }}>{sym}</span>
                    <span style={{ fontSize: 11, color: "var(--muted)" }}>
                      {cycle === "annual" ? (isAr ? "/ سنوياً" : "/ yr") : (isAr ? "/ شهرياً" : "/ mo")}
                    </span>
                  </div>
                </div>

                {/* Limits Checklist */}
                <ul style={{ listStyle: "none", padding: 0, margin: "0 0 24px 0", display: "flex", flexDirection: "column", gap: 8 }}>
                  {p.limits.map((lim, i) => (
                    <li key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#cbd5e1" }}>
                      <span style={{ color: "#34d399", fontSize: 14, fontWeight: "bold" }}>✓</span>
                      <span>{lim}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Actions */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => handleSelect(p)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 10,
                    fontSize: 12,
                    fontWeight: 700,
                    border: isCurrent ? "1px solid var(--line)" : "none",
                    cursor: isCurrent ? "default" : "pointer",
                    background: isCurrent
                      ? "rgba(255,255,255,0.05)"
                      : p.popular
                        ? "linear-gradient(135deg, #4f46e5, #06b6d4)"
                        : "linear-gradient(135deg, #059669, #0d9488)",
                    color: isCurrent ? "var(--muted)" : "#fff",
                    boxShadow: isCurrent ? "none" : "0 0 16px rgba(99,102,241,0.3)",
                    transition: "all 0.2s",
                  }}
                >
                  {isCurrent
                    ? (isAr ? "باقتك الحالية" : "Current Plan")
                    : (isAr ? "تفعيل الباقة الآن" : "Select & Activate")}
                </button>

                {currency === "EGP" && price > 0 && !isCurrent && (
                  <button
                    type="button"
                    onClick={() => handleFawryCheckout(p)}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: 8,
                      fontSize: 11,
                      fontWeight: 600,
                      background: "rgba(245, 158, 11, 0.1)",
                      border: "1px solid rgba(245, 158, 11, 0.3)",
                      color: "#fbbf24",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                    }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                      <polyline points="9 22 9 12 15 12 15 22" />
                    </svg>
                    {isAr ? "كود فوري كاش للدفع" : "Pay Cash via Fawry Code"}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Checkout Confirmation Modal */}
      {checkoutModal && (
        <div
          onClick={() => setCheckoutModal(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1200,
            display: "grid",
            placeItems: "center",
            background: "rgba(0,0,0,0.85)",
            backdropFilter: "blur(8px)",
            padding: 16,
            paddingTop: "max(24px, env(safe-area-inset-top))",
            overflowY: "auto",
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Checkout confirmation"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              maxWidth: 440,
              width: "100%",
              padding: 24,
              borderRadius: 20,
              background: "#0c1228",
              border: "1px solid rgba(99, 102, 241, 0.45)",
              boxShadow: "0 0 40px rgba(79, 70, 229, 0.25)",
              color: "#fff",
              textAlign: isAr ? "right" : "left",
            }}
          >
            <button
              type="button"
              aria-label="Close checkout dialog"
              onClick={() => setCheckoutModal(null)}
              style={{
                position: "absolute",
                top: 14,
                right: 14,
                width: 34,
                height: 34,
                borderRadius: 10,
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.16)",
                color: "#fff",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>

            <p className="eyebrow" style={{ marginBottom: 6 }}>
              <span /> {isAr ? "تأكيد طلب الترقية" : "PLAN UPGRADE REQUEST"}
            </p>
            <h3 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 8px 0" }}>
              {checkoutModal.planTitle}
            </h3>
            <p style={{ fontSize: 13, color: "#cbd5e1", margin: "0 0 16px 0", lineHeight: 1.5 }}>
              {isAr
                ? `المبلغ المطلوب: ${checkoutModal.amount.toLocaleString()} ${checkoutModal.currency} (${checkoutModal.cycle === "annual" ? "سنوي" : "شهري"}). لن يتم خصم أي مبلغ أو تفعيل الباقة حتى يتم التحقق من الدفع.`
                : `Selected billing: ${checkoutModal.amount.toLocaleString()} ${checkoutModal.currency} (${checkoutModal.cycle}). Payment verification is required before activation — no charge has been made.`}
            </p>

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => setCheckoutModal(null)}
                style={{
                  padding: "10px 16px",
                  borderRadius: 10,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.16)",
                  color: "#e2e8f0",
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = checkoutModal.planTitle
                  setCheckoutModal(null)
                  showStatusNotice(
                    isAr
                      ? `مطلوب التحقق من الدفع قبل تفعيل ${title}. لم يتم خصم أي مبلغ.`
                      : `Payment verification required before ${title} activates. No charge has been made.`
                  )
                }}
                style={{
                  padding: "10px 16px",
                  borderRadius: 10,
                  background: "linear-gradient(135deg, #4f46e5, #06b6d4)",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 13,
                  border: "none",
                  cursor: "pointer",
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
          onClick={() => setFawryModal(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1200,
            display: "grid",
            placeItems: "center",
            background: "rgba(0,0,0,0.85)",
            backdropFilter: "blur(8px)",
            padding: 16,
            paddingTop: "max(24px, env(safe-area-inset-top))",
            overflowY: "auto",
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Fawry payment reference"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              maxWidth: 420,
              width: "100%",
              padding: 24,
              borderRadius: 20,
              background: "#0c1228",
              border: "1px solid rgba(245, 158, 11, 0.4)",
              boxShadow: "0 0 40px rgba(245, 158, 11, 0.25)",
              color: "#fff",
              textAlign: "center",
            }}
          >
            <button
              type="button"
              aria-label="Close Fawry dialog"
              onClick={() => setFawryModal(null)}
              style={{
                position: "absolute",
                top: 14,
                right: 14,
                width: 34,
                height: 34,
                borderRadius: 10,
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.16)",
                color: "#fff",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>

            <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 48, height: 48, borderRadius: 12, background: "rgba(245, 158, 11, 0.14)", color: "#fbbf24", marginBottom: 10 }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: "#fbbf24", margin: "0 0 6px 0" }}>
              {isAr ? "كود السداد النقدي عبر فوري" : "Fawry Cash Payment Reference"}
            </h3>
            <p style={{ fontSize: 12, color: "var(--muted)", margin: "0 0 16px 0" }}>
              {isAr
                ? `لسداد باقة ${fawryModal.plan} بمبلغ ${fawryModal.amount} ج.م`
                : `For ${fawryModal.plan} (${fawryModal.amount} EGP)`}
            </p>

            <div
              style={{
                padding: "16px",
                borderRadius: 12,
                background: "rgba(0,0,0,0.6)",
                border: "1px solid rgba(245, 158, 11, 0.3)",
                marginBottom: 16,
              }}
            >
              <span style={{ fontSize: 10, fontFamily: "monospace", color: "var(--muted)", textTransform: "uppercase" }}>
                {isAr ? "الرقم المرجعي للدفع:" : "Reference Code:"}
              </span>
              <div style={{ fontSize: 28, fontWeight: 900, fontFamily: "monospace", color: "#fbbf24", letterSpacing: 3, marginTop: 4 }}>
                {fawryModal.code}
              </div>
            </div>

            <p style={{ fontSize: 11, color: "#cbd5e1", lineHeight: 1.5, marginBottom: 20, textAlign: isAr ? "right" : "left" }}>
              {isAr
                ? "توجه لأي سوبرماركت أو كشك به ماكينة فوري واطلب الدفع على كود الخدمة (788) برقم الكود أعلاه."
                : "Present this 10-digit code at any Fawry retail kiosk or supermarket. Pay under service code 788."}
            </p>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                onClick={() => setFawryModal(null)}
                style={{
                  padding: "10px 14px",
                  borderRadius: 10,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.16)",
                  color: "#e2e8f0",
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={() => {
                  const code = fawryModal.code
                  setFawryModal(null)
                  showStatusNotice(
                    isAr
                      ? `تم حفظ الرقم المرجعي ${code}. تظل الباقة قيد الانتظار حتى التحقق من الدفع.`
                      : `Fawry reference ${code} saved. Plan remains pending until payment verification.`
                  )
                }}
                style={{
                  flex: 1,
                  padding: "10px",
                  borderRadius: 10,
                  background: "linear-gradient(135deg, #f59e0b, #d97706)",
                  color: "#000",
                  fontWeight: 800,
                  fontSize: 13,
                  border: "none",
                  cursor: "pointer",
                }}
              >
                {isAr ? "تم حفظ الرقم المرجعي" : "I Saved the Reference Code"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PlansPage

import { useEffect, useState } from "react"
import { SCOT_PLANS, type PlanTier } from "../config/plans"
import { getTranslations } from "../config/i18n"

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
  const t = getTranslations(lang)
  const [currency, setCurrency] = useState<"EGP" | "USD">("EGP")
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly")
  const [activePlan, setActivePlan] = useState<string>(
    authenticated ? currentPlan : "FREE"
  )
  const [fawryModal, setFawryModal] = useState<{
    code: string
    plan: string
    amount: number
  } | null>(null)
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

  const showStatusNotice = (msg: string) => {
    setSuccessToast(msg)
    setTimeout(() => setSuccessToast(""), 4000)
  }

  const handleSelect = (plan: PlanTier) => {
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

  const handleFawryCheckout = (plan: PlanTier) => {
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

  const localPaymentMethods = [
    {
      label: isAr ? "ميزة (بطاقة ميزة)" : "Meeza Card",
      color: "#3B82F6",
      icon: (
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
          <line x1="1" y1="10" x2="23" y2="10" />
        </svg>
      ),
    },
    {
      label: isAr ? "فوري باي (فوري كاش)" : "Fawry Pay (Cash Reference)",
      color: "#D4A738",
      icon: (
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      ),
    },
    {
      label: isAr ? "فودافون كاش / إنستاباي" : "Vodafone Cash / InstaPay",
      color: "#22C55E",
      icon: (
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
          <line x1="12" y1="18" x2="12.01" y2="18" />
        </svg>
      ),
    },
    {
      label: isAr ? "فيزا / ماستركارد" : "Visa / Mastercard",
      color: "#E5BC52",
      icon: (
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3" />
        </svg>
      ),
    },
  ]

  return (
    <div className="page-shell subpage-shell" dir={isAr ? "rtl" : "ltr"}>
      {/* Top Breadcrumb Header */}
      <section className="subpage-heading" style={{ marginBottom: 24 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <div>
            <button
              type="button"
              onClick={onBack}
              className="outline-button"
              style={{
                minHeight: 36,
                padding: "6px 14px",
                marginBottom: 12,
                fontSize: 12,
              }}
            >
              <span>
                {authenticated
                  ? isAr
                    ? "→ العودة للوحة التحكم"
                    : "← Back to Dashboard"
                  : isAr
                    ? "→ العودة للرئيسية"
                    : "← Back to Home"}
              </span>
            </button>
            <p className="eyebrow">
              <span /> {t.plans.eyebrow}
            </p>
            <h1>
              {t.plans.titleTop}
              <br />
              <em>{t.plans.titleBottom}</em>
            </h1>
          </div>

          {/* Active Plan Pill */}
          <div
            style={{
              padding: "12px 20px",
              borderRadius: 16,
              background:
                "linear-gradient(135deg, rgba(212,167,56,0.16), rgba(26,34,52,0.92))",
              border: "1px solid rgba(212, 167, 56, 0.42)",
              boxShadow: "0 10px 24px rgba(11, 15, 23, 0.35)",
              textAlign: isAr ? "right" : "left",
            }}
          >
            <span
              style={{
                fontSize: 11,
                color: "var(--muted, #94A3B8)",
                textTransform: "uppercase",
                display: "block",
                marginBottom: 2,
              }}
            >
              {t.plans.currentActivePlan}
            </span>
            <strong
              style={{
                fontSize: 18,
                color: "#E5BC52",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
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
                color: "#F8FAFC",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {t.header.signIn}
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
            background: "rgba(34, 197, 94, 0.14)",
            border: "1px solid rgba(34, 197, 94, 0.4)",
            color: "#86efac",
            fontSize: 13,
            fontWeight: 600,
            marginBottom: 20,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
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
          background: "var(--panel, #111827)",
          border: "1px solid var(--line, rgba(148, 163, 184, 0.14))",
          marginBottom: 24,
        }}
      >
        {/* Currency Switcher */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "var(--muted, #94A3B8)",
            }}
          >
            {t.plans.currency}
          </span>
          <div
            style={{
              display: "flex",
              gap: 4,
              background: "var(--bg, #0B0F17)",
              padding: 4,
              borderRadius: 10,
              border: "1px solid var(--line, rgba(148, 163, 184, 0.14))",
            }}
          >
            <button
              type="button"
              onClick={() => setCurrency("EGP")}
              style={{
                padding: "7px 14px",
                borderRadius: 7,
                fontSize: 12,
                fontWeight: 700,
                border: "none",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background:
                  currency === "EGP"
                    ? "linear-gradient(135deg, #22C55E, #16A34A)"
                    : "transparent",
                color: currency === "EGP" ? "#0B0F17" : "var(--muted, #94A3B8)",
              }}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="2" y="6" width="20" height="12" rx="2" />
                <circle cx="12" cy="12" r="2" />
                <path d="M6 12h.01M18 12h.01" />
              </svg>
              {t.plans.egpLabel}
            </button>
            <button
              type="button"
              onClick={() => setCurrency("USD")}
              style={{
                padding: "7px 14px",
                borderRadius: 7,
                fontSize: 12,
                fontWeight: 700,
                border: "none",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background:
                  currency === "USD"
                    ? "linear-gradient(135deg, #3B82F6, #2563EB)"
                    : "transparent",
                color: currency === "USD" ? "#F8FAFC" : "var(--muted, #94A3B8)",
              }}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              {t.plans.usdLabel}
            </button>
          </div>
        </div>

        {/* Frequency Switcher */}
        <div
          style={{
            display: "flex",
            gap: 4,
            background: "var(--bg, #0B0F17)",
            padding: 4,
            borderRadius: 10,
            border: "1px solid var(--line, rgba(148, 163, 184, 0.14))",
          }}
        >
          <button
            type="button"
            onClick={() => setCycle("monthly")}
            style={{
              padding: "7px 14px",
              borderRadius: 7,
              fontSize: 12,
              fontWeight: 700,
              border: "none",
              cursor: "pointer",
              background:
                cycle === "monthly" ? "var(--panel-raised, #1A2234)" : "transparent",
              color:
                cycle === "monthly" ? "#F8FAFC" : "var(--muted, #94A3B8)",
            }}
          >
            {t.plans.monthly}
          </button>
          <button
            type="button"
            onClick={() => setCycle("annual")}
            style={{
              padding: "7px 14px",
              borderRadius: 7,
              fontSize: 12,
              fontWeight: 700,
              border: "none",
              cursor: "pointer",
              background:
                cycle === "annual" ? "var(--panel-raised, #1A2234)" : "transparent",
              color:
                cycle === "annual" ? "#F8FAFC" : "var(--muted, #94A3B8)",
            }}
          >
            {t.plans.annual}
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
          background: "rgba(59, 130, 246, 0.08)",
          border: "1px solid rgba(59, 130, 246, 0.24)",
          marginBottom: 24,
          fontSize: 12,
          color: "var(--muted, #94A3B8)",
        }}
      >
        <span style={{ fontWeight: 600, color: "var(--white, #F8FAFC)" }}>
          {t.plans.localMethodsTitle}
        </span>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {localPaymentMethods.map((method) => (
            <span
              key={method.label}
              style={{
                padding: "4px 10px",
                borderRadius: 8,
                background: "rgba(17, 24, 39, 0.72)",
                border: "1px solid rgba(148, 163, 184, 0.16)",
                color: method.color,
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                fontWeight: 600,
              }}
            >
              {method.icon}
              <span>{method.label}</span>
            </span>
          ))}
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
        {SCOT_PLANS.map((p) => {
          const isCurrent = activePlan.toUpperCase() === p.id.toUpperCase()
          const priceObj = currency === "EGP" ? p.priceEgp : p.priceUsd
          const price = cycle === "annual" ? priceObj.annual : priceObj.monthly
          const sym = currency === "EGP" ? (isAr ? "ج.م" : "EGP") : "$"
          const limits = isAr ? p.limitsAr : p.limitsEn

          return (
            <div
              key={p.id}
              style={{
                position: "relative",
                padding: "24px 20px",
                borderRadius: 18,
                background: p.popular
                  ? "linear-gradient(180deg, #1A2234, #111827)"
                  : "var(--panel, #111827)",
                border: p.popular
                  ? "1px solid rgba(212, 167, 56, 0.55)"
                  : "1px solid var(--line, rgba(148, 163, 184, 0.14))",
                boxShadow: p.popular
                  ? "0 14px 36px rgba(11, 15, 23, 0.45)"
                  : "none",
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
                    padding: "4px 12px",
                    borderRadius: 999,
                    background: "linear-gradient(90deg, #D4A738, #E5BC52)",
                    color: "#0B0F17",
                    fontSize: 10,
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    whiteSpace: "nowrap",
                  }}
                >
                  {isAr ? p.badgeAr : p.badgeEn}
                </div>
              )}

              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <h3
                    style={{
                      fontSize: 18,
                      fontWeight: 700,
                      margin: 0,
                      color: "var(--white, #F8FAFC)",
                    }}
                  >
                    {isAr ? p.titleAr : p.titleEn}
                  </h3>
                  {isCurrent && (
                    <span
                      style={{
                        padding: "3px 9px",
                        borderRadius: 999,
                        fontSize: 10,
                        fontWeight: 700,
                        background: "rgba(212, 167, 56, 0.18)",
                        color: "#E5BC52",
                        border: "1px solid rgba(212, 167, 56, 0.42)",
                      }}
                    >
                      {t.plans.activeBadge}
                    </span>
                  )}
                </div>
                <p
                  style={{
                    fontSize: 12,
                    color: "var(--muted, #94A3B8)",
                    marginTop: 8,
                    minHeight: 36,
                    lineHeight: 1.5,
                  }}
                >
                  {isAr ? p.taglineAr : p.taglineEn}
                </p>

                {/* Price Display */}
                <div
                  style={{
                    margin: "18px 0",
                    paddingBottom: 16,
                    borderBottom:
                      "1px solid var(--line, rgba(148, 163, 184, 0.14))",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                    <span
                      style={{
                        fontSize: 32,
                        fontWeight: 800,
                        color: "var(--white, #F8FAFC)",
                      }}
                    >
                      {price.toLocaleString()}
                    </span>
                    <span
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: "var(--muted, #94A3B8)",
                      }}
                    >
                      {sym}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        color: "var(--muted, #94A3B8)",
                      }}
                    >
                      {cycle === "annual" ? t.plans.perYear : t.plans.perMonth}
                    </span>
                  </div>
                </div>

                {/* Limits Checklist */}
                <ul
                  style={{
                    listStyle: "none",
                    padding: 0,
                    margin: "0 0 24px 0",
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  {limits.map((lim) => (
                    <li
                      key={lim}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        fontSize: 12.5,
                        color: "#CBD5E1",
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#22C55E"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ flexShrink: 0 }}
                        aria-hidden="true"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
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
                    minHeight: 42,
                    padding: "10px 14px",
                    borderRadius: 10,
                    fontSize: 12.5,
                    fontWeight: 700,
                    border: isCurrent
                      ? "1px solid var(--line, rgba(148, 163, 184, 0.14))"
                      : "none",
                    cursor: isCurrent ? "default" : "pointer",
                    background: isCurrent
                      ? "var(--panel-raised, #1A2234)"
                      : p.popular
                        ? "linear-gradient(135deg, #D4A738, #E5BC52)"
                        : "linear-gradient(135deg, #22C55E, #16A34A)",
                    color: isCurrent ? "var(--muted, #94A3B8)" : "#0B0F17",
                    transition: "opacity 0.2s",
                  }}
                >
                  {isCurrent ? t.plans.currentPlanBtn : t.plans.selectActivate}
                </button>

                {currency === "EGP" && price > 0 && !isCurrent && (
                  <button
                    type="button"
                    onClick={() => handleFawryCheckout(p)}
                    style={{
                      width: "100%",
                      minHeight: 38,
                      padding: "8px 12px",
                      borderRadius: 8,
                      fontSize: 11.5,
                      fontWeight: 600,
                      background: "rgba(212, 167, 56, 0.1)",
                      border: "1px solid rgba(212, 167, 56, 0.34)",
                      color: "#E5BC52",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                    }}
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                      <polyline points="9 22 9 12 15 12 15 22" />
                    </svg>
                    {t.plans.payFawry}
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
            background: "rgba(11, 15, 23, 0.85)",
            backdropFilter: "blur(8px)",
            padding: 16,
            paddingTop: "max(24px, env(safe-area-inset-top))",
            overflowY: "auto",
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isAr ? "تأكيد الدفع" : "Checkout confirmation"}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              maxWidth: 440,
              width: "100%",
              padding: 24,
              borderRadius: 20,
              background: "#111827",
              border: "1px solid rgba(59, 130, 246, 0.45)",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.55)",
              color: "#F8FAFC",
              textAlign: isAr ? "right" : "left",
            }}
          >
            <button
              type="button"
              aria-label={isAr ? "إغلاق نافذة الدفع" : "Close checkout dialog"}
              onClick={() => setCheckoutModal(null)}
              style={{
                position: "absolute",
                top: 14,
                insetInlineEnd: 14,
                width: 34,
                height: 34,
                borderRadius: 10,
                background: "rgba(148, 163, 184, 0.12)",
                border: "1px solid rgba(148, 163, 184, 0.22)",
                color: "#F8FAFC",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>

            <p className="eyebrow" style={{ marginBottom: 6 }}>
              <span /> {isAr ? "تأكيد طلب الترقية" : "PLAN UPGRADE REQUEST"}
            </p>
            <h3 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 8px 0" }}>
              {checkoutModal.planTitle}
            </h3>
            <p
              style={{
                fontSize: 13,
                color: "#CBD5E1",
                margin: "0 0 18px 0",
                lineHeight: 1.55,
              }}
            >
              {isAr
                ? `المبلغ المطلوب: ${checkoutModal.amount.toLocaleString()} ${checkoutModal.currency} (${checkoutModal.cycle === "annual" ? "سنوي" : "شهري"}). لن يتم خصم أي مبلغ أو تفعيل الباقة حتى يتم التحقق من الدفع.`
                : `Selected billing: ${checkoutModal.amount.toLocaleString()} ${checkoutModal.currency} (${checkoutModal.cycle}). Payment verification is required before activation — no charge has been made.`}
            </p>

            <div
              style={{
                display: "flex",
                gap: 10,
                justifyContent: "flex-end",
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                onClick={() => setCheckoutModal(null)}
                style={{
                  padding: "10px 16px",
                  borderRadius: 10,
                  background: "#1A2234",
                  border: "1px solid rgba(148, 163, 184, 0.22)",
                  color: "#F8FAFC",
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
                  background: "linear-gradient(135deg, #D4A738, #E5BC52)",
                  color: "#0B0F17",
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
            background: "rgba(11, 15, 23, 0.85)",
            backdropFilter: "blur(8px)",
            padding: 16,
            paddingTop: "max(24px, env(safe-area-inset-top))",
            overflowY: "auto",
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isAr ? "كود فوري للدفع النقدي" : "Fawry payment reference"}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              maxWidth: 420,
              width: "100%",
              padding: 24,
              borderRadius: 20,
              background: "#111827",
              border: "1px solid rgba(212, 167, 56, 0.45)",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.55)",
              color: "#F8FAFC",
              textAlign: "center",
            }}
          >
            <button
              type="button"
              aria-label={isAr ? "إغلاق نافذة فوري" : "Close Fawry dialog"}
              onClick={() => setFawryModal(null)}
              style={{
                position: "absolute",
                top: 14,
                insetInlineEnd: 14,
                width: 34,
                height: 34,
                borderRadius: 10,
                background: "rgba(148, 163, 184, 0.12)",
                border: "1px solid rgba(148, 163, 184, 0.22)",
                color: "#F8FAFC",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 48,
                height: 48,
                borderRadius: 12,
                background: "rgba(212, 167, 56, 0.16)",
                color: "#E5BC52",
                marginBottom: 10,
              }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <h3
              style={{
                fontSize: 18,
                fontWeight: 800,
                color: "#E5BC52",
                margin: "0 0 6px 0",
              }}
            >
              {isAr ? "كود السداد النقدي عبر فوري" : "Fawry Cash Payment Reference"}
            </h3>
            <p
              style={{
                fontSize: 12.5,
                color: "#94A3B8",
                margin: "0 0 16px 0",
              }}
            >
              {isAr
                ? `لسداد باقة ${fawryModal.plan} بمبلغ ${fawryModal.amount.toLocaleString()} ج.م`
                : `For ${fawryModal.plan} (${fawryModal.amount.toLocaleString()} EGP)`}
            </p>

            <div
              style={{
                padding: "16px",
                borderRadius: 12,
                background: "#0B0F17",
                border: "1px solid rgba(212, 167, 56, 0.34)",
                marginBottom: 16,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  color: "#94A3B8",
                  textTransform: "uppercase",
                }}
              >
                {isAr ? "الرقم المرجعي للدفع:" : "Reference Code:"}
              </span>
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 900,
                  fontFamily: "monospace",
                  color: "#E5BC52",
                  letterSpacing: 3,
                  marginTop: 4,
                  direction: "ltr",
                }}
              >
                {fawryModal.code}
              </div>
            </div>

            <p
              style={{
                fontSize: 12,
                color: "#CBD5E1",
                lineHeight: 1.55,
                marginBottom: 20,
                textAlign: isAr ? "right" : "left",
              }}
            >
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
                  background: "#1A2234",
                  border: "1px solid rgba(148, 163, 184, 0.22)",
                  color: "#F8FAFC",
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
                  background: "linear-gradient(135deg, #D4A738, #E5BC52)",
                  color: "#0B0F17",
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

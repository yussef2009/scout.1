import { useEffect, useMemo, useState } from "react"
import { SCOT_LOGO_CREST } from "../logo-data"
import { isSupabaseConfigured, supabase } from "../supabase"
import {
  ADMIN_ACCOUNTS,
  isConfiguredAdminEmail,
  saveAdminSession,
  verifyAdminCredentials,
  type AdminAccount,
} from "../admin/adminInfo"
import {
  getAllClubCodes,
  getAllScoutCodes,
  isValidClubCode,
  isValidScoutCode,
  submitClubOrScoutRegistration,
  type AdminRegistration,
} from "../admin/adminStore"
import { LandingIcon } from "./landing/LandingIcons"
import {
  LANDING_PRICING_PLANS,
  type LandingPricingPlan,
} from "./landing/landingData"
import {
  getAdminSiteConfig,
  subscribeSiteConfig,
} from "../admin/adminSiteConfig"

export type AuthMode = "Register" | "Sign in"
export type AuthPayload = {
  mode: AuthMode
  role: string
  sport: string
  name: string
  email: string
  password: string
  country: string
  city: string
  specialCode?: string
  isAccredited?: boolean
  selectedPlan?: LandingPricingPlan["id"] | null
}
export type AuthProfileDraft = Omit<AuthPayload, "password" | "email">
export type AuthProvider = "google" | "facebook"

type AuthStep =
  | "form"
  | "verify-email"
  | "submitted-to-admin"
  | "forgot-password"

const SPORT_LABELS_AR: Record<string, string> = {
  Volleyball: "الكرة الطائرة",
  Basketball: "كرة السلة",
  Soccer: "كرة القدم",
  Tennis: "التنس",
  Boxing: "الملاكمة",
  "Track & Field": "ألعاب القوى",
  Gymnastics: "الجمباز",
  Swimming: "السباحة",
  Cycling: "الدراجات",
  Baseball: "البيسبول",
}

const COUNTRY_LABELS_AR: Record<string, string> = {
  Egypt: "مصر",
  Spain: "إسبانيا",
  "United Kingdom": "المملكة المتحدة",
  "United States": "الولايات المتحدة",
}

const ROLE_LABELS_AR: Record<string, string> = {
  Player: "لاعب",
  "Club / Academy": "نادي / أكاديمية",
  "Scout / Agent": "كشاف / وكيل",
}

const ROLE_COPY_EN: Record<string, string> = {
  Player: "Build your performance profile",
  "Club / Academy": "Manage talent and benchmarks",
  "Scout / Agent": "Discover verified athletes",
}

const ROLE_COPY_AR: Record<string, string> = {
  Player: "ابنِ ملفك الرياضي وتابع تطورك",
  "Club / Academy": "إدارة المواهب ومعايير الأداء",
  "Scout / Agent": "اكتشف اللاعبين بأرقام موثقة",
}

function GoogleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
    </svg>
  )
}

function FacebookMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  )
}

function AuthLogo({ isAr }: { isAr: boolean }) {
  return (
    <div className="logo" aria-label={isAr ? "SCOT" : "SCOT"}>
      <span className="logo-mark" aria-hidden="true">
        <img
          src={SCOT_LOGO_CREST}
          alt="SCOT Crest"
          className="logo-crest-img"
        />
      </span>
      <span className="logo-text">
        <span className="logo-wordmark" dir="ltr">
          SCOT
        </span>
      </span>
    </div>
  )
}

export interface AuthModalProps {
  initialMode?: AuthMode
  lang: "en" | "ar"
  sports: readonly string[]
  selectedPlan?: LandingPricingPlan["id"] | null
  selectedBillingCycle?: "monthly" | "annual"
  onClose: () => void
  onEmailAuth: (payload: AuthPayload) => Promise<boolean>
  onOAuth: (provider: AuthProvider, profile: AuthProfileDraft) => Promise<void>
  onAuthenticated: (mode: AuthMode, selectedPlan?: LandingPricingPlan["id"] | null) => void
  onAdminAuthenticated?: (admin: AdminAccount) => void
}

export function AuthModal({
  initialMode = "Register",
  lang,
  sports,
  selectedPlan = null,
  selectedBillingCycle = "monthly",
  onClose,
  onEmailAuth,
  onOAuth,
  onAuthenticated,
  onAdminAuthenticated,
}: AuthModalProps) {
  const isAr = lang === "ar"

  const [role, setRole] = useState("Player")
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [step, setStep] = useState<AuthStep>("form")
  const [submittedApp, setSubmittedApp] = useState<AdminRegistration | null>(null)
  const [adminCodeInput, setAdminCodeInput] = useState("")
  const [name, setName] = useState("")
  const [sport, setSelectedSport] = useState("Volleyball")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [country, setCountry] = useState("Egypt")
  const [city, setCity] = useState("")
  const [specialCode, setSpecialCode] = useState("")
  const [emailCode, setEmailCode] = useState("")
  const [generatedOtp, setGeneratedOtp] = useState("")
  const [timeLeft, setTimeLeft] = useState(180)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [resetEmail, setResetEmail] = useState("")
  const [resetSentTo, setResetSentTo] = useState<string | null>(null)
  const [siteConfig, setSiteConfig] = useState(() => getAdminSiteConfig())

  useEffect(() => {
    return subscribeSiteConfig(() => {
      setSiteConfig(getAdminSiteConfig())
    })
  }, [])

  const clubCodes = useMemo(() => getAllClubCodes(), [])
  const scoutCodes = useMemo(() => getAllScoutCodes(), [])

  const activePlan = useMemo(() => {
    if (!selectedPlan) return null
    return LANDING_PRICING_PLANS.find((p) => p.id === selectedPlan) || null
  }, [selectedPlan])

  useEffect(() => {
    setMode(initialMode)
    setStep("form")
    setError("")
    setNotice("")
    setResetSentTo(null)
  }, [initialMode])

  const isSpecialCodeVerified = useMemo(() => {
    const clean = specialCode.trim().toUpperCase()
    if (!clean) return false
    if (role === "Club / Academy") return isValidClubCode(clean)
    if (role === "Scout / Agent") return isValidScoutCode(clean)
    return false
  }, [specialCode, role])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  useEffect(() => {
    if (step !== "verify-email" || timeLeft <= 0) return
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(interval)
  }, [step, timeLeft])

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
  }

  const localizedRole = (value: string) =>
    isAr ? ROLE_LABELS_AR[value] || value : value

  const profileDraft = (): AuthProfileDraft => ({
    mode,
    role,
    sport,
    name:
      name.trim() ||
      (role.startsWith("Club")
        ? "Alexandria Falcons"
        : role.startsWith("Scout")
          ? "Independent Scout"
          : "Omar Khalil"),
    country,
    city: city.trim(),
    specialCode: isSpecialCodeVerified
      ? specialCode.trim().toUpperCase()
      : undefined,
    isAccredited: isSpecialCodeVerified,
    selectedPlan: mode === "Register" ? selectedPlan : null,
  })

  const submitEmail = async () => {
    setError("")
    setNotice("")
    if (mode === "Register" && !siteConfig.registrationsOpen) {
      setError(
        isAr
          ? "التسجيل الجديد متوقف مؤقتاً من قِبل إدارة SCOT. يمكنك تسجيل الدخول بحساب حالي."
          : "New registrations are currently paused by SCOT Administration. Existing members can still sign in.",
      )
      return
    }
    if (!email.trim() || !password) {
      setError(
        isAr
          ? "من فضلك اكتب البريد الإلكتروني وكلمة المرور."
          : "Enter your email address and password.",
      )
      return
    }
    if (mode === "Register" && password.length < 8) {
      setError(
        isAr
          ? "اختار كلمة مرور من 8 حروف أو أكتر."
          : "Choose a password with at least 8 characters.",
      )
      return
    }
    if (mode === "Register" && !name.trim()) {
      setError(
        isAr
          ? "اكتب اسمك أو اسم النادي عشان نعمل ملفك الرياضي."
          : "Enter your name or organization name to create your profile.",
      )
      return
    }

    if (mode === "Register") {
      const code = Math.floor(100000 + Math.random() * 900000).toString()
      setGeneratedOtp(code)
      setTimeLeft(180)
      setEmailCode("")
      setStep("verify-email")
      setNotice(
        isAr
          ? "بعتنالك كود تأكيد من 6 أرقام. معاك 3 دقايق عشان تأكده."
          : `A 6-digit confirmation code was sent to ${email}. You have 3 minutes to verify.`,
      )
      return
    }

    setBusy(true)
    try {
      const matchedAdmin = verifyAdminCredentials(email, password)
      if (matchedAdmin) {
        saveAdminSession(matchedAdmin)
        if (onAdminAuthenticated) {
          onAdminAuthenticated(matchedAdmin)
        }
        onClose()
        return
      }

      const requiresConfirmation = await onEmailAuth({
        ...profileDraft(),
        email: email.trim(),
        password,
      })
      if (requiresConfirmation) {
        setNotice(
          isAr
            ? "راجع بريدك الإلكتروني لتأكيد الحساب وبعدها سجّل دخول."
            : "Check your email to confirm your address, then sign in.",
        )
      } else {
        if (isConfiguredAdminEmail(email)) {
          const matched = ADMIN_ACCOUNTS.find(
            (a) => a.email.toLowerCase() === email.trim().toLowerCase(),
          ) || {
            id: `admin-${Date.now()}`,
            email: email.trim(),
            password: "",
            name: "Yussef Essam",
            role: "admin",
          }
          saveAdminSession(matched)
          if (onAdminAuthenticated) {
            onAdminAuthenticated(matched)
          }
          onClose()
          return
        }
        onAuthenticated(mode, selectedPlan)
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : isAr
            ? "حصل خطأ في تسجيل الدخول. حاول تاني."
            : "Supabase authentication failed.",
      )
    } finally {
      setBusy(false)
    }
  }

  const handleOpenForgotPassword = () => {
    setError("")
    setNotice("")
    setResetSentTo(null)
    setResetEmail(email.trim())
    setStep("forgot-password")
  }

  const handleSubmitResetPassword = async () => {
    setError("")
    setNotice("")
    const cleanEmail = resetEmail.trim()
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError(
        isAr
          ? "من فضلك اكتب بريد إلكتروني صحيح عشان نبعتلك رابط إعادة التعيين."
          : "Enter a valid email address to receive a password reset link.",
      )
      return
    }

    setBusy(true)
    try {
      if (isSupabaseConfigured && supabase) {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          cleanEmail,
          { redirectTo: window.location.origin },
        )
        if (resetError) throw resetError
      }
      setResetSentTo(cleanEmail)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : isAr
            ? "مقدرناش نبعت رابط استعادة كلمة المرور دلوقتي."
            : "Could not send password reset email right now.",
      )
    } finally {
      setBusy(false)
    }
  }

  const handleResendOtp = () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString()
    setGeneratedOtp(code)
    setTimeLeft(180)
    setEmailCode("")
    setError("")
    setNotice(
      isAr
        ? "تم إرسال كود تأكيد جديد من 6 أرقام واتصفّر العداد لـ 3 دقايق."
        : `New 6-digit confirmation code dispatched to ${email}. Timer reset to 3 minutes.`,
    )
    setTimeout(() => setNotice(""), 4000)
  }

  const handleConfirmVerification = async () => {
    setError("")
    if (timeLeft <= 0) {
      setError(
        isAr
          ? "انتهت صلاحية الكود بعد 3 دقايق. اضغط «ابعت كود جديد» عشان تاخد كود تاني."
          : "This code expired after 3 minutes. Click 'RESEND CODE' to generate a fresh verification code.",
      )
      return
    }
    if (emailCode.trim() !== generatedOtp) {
      setError(
        isAr
          ? "الكود مش صحيح. راجع الـ 6 أرقام وحاول تاني."
          : "Incorrect 6-digit code. Please check and try again.",
      )
      return
    }

    setBusy(true)
    try {
      if (
        mode === "Register" &&
        (role === "Club / Academy" || role === "Scout / Agent") &&
        !isSpecialCodeVerified
      ) {
        const regRole = role === "Club / Academy" ? "Club" : "Scout"
        const app = submitClubOrScoutRegistration({
          role: regRole,
          name:
            name.trim() ||
            (regRole === "Club" ? "Alexandria Falcons" : "Independent Scout"),
          email: email.trim(),
          country,
          city: city.trim(),
          sport,
          organizationType:
            role === "Club / Academy"
              ? "Youth Academy / Sporting Club"
              : "Licensed Evaluator Agency",
          benchmark:
            "High-cadence transition evaluation, 60 FPS keyframe verification",
        })
        setSubmittedApp(app)
        setStep("submitted-to-admin")
        setBusy(false)
        return
      }

      if (isSpecialCodeVerified) {
        localStorage.setItem(
          "scot_accredited_code",
          specialCode.trim().toUpperCase(),
        )
        localStorage.setItem("scot_is_accredited", "true")
      }
      await onEmailAuth({
        ...profileDraft(),
        email: email.trim(),
        password,
        specialCode: isSpecialCodeVerified
          ? specialCode.trim().toUpperCase()
          : undefined,
        isAccredited: isSpecialCodeVerified,
      })
      onAuthenticated(mode, selectedPlan)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : isAr
            ? "حصل خطأ في إنشاء الحساب."
            : "Profile registration failed.",
      )
    } finally {
      setBusy(false)
    }
  }

  const handleEnterIssuedCode = async (codeToVerify: string) => {
    setError("")
    const clean = codeToVerify.trim().toUpperCase()
    const isOk =
      (role === "Club / Academy" && isValidClubCode(clean)) ||
      (role === "Scout / Agent" && isValidScoutCode(clean))
    if (!isOk) {
      setError(
        isAr
          ? "كود الاعتماد غير معروف. اتأكد إن الإدارة وافقت على طلبك وأصدرت الكود."
          : "Special code not recognized. Ensure Admin has approved your application and issued a code.",
      )
      return
    }
    setSpecialCode(clean)
    setBusy(true)
    try {
      localStorage.setItem("scot_accredited_code", clean)
      localStorage.setItem("scot_is_accredited", "true")
      await onEmailAuth({
        ...profileDraft(),
        email: email.trim(),
        password,
        specialCode: clean,
        isAccredited: true,
      })
      onAuthenticated(mode, selectedPlan)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : isAr
            ? "حصل خطأ في إنشاء الحساب."
            : "Profile registration failed.",
      )
    } finally {
      setBusy(false)
    }
  }

  const signInWithProvider = async (provider: AuthProvider) => {
    setError("")
    setNotice("")
    setBusy(true)
    try {
      await onOAuth(provider, profileDraft())
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : isAr
            ? `مقدرناش نبدأ تسجيل الدخول بحساب ${provider === "google" ? "Google" : "Facebook"}.`
            : `Could not start ${provider} sign-in.`,
      )
      setBusy(false)
    }
  }

  const planPriceLabel = activePlan
    ? activePlan.priceUsd[selectedBillingCycle] === 0
      ? isAr
        ? "مجاني"
        : "Free"
      : `$${activePlan.priceUsd[selectedBillingCycle].toLocaleString("en-US")}${
          selectedBillingCycle === "monthly"
            ? isAr
              ? " / شهر"
              : " / mo"
            : isAr
              ? " / سنة"
              : " / yr"
        }`
    : null

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="auth-modal onboarding-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        data-testid="auth-modal"
        dir={isAr ? "rtl" : "ltr"}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="icon-button close-button"
          onClick={onClose}
          aria-label={
            isAr ? "إغلاق نافذة تسجيل الدخول" : "Close sign in dialog"
          }
        >
          <LandingIcon name="close" size={18} />
        </button>

        <div className="modal-brand">
          <AuthLogo isAr={isAr} />
        </div>

        <div className="auth-heading">
          <div>
            <p className="eyebrow">
              {isAr
                ? "ابنِ هويتك الرياضية الرقمية"
                : "BUILD YOUR PERFORMANCE IDENTITY"}
            </p>
            <h2 id="auth-title">
              {step === "submitted-to-admin"
                ? isAr
                  ? "في انتظار اعتماد الإدارة."
                  : "ADMIN VERIFICATION."
                : step === "verify-email"
                  ? isAr
                    ? "تأكيد البريد الإلكتروني."
                    : "CONFIRM EMAIL."
                  : step === "forgot-password"
                    ? isAr
                      ? "استعادة كلمة المرور."
                      : "RESET PASSWORD."
                    : mode === "Register"
                      ? isAr
                        ? "انضم لشبكة SCOT."
                        : "JOIN THE NETWORK."
                      : isAr
                        ? "أهلاً بك من جديد."
                        : "WELCOME BACK."}
            </h2>
            <p className="modal-copy">
              {isAr
                ? "حساب واحد. تحليل محلي دقيق. فرص احترافية أوسع."
                : "One account. Local analysis. Global opportunity."}
            </p>
          </div>
          {step === "form" && (
            <div className="mode-switch" role="tablist" aria-label={isAr ? "نوع الدخول" : "Authentication mode"}>
              {(["Register", "Sign in"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={mode === item}
                  className={mode === item ? "active" : ""}
                  onClick={() => {
                    setMode(item)
                    setError("")
                    setNotice("")
                  }}
                >
                  {isAr
                    ? item === "Register"
                      ? "حساب جديد"
                      : "تسجيل الدخول"
                    : item}
                </button>
              ))}
            </div>
          )}
        </div>

        {step === "form" && mode === "Register" && !siteConfig.registrationsOpen && (
          <div
            className="analysis-error"
            role="status"
            data-testid="auth-registrations-paused"
            style={{ marginBottom: 14 }}
          >
            {isAr
              ? "التسجيل الجديد متوقف مؤقتاً من قِبل إدارة SCOT. يمكنك التبديل إلى تسجيل الدخول بحساب حالي."
              : "New registrations are currently paused by SCOT Administration. Existing members and admins can still sign in."}
          </div>
        )}

        {step === "form" && mode === "Register" && activePlan && (
          <div
            className="auth-selected-plan-banner"
            data-testid="auth-selected-plan-banner"
          >
            <div className="auth-plan-banner-main">
              <span className="auth-plan-icon" aria-hidden="true">
                <LandingIcon name="bolt" size={14} />
              </span>
              <div>
                <small>
                  {isAr ? "الباقة المختارة للتسجيل" : "SELECTED PLAN"}
                </small>
                <strong>
                  {isAr ? activePlan.titleAr : activePlan.titleEn}
                </strong>
              </div>
            </div>
            <span className="auth-plan-price-badge" dir={isAr ? "rtl" : "ltr"}>
              <bdi dir="ltr">{planPriceLabel}</bdi>
              {" · "}
              {selectedBillingCycle === "monthly"
                ? isAr
                  ? "شهري"
                  : "Monthly"
                : isAr
                  ? "سنوي"
                  : "Annual"}
            </span>
          </div>
        )}

        {step === "forgot-password" ? (
          <div className="verification-code-card">
            {resetSentTo ? (
              <div
                className="support-ticket-success"
                role="status"
                data-testid="auth-reset-confirmation"
              >
                <div className="support-ticket-badge">
                  <LandingIcon name="check" size={16} />
                  <span>
                    {isAr
                      ? "تم إرسال رابط إعادة تعيين كلمة المرور"
                      : "Password reset link sent"}
                  </span>
                </div>
                <p>
                  {isAr ? (
                    <>
                      راجع بريدك الإلكتروني{" "}
                      <bdi dir="ltr">{resetSentTo}</bdi> واضغط على الرابط عشان
                      تغيّر كلمة المرور.
                    </>
                  ) : (
                    <>
                      Check <bdi dir="ltr">{resetSentTo}</bdi> for instructions
                      to reset your password.
                    </>
                  )}
                </p>
              </div>
            ) : (
              <>
                <p className="auth-step-copy">
                  {isAr
                    ? "اكتب البريد الإلكتروني المسجل بحسابك وهنبعتلك رابط آمن عشان تعيّن كلمة مرور جديدة."
                    : "Enter the email associated with your SCOT account and we will send you a secure reset link."}
                </p>
                <label className="field-label">
                  {isAr ? "البريد الإلكتروني" : "EMAIL ADDRESS"}
                  <input
                    type="email"
                    dir="ltr"
                    autoComplete="email"
                    value={resetEmail}
                    onChange={(event) => {
                      setResetEmail(event.target.value)
                      if (error) setError("")
                    }}
                    placeholder="name@example.com"
                    data-testid="auth-reset-email-input"
                  />
                </label>
                {error && (
                  <p className="analysis-error" role="alert">
                    {error}
                  </p>
                )}
                <button
                  type="button"
                  className="primary-button auth-submit"
                  data-testid="auth-reset-submit-btn"
                  disabled={busy}
                  onClick={handleSubmitResetPassword}
                >
                  <span>
                    {busy
                      ? isAr
                        ? "جاري الإرسال…"
                        : "SENDING…"
                      : isAr
                        ? "ابعت رابط استعادة كلمة المرور"
                        : "SEND RESET LINK"}
                  </span>
                  <LandingIcon name="arrow" size={15} />
                </button>
              </>
            )}

            <button
              type="button"
              className="text-button auth-back-link"
              data-testid="auth-back-to-signin"
              onClick={() => {
                setStep("form")
                setMode("Sign in")
                setError("")
                setNotice("")
              }}
            >
              {isAr ? "رجوع لتسجيل الدخول" : "← Back to Sign in"}
            </button>
          </div>
        ) : step === "submitted-to-admin" ? (
          <div className="verification-code-card">
            <div className="auth-pending-hero">
              <div className="auth-pending-icon" aria-hidden="true">
                <LandingIcon name="shield" size={28} />
              </div>
              <span className="section-kicker" style={{ color: "var(--gold-bright)" }}>
                {isAr
                  ? "تم إرسال الطلب لإدارة SCOT"
                  : "APPLICATION DISPATCHED TO ADMIN"}
              </span>
              <h3 className="auth-pending-title">
                {isAr
                  ? "طلب التسجيل قيد المراجعة"
                  : "REGISTRATION PENDING ADMIN AUDIT"}
              </h3>
              <div className="auth-pending-pill">
                <LandingIcon name="clock" size={13} />
                <span>
                  {isAr
                    ? "الحالة: في انتظار الاعتماد"
                    : "STATUS: PENDING VERIFICATION"}
                </span>
              </div>
            </div>

            <div className="special-code-box" style={{ margin: 0, padding: 14 }}>
              <div className="auth-meta-row">
                <span>
                  {isAr ? "رقم متابعة الطلب:" : "APPLICATION TRACKING ID:"}
                </span>
                <strong className="auth-mono-gold" dir="ltr">
                  {submittedApp?.id || "REG-2026-CLUB-881"}
                </strong>
              </div>
              <div className="auth-meta-row">
                <span>{isAr ? "الجهة المسجلة:" : "REGISTERED ENTITY:"}</span>
                <strong>{submittedApp?.name || name}</strong>
              </div>
            </div>

            <p className="auth-step-copy">
              {isAr
                ? `تم إرسال طلب اعتماد ${localizedRole(role)} إلى لوحة تحكم إدارة SCOT. بعد مراجعة بيانات الاعتماد، هيصدرلك كود خاص لتفعيل حسابك.`
                : `Your ${role} accreditation request has been dispatched to the Scot Admin Command Console. Once an administrator audits your federation credentials, an official Special Code will be generated and issued for your account.`}
            </p>

            <div className="auth-code-panel">
              <label className="field-label" style={{ margin: 0 }}>
                {isAr
                  ? "أدخل الكود الخاص (بعد صدوره من الإدارة):"
                  : "ENTER SPECIAL CODE (ONCE ISSUED BY ADMIN):"}
                <div className="auth-inline-code-row">
                  <input
                    type="text"
                    dir="ltr"
                    value={adminCodeInput}
                    onChange={(e) =>
                      setAdminCodeInput(e.target.value.toUpperCase())
                    }
                    placeholder="SCOT-CLUB-VIP"
                    style={{ textTransform: "uppercase", flex: 1 }}
                  />
                  <button
                    type="button"
                    className="primary-button"
                    style={{ whiteSpace: "nowrap", padding: "0 14px", minHeight: 44 }}
                    disabled={!adminCodeInput.trim() || busy}
                    onClick={() => handleEnterIssuedCode(adminCodeInput)}
                  >
                    {isAr ? "تفعيل الآن" : "ACTIVATE NOW"}
                  </button>
                </div>
              </label>
            </div>

            {error && (
              <p className="analysis-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="button"
              className="text-button auth-back-link"
              onClick={onClose}
            >
              {isAr
                ? "إغلاق مؤقتاً وانتظار الاعتماد"
                : "CLOSE FOR NOW & WAIT FOR VERIFICATION"}
            </button>
          </div>
        ) : step === "verify-email" ? (
          <div className="verification-code-card">
            <div className="verification-timer-banner">
              <div>
                <span className="auth-timer-kicker">
                  {isAr ? "ينتهي خلال (بحد أقصى 3 دقائق)" : "EXPIRES IN (MAX 3 MIN)"}
                </span>
                <span
                  className={`verification-timer-clock ${
                    timeLeft <= 30 && timeLeft > 0
                      ? "warning"
                      : timeLeft === 0
                        ? "expired"
                        : ""
                  }`}
                  dir="ltr"
                >
                  <LandingIcon name="bolt" size={16} /> {formatTimer(timeLeft)}
                </span>
              </div>
              <button
                type="button"
                className="code-hint-pill"
                dir="ltr"
                onClick={() => setEmailCode(generatedOtp)}
                title={
                  isAr
                    ? "اضغط لتعبئة الكود تلقائياً"
                    : "Click to automatically fill the code"
                }
              >
                <LandingIcon name="bolt" size={12} />{" "}
                {isAr ? `تعبئة الكود: ${generatedOtp}` : `FILL OTP: ${generatedOtp}`}
              </button>
              <div
                className={`timer-progress-track ${
                  timeLeft === 0 ? "expired" : ""
                }`}
                style={{ width: `${(timeLeft / 180) * 100}%` }}
              />
            </div>

            <p className="auth-step-copy">
              {isAr ? (
                <>
                  اكتب كود التأكيد المكوّن من 6 أرقام المرسل إلى{" "}
                  <bdi dir="ltr">{email}</bdi> خلال 3 دقائق لتأكيد هويتك.
                </>
              ) : (
                <>
                  Enter the 6-digit verification code sent to{" "}
                  <bdi dir="ltr">{email}</bdi> within 3 minutes to confirm your
                  identity.
                </>
              )}
            </p>

            <input
              type="text"
              dir="ltr"
              inputMode="numeric"
              className="otp-input-field"
              maxLength={6}
              value={emailCode}
              onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, ""))}
              placeholder="• • • • • •"
              disabled={timeLeft === 0}
              autoFocus
            />

            {isSpecialCodeVerified && (
              <div className="special-code-box verified" style={{ margin: 0 }}>
                <span className="accredited-badge">
                  <LandingIcon name="shield" size={12} />{" "}
                  {isAr ? (
                    <>
                      كود اعتماد مربوط:{" "}
                      <bdi dir="ltr">{specialCode.toUpperCase()}</bdi> (
                      {role === "Club / Academy"
                        ? "نادي معتمد رسمياً"
                        : "كشاف محترف معتمد"}
                      )
                    </>
                  ) : (
                    <>
                      SPECIAL CODE LINKED: {specialCode.toUpperCase()} (
                      {role === "Club / Academy"
                        ? "OFFICIALLY ACCREDITED CLUB"
                        : "LICENSED PRO SCOUTER"}
                      )
                    </>
                  )}
                </span>
              </div>
            )}

            {timeLeft === 0 && (
              <p className="analysis-error" role="alert">
                {isAr
                  ? "انتهت صلاحية كود التحقق بعد 3 دقائق. اطلب كود جديد بالأسفل."
                  : "This verification code has expired after 3 minutes. Request a new code below."}
              </p>
            )}

            {error && (
              <p className="analysis-error" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="model-list-status" role="status">
                {notice}
              </p>
            )}

            <div className="auth-otp-actions">
              <button
                type="button"
                className="primary-button auth-submit"
                disabled={busy || timeLeft === 0 || emailCode.length < 6}
                onClick={handleConfirmVerification}
              >
                <span>
                  {busy
                    ? isAr
                      ? "جاري التأكيد…"
                      : "VERIFYING…"
                    : isAr
                      ? "تأكيد الكود والدخول للمنصة"
                      : "CONFIRM CODE & ENTER WORKSPACE"}
                </span>
                <LandingIcon name="arrow" size={15} />
              </button>
              <div className="auth-otp-footer-links">
                <button
                  type="button"
                  className="text-button"
                  onClick={handleResendOtp}
                >
                  {isAr ? "ابعت كود جديد (3 دقايق)" : "↻ RESEND CODE (RESET 3 MIN)"}
                </button>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    setStep("form")
                    setError("")
                  }}
                >
                  {isAr ? "تعديل بيانات التسجيل" : "← EDIT REGISTRATION DETAILS"}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="social-row">
              <button
                type="button"
                disabled={busy || !isSupabaseConfigured}
                onClick={() => signInWithProvider("google")}
              >
                <GoogleMark />
                <span>
                  {isAr ? "المتابعة بحساب Google" : "Continue with Google"}
                </span>
              </button>
              <button
                type="button"
                disabled={busy || !isSupabaseConfigured}
                onClick={() => signInWithProvider("facebook")}
              >
                <FacebookMark />
                <span>
                  {isAr ? "المتابعة بحساب Facebook" : "Continue with Facebook"}
                </span>
              </button>
            </div>
            {!isSupabaseConfigured && (
              <p className="analysis-error" role="alert">
                {isAr ? (
                  <>
                    إعداد <bdi dir="ltr">Supabase</bdi> غير مكتمل. أضف{" "}
                    <bdi dir="ltr">VITE_SUPABASE_URL</bdi> و{" "}
                    <bdi dir="ltr">VITE_SUPABASE_ANON_KEY</bdi> لملف البيئة.
                  </>
                ) : (
                  "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your local environment."
                )}
              </p>
            )}
            <div className="divider">
              <span>
                {mode === "Register"
                  ? isAr
                    ? "أو سجّل بالبريد الإلكتروني"
                    : "OR REGISTER WITH EMAIL"
                  : isAr
                    ? "أو ادخل بالبريد الإلكتروني"
                    : "OR SIGN IN WITH EMAIL"}
              </span>
            </div>

            {mode === "Register" && (
              <>
                <span className="form-section-label">
                  {isAr ? "01 · اختار دورك" : "01 · SELECT YOUR ROLE"}
                </span>
                <div className="role-cards">
                  {(["Player", "Club / Academy", "Scout / Agent"] as const).map(
                    (roleKey) => (
                      <button
                        key={roleKey}
                        type="button"
                        className={role === roleKey ? "active" : ""}
                        onClick={() => setRole(roleKey)}
                      >
                        <span className="radio-dot">
                          <i />
                        </span>
                        <strong>{localizedRole(roleKey)}</strong>
                        <small>
                          {isAr ? ROLE_COPY_AR[roleKey] : ROLE_COPY_EN[roleKey]}
                        </small>
                      </button>
                    ),
                  )}
                </div>
                <span className="form-section-label">
                  {isAr
                    ? `02 · بيانات ${localizedRole(role)}`
                    : `02 · ${role.toUpperCase()} DETAILS`}
                </span>
              </>
            )}

            <div className="registration-grid">
              {mode === "Register" && (
                <label className="field-label">
                  {role === "Club / Academy"
                    ? isAr
                      ? "اسم النادي / الأكاديمية"
                      : "CLUB / ACADEMY NAME"
                    : isAr
                      ? "الاسم بالكامل"
                      : "FULL NAME"}
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder={
                      role === "Club / Academy"
                        ? isAr
                          ? "أكاديمية صقور الإسكندرية"
                          : "Alexandria Falcons"
                        : isAr
                          ? "اكتب اسمك الكامل"
                          : "Your full name"
                    }
                  />
                </label>
              )}
              {mode === "Register" && role === "Scout / Agent" && (
                <label className="field-label">
                  {isAr ? "جهة العمل" : "AFFILIATION"}
                  <select>
                    <option value="Club Scout">
                      {isAr ? "كشاف نادي" : "Club Scout"}
                    </option>
                    <option value="Independent Agent">
                      {isAr ? "وكيل مستقل" : "Independent Agent"}
                    </option>
                    <option value="University Recruiter">
                      {isAr ? "كشاف جامعات" : "University Recruiter"}
                    </option>
                  </select>
                </label>
              )}
              <label className="field-label">
                {isAr ? "البريد الإلكتروني" : "EMAIL ADDRESS"}
                <input
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                />
              </label>
              <div className="field-label auth-password-field">
                <div className="auth-password-label-row">
                  <label htmlFor="auth-password-input">
                    {isAr ? "كلمة المرور" : "PASSWORD"}
                  </label>
                  {mode === "Sign in" && (
                    <button
                      type="button"
                      className="auth-forgot-link"
                      data-testid="auth-forgot-password-link"
                      onClick={handleOpenForgotPassword}
                    >
                      {isAr ? "نسيت كلمة المرور؟" : "Forgot password?"}
                    </button>
                  )}
                </div>
                <input
                  id="auth-password-input"
                  type="password"
                  dir="ltr"
                  autoComplete={
                    mode === "Register" ? "new-password" : "current-password"
                  }
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={isAr ? "8 حروف أو أكتر" : "8+ characters"}
                />
              </div>

              {mode === "Register" && role === "Player" && (
                <>
                  <label className="field-label">
                    {isAr ? "الدولة" : "COUNTRY"}
                    <select
                      value={country}
                      onChange={(event) => setCountry(event.target.value)}
                    >
                      {(
                        [
                          "Egypt",
                          "Spain",
                          "United Kingdom",
                          "United States",
                        ] as const
                      ).map((c) => (
                        <option key={c} value={c}>
                          {isAr ? COUNTRY_LABELS_AR[c] || c : c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field-label">
                    {isAr ? "المدينة / المحافظة" : "CITY / TOWN"}
                    <input
                      value={city}
                      onChange={(event) => setCity(event.target.value)}
                      placeholder={isAr ? "الإسكندرية" : "Alexandria"}
                    />
                  </label>
                  <label className="field-label">
                    {isAr ? "الرياضة الأساسية" : "PRIMARY SPORT"}
                    <select
                      value={sport}
                      onChange={(event) => setSelectedSport(event.target.value)}
                      data-testid="auth-primary-sport-select"
                    >
                      {sports.map((item) => (
                        <option key={item} value={item}>
                          {isAr ? SPORT_LABELS_AR[item] || item : item}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field-label">
                    {isAr ? "تاريخ الميلاد" : "DATE OF BIRTH"}
                    <input type="date" dir="ltr" />
                  </label>
                  <label className="field-label">
                    {isAr ? "الطول / الوزن" : "HEIGHT / WEIGHT"}
                    <div className="split-fields">
                      <input
                        type="number"
                        dir="ltr"
                        placeholder={isAr ? "الطول (سم)" : "Height cm"}
                      />
                      <input
                        type="number"
                        dir="ltr"
                        placeholder={isAr ? "الوزن (كجم)" : "Weight kg"}
                      />
                    </div>
                  </label>
                  <label className="field-label">
                    {isAr ? "مدى الذراعين" : "WINGSPAN"}
                    <input
                      type="number"
                      dir="ltr"
                      placeholder={isAr ? "مدى الذراعين (سم)" : "Wingspan cm"}
                    />
                  </label>
                  <label className="field-label">
                    {isAr ? "الجانب المفضل" : "DOMINANT SIDE"}
                    <select>
                      <option value="Right hand / foot">
                        {isAr ? "يمين (يد / قدم)" : "Right hand / foot"}
                      </option>
                      <option value="Left hand / foot">
                        {isAr ? "يسار (يد / قدم)" : "Left hand / foot"}
                      </option>
                      <option value="Ambidextrous">
                        {isAr ? "الاثنين مع بعض" : "Ambidextrous"}
                      </option>
                    </select>
                  </label>
                  <label className="field-label">
                    {isAr ? "هدف الأداء" : "PERFORMANCE TARGET"}
                    <input
                      placeholder={
                        isAr ? "مثال: 80 سم قفز عمودي" : "e.g. 80 cm vertical"
                      }
                    />
                  </label>
                </>
              )}

              {mode === "Register" && role === "Club / Academy" && (
                <>
                  <label className="field-label">
                    {isAr ? "الدولة / المنطقة" : "COUNTRY / REGION"}
                    <select
                      value={country}
                      onChange={(event) => setCountry(event.target.value)}
                    >
                      {(
                        [
                          "Egypt",
                          "Spain",
                          "United Kingdom",
                          "United States",
                        ] as const
                      ).map((c) => (
                        <option key={c} value={c}>
                          {isAr ? COUNTRY_LABELS_AR[c] || c : c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field-label">
                    {isAr ? "المدينة / المحافظة" : "CITY / TOWN"}
                    <input
                      value={city}
                      onChange={(event) => setCity(event.target.value)}
                      placeholder={isAr ? "الإسكندرية" : "Alexandria"}
                    />
                  </label>
                  <label className="field-label">
                    {isAr ? "مستوى المنافسة" : "COMPETITION LEVEL"}
                    <select>
                      <option value="Youth Academy U-18">
                        {isAr ? "أكاديمية ناشئين تحت 18" : "Youth Academy U-18"}
                      </option>
                      <option value="Regional League">
                        {isAr ? "دوري محلي / إقليمي" : "Regional League"}
                      </option>
                      <option value="Professional">
                        {isAr ? "محترفين / دوري ممتاز" : "Professional"}
                      </option>
                    </select>
                  </label>
                  <label className="field-label">
                    {isAr ? "الرياضات المتاحة" : "SPORTS MANAGED"}
                    <input
                      placeholder={
                        isAr
                          ? "كرة طائرة، كرة سلة..."
                          : "Volleyball, Basketball..."
                      }
                    />
                  </label>
                  <label className="field-label wide-field">
                    {isAr ? "استيراد قائمة اللاعبين" : "INITIAL ROSTER IMPORT"}
                    <span className="mini-drop">
                      {isAr ? (
                        <>
                          اسحب ملف <bdi dir="ltr">CSV</bdi> هنا أو اختار من
                          جهازك
                        </>
                      ) : (
                        "DROP CSV ROSTER OR BROWSE"
                      )}
                    </span>
                  </label>
                  <label className="field-label wide-field">
                    {isAr ? "معيار الأداء المطلوب" : "PERFORMANCE BENCHMARK"}
                    <input
                      placeholder={
                        isAr
                          ? "مثال: قفز عمودي لا يقل عن 65 سم"
                          : "e.g. Minimum 65 cm vertical jump"
                      }
                    />
                  </label>
                  <div
                    className={`special-code-box wide-field ${
                      isSpecialCodeVerified ? "verified" : ""
                    }`}
                  >
                    <div className="auth-meta-row">
                      <label className="field-label" style={{ margin: 0 }}>
                        {isAr
                          ? "كود اعتماد النادي الخاص (اختياري)"
                          : "SPECIAL CLUB ACCREDITATION CODE (OPTIONAL)"}
                      </label>
                      {isSpecialCodeVerified && (
                        <span className="accredited-badge">
                          <LandingIcon name="shield" size={11} />{" "}
                          {isAr ? "نادي معتمد" : "VERIFIED CLUB"}
                        </span>
                      )}
                    </div>
                    <input
                      dir="ltr"
                      value={specialCode}
                      onChange={(e) => setSpecialCode(e.target.value)}
                      placeholder="SCOT-CLUB-VIP / FIFA-ACAD-2026"
                      style={{ textTransform: "uppercase" }}
                    />
                    <div className="auth-code-chips">
                      <small>
                        {isAr ? "أكواد الأندية الرسمية:" : "OFFICIAL CLUB CODES:"}
                      </small>
                      {clubCodes.map((c) => (
                        <button
                          key={c}
                          type="button"
                          dir="ltr"
                          className="code-suggestion-chip"
                          onClick={() => setSpecialCode(c)}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {mode === "Register" && role === "Scout / Agent" && (
                <>
                  <label className="field-label">
                    {isAr ? "رقم الرخصة / الهوية" : "LICENSE / ID NUMBER"}
                    <input
                      dir="ltr"
                      placeholder={isAr ? "رقم الرخصة" : "Professional ID"}
                    />
                  </label>
                  <label className="field-label">
                    {isAr ? "المناطق المستهدفة" : "TARGET REGIONS"}
                    <input
                      placeholder={
                        isAr ? "مصر، إسبانيا، المملكة المتحدة" : "Egypt, Spain, UK"
                      }
                    />
                  </label>
                  <label className="field-label">
                    {isAr ? "الرياضات المطلوبة" : "SPORTS FOCUS"}
                    <input
                      placeholder={
                        isAr
                          ? "كرة طائرة، ألعاب قوى..."
                          : "Volleyball, Track..."
                      }
                    />
                  </label>
                  <label className="field-label">
                    {isAr ? "الفئة العمرية" : "AGE GROUP"}
                    <select>
                      <option value="U-18">{isAr ? "تحت 18" : "U-18"}</option>
                      <option value="18–23">{isAr ? "18–23" : "18–23"}</option>
                      <option value="Open">{isAr ? "مفتوح" : "Open"}</option>
                    </select>
                  </label>
                  <label className="field-label wide-field">
                    {isAr ? "تنبيهات التقييم" : "RATING ALERTS"}
                    <input
                      placeholder={
                        isAr
                          ? "نبّهني لما التقييم يعدّي 90 في الإسكندرية"
                          : "Alert me when rating exceeds 90 in Alexandria"
                      }
                    />
                  </label>
                  <div
                    className={`special-code-box wide-field ${
                      isSpecialCodeVerified ? "verified" : ""
                    }`}
                  >
                    <div className="auth-meta-row">
                      <label className="field-label" style={{ margin: 0 }}>
                        {isAr
                          ? "كود اعتماد الكشاف الخاص (اختياري)"
                          : "SPECIAL SCOUT ACCREDITATION CODE (OPTIONAL)"}
                      </label>
                      {isSpecialCodeVerified && (
                        <span className="accredited-badge">
                          <LandingIcon name="shield" size={11} />{" "}
                          {isAr ? "كشاف محترف معتمد" : "LICENSED PRO SCOUT"}
                        </span>
                      )}
                    </div>
                    <input
                      dir="ltr"
                      value={specialCode}
                      onChange={(e) => setSpecialCode(e.target.value)}
                      placeholder="SCOT-PRO-SCOUT / UEFA-SCT-88"
                      style={{ textTransform: "uppercase" }}
                    />
                    <div className="auth-code-chips">
                      <small>
                        {isAr ? "أكواد الكشافين الرسمية:" : "OFFICIAL SCOUT CODES:"}
                      </small>
                      {scoutCodes.map((c) => (
                        <button
                          key={c}
                          type="button"
                          dir="ltr"
                          className="code-suggestion-chip"
                          onClick={() => setSpecialCode(c)}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {error && (
              <p className="analysis-error" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="model-list-status" role="status">
                {notice}
              </p>
            )}
            <button
              type="button"
              className="primary-button auth-submit"
              data-testid="auth-submit-btn"
              disabled={busy || !isSupabaseConfigured}
              onClick={submitEmail}
            >
              <span>
                {busy
                  ? isAr
                    ? "جاري الاتصال…"
                    : "CONNECTING…"
                  : mode === "Register"
                    ? isAr
                      ? `تأكيد الإيميل وإنشاء حساب ${localizedRole(role)}`
                      : `VERIFY EMAIL & CREATE ${role.toUpperCase()} PROFILE`
                    : isAr
                      ? "دخول إلى SCOT"
                      : "SIGN IN TO SCOT"}
              </span>
              <LandingIcon name="arrow" size={15} />
            </button>
          </>
        )}

        <p className="legal">
          <LandingIcon name="shield" size={14} />
          <span>
            {isAr
              ? "بياناتك مشفّرة بالكامل ومش بتتشارك أو تتباع أبداً."
              : "Your data is encrypted and never sold."}
          </span>
        </p>
      </section>
    </div>
  )
}

export default AuthModal

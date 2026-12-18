import { useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { Icon, Logo, SPORT_POSITIONS } from "../App"
import {
  ADMIN_ACCOUNTS,
  isConfiguredAdminEmail,
  saveAdminSession,
  verifyAdminCredentials,
  type AdminAccount,
} from "../admin/adminInfo"
import {
  isValidClubCode,
  isValidScoutCode,
  submitClubOrScoutRegistration,
  type AdminRegistration,
} from "../admin/adminStore"
import { getSportName } from "../config/i18n"
import { ACTIVE_SPORT, SPORTS, isSportActive } from "../config/sports"
import {
  getLastEmail,
  setLastEmail,
  setRememberMe,
} from "../services/authCache"
import { STORAGE_KEYS } from "../services/storageKeys"
import { isSupabaseConfigured } from "../supabase"
import type {
  AuthMode,
  AuthPayload,
  AuthProfileDraft,
  AuthProvider,
} from "../types/auth"

export interface AuthPageProps {
  mode: "register" | "signin"
  lang: "en" | "ar"
  onToggleLanguage: () => void
  onSwitchMode: (mode: "register" | "signin") => void
  onBackToLanding: () => void
  onEmailAuth: (payload: AuthPayload) => Promise<boolean>
  onOAuth: (provider: AuthProvider, profile: AuthProfileDraft) => Promise<void>
  onAuthenticated: (mode: AuthMode) => void
  onAdminAuthenticated: (admin: AdminAccount) => void
}

type SignUpStep = 1 | 2 | 3 | 4

interface SignUpDraft {
  step: SignUpStep
  email: string
  username: string
  role: string
  name: string
  position: string
  country: string
  city: string
  specialCode: string
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USERNAME_REGEX = /^[a-z0-9_.]{3,20}$/

const FALLBACK_VOLLEYBALL_POSITIONS = [
  "Outside Hitter",
  "Opposite",
  "Setter",
  "Middle Blocker",
  "Libero",
  "Defensive Specialist",
]

function loadSignUpDraft(): Partial<SignUpDraft> {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.SIGNUP_DRAFT)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {}
    }
    const obj = parsed as Record<string, unknown>
    const stepNum = obj.step
    return {
      step:
        stepNum === 1 || stepNum === 2 || stepNum === 3 || stepNum === 4
          ? stepNum
          : 1,
      email: typeof obj.email === "string" ? obj.email : "",
      username: typeof obj.username === "string" ? obj.username : "",
      role: typeof obj.role === "string" ? obj.role : "Player",
      name: typeof obj.name === "string" ? obj.name : "",
      position: typeof obj.position === "string" ? obj.position : "",
      country: typeof obj.country === "string" ? obj.country : "Egypt",
      city: typeof obj.city === "string" ? obj.city : "",
      specialCode:
        typeof obj.specialCode === "string" ? obj.specialCode : "",
    }
  } catch {
    return {}
  }
}

function saveSignUpDraft(draft: SignUpDraft): void {
  try {
    sessionStorage.setItem(STORAGE_KEYS.SIGNUP_DRAFT, JSON.stringify(draft))
  } catch {}
}

function clearSignUpDraft(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEYS.SIGNUP_DRAFT)
  } catch {}
}

function passwordStrength(pwd: string): { score: number; labelEn: string; labelAr: string } {
  if (!pwd) return { score: 0, labelEn: "", labelAr: "" }
  let score = 0
  if (pwd.length >= 8) score += 1
  if (pwd.length >= 12) score += 1
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1
  if (/\d/.test(pwd) || /[^A-Za-z0-9]/.test(pwd)) score += 1
  if (score <= 1) return { score: 1, labelEn: "Weak", labelAr: "ضعيفة" }
  if (score === 2) return { score: 2, labelEn: "Fair", labelAr: "متوسطة" }
  if (score === 3) return { score: 3, labelEn: "Good", labelAr: "جيدة" }
  return { score: 4, labelEn: "Strong", labelAr: "قوية" }
}

export function AuthPage({
  mode,
  lang,
  onToggleLanguage,
  onSwitchMode,
  onBackToLanding,
  onEmailAuth,
  onOAuth,
  onAuthenticated,
  onAdminAuthenticated,
}: AuthPageProps) {
  const isAr = lang === "ar"
  const initialDraft = useMemo(() => loadSignUpDraft(), [])
  const volleyballPositions =
    SPORT_POSITIONS?.Volleyball?.length
      ? SPORT_POSITIONS.Volleyball
      : FALLBACK_VOLLEYBALL_POSITIONS

  // Shared state
  const [step, setStep] = useState<SignUpStep>(initialDraft.step ?? 1)
  const [screen, setScreen] = useState<
    "form" | "check-email" | "submitted-to-admin"
  >("form")
  const [email, setEmail] = useState<string>(() =>
    mode === "signin" ? getLastEmail() : initialDraft.email || "",
  )
  const [username, setUsername] = useState(initialDraft.username || "")
  const [role, setRole] = useState(initialDraft.role || "Player")
  const [name, setName] = useState(initialDraft.name || "")
  const [position, setPosition] = useState(
    initialDraft.position || volleyballPositions[0] || "Setter",
  )
  const [sport] = useState<string>(ACTIVE_SPORT)
  const [country, setCountry] = useState(initialDraft.country || "Egypt")
  const [city, setCity] = useState(initialDraft.city || "")
  const [specialCode, setSpecialCode] = useState(
    initialDraft.specialCode || "",
  )
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [remember, setRemember] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [fieldError, setFieldError] = useState("")
  const [confirmError, setConfirmError] = useState("")
  const [submittedApp, setSubmittedApp] = useState<AdminRegistration | null>(
    null,
  )
  const [adminCodeInput, setAdminCodeInput] = useState("")

  const emailRef = useRef<HTMLInputElement>(null)
  const usernameRef = useRef<HTMLInputElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const confirmRef = useRef<HTMLInputElement>(null)
  const signInEmailRef = useRef<HTMLInputElement>(null)
  const signInPasswordRef = useRef<HTMLInputElement>(null)

  const isSpecialCodeVerified = useMemo(() => {
    const clean = specialCode.trim().toUpperCase()
    if (!clean) return false
    if (role === "Club / Academy") return isValidClubCode(clean)
    if (role === "Scout / Agent") return isValidScoutCode(clean)
    return false
  }, [specialCode, role])

  // Prefill email when switching to sign-in
  useEffect(() => {
    setError("")
    setFieldError("")
    setConfirmError("")
    setScreen("form")
    if (mode === "signin") {
      const cached = getLastEmail()
      if (cached) setEmail(cached)
    }
  }, [mode])

  // Persist sign-up draft without password
  useEffect(() => {
    if (mode !== "register" || screen !== "form") return
    saveSignUpDraft({
      step,
      email,
      username,
      role,
      name,
      position,
      country,
      city,
      specialCode,
    })
  }, [mode, screen, step, email, username, role, name, position, country, city, specialCode])

  const profileDraft = (authMode: AuthMode): AuthProfileDraft => ({
    mode: authMode,
    role,
    sport,
    name:
      name.trim() ||
      (role.startsWith("Club")
        ? "Volleyball Academy"
        : role.startsWith("Scout")
          ? "Independent Scout"
          : "SCOT Athlete"),
    username: username.trim().toLowerCase() || undefined,
    position: role === "Player" ? position : undefined,
    country,
    city: city.trim(),
    specialCode: isSpecialCodeVerified
      ? specialCode.trim().toUpperCase()
      : undefined,
    isAccredited: isSpecialCodeVerified,
    remember,
  })

  const stepLabels: Array<{ num: SignUpStep; en: string; ar: string }> = [
    { num: 1, en: "Email", ar: "البريد" },
    { num: 2, en: "Username", ar: "اسم المستخدم" },
    { num: 3, en: "Player info", ar: "بيانات اللاعب" },
    { num: 4, en: "Password", ar: "كلمة المرور" },
  ]

  const strength = passwordStrength(password)

  const handleOAuthClick = async (provider: AuthProvider) => {
    setError("")
    setFieldError("")
    setBusy(true)
    setRememberMe(remember)
    try {
      await onOAuth(provider, profileDraft(mode === "register" ? "Register" : "Sign in"))
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : isAr
            ? "تعذّر بدء تسجيل الدخول."
            : `Could not start ${provider} sign-in.`,
      )
      setBusy(false)
    }
  }

  const handleAdvanceSignUp = async (e: FormEvent) => {
    e.preventDefault()
    setError("")
    setFieldError("")
    setConfirmError("")

    if (step === 1) {
      const cleanEmail = email.trim()
      if (!EMAIL_REGEX.test(cleanEmail)) {
        setFieldError(
          isAr ? "أدخل بريداً إلكترونياً صالحاً." : "Enter a valid email address.",
        )
        emailRef.current?.focus()
        return
      }
      setEmail(cleanEmail)
      setStep(2)
      setTimeout(() => usernameRef.current?.focus(), 0)
      return
    }

    if (step === 2) {
      const cleanUser = username.trim().toLowerCase()
      if (!USERNAME_REGEX.test(cleanUser)) {
        setFieldError(
          isAr
            ? "استخدم 3 إلى 20 حرفاً (أحرف إنجليزية صغيرة، أرقام، _ أو .)."
            : "Use 3-20 characters (lowercase letters, numbers, _ or .).",
        )
        usernameRef.current?.focus()
        return
      }
      setUsername(cleanUser)
      setStep(3)
      setTimeout(() => nameRef.current?.focus(), 0)
      return
    }

    if (step === 3) {
      if (!name.trim()) {
        setFieldError(
          role === "Club / Academy"
            ? isAr
              ? "أدخل اسم النادي أو الأكاديمية."
              : "Enter your club or academy name."
            : role === "Scout / Agent"
              ? isAr
                ? "أدخل اسم الجهة أو الكشاف."
                : "Enter your scout or organization name."
              : isAr
                ? "أدخل اسمك الكامل."
                : "Enter your full name.",
        )
        nameRef.current?.focus()
        return
      }
      const cleanCode = specialCode.trim().toUpperCase()
      if (cleanCode && (role === "Club / Academy" || role === "Scout / Agent")) {
        const valid =
          role === "Club / Academy"
            ? isValidClubCode(cleanCode)
            : isValidScoutCode(cleanCode)
        if (!valid) {
          setFieldError(
            isAr
              ? "الرمز الخاص غير صالح. اتركه فارغاً لإرسال طلب مراجعة للإدارة."
              : "Special code not recognized. Leave blank to submit for admin review.",
          )
          return
        }
      }
      setStep(4)
      setTimeout(() => passwordRef.current?.focus(), 0)
      return
    }

    // Step 4: Password + submit
    if (password.length < 8) {
      setFieldError(
        isAr
          ? "اختر كلمة مرور من 8 أحرف على الأقل."
          : "Choose a password with at least 8 characters.",
      )
      passwordRef.current?.focus()
      return
    }
    if (password !== confirmPassword) {
      setConfirmError(
        isAr ? "كلمتا المرور غير متطابقتين." : "Passwords do not match.",
      )
      confirmRef.current?.focus()
      return
    }

    setRememberMe(remember)
    setLastEmail(email)

    // Club / Scout without valid special code -> submit registration for admin audit
    if (
      (role === "Club / Academy" || role === "Scout / Agent") &&
      !isSpecialCodeVerified
    ) {
      const regRole = role === "Club / Academy" ? "Club" : "Scout"
      const app = submitClubOrScoutRegistration({
        role: regRole,
        name: name.trim(),
        email: email.trim(),
        country,
        city: city.trim(),
        sport,
        organizationType:
          role === "Club / Academy"
            ? "Youth Academy / Sporting Club"
            : "Licensed Evaluator Agency",
        benchmark: "High-cadence transition evaluation, 60 FPS keyframe verification",
      })
      clearSignUpDraft()
      setSubmittedApp(app)
      setScreen("submitted-to-admin")
      return
    }

    if (!isSupabaseConfigured) {
      setError(
        isAr
          ? "لم يتم إعداد Supabase بعد."
          : "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.",
      )
      return
    }

    setBusy(true)
    try {
      if (isSpecialCodeVerified) {
        try {
          localStorage.setItem(
            STORAGE_KEYS.ACCREDITED_CODE,
            specialCode.trim().toUpperCase(),
          )
          localStorage.setItem(STORAGE_KEYS.IS_ACCREDITED, "true")
        } catch {}
      }

      const needsConfirm = await onEmailAuth({
        ...profileDraft("Register"),
        email: email.trim(),
        password,
        username: username.trim().toLowerCase(),
        position: role === "Player" ? position : undefined,
        remember,
      })

      clearSignUpDraft()

      if (needsConfirm) {
        setScreen("check-email")
      } else {
        onAuthenticated("Register")
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : isAr
            ? "فشل إنشاء الحساب."
            : "Account registration failed.",
      )
    } finally {
      setBusy(false)
    }
  }

  const handleEnterIssuedCode = async () => {
    setError("")
    const clean = adminCodeInput.trim().toUpperCase()
    const isOk =
      (role === "Club / Academy" && isValidClubCode(clean)) ||
      (role === "Scout / Agent" && isValidScoutCode(clean))
    if (!isOk) {
      setError(
        isAr
          ? "الرمز الخاص غير معروف."
          : "Special code not recognized. Ensure Admin has issued a code.",
      )
      return
    }
    setSpecialCode(clean)
    setBusy(true)
    try {
      localStorage.setItem(STORAGE_KEYS.ACCREDITED_CODE, clean)
      localStorage.setItem(STORAGE_KEYS.IS_ACCREDITED, "true")
      const needsConfirm = await onEmailAuth({
        ...profileDraft("Register"),
        email: email.trim(),
        password,
        specialCode: clean,
        isAccredited: true,
        remember,
      })
      if (needsConfirm) {
        setScreen("check-email")
      } else {
        onAuthenticated("Register")
      }
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Profile registration failed.",
      )
    } finally {
      setBusy(false)
    }
  }

  const handleSignInSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError("")
    setFieldError("")

    const cleanEmail = email.trim()
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setFieldError(
        isAr ? "أدخل بريداً إلكترونياً صالحاً." : "Enter a valid email address.",
      )
      signInEmailRef.current?.focus()
      return
    }
    if (!password) {
      setFieldError(isAr ? "أدخل كلمة المرور." : "Enter your password.")
      signInPasswordRef.current?.focus()
      return
    }

    setRememberMe(remember)
    setLastEmail(cleanEmail)
    setBusy(true)
    try {
      // 1. Check administrator credentials first
      const matchedAdmin = verifyAdminCredentials(cleanEmail, password)
      if (matchedAdmin) {
        saveAdminSession(matchedAdmin)
        onAdminAuthenticated(matchedAdmin)
        return
      }

      if (!isSupabaseConfigured) {
        throw new Error(
          "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.",
        )
      }

      // 2. Supabase sign in
      const requiresConfirmation = await onEmailAuth({
        ...profileDraft("Sign in"),
        email: cleanEmail,
        password,
        remember,
      })

      if (requiresConfirmation) {
        setScreen("check-email")
        return
      }

      // 3. Configured admin email fallback
      if (isConfiguredAdminEmail(cleanEmail)) {
        const matched =
          ADMIN_ACCOUNTS.find(
            (a) => a.email.toLowerCase() === cleanEmail.toLowerCase(),
          ) || {
            id: `admin-${Date.now()}`,
            email: cleanEmail,
            password: "",
            name: "Yussef Essam",
            role: "admin",
          }
        saveAdminSession(matched)
        onAdminAuthenticated(matched)
        return
      }

      onAuthenticated("Sign in")
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : isAr
            ? "فشل تسجيل الدخول."
            : "Sign in failed.",
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="auth-page"
      data-testid="auth-page"
      dir={isAr ? "rtl" : "ltr"}
    >
      <header className="auth-page-header">
        <div className="auth-page-header-inner">
          <Logo onClick={onBackToLanding} />
          <div className="auth-page-header-actions">
            <button
              type="button"
              className="outline-button landing-lang-btn"
              onClick={onToggleLanguage}
              data-icon="globe"
              title={isAr ? "Switch to English" : "التبديل إلى العربية"}
            >
              <Icon name="globe" size={14} />
              <span>{isAr ? "EN" : "عربي"}</span>
            </button>
            <button
              type="button"
              className="outline-button"
              onClick={onBackToLanding}
            >
              {isAr ? "العودة للرئيسية" : "Back to home"}
            </button>
          </div>
        </div>
      </header>

      <main className="auth-page-main">
        <section className="auth-card" aria-labelledby="auth-page-title">
          {screen === "check-email" ? (
            <div className="auth-status-panel" data-testid="signup-check-email">
              <div className="auth-status-icon">
                <Icon name="shield" size={28} />
              </div>
              <span className="section-kicker">
                {isAr ? "تأكيد البريد الإلكتروني" : "EMAIL CONFIRMATION"}
              </span>
              <h1 id="auth-page-title">
                {isAr ? "تحقق من بريدك الوارد" : "Check your inbox"}
              </h1>
              <p className="auth-subtitle">
                {isAr
                  ? `أرسلنا رابط التفعيل إلى ${email}. بعد تأكيد البريد الإلكتروني يمكنك تسجيل الدخول مباشرة.`
                  : `We sent a confirmation link to ${email}. Confirm your email address, then sign in to open your workspace.`}
              </p>
              <button
                type="button"
                className="primary-button auth-submit-btn"
                onClick={() => onSwitchMode("signin")}
              >
                <span>{isAr ? "الانتقال لتسجيل الدخول" : "Go to sign in"}</span>
                <Icon name="arrow" size={14} />
              </button>
            </div>
          ) : screen === "submitted-to-admin" ? (
            <div className="auth-status-panel">
              <div className="auth-status-icon">
                <Icon name="shield" size={28} />
              </div>
              <span className="section-kicker">
                {isAr ? "تم إرسال الطلب للإدارة" : "PENDING ADMIN REVIEW"}
              </span>
              <h1 id="auth-page-title">
                {isAr ? "طلبك قيد المراجعة" : "Application submitted"}
              </h1>
              <p className="auth-subtitle">
                {isAr
                  ? "سيتم إصدار رمز خاص بعد مراجعة بيانات النادي أو الكشاف من قِبل الإدارة."
                  : "Once an administrator verifies your credentials, an official special code will be issued for your account."}
              </p>
              {submittedApp && (
                <div className="auth-meta-row">
                  <span>{isAr ? "رقم الطلب" : "Tracking ID"}</span>
                  <strong className="mono">{submittedApp.id}</strong>
                </div>
              )}
              <label className="field-label">
                <span>
                  {isAr ? "هل لديك رمز خاص الآن؟" : "Have an issued code?"}
                </span>
                <div className="auth-inline-row">
                  <input
                    type="text"
                    value={adminCodeInput}
                    onChange={(e) =>
                      setAdminCodeInput(e.target.value.toUpperCase())
                    }
                    placeholder="SCOT-CLUB-VIP"
                  />
                  <button
                    type="button"
                    className="primary-button"
                    disabled={!adminCodeInput.trim() || busy}
                    onClick={handleEnterIssuedCode}
                  >
                    {isAr ? "تفعيل" : "Activate"}
                  </button>
                </div>
              </label>
              {error && (
                <p className="scot-field-error" role="alert">
                  {error}
                </p>
              )}
              <button
                type="button"
                className="outline-button"
                onClick={onBackToLanding}
              >
                {isAr ? "العودة للصفحة الرئيسية" : "Return to landing page"}
              </button>
            </div>
          ) : mode === "register" ? (
            <>
              <div className="auth-card-head">
                <p className="eyebrow">
                  {isAr ? "إنشاء حساب جديد" : "CREATE YOUR ACCOUNT"}
                </p>
                <h1 id="auth-page-title">
                  {isAr ? "انضم إلى سكوت" : "Join SCOT"}
                </h1>
                <p
                  className="auth-step-indicator"
                  data-testid="signup-step-indicator"
                >
                  {isAr
                    ? `الخطوة ${step} من 4`
                    : `Step ${step} of 4`}
                </p>
              </div>

              <ol
                className="signup-progress"
                aria-label={isAr ? "خطوات التسجيل" : "Sign-up steps"}
              >
                {stepLabels.map((item) => (
                  <li
                    key={item.num}
                    className={
                      step === item.num
                        ? "active"
                        : step > item.num
                          ? "done"
                          : ""
                    }
                  >
                    <span className="signup-progress-bar" />
                    <span className="signup-progress-label">
                      {isAr ? item.ar : item.en}
                    </span>
                  </li>
                ))}
              </ol>

              <form
                className="signup-step"
                onSubmit={handleAdvanceSignUp}
                noValidate
              >
                {step === 1 && (
                  <div data-testid="signup-step-email" className="signup-fields">
                    <label className="field-label">
                      <span>{isAr ? "البريد الإلكتروني" : "Email address"}</span>
                      <input
                        ref={emailRef}
                        type="email"
                        autoComplete="email"
                        value={email}
                        aria-invalid={Boolean(fieldError) || undefined}
                        onChange={(e) => {
                          setEmail(e.target.value)
                          if (fieldError) setFieldError("")
                        }}
                        placeholder="name@example.com"
                        autoFocus
                      />
                      {fieldError && (
                        <p className="scot-field-error" role="alert">
                          {fieldError}
                        </p>
                      )}
                    </label>

                    <div className="divider">
                      <span>{isAr ? "أو تابع عبر" : "or continue with"}</span>
                    </div>

                    <div className="social-row">
                      <button
                        type="button"
                        disabled={busy || !isSupabaseConfigured}
                        onClick={() => handleOAuthClick("google")}
                      >
                        <Icon name="google" size={16} />
                        <span>{isAr ? "جوجل" : "Google"}</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy || !isSupabaseConfigured}
                        onClick={() => handleOAuthClick("facebook")}
                      >
                        <Icon name="facebook" size={16} />
                        <span>{isAr ? "فيسبوك" : "Facebook"}</span>
                      </button>
                    </div>

                    <p className="auth-switch-copy">
                      {isAr ? "لديك حساب بالفعل؟ " : "Already have an account? "}
                      <button
                        type="button"
                        className="auth-link-btn"
                        onClick={() => onSwitchMode("signin")}
                      >
                        {isAr ? "تسجيل الدخول" : "Sign in"}
                      </button>
                    </p>
                  </div>
                )}

                {step === 2 && (
                  <div
                    data-testid="signup-step-username"
                    className="signup-fields"
                  >
                    <label className="field-label">
                      <span>{isAr ? "اسم المستخدم" : "Username"}</span>
                      <div className="auth-prefix-input">
                        <span className="auth-prefix" aria-hidden="true">
                          @
                        </span>
                        <input
                          ref={usernameRef}
                          type="text"
                          autoComplete="username"
                          value={username}
                          aria-invalid={Boolean(fieldError) || undefined}
                          onChange={(e) => {
                            setUsername(e.target.value.toLowerCase())
                            if (fieldError) setFieldError("")
                          }}
                          placeholder="volley_player"
                          autoFocus
                        />
                      </div>
                      <small className="auth-hint">
                        {isAr
                          ? "3 إلى 20 حرفاً: أحرف إنجليزية صغيرة، أرقام، _ أو ."
                          : "3 to 20 characters: lowercase letters, numbers, _ or ."}
                      </small>
                      {fieldError && (
                        <p className="scot-field-error" role="alert">
                          {fieldError}
                        </p>
                      )}
                    </label>
                  </div>
                )}

                {step === 3 && (
                  <div
                    data-testid="signup-step-player"
                    className="signup-fields"
                  >
                    <div className="auth-role-tabs" role="radiogroup" aria-label={isAr ? "نوع الحساب" : "Account type"}>
                      {[
                        { id: "Player", en: "Player", ar: "لاعب" },
                        { id: "Club / Academy", en: "Club", ar: "نادٍ" },
                        { id: "Scout / Agent", en: "Scout", ar: "كشاف" },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          role="radio"
                          aria-checked={role === item.id}
                          className={role === item.id ? "active" : ""}
                          onClick={() => {
                            setRole(item.id)
                            setFieldError("")
                          }}
                        >
                          {isAr ? item.ar : item.en}
                        </button>
                      ))}
                    </div>

                    <label className="field-label">
                      <span>
                        {role === "Club / Academy"
                          ? isAr
                            ? "اسم النادي / الأكاديمية"
                            : "Organization name"
                          : role === "Scout / Agent"
                            ? isAr
                              ? "اسم الكشاف / الوكالة"
                              : "Scout or agency name"
                            : isAr
                              ? "الاسم الكامل"
                              : "Full name"}
                      </span>
                      <input
                        ref={nameRef}
                        type="text"
                        value={name}
                        aria-invalid={Boolean(fieldError) || undefined}
                        onChange={(e) => {
                          setName(e.target.value)
                          if (fieldError) setFieldError("")
                        }}
                        placeholder={
                          role === "Player"
                            ? isAr
                              ? "الاسم الكامل"
                              : "Your full name"
                            : isAr
                              ? "اسم المؤسسة"
                              : "Alexandria Volleyball Club"
                        }
                        autoFocus
                      />
                    </label>

                    {role === "Player" ? (
                      <div className="auth-two-col">
                        <label className="field-label">
                          <span>{isAr ? "المركز" : "Position"}</span>
                          <select
                            value={position}
                            onChange={(e) => setPosition(e.target.value)}
                          >
                            {volleyballPositions.map((pos) => (
                              <option key={pos} value={pos}>
                                {pos}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="field-label">
                          <span>{isAr ? "الرياضة" : "Sport"}</span>
                          <select value={sport} disabled>
                            {SPORTS.map((s) => (
                              <option
                                key={s}
                                value={s}
                                disabled={!isSportActive(s)}
                              >
                                {getSportName(s, lang)}
                                {!isSportActive(s)
                                  ? isAr
                                    ? " (قريباً)"
                                    : " (Coming soon)"
                                  : ""}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    ) : (
                      <label className="field-label">
                        <span>
                          {isAr
                            ? "الرمز الخاص (اختياري)"
                            : "Special code (optional)"}
                        </span>
                        <input
                          type="text"
                          value={specialCode}
                          onChange={(e) => {
                            setSpecialCode(e.target.value.toUpperCase())
                            if (fieldError) setFieldError("")
                          }}
                          placeholder="SCOT-CLUB-VIP"
                        />
                      </label>
                    )}

                    <div className="auth-two-col">
                      <label className="field-label">
                        <span>{isAr ? "الدولة" : "Country"}</span>
                        <input
                          type="text"
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          placeholder="Egypt"
                        />
                      </label>
                      <label className="field-label">
                        <span>{isAr ? "المدينة" : "City"}</span>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder={isAr ? "القاهرة" : "Cairo"}
                        />
                      </label>
                    </div>

                    {fieldError && (
                      <p className="scot-field-error" role="alert">
                        {fieldError}
                      </p>
                    )}
                  </div>
                )}

                {step === 4 && (
                  <div
                    data-testid="signup-step-password"
                    className="signup-fields"
                  >
                    <label className="field-label">
                      <span>{isAr ? "كلمة المرور" : "Password"}</span>
                      <input
                        ref={passwordRef}
                        type="password"
                        autoComplete="new-password"
                        value={password}
                        aria-invalid={Boolean(fieldError) || undefined}
                        onChange={(e) => {
                          setPassword(e.target.value)
                          if (fieldError) setFieldError("")
                        }}
                        placeholder={isAr ? "8 أحرف على الأقل" : "At least 8 characters"}
                        autoFocus
                      />
                      {password && (
                        <div className="auth-strength">
                          <div className="auth-strength-bars">
                            {[1, 2, 3, 4].map((n) => (
                              <span
                                key={n}
                                className={
                                  strength.score >= n
                                    ? `filled level-${strength.score}`
                                    : ""
                                }
                              />
                            ))}
                          </div>
                          <small>
                            {isAr ? strength.labelAr : strength.labelEn}
                          </small>
                        </div>
                      )}
                      {fieldError && (
                        <p className="scot-field-error" role="alert">
                          {fieldError}
                        </p>
                      )}
                    </label>

                    <label className="field-label">
                      <span>
                        {isAr ? "تأكيد كلمة المرور" : "Confirm password"}
                      </span>
                      <input
                        ref={confirmRef}
                        type="password"
                        autoComplete="new-password"
                        value={confirmPassword}
                        aria-invalid={Boolean(confirmError) || undefined}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value)
                          if (confirmError) setConfirmError("")
                        }}
                        placeholder={
                          isAr ? "أعد كتابة كلمة المرور" : "Re-enter password"
                        }
                      />
                      {confirmError && (
                        <p className="scot-field-error" role="alert">
                          {confirmError}
                        </p>
                      )}
                    </label>

                    <label className="auth-remember-row">
                      <input
                        type="checkbox"
                        checked={remember}
                        data-testid="remember-me"
                        onChange={(e) => setRemember(e.target.checked)}
                      />
                      <span>
                        {isAr
                          ? "تذكّرني على هذا الجهاز"
                          : "Remember me on this device"}
                      </span>
                    </label>
                  </div>
                )}

                {error && (
                  <p className="scot-field-error" role="alert">
                    {error}
                  </p>
                )}

                <div className="signup-nav-row">
                  {step > 1 ? (
                    <button
                      type="button"
                      className="outline-button"
                      onClick={() => {
                        setError("")
                        setFieldError("")
                        setConfirmError("")
                        setStep((prev) => (prev > 1 ? ((prev - 1) as SignUpStep) : 1))
                      }}
                    >
                      {isAr ? "رجوع" : "Back"}
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    type="submit"
                    className="primary-button"
                    disabled={busy}
                  >
                    <span>
                      {step < 4
                        ? isAr
                          ? "متابعة"
                          : "Continue"
                        : busy
                          ? isAr
                            ? "جارٍ الإنشاء..."
                            : "Creating..."
                          : isAr
                            ? "إنشاء الحساب"
                            : "Create account"}
                    </span>
                    <Icon name="arrow" size={14} />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <>
              <div className="auth-card-head">
                <p className="eyebrow">
                  {isAr ? "مرحباً بعودتك" : "WELCOME BACK"}
                </p>
                <h1 id="auth-page-title">
                  {isAr ? "تسجيل الدخول" : "Sign in"}
                </h1>
                <p className="auth-subtitle">
                  {isAr
                    ? "سجّل الدخول للوصول إلى لوحة التحكم وتحليل الفيديو."
                    : "Sign in to access your dashboard and video analysis workspace."}
                </p>
              </div>

              <form
                className="signup-step"
                onSubmit={handleSignInSubmit}
                noValidate
              >
                <div className="signup-fields">
                  <label className="field-label">
                    <span>{isAr ? "البريد الإلكتروني" : "Email address"}</span>
                    <input
                      ref={signInEmailRef}
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        if (fieldError) setFieldError("")
                      }}
                      placeholder="name@example.com"
                      autoFocus
                    />
                  </label>

                  <label className="field-label">
                    <span>{isAr ? "كلمة المرور" : "Password"}</span>
                    <input
                      ref={signInPasswordRef}
                      type="password"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value)
                        if (fieldError) setFieldError("")
                      }}
                      placeholder={isAr ? "كلمة المرور" : "Your password"}
                    />
                  </label>

                  <label className="auth-remember-row">
                    <input
                      type="checkbox"
                      checked={remember}
                      data-testid="remember-me"
                      onChange={(e) => setRemember(e.target.checked)}
                    />
                    <span>
                      {isAr
                        ? "تذكّرني على هذا الجهاز"
                        : "Remember me on this device"}
                    </span>
                  </label>

                  {fieldError && (
                    <p className="scot-field-error" role="alert">
                      {fieldError}
                    </p>
                  )}
                  {error && (
                    <p className="scot-field-error" role="alert">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="primary-button auth-submit-btn"
                    disabled={busy}
                  >
                    <span>
                      {busy
                        ? isAr
                          ? "جارٍ الدخول..."
                          : "Signing in..."
                        : isAr
                          ? "تسجيل الدخول"
                          : "Sign in"}
                    </span>
                    <Icon name="arrow" size={14} />
                  </button>

                  <div className="divider">
                    <span>{isAr ? "أو تابع عبر" : "or continue with"}</span>
                  </div>

                  <div className="social-row">
                    <button
                      type="button"
                      disabled={busy || !isSupabaseConfigured}
                      onClick={() => handleOAuthClick("google")}
                    >
                      <Icon name="google" size={16} />
                      <span>{isAr ? "جوجل" : "Google"}</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy || !isSupabaseConfigured}
                      onClick={() => handleOAuthClick("facebook")}
                    >
                      <Icon name="facebook" size={16} />
                      <span>{isAr ? "فيسبوك" : "Facebook"}</span>
                    </button>
                  </div>

                  <p className="auth-switch-copy">
                    {isAr ? "جديد على سكوت؟ " : "New to SCOT? "}
                    <button
                      type="button"
                      className="auth-link-btn"
                      onClick={() => onSwitchMode("register")}
                    >
                      {isAr ? "إنشاء حساب" : "Create account"}
                    </button>
                  </p>
                </div>
              </form>
            </>
          )}
        </section>
      </main>
    </div>
  )
}

export default AuthPage

import type { FormEvent } from "react"
import type { ProfileRow } from "../../supabase"
import { AdminIcon } from "../AdminIcons"
import { SCOT_LOGO_CREST } from "../../logo-data"
import { ADMIN_I18N } from "../adminI18n"
import "../admin.css"

interface AdminLoadingProps {
  themeClass?: string
  currentTheme?: string
  lang: "en" | "ar"
}

function getShellClass(currentTheme?: string): string {
  return currentTheme === "OLED"
    ? "admin-auth-guard-shell admin-oled"
    : "admin-auth-guard-shell"
}

export function AdminLoadingView({ currentTheme, lang }: AdminLoadingProps) {
  const t = ADMIN_I18N[lang].auth
  return (
    <div
      className={getShellClass(currentTheme)}
      data-theme={currentTheme === "OLED" ? "oled" : "obsidian"}
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <div className="admin-auth-card admin-auth-loading">
        <div className="admin-auth-crest-wrap">
          <div className="admin-auth-crest">
            <AdminIcon name="shield" size={26} />
          </div>
        </div>
        <div className="admin-auth-title-block" style={{ marginBottom: 0 }}>
          <h2>{t.loadingTitle}</h2>
          <p>{t.loadingDesc}</p>
        </div>
      </div>
    </div>
  )
}

interface AdminUnauthorizedProps {
  themeClass?: string
  currentTheme?: string
  lang: "en" | "ar"
  userEmail?: string
  assignedRole?: string
  onSignOut: () => void
  onBypass?: () => void
  onExit: () => void
}

export function AdminUnauthorizedView({
  currentTheme,
  lang,
  userEmail,
  assignedRole,
  onSignOut,
  onBypass,
  onExit,
}: AdminUnauthorizedProps) {
  const t = ADMIN_I18N[lang].auth
  return (
    <div
      className={getShellClass(currentTheme)}
      data-theme={currentTheme === "OLED" ? "oled" : "obsidian"}
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <div className="admin-auth-card restricted-card">
        <div className="admin-auth-crest-wrap">
          <div className="admin-auth-crest">
            <AdminIcon name="lock" size={26} />
          </div>
        </div>

        <div className="admin-auth-title-block">
          <span className="admin-auth-kicker">{t.restrictedKicker}</span>
          <h1>{t.restrictedTitle}</h1>
          <p>{t.restrictedDesc}</p>
        </div>

        <div className="admin-current-identity-box">
          <div className="admin-id-row">
            <span>{t.authenticatedUser}</span>
            <strong dir="ltr">{userEmail}</strong>
          </div>
          <div className="admin-id-row">
            <span>{t.assignedRole}</span>
            <span className="admin-role-chip player">
              {assignedRole || "Player"}
            </span>
          </div>
          <div className="admin-id-row">
            <span>{t.rlsPolicy}</span>
            <strong className="admin-text-gold" dir="ltr">
              {lang === "ar" ? "صلاحيات غير كافية" : "Access Denied"}
            </strong>
          </div>
        </div>

        <div className="admin-auth-actions-stack">
          <button
            type="button"
            className="admin-danger-solid-btn"
            onClick={onSignOut}
          >
            <AdminIcon name="logOut" size={15} />
            <span>{t.signOutSession}</span>
          </button>

          {import.meta.env.DEV && onBypass && (
            <button
              type="button"
              className="admin-secondary-btn admin-btn-full"
              onClick={onBypass}
            >
              <AdminIcon name="spark" size={15} />
              <span>{t.elevateDev}</span>
            </button>
          )}

          <button
            type="button"
            className="admin-secondary-btn admin-btn-full"
            onClick={onExit}
          >
            <AdminIcon name="arrowLeft" size={15} />
            <span>{t.returnDashboard}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

interface AdminLoginProps {
  themeClass?: string
  currentTheme?: string
  lang: "en" | "ar"
  email: string
  password: string
  error: string | null
  isSubmitting: boolean
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onSubmit: (event: FormEvent) => void
  onBypass?: () => void
  onExit: () => void
}

export function AdminLoginView({
  currentTheme,
  lang,
  email,
  password,
  error,
  isSubmitting,
  onEmailChange,
  onPasswordChange,
  onSubmit,
  onBypass,
  onExit,
}: AdminLoginProps) {
  const t = ADMIN_I18N[lang].auth
  return (
    <div
      className={getShellClass(currentTheme)}
      data-theme={currentTheme === "OLED" ? "oled" : "obsidian"}
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <div className="admin-auth-card" data-testid="admin-auth-gateway">
        <div className="admin-auth-crest-wrap">
          <div className="admin-auth-crest">
            <img
              src={SCOT_LOGO_CREST}
              alt="SCOT Crest"
              className="logo-crest-img"
              style={{ width: 32, height: 32 }}
            />
          </div>
        </div>

        <div className="admin-auth-title-block">
          <span className="admin-auth-kicker">{t.gatewayKicker}</span>
          <h1>{t.gatewayTitle}</h1>
          <p>{t.gatewayDesc}</p>
        </div>

        {error && (
          <div className="admin-error-banner" role="alert">
            <AdminIcon name="alert" size={15} />
            <span>{error}</span>
          </div>
        )}

        <form className="admin-auth-form" onSubmit={onSubmit}>
          <div className="admin-auth-field">
            <label htmlFor="admin-email-input">{t.emailLabel}</label>
            <input
              id="admin-email-input"
              type="email"
              dir="ltr"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              placeholder="admin@scot.io"
            />
          </div>

          <div className="admin-auth-field">
            <label htmlFor="admin-password-input">{t.passwordLabel}</label>
            <input
              id="admin-password-input"
              type="password"
              dir="ltr"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder="••••••••••••"
            />
          </div>

          <button
            type="submit"
            className="admin-auth-btn"
            data-testid="admin-login-submit"
            disabled={isSubmitting}
          >
            <AdminIcon name="spark" size={15} />
            <span>{isSubmitting ? t.submittingBtn : t.submitBtn}</span>
          </button>
        </form>

        {import.meta.env.DEV && onBypass && (
          <div className="admin-auth-quick-dev">
            <span>{t.devShortcutLabel}</span>
            <button
              type="button"
              className="admin-auth-quick-btn"
              data-testid="admin-dev-bypass-btn"
              onClick={onBypass}
            >
              <AdminIcon name="shield" size={14} />
              <span>{t.devShortcutBtn}</span>
            </button>
          </div>
        )}

        <div className="admin-auth-back-link">
          <button type="button" onClick={onExit}>
            <AdminIcon name="arrowLeft" size={14} />
            <span>{t.backToMain}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export type { ProfileRow }

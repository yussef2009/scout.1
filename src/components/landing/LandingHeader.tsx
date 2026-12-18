import { useEffect, useRef, useState } from "react"
import { SCOT_LOGO_CREST } from "../../logo-data"
import { usePrefersReducedMotion } from "../../hooks/useScrollMotion"
import { LandingIcon } from "./LandingIcons"
import { LANDING_NAV_ITEMS } from "./landingData"

export interface LandingHeaderProps {
  lang: "en" | "ar"
  onToggleLang: () => void
  theme: string
  onToggleTheme: () => void
  onSignIn: () => void
  onOpenSupport: () => void
  onLogoClick: () => void
}

export function LandingHeader({
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  onSignIn,
  onOpenSupport,
  onLogoClick,
}: LandingHeaderProps) {
  const isAr = lang === "ar"
  const reducedMotion = usePrefersReducedMotion()
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const accountMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setAccountMenuOpen(false)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAccountMenuOpen(false)
        setMobileMenuOpen(false)
      }
    }

    document.addEventListener("mousedown", handleOutsideClick)
    window.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick)
      window.removeEventListener("keydown", handleEscape)
    }
  }, [])

  const scrollToSection = (sectionId: string) => {
    setAccountMenuOpen(false)
    setMobileMenuOpen(false)
    const target = document.getElementById(sectionId)
    if (target && typeof target.scrollIntoView === "function") {
      target.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      })
    }
  }

  return (
    <>
      <header className="topbar scot-landing-header" dir={isAr ? "rtl" : "ltr"}>
        <div className="topbar-left">
          <button
            type="button"
            className="logo logo-btn"
            onClick={() => {
              setAccountMenuOpen(false)
              setMobileMenuOpen(false)
              onLogoClick()
            }}
            aria-label={isAr ? "SCOT – الرجوع للرئيسية" : "SCOT – Go to Home"}
            title={isAr ? "الرجوع للرئيسية" : "Go to Home"}
          >
            <span className="logo-mark" aria-hidden="true">
              <img
                src={SCOT_LOGO_CREST}
                alt="SCOT Crest"
                className="logo-crest-img"
              />
            </span>
            <span className="logo-text">
              <span className="logo-wordmark">
                SC<span>O</span>T
              </span>
            </span>
          </button>
        </div>

        <nav
          className="desktop-nav scot-landing-nav"
          aria-label={isAr ? "التنقل في المنصة" : "Product navigation"}
        >
          {LANDING_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
            >
              {isAr ? item.labelAr : item.labelEn}
            </button>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="outline-button scot-landing-lang-btn"
            onClick={onToggleLang}
            title={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
          >
            <LandingIcon name="globe" size={13} />
            <span>{lang === "ar" ? "عربي" : "EN"}</span>
          </button>

          <button
            type="button"
            className="primary-button scot-landing-signin-btn desktop-only"
            data-testid="landing-signin-cta"
            onClick={() => {
              setAccountMenuOpen(false)
              setMobileMenuOpen(false)
              onSignIn()
            }}
          >
            <span>{isAr ? "تسجيل الدخول" : "Sign in"}</span>
            <LandingIcon name="arrow" size={13} />
          </button>

          <div className="account-menu-container" ref={accountMenuRef}>
            <button
              type="button"
              className={`header-account-btn ${accountMenuOpen ? "active" : ""}`}
              onClick={() => {
                setAccountMenuOpen((prev) => !prev)
                setMobileMenuOpen(false)
              }}
              aria-label={isAr ? "خيارات الحساب" : "Account options"}
              aria-haspopup="menu"
              aria-expanded={accountMenuOpen}
              title={isAr ? "خيارات الحساب والدعم" : "Sign In or Support"}
            >
              <span className="account-btn-avatar">
                <LandingIcon name="user" size={16} />
                <span className="account-pulse-indicator guest" />
              </span>
              <LandingIcon name="chevron" size={11} />
            </button>

            {accountMenuOpen && (
              <>
                <div
                  className="mobile-account-backdrop"
                  onClick={() => setAccountMenuOpen(false)}
                />
                <div
                  className="account-dropdown-panel"
                  role="menu"
                  data-testid="landing-account-dropdown"
                >
                  <div className="account-dropdown-guest">
                    <div className="guest-badge-wrap">
                      <LandingIcon name="shield" size={20} />
                    </div>
                    <strong>
                      {isAr ? "حسابك في SCOT" : "SCOT WORKSPACE ACCESS"}
                    </strong>
                    <p>
                      {isAr
                        ? "سجّل دخول عشان تحلّل فيديوهات الكرة الطائرة، تحفظ تقاريرك، وتتابع أرقامك."
                        : "Sign in to analyze volleyball clips, save scouting dossiers, and access your workspace."}
                    </p>
                    <button
                      type="button"
                      className="primary-button"
                      style={{ width: "100%", marginTop: 12 }}
                      data-testid="account-menu-signin"
                      onClick={() => {
                        setAccountMenuOpen(false)
                        onSignIn()
                      }}
                    >
                      <span>{isAr ? "سجّل دخول / اعمل حساب" : "SIGN IN / JOIN SCOT"}</span>
                      <LandingIcon name="arrow" size={13} />
                    </button>

                    <div
                      className="account-dropdown-separator"
                      style={{ margin: "12px 0 8px" }}
                    />

                    <button
                      type="button"
                      role="menuitem"
                      className="account-dropdown-item"
                      onClick={() => scrollToSection("pricing")}
                    >
                      <LandingIcon name="bolt" size={14} />
                      <span>{isAr ? "الباقات والأسعار" : "Pricing & Plans"}</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      className="account-dropdown-item"
                      data-testid="account-menu-theme"
                      onClick={() => {
                        onToggleTheme()
                      }}
                    >
                      <LandingIcon name={theme === "Light" ? "moon" : "sun"} size={14} />
                      <span>
                        {isAr
                          ? theme === "Light"
                            ? "المظهر: فاتح (حوّل للداكن)"
                            : "المظهر: داكن (حوّل للفاتح)"
                          : theme === "Light"
                            ? "Theme: Light (Switch to Dark)"
                            : "Theme: Dark (Switch to Light)"}
                      </span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      className="account-dropdown-item"
                      data-testid="account-menu-support"
                      onClick={() => {
                        setAccountMenuOpen(false)
                        onOpenSupport()
                      }}
                    >
                      <LandingIcon name="help" size={14} />
                      <span>{isAr ? "الدعم والمساعدة" : "Support"}</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            className={`mobile-tab-btn ${mobileMenuOpen ? "active" : ""}`}
            aria-label={
              isAr
                ? mobileMenuOpen
                  ? "اقفل القائمة"
                  : "افتح القائمة"
                : mobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
            }
            aria-expanded={mobileMenuOpen}
            onClick={() => {
              setMobileMenuOpen((prev) => !prev)
              setAccountMenuOpen(false)
            }}
          >
            <LandingIcon name={mobileMenuOpen ? "close" : "menu"} size={16} />
            <span className="mobile-tab-btn-text">
              {isAr ? "القائمة" : "MENU"}
            </span>
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <>
          <div
            className="mobile-tab-backdrop"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div
            className="mobile-tab-panel scot-landing-mobile-panel"
            role="dialog"
            aria-label={isAr ? "قائمة التنقل" : "Product navigation menu"}
            data-testid="landing-mobile-menu-panel"
            dir={isAr ? "rtl" : "ltr"}
          >
            <div className="mobile-tab-panel-header">
              <div className="mobile-tab-panel-title">
                <LandingIcon name="bolt" size={14} />
                <span>{isAr ? "استكشف SCOT" : "PRODUCT OVERVIEW"}</span>
              </div>
              <button
                type="button"
                className="mobile-tab-panel-close"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={isAr ? "اقفل القائمة" : "Close navigation menu"}
              >
                <LandingIcon name="close" size={14} />
              </button>
            </div>

            <div className="mobile-tab-links">
              {LANDING_NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="mobile-tab-link"
                  onClick={() => scrollToSection(item.id)}
                >
                  <span className="mobile-tab-link-icon">
                    <LandingIcon name="arrow" size={15} />
                  </span>
                  <div className="mobile-tab-link-info">
                    <span className="mobile-tab-link-name">
                      {isAr ? item.labelAr : item.labelEn}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <div className="mobile-tab-actions">
              <button
                type="button"
                className="mobile-tab-action-btn"
                onClick={() => {
                  onToggleLang()
                }}
              >
                <LandingIcon name="globe" size={14} />
                <span>
                  {lang === "ar"
                    ? "اللغة: عربي (حوّل للإنجليزي)"
                    : "Language: English (Switch to عربي)"}
                </span>
              </button>

              <button
                type="button"
                className="mobile-tab-action-btn signin"
                onClick={() => {
                  setMobileMenuOpen(false)
                  onSignIn()
                }}
              >
                <LandingIcon name="arrow" size={14} />
                <span>{isAr ? "سجّل دخول / حلّل مجاناً" : "Sign in / Analyze free"}</span>
              </button>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export default LandingHeader

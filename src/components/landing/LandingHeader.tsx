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
  const [activeSection, setActiveSection] = useState<string>("")
  const accountMenuRef = useRef<HTMLDivElement>(null)

  const scrollToSection = (sectionId: string, hash?: string) => {
    setAccountMenuOpen(false)
    setMobileMenuOpen(false)
    setActiveSection(sectionId)
    if (hash) {
      try {
        window.history.replaceState(null, "", hash)
      } catch {}
    }
    const target = document.getElementById(sectionId)
    if (target && typeof target.scrollIntoView === "function") {
      target.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      })
    }
  }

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
    const syncFromHash = () => {
      const rawHash = window.location.hash.replace(/^#/, "")
      if (!rawHash) return
      const validIds = LANDING_NAV_ITEMS.map((item) => item.id)
      if (validIds.includes(rawHash as (typeof validIds)[number])) {
        setActiveSection(rawHash)
        const target = document.getElementById(rawHash)
        if (target && typeof target.scrollIntoView === "function") {
          target.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "start",
          })
        }
      }
    }

    syncFromHash()
    document.addEventListener("mousedown", handleOutsideClick)
    window.addEventListener("keydown", handleEscape)
    window.addEventListener("hashchange", syncFromHash)
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick)
      window.removeEventListener("keydown", handleEscape)
      window.removeEventListener("hashchange", syncFromHash)
    }
  }, [reducedMotion])

  const handleHashClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string,
    href: string,
  ) => {
    event.preventDefault()
    scrollToSection(sectionId, href)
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
            <span className="logo-text scot-logo-stack">
              <span className="logo-wordmark" dir="ltr">
                SC<span>O</span>T
              </span>
              <span className="scot-logo-tagline">
                {isAr
                  ? "ذكاء الأداء الرياضي"
                  : "ATHLETIC PERFORMANCE INTELLIGENCE"}
              </span>
            </span>
          </button>
        </div>

        <nav
          className="desktop-nav scot-landing-nav"
          aria-label={isAr ? "التنقل في المنصة" : "Product navigation"}
        >
          <a
            href="#features"
            className={activeSection === "features" ? "active" : ""}
            aria-current={activeSection === "features" ? "location" : undefined}
            onClick={(event) => handleHashClick(event, "features", "#features")}
          >
            {isAr ? "المميزات" : "Features"}
          </a>
          <a
            href="#pricing"
            className={activeSection === "pricing" ? "active" : ""}
            aria-current={activeSection === "pricing" ? "location" : undefined}
            onClick={(event) => handleHashClick(event, "pricing", "#pricing")}
          >
            {isAr ? "الأسعار" : "Pricing"}
          </a>
          <button
            type="button"
            className="scot-landing-nav-btn"
            onClick={() => {
              setAccountMenuOpen(false)
              setMobileMenuOpen(false)
              onOpenSupport()
            }}
          >
            {isAr ? "الدعم" : "Support"}
          </button>
        </nav>

        <div className="header-actions scot-landing-header-actions">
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
            className="scot-landing-text-signin desktop-only"
            onClick={() => {
              setAccountMenuOpen(false)
              setMobileMenuOpen(false)
              onSignIn()
            }}
          >
            {isAr ? "تسجيل الدخول" : "Sign in"}
          </button>

          <button
            type="button"
            className="scot-landing-getstarted-btn desktop-only"
            data-testid="landing-signin-cta"
            onClick={() => {
              setAccountMenuOpen(false)
              setMobileMenuOpen(false)
              onSignIn()
            }}
          >
            <span>{isAr ? "ابدأ الآن" : "Get started"}</span>
            <LandingIcon name="arrow" size={14} />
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

                    <a
                      href="#pricing"
                      role="menuitem"
                      className="account-dropdown-item"
                      onClick={(event) =>
                        handleHashClick(event, "pricing", "#pricing")
                      }
                    >
                      <LandingIcon name="bolt" size={14} />
                      <span>{isAr ? "الباقات والأسعار" : "Pricing & Plans"}</span>
                    </a>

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
              <a
                href="#features"
                className={`mobile-tab-link ${activeSection === "features" ? "active" : ""}`}
                onClick={(event) => handleHashClick(event, "features", "#features")}
              >
                <span className="mobile-tab-link-icon">
                  <LandingIcon name="arrow" size={15} />
                </span>
                <div className="mobile-tab-link-info">
                  <span className="mobile-tab-link-name">
                    {isAr ? "المميزات" : "Features"}
                  </span>
                </div>
              </a>
              <a
                href="#pricing"
                className={`mobile-tab-link ${activeSection === "pricing" ? "active" : ""}`}
                onClick={(event) => handleHashClick(event, "pricing", "#pricing")}
              >
                <span className="mobile-tab-link-icon">
                  <LandingIcon name="arrow" size={15} />
                </span>
                <div className="mobile-tab-link-info">
                  <span className="mobile-tab-link-name">
                    {isAr ? "الأسعار" : "Pricing"}
                  </span>
                </div>
              </a>
              <button
                type="button"
                className="mobile-tab-link"
                onClick={() => {
                  setMobileMenuOpen(false)
                  onOpenSupport()
                }}
              >
                <span className="mobile-tab-link-icon">
                  <LandingIcon name="help" size={15} />
                </span>
                <div className="mobile-tab-link-info">
                  <span className="mobile-tab-link-name">
                    {isAr ? "الدعم" : "Support"}
                  </span>
                </div>
              </button>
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
                <span>{isAr ? "ابدأ الآن / سجّل دخول" : "Get started / Sign in"}</span>
              </button>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export default LandingHeader

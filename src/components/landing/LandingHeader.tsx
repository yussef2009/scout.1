import { useEffect, useState } from "react"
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<string>("")

  const scrollToSection = (sectionId: string, hash?: string) => {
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
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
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
    window.addEventListener("keydown", handleEscape)
    window.addEventListener("hashchange", syncFromHash)
    return () => {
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
      <header className="topbar scot-landing-header scot-landing-header-v2" dir={isAr ? "rtl" : "ltr"}>
        <div className="topbar-left">
          <button
            type="button"
            className="logo logo-btn"
            onClick={() => {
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
                SCOT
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
          className="desktop-nav scot-landing-nav scot-landing-nav-center"
          aria-label={isAr ? "التنقل في المنصة" : "Product navigation"}
        >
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
            className="scot-landing-lang-compact"
            onClick={onToggleLang}
            title={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
            aria-label={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
          >
            <LandingIcon name="globe" size={13} />
            <span>{lang === "ar" ? "EN" : "عربي"}</span>
          </button>

          <button
            type="button"
            className="scot-landing-text-signin desktop-only"
            onClick={() => {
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
              setMobileMenuOpen(false)
              onSignIn()
            }}
          >
            <span>{isAr ? "ابدأ الآن" : "Get started"}</span>
            <LandingIcon name="arrow" size={14} />
          </button>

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
            onClick={() => setMobileMenuOpen((prev) => !prev)}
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
                onClick={onToggleLang}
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
                className="mobile-tab-action-btn"
                onClick={onToggleTheme}
              >
                <LandingIcon name={theme === "OLED" ? "sun" : "moon"} size={14} />
                <span>
                  {isAr
                    ? theme === "OLED"
                      ? "المظهر: أسود OLED"
                      : "المظهر: أوبسيديان داكن"
                    : theme === "OLED"
                      ? "Theme: OLED Pitch Black"
                      : "Theme: Dark Obsidian"}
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

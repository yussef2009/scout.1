import { useRef } from "react"
import { Icon, Logo } from "../App"
import LandingHeroSection from "../components/LandingHeroSection"
import LandingPlansSection from "../components/LandingPlansSection"
import ScotSportsStrip from "../components/ScotSportsStrip"
import { useLandingScrollReveal } from "./useLandingScrollReveal"

export interface LandingPageProps {
  lang: "en" | "ar"
  onToggleLanguage: () => void
  sport: string
  sports: string[]
  sportNotice: string
  onSelectSport: (sport: string) => void
  onComingSoonSport: (sport: string) => void
  demoMode: boolean
  listedAthletes: number
  currentPlan: string
  siteBanner?: string
  onAnalyze: () => void
  onSignIn: () => void
  onOpenPlans: () => void
  onOpenSupport: () => void
}

function scrollToSection(id: string) {
  if (typeof document === "undefined") return
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
}

export function LandingPage({
  lang,
  onToggleLanguage,
  sport,
  sports,
  sportNotice,
  onSelectSport,
  onComingSoonSport,
  demoMode,
  listedAthletes,
  currentPlan,
  siteBanner = "",
  onAnalyze,
  onSignIn,
  onOpenPlans,
  onOpenSupport,
}: LandingPageProps) {
  const isAr = lang === "ar"
  const landingRef = useRef<HTMLDivElement>(null)
  const { scrollProgress, isScrolled, revealReady } =
    useLandingScrollReveal(landingRef)

  return (
    <div
      ref={landingRef}
      className={`landing-page ${revealReady ? "has-scroll-reveal" : ""}`}
      data-testid="landing-page"
      dir={isAr ? "rtl" : "ltr"}
    >
      <header className={`landing-topbar ${isScrolled ? "is-scrolled" : ""}`}>
        <div
          className="landing-scroll-progress"
          data-testid="landing-scroll-progress"
          aria-hidden="true"
        >
          <span style={{ transform: `scaleX(${scrollProgress})` }} />
        </div>
        <div className="landing-topbar-inner">
          <div className="landing-topbar-brand">
            <Logo onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
          </div>

          <nav
            className="landing-topbar-links"
            aria-label={isAr ? "أقسام الصفحة" : "Page sections"}
          >
            <button type="button" onClick={() => scrollToSection("how-scot-works")}>
              {isAr ? "كيف يعمل" : "How it works"}
            </button>
            <button type="button" onClick={() => scrollToSection("landing-sports")}>
              {isAr ? "الرياضات" : "Sports"}
            </button>
            <button type="button" onClick={() => scrollToSection("landing-plans")}>
              {isAr ? "الباقات" : "Plans"}
            </button>
          </nav>

          <div className="landing-topbar-actions">
            <button
              type="button"
              className="outline-button landing-lang-btn"
              onClick={onToggleLanguage}
              data-testid="landing-lang-toggle"
              data-icon="globe"
              title={isAr ? "Switch to English" : "التبديل إلى العربية"}
            >
              <Icon name="globe" size={14} />
              <span>{isAr ? "EN" : "عربي"}</span>
            </button>
            <button
              type="button"
              className="outline-button"
              onClick={onSignIn}
              data-testid="landing-signin-btn"
            >
              {isAr ? "تسجيل الدخول" : "Sign in"}
            </button>
            <button
              type="button"
              className="primary-button"
              onClick={onAnalyze}
              data-testid="landing-analyze-btn"
            >
              <span>{isAr ? "تحليل" : "Analyze"}</span>
              <Icon name="arrow" size={14} />
            </button>
          </div>
        </div>
      </header>

      <div className="page-shell landing-body">
        {siteBanner.trim() && (
          <div className="scot-site-banner" role="status">
            <Icon name="shield" size={14} />
            <span>{siteBanner}</span>
          </div>
        )}

        <LandingHeroSection
          sport={sport}
          lang={lang}
          demoMode={demoMode}
          networkStatValue={String(listedAthletes)}
          networkStatLabel={
            demoMode
              ? isAr
                ? "رياضي مدرج"
                : "LISTED ATHLETES"
              : isAr
                ? "مواهب محلية تحت التتبع"
                : "LOCAL ATHLETES TRACKED"
          }
          networkStatBadge={isAr ? "مباشر" : "LIVE"}
          onAnalyze={onAnalyze}
          onSignIn={onSignIn}
        />

        <section
          id="landing-sports"
          className="landing-sports-section"
          aria-label={isAr ? "الرياضات المدعومة" : "Supported sports"}
          data-scroll-reveal="fade-up"
        >
          <ScotSportsStrip
            sport={sport}
            sports={sports}
            lang={lang}
            notice={sportNotice}
            onSelectActive={onSelectSport}
            onComingSoon={onComingSoonSport}
          />
        </section>

        <section id="landing-plans" data-scroll-reveal="fade-up">
          <LandingPlansSection
            lang={lang}
            currentPlan={currentPlan}
            authenticated={false}
            onOpenPlans={onOpenPlans}
          />
        </section>

        <section
          className="landing-cta-band"
          aria-label={isAr ? "ابدأ التحليل" : "Get started"}
          data-scroll-reveal="scale-up"
        >
          <div>
            <span className="section-kicker">
              {isAr ? "الخطوة التالية" : "NEXT STEP"}
            </span>
            <h2>
              {isAr ? "جاهز لتحليل أدائك؟" : "Ready to analyze your game?"}
            </h2>
            <p>
              {isAr
                ? "أنشئ حسابك في أربع خطوات سريعة وابدأ رفع مقاطع الكرة الطائرة."
                : "Create your account in four quick steps and start uploading Volleyball clips."}
            </p>
          </div>
          <div className="landing-cta-actions">
            <button
              type="button"
              className="primary-button"
              onClick={onAnalyze}
            >
              <span>{isAr ? "حلّل أداءك الآن" : "Analyze your game"}</span>
              <Icon name="arrow" size={14} />
            </button>
            <button
              type="button"
              className="outline-button"
              onClick={onOpenSupport}
            >
              {isAr ? "الدعم والملاحظات" : "Support & Feedback"}
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

export default LandingPage

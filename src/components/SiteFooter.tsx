import { Logo } from "./ui/Logo"
import { Icon } from "./ui/Icons"

export interface SiteFooterProps {
  lang: "en" | "ar"
  demoMode: boolean
  onNavigate: (view: string) => void
  onOpenAuth: () => void
  onJumpHowItWorks: () => void
}

const PLATFORM_LINKS = [
  { view: "Dashboard", labelEn: "Dashboard", labelAr: "لوحة التحكم" },
  { view: "FullDashboard", labelEn: "Rankings", labelAr: "التصنيفات" },
  { view: "Explore", labelEn: "Explore", labelAr: "استكشف" },
  { view: "Wearable", labelEn: "Wearable", labelAr: "الأجهزة القابلة للارتداء" },
  { view: "Plans", labelEn: "Plans", labelAr: "الخطط" },
] as const

export function SiteFooter({
  lang,
  onNavigate,
  onOpenAuth,
  onJumpHowItWorks,
}: SiteFooterProps) {
  const isArabic = lang === "ar"

  return (
    <footer className="scot-footer" aria-label="Site footer">
      <div className="scot-footer-grid">
        <div className="scot-footer-brand">
          <Logo onClick={() => onNavigate("Dashboard")} showTagline />
          <p>
            {isArabic
              ? "منصة ذكاء اصطناعي لاستكشاف كرة الطائرة وتحليل الفيديو الميكانيكي للرياضيين والمدربين والأندية والكشافين."
              : "AI volleyball scouting and browser-native biomechanical intelligence for athletes, coaches, clubs, and scouts."}
          </p>
          <p className="scot-footer-owner">
            Operated by Yussef Essam · scottech.tech
          </p>
          <p className="scot-footer-contact">
            <a href="mailto:support@scottech.tech">support@scottech.tech</a>
          </p>
        </div>

        <div className="scot-footer-col">
          <h3>{isArabic ? "المنصة" : "Platform"}</h3>
          {PLATFORM_LINKS.map((item) => (
            <button
              key={item.view}
              type="button"
              onClick={() => onNavigate(item.view)}
            >
              {isArabic ? item.labelAr : item.labelEn}
            </button>
          ))}
        </div>

        <div className="scot-footer-col">
          <h3>{isArabic ? "الموارد" : "Resources"}</h3>
          <button type="button" onClick={onJumpHowItWorks}>
            {isArabic ? "كيف يعمل SCOT" : "How SCOT Works"}
          </button>
          <button type="button" onClick={onOpenAuth}>
            {isArabic ? "تسجيل الدخول / الانضمام" : "Sign In / Join"}
          </button>
          <button type="button" onClick={() => onNavigate("Support")}>
            {isArabic ? "الدعم والملاحظات" : "Support & Feedback"}
          </button>
          <button type="button" onClick={() => onNavigate("Settings")}>
            <Icon name="shield" size={14} />
            <span>{isArabic ? "الخصوصية والإعدادات" : "Privacy & Settings"}</span>
          </button>
        </div>
      </div>

      <div className="scot-footer-bottom">
        <small>© 2026 SCOT · scottech.tech</small>
        <span className="scot-footer-note">
          {isArabic
            ? "بيانات العينة موضّحة بوضوح في كل مكان تظهر فيه."
            : "Sample data is labelled wherever it appears."}
        </span>
      </div>
    </footer>
  )
}

export default SiteFooter

import { Logo, Icon } from "../App"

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
  { view: "Analyze", labelEn: "Analyze", labelAr: "التحليل" },
  { view: "Profile", labelEn: "Profile", labelAr: "الملف الشخصي" },
  { view: "Plans", labelEn: "Plans", labelAr: "الخطط" },
] as const

export function SiteFooter({
  lang,
  demoMode,
  onNavigate,
  onOpenAuth,
  onJumpHowItWorks,
}: SiteFooterProps) {
  const isArabic = lang === "ar"

  return (
    <footer
      className="scot-footer"
      aria-label={isArabic ? "تذييل الموقع" : "Site footer"}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <div className="scot-footer-grid">
        <div className="scot-footer-brand">
          <Logo onClick={() => onNavigate("Dashboard")} />
          <p>
            {isArabic
              ? "ذكاء ميكانيكي حيوي عبر المتصفح للرياضيين والمدربين والأندية والكشافين."
              : "Browser-native biomechanical intelligence for athletes, coaches, clubs, and scouts."}
          </p>
          <p className="scot-footer-owner">
            {isArabic
              ? "بإدارة يوسف عصام · scottech.tech"
              : "Operated by Yussef Essam · scottech.tech"}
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
        <small>
          {isArabic
            ? "© 2026 منصة SCOT · scottech.tech"
            : "© 2026 SCOT · scottech.tech"}
        </small>
        {demoMode && (
          <span className="scot-sample-badge">
            {isArabic
              ? "بيانات عرض تجريبية مفعّلة"
              : "Sample data active for preview"}
          </span>
        )}
      </div>
    </footer>
  )
}

export default SiteFooter

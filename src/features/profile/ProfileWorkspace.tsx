import { useState } from "react"
import { Icon, type IconName } from "../../components/ui/Icons"
import { SampleTag } from "../../components/ui/SampleTag"

export interface ProfileWorkspaceProps {
  lang: "en" | "ar"
  authenticated: boolean
  userName: string
  userEmail: string
  userRole: string
  userPlan: string
  sport: string
  city: string
  country: string
  onNavigate: (view: string) => void
  onOpenAuth: () => void
  onSignOut?: () => void
}

type ProfileTab = "overview" | "personal" | "reports" | "security" | "billing"

interface SampleSavedReport {
  id: string
  titleEn: string
  titleAr: string
  dateEn: string
  dateAr: string
  score: string
  statusEn: string
  statusAr: string
}

const SAMPLE_REPORTS: SampleSavedReport[] = [
  {
    id: "rep-1",
    titleEn: "Cairo Finals — Set 3 Attack Analysis",
    titleAr: "نهائي القاهرة — تحليل هجوم الشوط 3",
    dateEn: "Sample preview · 62 cm avg jump",
    dateAr: "معاينة عينة · متوسط قفز 62 سم",
    score: "9.4 / 10",
    statusEn: "Sample",
    statusAr: "عينة",
  },
  {
    id: "rep-2",
    titleEn: "Transition Speed & Approach Audit",
    titleAr: "تدقيق سرعة التحول والاقتراب",
    dateEn: "Sample preview · 89 km/h peak spike",
    dateAr: "معاينة عينة · أقصى ضربة 89 كم/س",
    score: "8.8 / 10",
    statusEn: "Sample",
    statusAr: "عينة",
  },
  {
    id: "rep-3",
    titleEn: "Serve Receive Court Coverage Map",
    titleAr: "خريطة تغطية استقبال الإرسال",
    dateEn: "Sample preview · 94% zone accuracy",
    dateAr: "معاينة عينة · دقة منطقة 94%",
    score: "9.1 / 10",
    statusEn: "Sample",
    statusAr: "عينة",
  },
]

export function ProfileWorkspace({
  lang,
  authenticated,
  userName,
  userEmail,
  userRole,
  userPlan,
  sport,
  city,
  country,
  onNavigate,
  onOpenAuth,
  onSignOut,
}: ProfileWorkspaceProps) {
  const isAr = lang === "ar"
  const [activeTab, setActiveTab] = useState<ProfileTab>("overview")

  const displayName =
    authenticated && userName.trim()
      ? userName.trim()
      : isAr
        ? "زائر"
        : "Guest"
  const normalizedPlan = (authenticated ? userPlan || "FREE" : "FREE").toUpperCase()
  const displayRole = authenticated && userRole ? userRole : isAr ? "زائر" : "Guest"
  const displaySport = sport || "Volleyball"
  const locationParts = [city, country].filter((p) => p && p.trim().length > 0)
  const displayLocation =
    locationParts.length > 0
      ? locationParts.join(", ")
      : isAr
        ? "الموقع غير محدد"
        : "Location not set"

  const initials = (
    authenticated && userName.trim()
      ? userName
          .trim()
          .split(/\s+/)
          .map((w) => w[0])
          .join("")
          .slice(0, 2)
      : "SC"
  ).toUpperCase()

  const strengthChecks = [
    { done: authenticated, label: isAr ? "تسجيل الدخول" : "Signed in" },
    { done: Boolean(authenticated && userName.trim()), label: isAr ? "الاسم الكامل" : "Full name" },
    { done: Boolean(authenticated && userEmail.trim()), label: isAr ? "البريد الإلكتروني" : "Email verified" },
    { done: Boolean(city.trim() && country.trim()), label: isAr ? "المدينة والدولة" : "City & country" },
    { done: Boolean(displaySport), label: isAr ? "الرياضة النشطة" : "Primary sport" },
  ]
  const strengthScore = Math.round(
    (strengthChecks.filter((c) => c.done).length / strengthChecks.length) * 100,
  )

  const sideNavItems: Array<{
    id: string
    label: string
    icon: IconName
    badge?: number | string
    active?: boolean
    onClick: () => void
  }> = [
    {
      id: "analyze",
      label: isAr ? "لوحة التحليل" : "Analyze Studio",
      icon: "video",
      onClick: () => onNavigate("Analyze"),
    },
    {
      id: "athletes",
      label: isAr ? "اللاعبون" : "My Athletes",
      icon: "users",
      badge: 8,
      onClick: () => onNavigate("FullDashboard"),
    },
    {
      id: "reports",
      label: isAr ? "التقارير المحفوظة" : "Saved Reports",
      icon: "file",
      onClick: () => setActiveTab("reports"),
    },
    {
      id: "profile",
      label: isAr ? "الملف الشخصي" : "Profile",
      icon: "user",
      active: activeTab !== "reports",
      onClick: () => setActiveTab("overview"),
    },
    {
      id: "plans",
      label: isAr ? "الخطط" : "Plans",
      icon: "crown",
      onClick: () => onNavigate("Plans"),
    },
    {
      id: "settings",
      label: isAr ? "الإعدادات" : "Settings",
      icon: "settings",
      onClick: () => onNavigate("Settings"),
    },
  ]

  const tabs: Array<{ id: ProfileTab; label: string }> = [
    { id: "overview", label: isAr ? "نظرة عامة" : "Overview" },
    { id: "personal", label: isAr ? "البيانات الشخصية" : "Personal Information" },
    { id: "reports", label: isAr ? "التقارير المحفوظة" : "Saved Reports" },
    { id: "security", label: isAr ? "الأمان" : "Security" },
    { id: "billing", label: isAr ? "الفوترة والخطة" : "Billing & Plan" },
  ]

  const stats = [
    {
      label: isAr ? "حالة الحساب" : "Account Status",
      value: authenticated ? (isAr ? "موثق" : "Active") : isAr ? "زائر" : "Guest",
      sub: authenticated
        ? isAr
          ? "جلسة Supabase حية"
          : "Live Supabase session"
        : isAr
          ? "سجّل دخولك للحفظ"
          : "Sign in to sync",
      sample: false,
    },
    {
      label: isAr ? "التقارير المحللة" : "Saved Reports",
      value: "3",
      sub: isAr ? "أمثلة معاينة فقط" : "Preview examples",
      sample: true,
    },
    {
      label: isAr ? "اللاعبون المتابعون" : "Tracked Athletes",
      value: "8",
      sub: isAr ? "قائمة عينة للطائرة" : "Volleyball sample roster",
      sample: true,
    },
    {
      label: isAr ? "متوسط القفز (عينة)" : "Avg Jump Peak",
      value: "62 cm",
      sub: isAr ? "قيمة مرجعية تجريبية" : "Benchmark preview",
      sample: true,
    },
  ]

  return (
    <div className="page-shell" dir={isAr ? "rtl" : "ltr"}>
      <div className="scot-app-grid">
        {/* Left Sidebar */}
        <aside className="scot-sidebar" aria-label={isAr ? "قائمة الملف الشخصي" : "Profile navigation"}>
          <div style={{ padding: "4px 8px" }}>
            <div className="scot-logo-wordmark" style={{ fontSize: 18 }}>
              SC<span>O</span>T
            </div>
            <div className="scot-logo-sub">
              {isAr ? "ذكاء الأداء الرياضي" : "Sports Intelligence"}
            </div>
          </div>

          <nav className="scot-side-nav">
            {sideNavItems.map((item) => {
              const isActive =
                item.id === "reports"
                  ? activeTab === "reports"
                  : Boolean(item.active)
              return (
                <button
                  key={item.id}
                  type="button"
                  className={isActive ? "active" : ""}
                  onClick={item.onClick}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon name={item.icon} size={16} />
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="scot-pill is-gold num" style={{ padding: "2px 8px", fontSize: 11 }}>
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          {/* SCOT PRO Upsell Card */}
          <div
            className="scot-model-card"
            style={{
              background:
                "linear-gradient(145deg, rgba(212, 175, 55, 0.14), rgba(18, 16, 11, 0.96))",
              borderColor: "var(--border-gold)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <span className="scot-pill is-gold" style={{ fontSize: 10 }}>
                <Icon name="crown" size={11} /> SCOT PRO
              </span>
            </div>
            <strong style={{ color: "var(--text)", fontSize: 13 }}>
              {isAr ? "افتح تحليلات الفرق الكاملة" : "Unlock full club scouting"}
            </strong>
            <small style={{ color: "var(--muted)", fontSize: 11.5, lineHeight: 1.45 }}>
              {isAr
                ? "استعرض خطط الجنيه المصري الموثقة ومقارنات الفيديو المتقدمة."
                : "Compare transparent EGP plans and deeper video telemetry quotas."}
            </small>
            <button
              type="button"
              className="scot-btn scot-btn-gold"
              style={{ minHeight: 34, padding: "0 12px", fontSize: 12, marginTop: 4 }}
              onClick={() => onNavigate("Plans")}
            >
              {isAr ? "عرض الخطط" : "View Plans"}
            </button>
          </div>

          {/* Bottom User Row */}
          <div className="scot-user-row">
            <div
              className="scot-big-avatar"
              style={{ width: 38, height: 38, fontSize: 14, borderWidth: 1.5 }}
            >
              {initials}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  color: "var(--text)",
                  fontSize: 13,
                  fontWeight: 700,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {displayName}
              </div>
              <div style={{ color: "var(--muted)", fontSize: 11 }}>
                {displayRole} · {normalizedPlan}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Column */}
        <div style={{ display: "grid", gap: 18, minWidth: 0 }}>
          <div className="scot-page-head" style={{ marginBottom: 0 }}>
            <div>
              <span className="scot-eyebrow">
                {isAr ? "الهوية الرياضية" : "ATHLETE & SCOUT IDENTITY"}
              </span>
              <h1>{isAr ? "الملف الرياضي" : "Profile Workspace"}</h1>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <button
                type="button"
                className="scot-btn scot-btn-ghost"
                onClick={() => onNavigate("Settings")}
              >
                <Icon name="settings" size={14} />
                <span>{isAr ? "الإعدادات" : "Account Settings"}</span>
              </button>
              {authenticated ? (
                onSignOut && (
                  <button
                    type="button"
                    className="scot-btn scot-btn-ghost"
                    onClick={onSignOut}
                  >
                    <Icon name="logOut" size={14} />
                    <span>{isAr ? "تسجيل الخروج" : "Sign Out"}</span>
                  </button>
                )
              ) : (
                <button
                  type="button"
                  className="scot-btn scot-btn-gold"
                  onClick={onOpenAuth}
                >
                  <Icon name="user" size={14} />
                  <span>{isAr ? "تسجيل الدخول / إنشاء حساب" : "Sign in / Join"}</span>
                </button>
              )}
            </div>
          </div>

          {/* Hero Card */}
          <section className="scot-card scot-profile-hero" aria-label={isAr ? "ملخص الملف" : "Profile summary"}>
            <div
              className="scot-big-avatar scot-serif"
              style={{ width: 128, height: 128, fontSize: 44 }}
              aria-hidden="true"
            >
              {initials}
            </div>

            <div style={{ flex: "1 1 280px", display: "grid", gap: 10, minWidth: 0 }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                <h2 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: "var(--text)" }}>
                  {displayName}
                </h2>
                <span className="scot-pill is-gold">
                  {normalizedPlan} {isAr ? "خطة" : "PLAN"}
                </span>
                <span className="scot-pill">{displayRole}</span>
                <span className={`scot-pill ${authenticated ? "is-good" : "is-warn"}`}>
                  <Icon name={authenticated ? "shield" : "lock"} size={12} />
                  <span>
                    {authenticated
                      ? isAr
                        ? "حساب موثق"
                        : "Verified account"
                      : isAr
                        ? "غير مسجل الدخول"
                        : "Not signed in"}
                  </span>
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--muted)", fontSize: 13 }}>
                <Icon name="location" size={14} />
                <span>{displayLocation}</span>
                {authenticated && userEmail && (
                  <>
                    <span>·</span>
                    <span>{userEmail}</span>
                  </>
                )}
              </div>

              <p style={{ margin: 0, color: "var(--muted)", fontSize: 13.5, lineHeight: 1.55, maxWidth: 620 }}>
                {authenticated
                  ? isAr
                    ? "يتم حفظ بياناتك وخطة الاشتراك عبر Supabase مع حماية صلاحيات قاعدة البيانات (RLS)."
                    : "Your profile identity and plan tier are synced securely from Supabase with database-enforced Row Level Security."
                  : isAr
                    ? "أنت تتصفح الآن كزائر. سجّل الدخول لحفظ تحليلات الفيديو، ومزامنة الإعدادات، والوصول إلى تقاريرك الموثقة."
                    : "You are browsing as a guest. Sign in to save video analyses, sync preferences, and unlock verified scouting reports."}
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <span className="scot-pill">{displaySport}</span>
                <span className="scot-pill">
                  {isAr ? "تحليل فيديو ذكي" : "AI Video Scouting"}
                </span>
                <span className="scot-pill">
                  {isAr ? "توقيت القاهرة / محلي" : "EGP Billing Ready"}
                </span>
              </div>
            </div>

            {/* Profile Strength & Current Plan side stack */}
            <div style={{ flex: "0 1 250px", display: "grid", gap: 10, width: "100%" }}>
              <div
                style={{
                  borderRadius: 12,
                  border: "1px solid var(--line)",
                  background: "var(--bg2)",
                  padding: 14,
                  display: "grid",
                  gap: 8,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <small style={{ color: "var(--muted)", fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>
                    {isAr ? "اكتمال الملف" : "Profile Strength"}
                  </small>
                  <strong className="num" style={{ color: "var(--gold2)", fontSize: 14 }}>
                    {strengthScore}%
                  </strong>
                </div>
                <div className="scot-bar">
                  <i style={{ width: `${strengthScore}%` }} />
                </div>
                <small style={{ color: "var(--muted)", fontSize: 11.5 }}>
                  {strengthScore === 100
                    ? isAr
                      ? "كل بيانات الملف مكتملة."
                      : "All identity fields complete."
                    : isAr
                      ? "أكمل بياناتك من الإعدادات أو سجّل الدخول."
                      : "Complete remaining fields in Settings or sign in."}
                </small>
              </div>

              <div
                style={{
                  borderRadius: 12,
                  border: "1px solid var(--border-gold)",
                  background: "var(--panel2)",
                  padding: 14,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <div>
                  <small style={{ color: "var(--muted)", fontSize: 11, display: "block" }}>
                    {isAr ? "الخطة الحالية (من قاعدة البيانات)" : "Current Plan (DB)"}
                  </small>
                  <strong style={{ color: "var(--gold2)", fontSize: 15 }}>
                    {normalizedPlan}
                  </strong>
                </div>
                <button
                  type="button"
                  className="scot-btn scot-btn-ghost"
                  style={{ minHeight: 32, padding: "0 12px", fontSize: 12 }}
                  onClick={() => onNavigate("Plans")}
                >
                  {isAr ? "إدارة" : "Manage"}
                </button>
              </div>
            </div>
          </section>

          {/* 4-column Stat Cards */}
          <section className="scot-stat4" aria-label={isAr ? "إحصائيات الملف" : "Profile statistics"}>
            {stats.map((st) => (
              <div key={st.label} className="scot-card" style={{ padding: 16, display: "grid", gap: 6 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                  <small style={{ color: "var(--muted)", fontSize: 12, fontWeight: 600 }}>
                    {st.label}
                  </small>
                  {st.sample && <SampleTag lang={lang} label={isAr ? "عينة" : "Sample"} />}
                </div>
                <strong className="num" style={{ color: "var(--text)", fontSize: 22 }}>
                  {st.value}
                </strong>
                <small style={{ color: "var(--muted)", fontSize: 11.5 }}>{st.sub}</small>
              </div>
            ))}
          </section>

          {/* Horizontal Tabs */}
          <div className="scot-tabs" role="tablist" aria-label={isAr ? "أقسام الملف" : "Profile sections"}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={activeTab === tab.id ? "active" : ""}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === "overview" && (
            <div className="scot-two-col">
              {/* Account Settings Card */}
              <section className="scot-card" style={{ padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <h3 style={{ margin: 0, fontSize: 16, color: "var(--text)" }}>
                    {isAr ? "إعدادات الحساب" : "Account Settings"}
                  </h3>
                  <button
                    type="button"
                    className="scot-btn scot-btn-ghost"
                    style={{ minHeight: 30, padding: "0 10px", fontSize: 11.5 }}
                    onClick={() => onNavigate("Settings")}
                  >
                    {isAr ? "تعديل" : "Edit"}
                  </button>
                </div>
                <div className="scot-set-row">
                  <div>
                    <strong style={{ fontSize: 13, color: "var(--text)", display: "block" }}>
                      {isAr ? "الرياضة النشطة" : "Primary Sport"}
                    </strong>
                    <small style={{ color: "var(--muted)", fontSize: 12 }}>
                      {displaySport}
                    </small>
                  </div>
                  <span className="scot-pill is-good">{isAr ? "نشط" : "Live"}</span>
                </div>
                <div className="scot-set-row">
                  <div>
                    <strong style={{ fontSize: 13, color: "var(--text)", display: "block" }}>
                      {isAr ? "الدور داخل المنصة" : "Workspace Role"}
                    </strong>
                    <small style={{ color: "var(--muted)", fontSize: 12 }}>
                      {displayRole}
                    </small>
                  </div>
                  <span className="scot-pill">{normalizedPlan}</span>
                </div>
                <div className="scot-set-row">
                  <div>
                    <strong style={{ fontSize: 13, color: "var(--text)", display: "block" }}>
                      {isAr ? "الموقع الجغرافي" : "Location"}
                    </strong>
                    <small style={{ color: "var(--muted)", fontSize: 12 }}>
                      {displayLocation}
                    </small>
                  </div>
                  <Icon name="location" size={14} />
                </div>
              </section>

              {/* Security & Saved Reports stack */}
              <div style={{ display: "grid", gap: 16 }}>
                <section className="scot-card" style={{ padding: 20 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <h3 style={{ margin: 0, fontSize: 16, color: "var(--text)" }}>
                      {isAr ? "الأمان والخصوصية" : "Security"}
                    </h3>
                    <span className={`scot-pill ${authenticated ? "is-good" : "is-warn"}`}>
                      {authenticated ? (isAr ? "محمي" : "Protected") : isAr ? "زائر" : "Guest"}
                    </span>
                  </div>
                  <div className="scot-set-row">
                    <div>
                      <strong style={{ fontSize: 13, color: "var(--text)", display: "block" }}>
                        {isAr ? "التحقق عبر Supabase Auth" : "Supabase Auth Session"}
                      </strong>
                      <small style={{ color: "var(--muted)", fontSize: 12 }}>
                        {authenticated
                          ? isAr
                            ? "صلاحيات الدور والخطة محققة من الخادم."
                            : "Role and plan verified server-side via RLS."
                          : isAr
                            ? "لا توجد جلسة مصادقة نشطة."
                            : "No active authenticated session."}
                      </small>
                    </div>
                    <Icon name="lock" size={15} />
                  </div>
                </section>

                <section className="scot-card" style={{ padding: 20 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <h3 style={{ margin: 0, fontSize: 16, color: "var(--text)" }}>
                      {isAr ? "التقارير المحفوظة" : "Saved Reports"}
                    </h3>
                    <SampleTag lang={lang} />
                  </div>
                  <div style={{ display: "grid", gap: 8 }}>
                    {SAMPLE_REPORTS.slice(0, 2).map((rep) => (
                      <div
                        key={rep.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 10,
                          padding: "10px 12px",
                          borderRadius: 10,
                          border: "1px solid var(--line)",
                          background: "var(--bg2)",
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ display: "block", fontSize: 13, color: "var(--text)" }}>
                            {isAr ? rep.titleAr : rep.titleEn}
                          </strong>
                          <small style={{ color: "var(--muted)", fontSize: 11.5 }}>
                            {isAr ? rep.dateAr : rep.dateEn}
                          </small>
                        </div>
                        <span className="scot-pill is-gold num">{rep.score}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}

          {activeTab === "personal" && (
            <section className="scot-card" style={{ padding: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <h3 style={{ margin: 0, fontSize: 16, color: "var(--text)" }}>
                  {isAr ? "البيانات الشخصية" : "Personal Information"}
                </h3>
                <button
                  type="button"
                  className="scot-btn scot-btn-ghost"
                  style={{ minHeight: 32, padding: "0 12px", fontSize: 12 }}
                  onClick={() => (authenticated ? onNavigate("Settings") : onOpenAuth())}
                >
                  {authenticated
                    ? isAr
                      ? "تعديل في الإعدادات"
                      : "Edit in Settings"
                    : isAr
                      ? "سجّل الدخول للتعديل"
                      : "Sign in to edit"}
                </button>
              </div>
              {[
                { label: isAr ? "الاسم الكامل" : "Full Name", value: displayName },
                {
                  label: isAr ? "البريد الإلكتروني" : "Email Address",
                  value: authenticated && userEmail ? userEmail : isAr ? "غير متاح للزائر" : "Sign in to view",
                },
                { label: isAr ? "الدور" : "Role", value: displayRole },
                { label: isAr ? "الرياضة الأساسية" : "Primary Sport", value: displaySport },
                { label: isAr ? "المدينة" : "City", value: city || (isAr ? "غير محدد" : "Not set") },
                { label: isAr ? "الدولة" : "Country", value: country || (isAr ? "غير محدد" : "Not set") },
              ].map((row) => (
                <div key={row.label} className="scot-set-row">
                  <span style={{ color: "var(--muted)", fontSize: 13 }}>{row.label}</span>
                  <strong style={{ color: "var(--text)", fontSize: 13.5 }}>{row.value}</strong>
                </div>
              ))}
            </section>
          )}

          {activeTab === "reports" && (
            <section className="scot-card" style={{ overflow: "hidden" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  padding: "16px 20px",
                  borderBottom: "1px solid var(--line)",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <h3 style={{ margin: 0, fontSize: 16, color: "var(--text)" }}>
                    {isAr ? "التقارير المحفوظة" : "Saved Reports"}
                  </h3>
                  <SampleTag lang={lang} />
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    className="scot-btn scot-btn-ghost"
                    style={{ minHeight: 32, padding: "0 12px", fontSize: 12 }}
                    onClick={() => onNavigate("PerformanceReport")}
                  >
                    {isAr ? "فتح عارض التقرير" : "Open Report Viewer"}
                  </button>
                  <button
                    type="button"
                    className="scot-btn scot-btn-gold"
                    style={{ minHeight: 32, padding: "0 12px", fontSize: 12 }}
                    onClick={() => onNavigate("Analyze")}
                  >
                    {isAr ? "تحليل جديد" : "New Analysis"}
                  </button>
                </div>
              </div>
              {SAMPLE_REPORTS.map((rep) => (
                <div key={rep.id} className="scot-report-row">
                  <div>
                    <strong style={{ display: "block", fontSize: 13.5, color: "var(--text)" }}>
                      {isAr ? rep.titleAr : rep.titleEn}
                    </strong>
                    <small style={{ color: "var(--muted)", fontSize: 12 }}>
                      {isAr ? rep.dateAr : rep.dateEn}
                    </small>
                  </div>
                  <span className="scot-pill is-gold num" style={{ justifySelf: "start" }}>
                    {rep.score}
                  </span>
                  <span className="scot-status">{isAr ? rep.statusAr : rep.statusEn}</span>
                  <button
                    type="button"
                    className="scot-btn scot-btn-ghost"
                    style={{ minHeight: 32, padding: "0 12px", fontSize: 12 }}
                    onClick={() => onNavigate("PerformanceReport")}
                  >
                    {isAr ? "عرض" : "View"}
                  </button>
                </div>
              ))}
            </section>
          )}

          {activeTab === "security" && (
            <section className="scot-card" style={{ padding: 22, display: "grid", gap: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16, color: "var(--text)" }}>
                {isAr ? "أمان الحساب" : "Account Security"}
              </h3>
              <div className="scot-secure-row">
                <div>
                  <strong style={{ display: "block", fontSize: 13.5, color: "var(--text)" }}>
                    {isAr ? "حماية صلاحيات قاعدة البيانات (RLS)" : "Database Row Level Security"}
                  </strong>
                  <small style={{ color: "var(--muted)", fontSize: 12 }}>
                    {isAr
                      ? "لا يمكن ترقية الدور أو خطة الاشتراك من المتصفح."
                      : "Role and subscription plan cannot be escalated client-side."}
                  </small>
                </div>
                <span className="scot-pill is-good">{isAr ? "مفعّل" : "Enforced"}</span>
              </div>
              <div className="scot-secure-row">
                <div>
                  <strong style={{ display: "block", fontSize: 13.5, color: "var(--text)" }}>
                    {isAr ? "مفاتيح الذكاء الاصطناعي المحلية" : "Session-Only API Keys"}
                  </strong>
                  <small style={{ color: "var(--muted)", fontSize: 12 }}>
                    {isAr
                      ? "تُحفظ مفاتيح Gemini في ذاكرة الجلسة فقط ولا تُخزَّن بشكل دائم."
                      : "Personal API keys are kept strictly in session memory, never persisted in localStorage."}
                  </small>
                </div>
                <span className="scot-pill">{isAr ? "جلسة فقط" : "Session only"}</span>
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                {authenticated ? (
                  onSignOut && (
                    <button type="button" className="scot-btn scot-btn-ghost" onClick={onSignOut}>
                      <Icon name="logOut" size={14} />
                      <span>{isAr ? "تسجيل الخروج من هذه الجلسة" : "Sign out of this session"}</span>
                    </button>
                  )
                ) : (
                  <button type="button" className="scot-btn scot-btn-gold" onClick={onOpenAuth}>
                    <Icon name="lock" size={14} />
                    <span>{isAr ? "تسجيل الدخول الآن" : "Sign in now"}</span>
                  </button>
                )}
              </div>
            </section>
          )}

          {activeTab === "billing" && (
            <section className="scot-card" style={{ padding: 22, display: "grid", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <small style={{ color: "var(--muted)", fontSize: 12 }}>
                    {isAr ? "الخطة المسجلة في قاعدة البيانات" : "Plan verified from database"}
                  </small>
                  <h3 style={{ margin: "4px 0 0", fontSize: 22, color: "var(--gold2)" }}>
                    {normalizedPlan}
                  </h3>
                </div>
                <button
                  type="button"
                  className="scot-btn scot-btn-gold"
                  onClick={() => onNavigate("Plans")}
                >
                  {isAr ? "استعرض الخطط بالجنيه المصري" : "Explore EGP Plans"}
                </button>
              </div>
              <p style={{ margin: 0, color: "var(--muted)", fontSize: 13, lineHeight: 1.55 }}>
                {isAr
                  ? "ترقيات الخطط المدفوعة لا تُفعّل من المتصفح تلقائياً. يتم تفعيل أي خطة مدفوعة فقط بعد التحقق من الدفع وتحديث السجل على الخادم."
                  : "Paid plan tiers are never activated client-side. Upgrades take effect only after verified server-side billing updates your database profile."}
              </p>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProfileWorkspace

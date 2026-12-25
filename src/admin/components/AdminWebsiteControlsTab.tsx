import { useEffect, useState } from "react"
import type { SportSchemaRow } from "../../supabase"
import type {
  AdminSiteConfig,
  BannerCtaTarget,
  BannerTone,
  ModerationFeedPost,
} from "../adminSiteConfig"
import { AdminIcon } from "../AdminIcons"
import { AdminEmptyState } from "./AdminEmptyState"

interface AdminWebsiteControlsTabProps {
  lang: "en" | "ar"
  siteConfig: AdminSiteConfig
  sportSchemas: SportSchemaRow[]
  feedPosts: ModerationFeedPost[]
  onSaveSiteConfig: (next: AdminSiteConfig) => void
  onResetSiteConfig: () => void
  onToggleSportAndPersist: (sportId: string) => void
  onModeratePost: (postId: string) => void
  onRefreshPosts: () => void
}

export function AdminWebsiteControlsTab({
  lang,
  siteConfig,
  sportSchemas,
  feedPosts,
  onSaveSiteConfig,
  onResetSiteConfig,
  onToggleSportAndPersist,
  onModeratePost,
  onRefreshPosts,
}: AdminWebsiteControlsTabProps) {
  const isAr = lang === "ar"
  const [draft, setDraft] = useState<AdminSiteConfig>(siteConfig)

  useEffect(() => {
    setDraft(siteConfig)
  }, [siteConfig])

  const updateBanner = <K extends keyof AdminSiteConfig["banner"]>(
    key: K,
    value: AdminSiteConfig["banner"][K],
  ) => {
    setDraft((prev) => ({
      ...prev,
      banner: { ...prev.banner, [key]: value },
    }))
  }

  const handleSave = () => {
    onSaveSiteConfig(draft)
  }

  const handleReset = () => {
    onResetSiteConfig()
  }

  const flags: Array<{
    key:
      | "maintenanceMode"
      | "registrationsOpen"
      | "requireClubScoutApproval"
      | "enableCommunityPosting"
      | "enableWearablesHub"
      | "showPricingSection"
    titleEn: string
    titleAr: string
    descEn: string
    descAr: string
  }> = [
    {
      key: "maintenanceMode",
      titleEn: "Maintenance Notice Mode",
      titleAr: "وضع إشعار الصيانة",
      descEn: "Displays a local maintenance notice bar in this browser only (localStorage) and pauses new community posts locally.",
      descAr: "يعرض شريط صيانة محلي في هذا المتصفح فقط (localStorage) ويوقف النشر المؤقت محلياً.",
    },
    {
      key: "registrationsOpen",
      titleEn: "Public Registrations Open",
      titleAr: "فتح التسجيل العام",
      descEn: "Controls whether visitors can register new accounts in the Auth modal. Sign-in stays active.",
      descAr: "يتحكم في إمكانية إنشاء حسابات جديدة من نافذة التسجيل مع بقاء تسجيل الدخول فعالاً.",
    },
    {
      key: "requireClubScoutApproval",
      titleEn: "Require Club / Scout Approval",
      titleAr: "اشتراط اعتماد الأندية والكشافين",
      descEn: "Routes Club and Scout signups through the admin accreditation queue.",
      descAr: "يرسل طلبات الأندية والكشافين إلى قائمة مراجعة الإدارة أولاً.",
    },
    {
      key: "enableCommunityPosting",
      titleEn: "Community Feed Posting",
      titleAr: "السماح بالنشر في المجتمع",
      descEn: "Allows signed-in users to publish new posts and reels in Explore.",
      descAr: "يتيح للمستخدمين المسجلين نشر منشورات ومقاطع جديدة في صفحة الاستكشاف.",
    },
    {
      key: "showPricingSection",
      titleEn: "Show Landing Pricing Section",
      titleAr: "إظهار قسم الأسعار بالرئيسية",
      descEn: "Toggles the pricing preview section on the public landing page.",
      descAr: "يظهر أو يخفي قسم معاينة الباقات في الصفحة الرئيسية.",
    },
    {
      key: "enableWearablesHub",
      titleEn: "Wearables Telemetry Hub Flag",
      titleAr: "تفعيل مركز أجهزة الاستشعار",
      descEn: "Feature flag stored for wearable telemetry availability across this browser.",
      descAr: "إعداد محلي للتحكم في إتاحة قسم أجهزة الاستشعار القابلة للارتداء.",
    },
  ]

  return (
    <div className="admin-tab-pane" data-testid="admin-settings-tab">
      <div className="admin-pane-header">
        <div>
          <span className="admin-section-kicker">
            {isAr ? "التحكم المحلي بالموقع" : "Local Browser Runtime Controls"}
          </span>
          <h2>
            {isAr ? "إعدادات الموقع والإشراف" : "Website Controls & Moderation"}
          </h2>
          <p>
            {isAr
              ? "التغييرات هنا تُحفظ محلياً وتؤثر فوراً على الصفحة الرئيسية ونافذة التسجيل والباقات والرياضات والمجتمع في هذا المتصفح."
              : "Changes save to local browser storage and immediately affect the landing banner, auth registration gate, pricing visibility, active sports, and community feed in this browser."}
          </p>
        </div>

        <div className="admin-header-actions-group">
          <span className="admin-source-tag">
            <i className="admin-sem-dot is-warn" aria-hidden="true" />
            <span>
              {isAr
                ? "تحكم محلي بالمتصفح"
                : "Local Browser Runtime Control"}
            </span>
          </span>
          <button
            type="button"
            className="admin-secondary-btn"
            onClick={handleReset}
          >
            <AdminIcon name="refresh" size={14} />
            <span>{isAr ? "إعادة ضبط" : "Reset defaults"}</span>
          </button>
          <button
            type="button"
            className="admin-primary-btn"
            data-testid="admin-save-site-config-btn"
            onClick={handleSave}
          >
            <AdminIcon name="save" size={14} />
            <span>{isAr ? "حفظ وتطبيق" : "Save & apply"}</span>
          </button>
        </div>
      </div>

      {/* Announcement Banner Card */}
      <section className="admin-telemetry-panel" style={{ marginBottom: 20 }}>
        <div className="admin-telemetry-panel-header">
          <div className="admin-panel-title-with-icon">
            <AdminIcon name="megaphone" size={16} />
            <h4>{isAr ? "شريط الإعلانات (محلي بهذا المتصفح فقط)" : "Browser Announcement Banner (Local Only)"}</h4>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={draft.banner.enabled}
            data-testid="admin-banner-enabled-toggle"
            className={`admin-switch-btn ${draft.banner.enabled ? "on" : ""}`}
            onClick={() => updateBanner("enabled", !draft.banner.enabled)}
          >
            <span className="admin-switch-handle" />
          </button>
        </div>

        <div className="admin-controls-form-grid">
          <label className="admin-field-label">
            <span>{isAr ? "نص الإعلان (إنجليزي)" : "Banner Message (EN)"}</span>
            <input
              type="text"
              dir="ltr"
              data-testid="admin-banner-text-en"
              value={draft.banner.textEn}
              onChange={(e) => updateBanner("textEn", e.target.value)}
            />
          </label>

          <label className="admin-field-label">
            <span>{isAr ? "نص الإعلان (عربي)" : "Banner Message (AR)"}</span>
            <input
              type="text"
              dir="rtl"
              value={draft.banner.textAr}
              onChange={(e) => updateBanner("textAr", e.target.value)}
            />
          </label>

          <label className="admin-field-label">
            <span>{isAr ? "المظهر" : "Tone"}</span>
            <select
              value={draft.banner.tone}
              onChange={(e) => updateBanner("tone", e.target.value as BannerTone)}
            >
              <option value="gold">{isAr ? "ذهبي ملكي" : "Obsidian Gold"}</option>
              <option value="obsidian">{isAr ? "أسود هادئ" : "Subtle Obsidian"}</option>
              <option value="alert">{isAr ? "تنبيه عاجل" : "Alert Notice"}</option>
            </select>
          </label>

          <label className="admin-field-label">
            <span>{isAr ? "وجهة الزر" : "CTA Target"}</span>
            <select
              value={draft.banner.ctaTarget}
              onChange={(e) =>
                updateBanner("ctaTarget", e.target.value as BannerCtaTarget)
              }
            >
              <option value="Plans">{isAr ? "صفحة الباقات" : "Plans Page"}</option>
              <option value="Support">{isAr ? "الدعم الفني" : "Support Page"}</option>
              <option value="Explore">{isAr ? "الاستكشاف" : "Explore Feed"}</option>
              <option value="none">{isAr ? "بدون زر" : "No CTA"}</option>
            </select>
          </label>

          <label className="admin-field-label">
            <span>{isAr ? "نص الزر (إنجليزي)" : "CTA Label (EN)"}</span>
            <input
              type="text"
              dir="ltr"
              value={draft.banner.ctaLabelEn}
              onChange={(e) => updateBanner("ctaLabelEn", e.target.value)}
            />
          </label>

          <label className="admin-field-label">
            <span>{isAr ? "نص الزر (عربي)" : "CTA Label (AR)"}</span>
            <input
              type="text"
              dir="rtl"
              value={draft.banner.ctaLabelAr}
              onChange={(e) => updateBanner("ctaLabelAr", e.target.value)}
            />
          </label>
        </div>

        <div className="admin-banner-preview" data-tone={draft.banner.tone}>
          <span className="admin-banner-preview-label">
            {isAr ? "معاينة:" : "Preview:"}
          </span>
          <span>{isAr ? draft.banner.textAr : draft.banner.textEn}</span>
          {draft.banner.ctaTarget !== "none" && (
            <span className="admin-banner-preview-cta">
              {isAr ? draft.banner.ctaLabelAr : draft.banner.ctaLabelEn}
            </span>
          )}
        </div>
      </section>

      {/* Feature Flags & Maintenance */}
      <section className="admin-telemetry-panel" style={{ marginBottom: 20 }}>
        <div className="admin-telemetry-panel-header">
          <div className="admin-panel-title-with-icon">
            <AdminIcon name="settings" size={16} />
            <h4>{isAr ? "مفاتيح المزايا والصيانة" : "Site Feature Flags & Maintenance"}</h4>
          </div>
        </div>

        <div className="admin-flags-grid">
          {flags.map((flag) => {
            const isOn = Boolean(draft[flag.key])
            return (
              <div key={flag.key} className="admin-flag-card">
                <div>
                  <strong>{isAr ? flag.titleAr : flag.titleEn}</strong>
                  <p>{isAr ? flag.descAr : flag.descEn}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isOn}
                  aria-label={isAr ? flag.titleAr : flag.titleEn}
                  data-testid={`admin-flag-${flag.key}`}
                  className={`admin-switch-btn ${isOn ? "on" : ""}`}
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      [flag.key]: !prev[flag.key],
                    }))
                  }
                >
                  <span className="admin-switch-handle" />
                </button>
              </div>
            )
          })}
        </div>

        {draft.maintenanceMode && (
          <div className="admin-controls-form-grid" style={{ marginTop: 14 }}>
            <label className="admin-field-label">
              <span>{isAr ? "رسالة الصيانة (إنجليزي)" : "Maintenance Message (EN)"}</span>
              <input
                type="text"
                dir="ltr"
                value={draft.maintenanceMessageEn}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    maintenanceMessageEn: e.target.value,
                  }))
                }
              />
            </label>
            <label className="admin-field-label">
              <span>{isAr ? "رسالة الصيانة (عربي)" : "Maintenance Message (AR)"}</span>
              <input
                type="text"
                dir="rtl"
                value={draft.maintenanceMessageAr}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    maintenanceMessageAr: e.target.value,
                  }))
                }
              />
            </label>
          </div>
        )}
      </section>

      {/* Quick Active Sports Matrix */}
      <section className="admin-telemetry-panel" style={{ marginBottom: 20 }}>
        <div className="admin-telemetry-panel-header">
          <div className="admin-panel-title-with-icon">
            <AdminIcon name="sliders" size={16} />
            <h4>{isAr ? "تفعيل الرياضات السريع" : "Quick Active Sports Matrix"}</h4>
          </div>
          <small className="admin-panel-subtitle">
            {isAr
              ? "يحدّث محدد الرياضات في هذا المتصفح فقط (تخزين محلي)"
              : "Updates sport selectors in this browser only (stored locally)"}
          </small>
        </div>

        <div className="admin-sports-matrix">
          {sportSchemas.map((schema) => (
            <button
              key={schema.id}
              type="button"
              className={`admin-sport-chip-toggle ${schema.is_active ? "active" : ""}`}
              aria-pressed={schema.is_active}
              data-testid={`admin-quick-sport-${schema.id}`}
              onClick={() => onToggleSportAndPersist(schema.id)}
            >
              <i
                className={`admin-sem-dot ${schema.is_active ? "is-ok" : "is-warn"}`}
                aria-hidden="true"
              />
              <span>{schema.name}</span>
              <small>
                {schema.is_active
                  ? isAr
                    ? "نشطة"
                    : "Active"
                  : isAr
                    ? "قريباً"
                    : "Soon"}
              </small>
            </button>
          ))}
        </div>
      </section>

      {/* Community Feed Moderation */}
      <section className="admin-telemetry-panel">
        <div className="admin-telemetry-panel-header">
          <div className="admin-panel-title-with-icon">
            <AdminIcon name="shield" size={16} />
            <h4>{isAr ? "إشراف منشورات المجتمع" : "Community Post Moderation"}</h4>
          </div>
          <button
            type="button"
            className="admin-secondary-btn"
            onClick={onRefreshPosts}
          >
            <AdminIcon name="refresh" size={14} />
            <span>{isAr ? "تحديث المنشورات" : "Refresh posts"}</span>
          </button>
        </div>

        {feedPosts.length === 0 ? (
          <AdminEmptyState
            icon="fileText"
            compact
            title={isAr ? "لا توجد منشورات محفوظة محلياً" : "No local community posts stored"}
            description={
              isAr
                ? "المنشورات المنشورة في صفحة الاستكشاف ستظهر هنا للمراجعة أو الحذف."
                : "Posts published inside Explore will appear here for review or removal."
            }
          />
        ) : (
          <div className="admin-moderation-list">
            {feedPosts.slice(0, 12).map((post) => (
              <div key={post.id} className="admin-moderation-row">
                <div className="admin-moderation-body">
                  <div className="admin-moderation-meta">
                    <strong>{String(post.authorName || post.author || post.user || "Member")}</strong>
                    <span className="admin-gold-chip">{String(post.sport || "Volleyball")}</span>
                  </div>
                  <p>
                    {String(
                      post.newsHeadline ||
                        post.content ||
                        post.caption ||
                        post.text ||
                        "(No caption)",
                    ).slice(0, 160)}
                  </p>
                </div>
                <button
                  type="button"
                  className="admin-sm-btn danger"
                  onClick={() => onModeratePost(String(post.id))}
                >
                  <AdminIcon name="trash" size={13} />
                  <span>{isAr ? "إزالة" : "Remove"}</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default AdminWebsiteControlsTab

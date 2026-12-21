export function maskAccessCode(code: string): string {
  const clean = (code || "").trim()
  if (!clean) return "••••"
  const parts = clean.split("-")
  if (parts.length >= 3) {
    return `${parts[0]}-••••-${parts[parts.length - 1]}`
  }
  if (clean.length <= 4) {
    return "••••"
  }
  return `••••${clean.slice(-3)}`
}

const STORAGE_KEY_LABELS: Record<string, { en: string; ar: string }> = {
  scot_site_banner_v1: {
    en: "Site Banner Settings",
    ar: "إعدادات شريط الموقع",
  },
  scot_site_config_v1: {
    en: "Website Controls Store",
    ar: "إعدادات التحكم بالموقع",
  },
  scot_admin_sport_schemas: {
    en: "Sport Schema Overrides",
    ar: "إعدادات الرياضات المحلية",
  },
  scot_admin_profiles_local: {
    en: "Local Member Directory",
    ar: "دليل الأعضاء المحلي",
  },
  scot_admin_audit_logs: {
    en: "Local Audit Journal",
    ar: "سجل التدقيق المحلي",
  },
  scot_admin_security_events: {
    en: "Security Events Store",
    ar: "سجل أحداث الأمان",
  },
  scot_admin_special_codes: {
    en: "Access Code Registry",
    ar: "سجل أكواد الاعتماد",
  },
  scot_admin_registrations: {
    en: "Accreditation Queue Store",
    ar: "بيانات طلبات الاعتماد",
  },
  scot_active_admin_session: {
    en: "Admin Session Token",
    ar: "جلسة المدير الحالية",
  },
  scot_support_feedback: {
    en: "Support Inbox Storage",
    ar: "تخزين صندوق الدعم",
  },
  scot_media_clips: {
    en: "Saved Video Clips",
    ar: "مقاطع الفيديو المحفوظة",
  },
  scot_player_vault: {
    en: "Athlete Report Vault",
    ar: "خزنة تقارير اللاعبين",
  },
  scot_user_settings: {
    en: "Workspace Preferences",
    ar: "تفضيلات مساحة العمل",
  },
}

export function humanizeStorageKey(key: string, lang: "en" | "ar" = "en"): string {
  const clean = (key || "").trim()
  if (!clean) return lang === "ar" ? "تخزين محلي" : "Local Storage"
  const known = STORAGE_KEY_LABELS[clean]
  if (known) return known[lang]
  if (/^(scot|scoutai)_[a-z0-9_]+$/i.test(clean)) {
    const stripped = clean
      .replace(/^(scot|scoutai)_/i, "")
      .replace(/_v\d+$/i, "")
      .split("_")
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ")
    return lang === "ar" ? `إعداد محلي (${stripped})` : stripped
  }
  return clean
}

const ACTION_LABELS: Record<string, { en: string; ar: string }> = {
  APPROVE_ACCREDITATION: {
    en: "Approved accreditation",
    ar: "اعتماد طلب انضمام",
  },
  REJECT_ACCREDITATION: {
    en: "Declined accreditation",
    ar: "رفض طلب اعتماد",
  },
  VERIFY_USER: {
    en: "Verified member badge",
    ar: "توثيق حساب عضو",
  },
  UNVERIFY_USER: {
    en: "Removed verification badge",
    ar: "إلغاء توثيق عضو",
  },
  UPDATE_ROLE: {
    en: "Updated member role",
    ar: "تعديل دور عضو",
  },
  BAN_USER: {
    en: "Banned account",
    ar: "حظر حساب",
  },
  SUSPEND_USER: {
    en: "Suspended account",
    ar: "تعليق حساب",
  },
  REACTIVATE_USER: {
    en: "Reactivated account",
    ar: "إعادة تفعيل حساب",
  },
  GENERATE_SPECIAL_CODE: {
    en: "Issued access code",
    ar: "إصدار كود اعتماد",
  },
  REVOKE_SPECIAL_CODE: {
    en: "Revoked access code",
    ar: "إلغاء كود اعتماد",
  },
  UPDATE_METRIC_SCHEMA: {
    en: "Saved sport schema",
    ar: "حفظ إعدادات الرياضة",
  },
  RESOLVE_SUPPORT_TICKET: {
    en: "Updated support ticket",
    ar: "تحديث تذكرة دعم",
  },
  SYSTEM_BOOTSTRAP: {
    en: "Console initialized",
    ar: "تهيئة لوحة الإدارة",
  },
  ADD_MEMBER: {
    en: "Added member",
    ar: "إضافة عضو جديد",
  },
  UPDATE_SITE_CONFIG: {
    en: "Updated website controls",
    ar: "تحديث إعدادات الموقع",
  },
  UPDATE_PLAN_CONFIG: {
    en: "Updated plan pricing",
    ar: "تحديث أسعار الباقات",
  },
  MODERATE_POST: {
    en: "Moderated community post",
    ar: "إزالة منشور من المجتمع",
  },
  ADMIN_LOGIN_FAILED: {
    en: "Failed admin sign-in attempt",
    ar: "محاولة دخول إداري فاشلة",
  },
  REPLY_SUPPORT_TICKET: {
    en: "Replied to support ticket",
    ar: "الرد على تذكرة دعم",
  },
  DELETE_SUPPORT_TICKET: {
    en: "Deleted support ticket",
    ar: "حذف تذكرة دعم",
  },
}

export function humanizeAuditAction(action: string, lang: "en" | "ar" = "en"): string {
  const upper = (action || "").trim().toUpperCase()
  if (ACTION_LABELS[upper]) return ACTION_LABELS[upper][lang]
  if (!upper) return lang === "ar" ? "إجراء إداري" : "Admin action"
  return upper
    .split("_")
    .filter(Boolean)
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ")
}

const TARGET_LABELS: Record<string, { en: string; ar: string }> = {
  sport_schema: { en: "Sport Configuration", ar: "إعدادات الرياضة" },
  verification_request: { en: "Accreditation Request", ar: "طلب اعتماد" },
  security_subsystem: { en: "Security Subsystem", ar: "نظام الأمان" },
  support_ticket: { en: "Support Ticket", ar: "تذكرة دعم" },
  special_code: { en: "Access Code", ar: "كود اعتماد" },
  profile: { en: "Member Profile", ar: "ملف عضو" },
  site_config: { en: "Website Controls", ar: "التحكم بالموقع" },
  plan_config: { en: "Subscription Plan", ar: "خطة اشتراك" },
  feed_post: { en: "Community Post", ar: "منشور مجتمع" },
  auth_gateway: { en: "Admin Auth Gateway", ar: "بوابة دخول الإدارة" },
}

export function humanizeTargetType(targetType: string, lang: "en" | "ar" = "en"): string {
  const lower = (targetType || "").trim().toLowerCase()
  if (TARGET_LABELS[lower]) return TARGET_LABELS[lower][lang]
  if (!lower) return lang === "ar" ? "عنصر النظام" : "System Record"
  return lower
    .split("_")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
}

const DETAIL_KEY_LABELS: Record<string, { en: string; ar: string }> = {
  target_name: { en: "Member", ar: "العضو" },
  organization: { en: "Organization", ar: "الجهة" },
  role: { en: "Role", ar: "الدور" },
  old_role: { en: "Previous role", ar: "الدور السابق" },
  new_role: { en: "New role", ar: "الدور الجديد" },
  issuedto: { en: "Issued to", ar: "مُصدر إلى" },
  issuedcode: { en: "Access code", ar: "كود الاعتماد" },
  expiresat: { en: "Expires", ar: "ينتهي في" },
  reason: { en: "Reason", ar: "السبب" },
  notes: { en: "Note", ar: "ملاحظة" },
  sport: { en: "Sport", ar: "الرياضة" },
  metriccount: { en: "Metrics count", ar: "عدد المؤشرات" },
  previous: { en: "Before", ar: "قبل" },
  updated: { en: "After", ar: "بعد" },
  action: { en: "Action", ar: "الإجراء" },
  message: { en: "Summary", ar: "الملخص" },
  status: { en: "Status", ar: "الحالة" },
  subject: { en: "Subject", ar: "الموضوع" },
  storagekey: { en: "Storage", ar: "مصدر التخزين" },
  storage_key: { en: "Storage", ar: "مصدر التخزين" },
  key: { en: "Setting", ar: "الإعداد" },
  email: { en: "Email", ar: "البريد" },
  reply: { en: "Reply", ar: "الرد" },
  source: { en: "Source", ar: "المصدر" },
  plan: { en: "Plan", ar: "الباقة" },
  post_id: { en: "Post ID", ar: "معرّف المنشور" },
}

function humanizeDetailValue(key: string, val: unknown, lang: "en" | "ar"): string {
  if (val === null || val === undefined) return "—"
  if (typeof val === "boolean") {
    return val ? (lang === "ar" ? "نعم" : "Yes") : lang === "ar" ? "لا" : "No"
  }
  if (typeof val === "number") return String(val)
  if (typeof val === "string") {
    const trimmed = val.trim()
    const keyLower = key.toLowerCase()
    if (keyLower.includes("code")) {
      return maskAccessCode(trimmed)
    }
    if (/^(scot|scoutai)_[a-z0-9_]+$/i.test(trimmed)) {
      return humanizeStorageKey(trimmed, lang)
    }
    // Replace inline dev storage keys inside summary strings
    return trimmed.replace(/\b(scot|scoutai)_[a-z0-9_]+\b/gi, (match) =>
      humanizeStorageKey(match, lang),
    )
  }
  if (Array.isArray(val)) {
    return lang === "ar" ? `${val.length} عناصر` : `${val.length} items`
  }
  if (typeof val === "object") {
    const keys = Object.keys(val as Record<string, unknown>)
    return lang === "ar" ? `${keys.length} حقول إضافية` : `${keys.length} nested fields`
  }
  return String(val)
}

export function formatReadableDetailEntries(
  details: Record<string, unknown> | undefined,
  lang: "en" | "ar" = "en",
): Array<{ label: string; value: string }> {
  if (!details || typeof details !== "object") return []
  return Object.entries(details)
    .filter(([, val]) => val !== undefined && val !== null && val !== "")
    .map(([key, val]) => {
      const lower = key.toLowerCase()
      const knownLabel = DETAIL_KEY_LABELS[lower]
      const label = knownLabel
        ? knownLabel[lang]
        : /^(scot|scoutai)_/i.test(key)
          ? humanizeStorageKey(key, lang)
          : key
              .replace(/_/g, " ")
              .replace(/([a-z])([A-Z])/g, "$1 $2")
              .replace(/^./, (c) => c.toUpperCase())
      return {
        label,
        value: humanizeDetailValue(key, val, lang),
      }
    })
}

export function formatExpiryPresetLabel(
  preset: "30d" | "90d" | "365d" | "never" | undefined,
  expiresAt: string | undefined,
  lang: "en" | "ar" = "en",
): string {
  if (preset === "never") return lang === "ar" ? "بدون انتهاء" : "No expiry"
  if (preset === "30d") return expiresAt || (lang === "ar" ? "30 يوم" : "30 days")
  if (preset === "90d") return expiresAt || (lang === "ar" ? "90 يوم" : "90 days")
  if (preset === "365d") return expiresAt || (lang === "ar" ? "سنة واحدة" : "1 year")
  if (expiresAt) return expiresAt
  return lang === "ar" ? "غير محدد" : "Standard"
}

export function computeExpiryDateIso(
  preset: "30d" | "90d" | "365d" | "never",
): string | undefined {
  if (preset === "never") return undefined
  const days = preset === "30d" ? 30 : preset === "90d" ? 90 : 365
  return new Date(Date.now() + days * 86400000).toISOString().slice(0, 10)
}

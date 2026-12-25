export type ProfileTabId =
  | "overview"
  | "personal"
  | "reports"
  | "security"
  | "preferences"
  | "billing"

export interface ProfileExtras {
  bio: string
  specialization: string
  phone: string
  dateOfBirth: string
  tags: string[]
  twoFactorEnabled: boolean
}

export const PROFILE_EXTRAS_KEY = "scot_profile_extras_v1"

export const DEFAULT_PROFILE_EXTRAS: ProfileExtras = {
  bio: "",
  specialization: "",
  phone: "",
  dateOfBirth: "",
  tags: [],
  twoFactorEnabled: false,
}

export function loadProfileExtras(): ProfileExtras {
  try {
    const raw = localStorage.getItem(PROFILE_EXTRAS_KEY)
    if (!raw) return DEFAULT_PROFILE_EXTRAS
    const parsed = JSON.parse(raw) as Partial<ProfileExtras>
    return {
      bio: typeof parsed.bio === "string" ? parsed.bio : "",
      specialization:
        typeof parsed.specialization === "string" ? parsed.specialization : "",
      phone: typeof parsed.phone === "string" ? parsed.phone : "",
      dateOfBirth:
        typeof parsed.dateOfBirth === "string" ? parsed.dateOfBirth : "",
      tags: Array.isArray(parsed.tags)
        ? parsed.tags.filter((t): t is string => typeof t === "string" && t.trim().length > 0).slice(0, 8)
        : [],
      twoFactorEnabled: Boolean(parsed.twoFactorEnabled),
    }
  } catch {
    return DEFAULT_PROFILE_EXTRAS
  }
}

export function saveProfileExtras(extras: ProfileExtras): void {
  try {
    localStorage.setItem(PROFILE_EXTRAS_KEY, JSON.stringify(extras))
  } catch {
    // ignore quota errors
  }
}

export interface PlanMeta {
  id: string
  displayTitle: string
  badgeLabel: string
  videoQuotaLabel: string
  reportsQuotaLabel: string
  athletesQuotaLabel: string
  videoQuotaMax: number
  reportsQuotaMax: number
  athletesQuotaMax: number
  features: string[]
  isPaid: boolean
}

export function getPlanMeta(planId: string | undefined, lang: "en" | "ar"): PlanMeta {
  const isAr = lang === "ar"
  const normalized = (planId || "FREE").trim().toUpperCase()

  if (normalized === "ENTERPRISE" || normalized.includes("ENTERPRISE")) {
    return {
      id: "ENTERPRISE",
      displayTitle: isAr ? "باقة الأندية الكبرى" : "Enterprise Club Plan",
      badgeLabel: isAr ? "أندية النخبة" : "ENTERPRISE",
      videoQuotaLabel: isAr ? "500+ مباراة / شهرياً" : "500+ matches / month",
      reportsQuotaLabel: isAr ? "غير محدودة" : "Unlimited",
      athletesQuotaLabel: isAr ? "1,000+ لاعب" : "1,000+ athletes",
      videoQuotaMax: 500,
      reportsQuotaMax: 500,
      athletesQuotaMax: 1000,
      features: isAr
        ? [
            "500+ تحليل فيديو شهرياً",
            "تقارير ذكاء اصطناعي غير محدودة",
            "إدارة كامل قطاع النادي (1,000+ لاعب)",
            "خادم GPU مخصص وربط مستشعرات ESP32",
          ]
        : [
            "500+ video analyses / month",
            "Unlimited AI scouting reports",
            "Full club roster (1,000+ athletes)",
            "Dedicated GPU queue & ESP32 IoT API",
          ],
      isPaid: true,
    }
  }

  if (normalized === "PRO ACADEMY" || normalized.includes("ACADEMY") || normalized.includes("GOLD")) {
    return {
      id: "PRO ACADEMY",
      displayTitle: isAr ? "باقة الأكاديمية المحترفة" : "Pro Academy Plan",
      badgeLabel: isAr ? "الأكاديمية المحترفة" : "PRO ACADEMY",
      videoQuotaLabel: isAr ? "60 مباراة / شهرياً" : "60 matches / month",
      reportsQuotaLabel: isAr ? "60 تقريراً / شهرياً" : "60 reports / month",
      athletesQuotaLabel: isAr ? "100 ملف لاعب" : "100 athlete profiles",
      videoQuotaMax: 60,
      reportsQuotaMax: 60,
      athletesQuotaMax: 100,
      features: isAr
        ? [
            "60 مباراة شهرياً لتغطية المسابقات",
            "مسح فوري للاعبي الفريق والقمصان",
            "60 ملف تكتيكي موثق شهرياً",
            "تقارير ثنائية اللغة (عربي / إنجليزي)",
          ]
        : [
            "60 match uploads / month",
            "Multi-player CV court scanning",
            "60 verified tactical dossiers / month",
            "Bilingual dossiers (Arabic & English)",
          ],
      isPaid: true,
    }
  }

  if (normalized === "STARTER" || normalized.includes("STARTER")) {
    return {
      id: "STARTER",
      displayTitle: isAr ? "باقة المدرب المستقل" : "Starter Coach Plan",
      badgeLabel: isAr ? "المدرب المستقل" : "STARTER PRO",
      videoQuotaLabel: isAr ? "15 مباراة / شهرياً" : "15 matches / month",
      reportsQuotaLabel: isAr ? "15 تقريراً / شهرياً" : "15 reports / month",
      athletesQuotaLabel: isAr ? "25 ملف لاعب" : "25 athlete profiles",
      videoQuotaMax: 15,
      reportsQuotaMax: 15,
      athletesQuotaMax: 25,
      features: isAr
        ? [
            "15 مباراة شهرياً",
            "90 دقيقة تحليل فيديو",
            "خرائط 6 مناطق والسرعة",
            "دعم الدفع عبر ميزة وفوري كاش",
          ]
        : [
            "15 matches / month",
            "90 mins video processing",
            "6-zone maps & speed review",
            "Meeza & Fawry cash supported",
          ],
      isPaid: true,
    }
  }

  return {
    id: "FREE",
    displayTitle: isAr ? "الباقة المجانية" : "Free Scout Plan",
    badgeLabel: isAr ? "المجانية" : "FREE",
    videoQuotaLabel: isAr ? "3 مباريات / شهرياً" : "3 matches / month",
    reportsQuotaLabel: isAr ? "3 تقارير / شهرياً" : "3 reports / month",
    athletesQuotaLabel: isAr ? "5 ملفات لاعبين" : "5 athlete profiles",
    videoQuotaMax: 3,
    reportsQuotaMax: 3,
    athletesQuotaMax: 5,
    features: isAr
      ? [
          "3 مباريات شهرياً",
          "15 دقيقة فيديو كحد أقصى",
          "3 تقارير بالذكاء الاصطناعي",
          "حتى 5 ملفات لاعبين",
        ]
      : [
          "3 match uploads / month",
          "15 mins video max",
          "3 AI scouting reports",
          "5 athlete profiles",
        ],
    isPaid: false,
  }
}

export interface ProfileStrengthResult {
  percent: number
  nextHint: string
  completedCount: number
  totalCount: number
}

export function computeProfileStrength(params: {
  name: string
  email?: string
  authenticated?: boolean
  city?: string
  country?: string
  bio: string
  specialization: string
  phone: string
  dateOfBirth: string
  hasApiKey: boolean
  hasActivity: boolean
  lang: "en" | "ar"
}): ProfileStrengthResult {
  const isAr = params.lang === "ar"
  const checks: { done: boolean; hintEn: string; hintAr: string }[] = [
    {
      done: params.name.trim().length >= 2,
      hintEn: "Add your display name to reach 100%",
      hintAr: "أضف اسمك الكامل للوصول إلى 100%",
    },
    {
      done: Boolean(params.authenticated && params.email?.trim()),
      hintEn: "Sign in to verify your email address",
      hintAr: "سجّل الدخول لتوثيق بريدك الإلكتروني",
    },
    {
      done: Boolean(params.city?.trim() || params.country?.trim()),
      hintEn: "Add your city and country in Personal Information",
      hintAr: "أضف مدينتك وبلدك في البيانات الشخصية",
    },
    {
      done: params.specialization.trim().length > 0,
      hintEn: "Add your specialization to personalize scouting",
      hintAr: "أضف تخصصك الرياضي لتخصيص التحليل",
    },
    {
      done: params.bio.trim().length >= 12,
      hintEn: "Write a short bio to complete your profile",
      hintAr: "اكتب نبذة مختصرة لإكمال ملفك الشخصي",
    },
    {
      done: Boolean(params.phone.trim() || params.dateOfBirth.trim()),
      hintEn: "Add contact phone or birth date to boost trust",
      hintAr: "أضف رقم الهاتف أو تاريخ الميلاد لتعزيز التوثيق",
    },
    {
      done: params.hasApiKey,
      hintEn: "Connect your Gemini API key in Settings for AI scans",
      hintAr: "اربط مفتاح Gemini في الإعدادات لتفعيل التحليل الذكي",
    },
    {
      done: params.hasActivity,
      hintEn: "Analyze your first video clip to unlock insights",
      hintAr: "حلّل أول فيديو رياضي لتفعيل التقارير والمؤشرات",
    },
  ]

  const completedCount = checks.filter((c) => c.done).length
  const totalCount = checks.length
  const percent = Math.round((completedCount / totalCount) * 100)
  const firstMissing = checks.find((c) => !c.done)

  return {
    percent,
    completedCount,
    totalCount,
    nextHint: firstMissing
      ? isAr
        ? firstMissing.hintAr
        : firstMissing.hintEn
      : isAr
        ? "ملفك مكتمل وجاهز للتحليل الاحترافي"
        : "Your profile is fully configured and ready",
  }
}

export function getProfileCopy(lang: "en" | "ar") {
  const isAr = lang === "ar"
  return {
    breadcrumbHome: isAr ? "الرئيسية" : "Home",
    breadcrumbProfile: isAr ? "الملف الشخصي" : "Profile",
    generalHeading: isAr ? "عام" : "GENERAL",
    sidebar: {
      dashboard: isAr ? "لوحة التحكم" : "Dashboard",
      videoAnalysis: isAr ? "تحليل الفيديو" : "Video Analysis",
      athletes: isAr ? "اللاعبون" : "My Athletes",
      reports: isAr ? "التقارير" : "Reports",
      calendar: isAr ? "مركز الوسائط" : "Media Center",
      messages: isAr ? "استكشاف" : "Explore",
      explore: isAr ? "استكشاف" : "Explore",
      wearable: isAr ? "الأجهزة القابلة للارتداء" : "Wearables",
      profile: isAr ? "الملف الشخصي" : "Profile",
      settings: isAr ? "الإعدادات" : "Settings",
      help: isAr ? "الدعم والمساعدة" : "Help & Support",
      promoTitle: isAr ? "SCOT الذهبية" : "SCOT GOLD",
      promoBody: isAr
        ? "افتح رؤى الذكاء الاصطناعي المتقدمة والتحليل الأوسع والأولوية في الدعم."
        : "Unlock advanced AI insights, expanded match quotas & priority support.",
      upgradePlan: isAr ? "ترقية الباقة" : "Upgrade Plan",
      topSearchPlaceholder: isAr
        ? "ابحث في الفيديوهات أو اللاعبين أو التقارير..."
        : "Search videos, athletes, reports...",
    },
    hero: {
      verifiedAria: isAr ? "حساب موثّق" : "Verified account",
      guestBadge: isAr ? "وضع الضيف" : "Guest Session",
      sampleBadge: isAr ? "معاينة تجريبية" : "Sample Preview",
      memberSincePrefix: isAr ? "عضو منذ" : "SCOT Member since",
      localSession: isAr ? "جلسة محلية" : "Local workspace session",
      defaultBioEmpty: isAr
        ? "أضف نبذة عنك أو تخصصك الرياضي ليظهر بشكل احترافي في تقارير الكشافة والمدربين."
        : "Add a short bio and specialization to personalize your scouting reports and workspace.",
      editProfile: isAr ? "تعديل الملف" : "Edit Profile",
      shareProfile: isAr ? "مشاركة الملف" : "Share Profile",
      shareCopied: isAr ? "تم نسخ رابط وملخص الملف الشخصي" : "Profile summary & link copied to clipboard",
      shareFailed: isAr ? "تعذّر النسخ التلقائي — يمكنك نسخ الرابط يدوياً" : "Could not copy automatically — copy URL from your browser bar",
      profileStrength: isAr ? "اكتمال الملف" : "Profile Strength",
      completeSuffix: isAr ? "مكتمل" : "Complete",
      managePlan: isAr ? "إدارة الباقة" : "Manage Plan",
      viewPlansTitle: "View Subscription Plans & Quotas",
    },
    stats: {
      analyzedVideos: isAr ? "الفيديوهات المحللة" : "Analyzed Videos",
      averageRating: isAr ? "متوسط التقييم" : "Average Rating",
      athletesCoached: isAr ? "الرياضيون المتابعون" : "Athletes Coached",
      reportsGenerated: isAr ? "التقارير المُنشأة" : "Reports Generated",
      savedSuffix: isAr ? "محفوظ" : "saved",
      clipsSuffix: isAr ? "مقاطع" : "clips",
      clipSingular: isAr ? "مقطع" : "clip",
      fromReportsSuffix: isAr ? "تقارير" : "reports",
      fromReportSingular: isAr ? "تقرير" : "report",
      awaitingData: isAr ? "في انتظار التحليل" : "Awaiting analysis",
      viewNetwork: isAr ? "عرض الشبكة" : "View network",
      sampleTag: isAr ? "عينة" : "Sample",
    },
    tabs: {
      overview: isAr ? "نظرة عامة" : "Overview",
      personal: isAr ? "البيانات الشخصية" : "Personal Information",
      reports: isAr ? "التقارير المحفوظة" : "Saved Reports",
      security: isAr ? "الأمان" : "Security",
      preferences: isAr ? "التفضيلات" : "Preferences",
      billing: isAr ? "الفوترة والباقة" : "Billing & Plan",
    },
    accountSettings: {
      title: isAr ? "إعدادات الحساب" : "Account Settings",
      viewAll: isAr ? "عرض الكل" : "View All",
      fullName: isAr ? "الاسم الكامل" : "Full Name",
      emailAddress: isAr ? "البريد الإلكتروني" : "Email Address",
      phoneNumber: isAr ? "رقم الهاتف" : "Phone Number",
      dateOfBirth: isAr ? "تاريخ الميلاد" : "Date of Birth",
      specialization: isAr ? "التخصص" : "Specialization",
      verified: isAr ? "موثّق" : "Verified",
      emailLinked: isAr ? "مرتبط" : "Email linked",
      notSet: isAr ? "غير محدد" : "Not added",
      notSignedIn: isAr ? "غير مسجّل الدخول" : "Not signed in",
    },
    security: {
      title: isAr ? "الأمان" : "Security",
      subtitle: isAr ? "حافظ على حماية حسابك وبياناتك" : "Keep your account protected",
      password: isAr ? "كلمة المرور" : "Password",
      passwordHintAuth: isAr
        ? "تُدار عبر مصادقة SCOT / Supabase الآمنة"
        : "Managed securely via SCOT / Supabase Auth",
      passwordHintGuest: isAr
        ? "سجّل الدخول لإدارة كلمة المرور والحساب"
        : "Sign in to manage account credentials",
      change: isAr ? "تغيير" : "Change",
      signIn: isAr ? "تسجيل الدخول" : "Sign In",
      signOut: isAr ? "تسجيل الخروج" : "Sign Out",
      twoFactor: isAr ? "المصادقة الثنائية" : "Two-Factor Authentication",
      twoFactorBadge: isAr ? "معطّل · معاينة" : "Off · Preview",
      twoFactorHint: isAr
        ? "المصادقة الثنائية غير مفعّلة بعد (معاينة فقط — التحقق من الخادم قريباً)"
        : "Two-factor authentication is not active yet (preview only — server MFA coming soon)",
      twoFactorOn: isAr ? "المصادقة الثنائية غير متاحة بعد (معاينة فقط)" : "2FA is preview only and not active yet",
      twoFactorOff: isAr ? "المصادقة الثنائية معطّلة (معاينة فقط)" : "2FA is off (preview only)",
      activeSessions: isAr ? "الجلسات النشطة" : "Active Sessions",
      activeSessionsHintAuth: isAr ? "جلسة موثّقة واحدة على هذا المتصفح" : "1 authenticated browser session",
      activeSessionsHintGuest: isAr ? "جلسة ضيف محلية غير موثّقة" : "1 local guest browser session",
      manage: isAr ? "إدارة" : "Manage",
      lastLogin: isAr ? "آخر دخول:" : "Last login:",
      currentSession: isAr ? "الجلسة الحالية نشطة" : "Current browser session active",
      apiKeyTitle: isAr ? "مفتاح Gemini AI Vision" : "Gemini AI Vision Key",
      apiKeyConnected: isAr ? "متصل" : "Connected",
      apiKeyMissing: isAr ? "غير مضبوط" : "Not configured",
      apiKeyHint: isAr
        ? "يُستخدم مفتاحك مباشرة من جهازك لفحص الفيديو بالذكاء الاصطناعي."
        : "Used directly from your browser session for AI video scans.",
      configure: isAr ? "إعداد" : "Configure",
    },
    reports: {
      title: isAr ? "التقارير المحفوظة" : "Saved Reports",
      viewAll: isAr ? "عرض جميع التقارير" : "View All Reports",
      browseAll: isAr ? "تصفح جميع التقارير" : "Browse All Reports",
      completed: isAr ? "مكتمل" : "Completed",
      inProgress: isAr ? "قيد المراجعة" : "In Progress",
      openReport: isAr ? "فتح التقرير" : "Open report",
      downloadReport: isAr ? "تصدير التقرير" : "Export report",
      emptyTitle: isAr ? "لا توجد تقارير محفوظة بعد" : "No saved reports yet",
      emptyBody: isAr
        ? "ارفع فيديو رياضي في استوديو التحليل بالأسفل لإنشاء أول تقرير موثّق."
        : "Upload match or training footage in the Analysis Studio below to generate your first verified report.",
      startAnalysis: isAr ? "ابدأ تحليل فيديو" : "Start Video Analysis",
      searchPlaceholder: isAr ? "ابحث باللاعب أو الرياضة أو التاريخ..." : "Search by athlete, sport, or date...",
      filterAll: isAr ? "الكل" : "All",
      filterCompleted: isAr ? "مكتملة" : "Completed",
      filterInProgress: isAr ? "قيد المراجعة" : "In Progress",
      openMediaCenter: isAr ? "فتح مركز الوسائط" : "Open Media Center",
      reportCountLabel: isAr ? "تقارير" : "reports",
      reportCountSingular: isAr ? "تقرير" : "report",
      reportCountDual: isAr ? "تقريران" : "reports",
    },
    personalForm: {
      title: isAr ? "البيانات الشخصية والمهنية" : "Personal & Coaching Details",
      subtitle: isAr
        ? "تُحفظ هذه التعديلات مباشرة في حسابك المحلي وتظهر في هوية الملف والتقارير."
        : "Changes update your profile header and report metadata immediately.",
      city: isAr ? "المدينة" : "City",
      country: isAr ? "الدولة" : "Country",
      bio: isAr ? "النبذة التعريفية" : "Bio",
      bioPlaceholder: isAr
        ? "مثال: مدرب أداء كرة طائرة متخصص في تحليل الفيديو والقفز العمودي."
        : "e.g., Volleyball performance coach focused on video mechanics and vertical power.",
      specializationPlaceholder: isAr
        ? "مثال: تحليل الأداء والتكتيك"
        : "e.g., Performance Analysis & Tactics",
      phonePlaceholder: isAr ? "أضف رقم الهاتف" : "Add phone number",
      tagsLabel: isAr ? "الوسوم والتخصصات (مفصولة بفاصلة)" : "Focus Tags (comma separated)",
      tagsPlaceholder: isAr
        ? "كرة طائرة, تحليل فيديو, قفز عمودي"
        : "Volleyball, Video Analysis, Vertical Power",
      saveBtn: isAr ? "حفظ التعديلات" : "Save Changes",
      savedToast: isAr ? "تم حفظ بيانات الملف الشخصي" : "Profile details saved",
      cancel: isAr ? "إلغاء" : "Cancel",
    },
    preferences: {
      title: isAr ? "التفضيلات وإعدادات مساحة العمل" : "Workspace Preferences",
      language: isAr ? "اللغة واتجاه الواجهة" : "Language & Direction",
      languageHint: isAr ? "التبديل الفوري بين الإنجليزية (LTR) والعربية (RTL)" : "Switch instantly between English (LTR) and Arabic (RTL)",
      theme: isAr ? "المظهر" : "Appearance Theme",
      themeHint: isAr ? "اختر بين المظهر الأسود والذهبي أو الفاتح" : "Choose between obsidian dark/gold or light theme",
      demoLabel: isAr ? "بيانات المعاينة التجريبية" : "Sample Preview Data",
      demoHint: isAr
        ? "إظهار أو إخفاء المقاطع والتقارير التجريبية في مساحة العمل"
        : "Show or hide clearly labeled sample previews in your workspace",
      aiModel: isAr ? "نموذج الذكاء الاصطناعي النشط" : "Active AI Vision Model",
      openFullSettings: isAr ? "فتح الإعدادات المتقدمة" : "Open Full Settings",
      networkTitle: isAr ? "الشبكة والمتابعة" : "Network Connections",
      followers: isAr ? "المتابعون" : "Followers",
      following: isAr ? "يتابع" : "Following",
    },
    billing: {
      title: isAr ? "الباقة الحالية والاستخدام" : "Current Plan & Usage",
      usageTitle: isAr ? "ملخص الاستهلاك" : "Workspace Usage",
      videosUsed: isAr ? "المقاطع المرفوعة" : "Uploaded Clips",
      reportsUsed: isAr ? "التقارير المحفوظة" : "Saved Reports",
      athletesUsed: isAr ? "الرياضيون المتتبعون" : "Tracked Athletes",
      featuresTitle: isAr ? "مزايا الباقة" : "Included in your plan",
      changePlan: isAr ? "استكشاف الباقات والترقية" : "View Plans & Upgrade",
      noRenewalNote: isAr
        ? "تُدار حالة الفوترة والتجديد مباشرة عبر صفحة الباقات."
        : "Billing status and plan renewals are managed through the Plans page.",
    },
    studio: {
      heading: isAr ? "استوديو تحليل الفيديو والوسائط" : "Video Analysis & Media Studio",
      subheading: isAr
        ? "ارفع فيديو جديداً، افحص اللاعبين بالذكاء الاصطناعي، وصدّر تقارير الأداء الموثّقة."
        : "Upload match footage, run AI athlete detection, inspect live cameras, and export verified reports.",
    },
  }
}

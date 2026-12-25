export type AdminTabId =
  | "overview"
  | "telemetry"
  | "members"
  | "approvals"
  | "codes"
  | "support"
  | "audit"
  | "settings"
  | "metrics"

export interface AdminStrings {
  brandTitle: string
  brandBadge: string
  brandSubtitle: string
  dataSourceLabel: string
  sourceFallback: string
  sourceLive: string
  fallbackBannerTitle: string
  fallbackBannerDesc: string
  retrySync: string
  pendingAudit: string
  applicants: string
  sportsLabel: string
  activeOfTotal: string
  athletesLabel: string
  listed: string
  themeLabel: string
  obsidianMode: string
  oledMode: string
  returnToApp: string
  signOut: string
  sidebarHeading: string
  systemHeading: string
  openMenu: string
  closeMenu: string
  globalSearchPlaceholder: string
  addMemberBtn: string
  notificationsLabel: string
  noNotifications: string
  timeframeLabels: Record<"7d" | "30d" | "12m", string>
  sidebarStatusTitle: string
  sidebarStatusLive: string
  sidebarStatusFallback: string
  sidebarStatusBtn: string
  welcomePrefix: string
  welcomeSuffix: string
  tabs: Record<AdminTabId, { title: string; subtitle: string }>
  auth: {
    loadingTitle: string
    loadingDesc: string
    restrictedKicker: string
    restrictedTitle: string
    restrictedDesc: string
    authenticatedUser: string
    assignedRole: string
    rlsPolicy: string
    signOutSession: string
    elevateDev: string
    returnDashboard: string
    gatewayKicker: string
    gatewayTitle: string
    gatewayDesc: string
    emailLabel: string
    passwordLabel: string
    submitBtn: string
    submittingBtn: string
    devShortcutLabel: string
    devShortcutBtn: string
    backToMain: string
  }
}

export const ADMIN_I18N: Record<"en" | "ar", AdminStrings> = {
  en: {
    brandTitle: "SCOT",
    brandBadge: "ADMIN",
    brandSubtitle: "Accreditation & Operations Console",
    dataSourceLabel: "DATA SOURCE",
    sourceFallback: "LOCAL FALLBACK",
    sourceLive: "DATABASE LIVE",
    fallbackBannerTitle: "LOCAL FALLBACK — Offline Workspace Data",
    fallbackBannerDesc:
      "Showing local browser fallback records because the database returned no live rows or is unreachable. Website Controls & Plan Overrides still apply immediately to this browser.",
    retrySync: "Retry sync",
    pendingAudit: "PENDING",
    applicants: "requests",
    sportsLabel: "SPORTS",
    activeOfTotal: "active",
    athletesLabel: "ATHLETES",
    listed: "listed",
    themeLabel: "Surface",
    obsidianMode: "Obsidian",
    oledMode: "OLED",
    returnToApp: "Return to SCOT",
    signOut: "Sign out",
    sidebarHeading: "Operations",
    systemHeading: "System",
    openMenu: "Open admin navigation",
    closeMenu: "Close admin navigation",
    globalSearchPlaceholder: "Search members, codes, tickets…",
    addMemberBtn: "Add Member",
    notificationsLabel: "Notifications",
    noNotifications: "All caught up — no pending items.",
    timeframeLabels: {
      "7d": "Last 7 Days",
      "30d": "Last 30 Days",
      "12m": "Last 12 Months",
    },
    sidebarStatusTitle: "Control Center",
    sidebarStatusLive: "Database connected & synced.",
    sidebarStatusFallback: "Local fallback mode active.",
    sidebarStatusBtn: "View Status",
    welcomePrefix: "Welcome back,",
    welcomeSuffix: "— here's what's happening at SCOT today.",
    tabs: {
      overview: {
        title: "Overview",
        subtitle: "Command dashboard & status",
      },
      telemetry: {
        title: "Analytics",
        subtitle: "Metrics & WebGPU diagnostics",
      },
      members: {
        title: "Members",
        subtitle: "Roles, badges & standing",
      },
      approvals: {
        title: "Registrations",
        subtitle: "Club & Scout review queue",
      },
      codes: {
        title: "Plans & Codes",
        subtitle: "Pricing overrides & access keys",
      },
      support: {
        title: "Support",
        subtitle: "Tickets, replies & feedback",
      },
      audit: {
        title: "Security",
        subtitle: "Audit events & posture",
      },
      settings: {
        title: "Website Controls",
        subtitle: "Banner, flags & moderation",
      },
      metrics: {
        title: "Sport Schemas",
        subtitle: "Active sports & thresholds",
      },
    },
    auth: {
      loadingTitle: "Checking Governance Clearance",
      loadingDesc:
        "Querying Supabase Auth session and Row-Level Security profiles.",
      restrictedKicker: "Security Clearance Restricted",
      restrictedTitle: "Unauthorized Access",
      restrictedDesc:
        "Admin access is Yussef only. Your authenticated account is not the SCOT admin account.",
      authenticatedUser: "Authenticated user",
      assignedRole: "Assigned role",
      rlsPolicy: "RLS policy",
      signOutSession: "Sign out current session",
      elevateDev: "Enter as Yussef, the admin (Developer Preview)",
      returnDashboard: "Return to SCOT dashboard",
      gatewayKicker: "Central Security Gateway",
      gatewayTitle: "SCOT Admin Console",
      gatewayDesc:
        "Admin access is Yussef only. Sign in with Yussef's admin credentials.",
      emailLabel: "Admin Email (Yussef only)",
      passwordLabel: "Access Key / Password",
      submitBtn: "Access Governance Portal",
      submittingBtn: "Authenticating…",
      devShortcutLabel: "Developer preview shortcut",
      devShortcutBtn: "Instant enter as Yussef Essam (admin — Yussef only)",
      backToMain: "Return to main application",
    },
  },
  ar: {
    brandTitle: "إدارة SCOT",
    brandBadge: "مشرف",
    brandSubtitle: "إدارة الاعتماد والعمليات المركزية",
    dataSourceLabel: "مصدر البيانات",
    sourceFallback: "بيانات محلية بديلة",
    sourceLive: "متصل بقاعدة البيانات",
    fallbackBannerTitle: "بيانات محلية بديلة (LOCAL FALLBACK)",
    fallbackBannerDesc:
      "يتم عرض سجلات محلية بديلة لأن قاعدة البيانات لم تُعد بيانات مباشرة أو تعذر الاتصال بها. إعدادات الموقع والباقات تُطبّق فوراً على هذا المتصفح.",
    retrySync: "إعادة المحاولة",
    pendingAudit: "معلّق",
    applicants: "طلب",
    sportsLabel: "الرياضات",
    activeOfTotal: "نشطة",
    athletesLabel: "اللاعبون",
    listed: "مدرج",
    themeLabel: "السطح",
    obsidianMode: "أوبسيديان",
    oledMode: "OLED",
    returnToApp: "رجوع للتطبيق",
    signOut: "خروج",
    sidebarHeading: "العمليات",
    systemHeading: "النظام",
    openMenu: "افتح قائمة الإدارة",
    closeMenu: "اقفل قائمة الإدارة",
    globalSearchPlaceholder: "ابحث في الأعضاء أو الأكواد أو التذاكر…",
    addMemberBtn: "إضافة عضو",
    notificationsLabel: "الإشعارات",
    noNotifications: "لا توجد إشعارات أو طلبات معلّقة.",
    timeframeLabels: {
      "7d": "آخر 7 أيام",
      "30d": "آخر 30 يوماً",
      "12m": "آخر 12 شهراً",
    },
    sidebarStatusTitle: "مركز التحكم",
    sidebarStatusLive: "قاعدة البيانات متصلة.",
    sidebarStatusFallback: "وضع البيانات المحلية نشط.",
    sidebarStatusBtn: "عرض الحالة",
    welcomePrefix: "مرحباً بعودتك،",
    welcomeSuffix: "— إليك ملخص منصة SCOT اليوم.",
    tabs: {
      overview: {
        title: "نظرة عامة",
        subtitle: "لوحة القيادة والحالة",
      },
      telemetry: {
        title: "التحليلات",
        subtitle: "الإحصاءات وتشخيص WebGPU",
      },
      members: {
        title: "الأعضاء",
        subtitle: "الأدوار والتوثيق والحالة",
      },
      approvals: {
        title: "الطلبات",
        subtitle: "مراجعة الأندية والكشافين",
      },
      codes: {
        title: "الباقات والأكواد",
        subtitle: "الأسعار وأكواد الاعتماد",
      },
      support: {
        title: "الدعم",
        subtitle: "التذاكر والردود والملاحظات",
      },
      audit: {
        title: "الأمان",
        subtitle: "سجل التدقيق وحالة الأمان",
      },
      settings: {
        title: "إعدادات الموقع",
        subtitle: "الشريط والمزايا والإشراف",
      },
      metrics: {
        title: "مخططات الرياضات",
        subtitle: "تفعيل الرياضات والحدود",
      },
    },
    auth: {
      loadingTitle: "جاري التحقق من الصلاحيات",
      loadingDesc: "يتم فحص جلسة الدخول وسياسات الأمان في قاعدة البيانات.",
      restrictedKicker: "الصلاحية غير كافية",
      restrictedTitle: "دخول غير مصرح به",
      restrictedDesc:
        "صلاحية الإدارة ليوسف فقط. الحساب المسجل حالياً ليس حساب مدير SCOT.",
      authenticatedUser: "المستخدم الحالي",
      assignedRole: "الدور المسند",
      rlsPolicy: "سياسة الأمان",
      signOutSession: "تسجيل الخروج من الجلسة",
      elevateDev: "الدخول كيوسف، المدير (معاينة التطوير)",
      returnDashboard: "الرجوع للوحة تحكم SCOT",
      gatewayKicker: "بوابة الأمان المركزية",
      gatewayTitle: "لوحة تحكم إدارة SCOT",
      gatewayDesc:
        "صلاحية الإدارة ليوسف فقط. سجّل الدخول ببيانات مدير SCOT الخاصة بيوسف.",
      emailLabel: "بريد الإدارة (يوسف فقط)",
      passwordLabel: "كلمة المرور / مفتاح الدخول",
      submitBtn: "دخول لوحة الحوكمة",
      submittingBtn: "جاري التحقق…",
      devShortcutLabel: "اختصار معاينة التطوير",
      devShortcutBtn: "دخول فوري كـ Yussef Essam (المدير — يوسف فقط)",
      backToMain: "الرجوع للتطبيق الرئيسي",
    },
  },
}

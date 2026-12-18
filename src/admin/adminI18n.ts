export type AdminTabId =
  | "overview"
  | "members"
  | "approvals"
  | "metrics"
  | "telemetry"
  | "codes"
  | "audit"

export interface AdminStrings {
  brandTitle: string
  brandBadge: string
  brandSubtitle: string
  pendingAudit: string
  applicants: string
  registeredUsers: string
  members: string
  aiVision: string
  ready: string
  themeLabel: string
  returnToApp: string
  signOut: string
  sidebarHeading: string
  openMenu: string
  closeMenu: string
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
    brandTitle: "SCOT ADMIN",
    brandBadge: "CLEARANCE ALPHA",
    brandSubtitle: "Central Accreditation & Governance Console",
    pendingAudit: "PENDING AUDIT",
    applicants: "applicants",
    registeredUsers: "MEMBERS",
    members: "registered",
    aiVision: "AI VISION",
    ready: "FPS READY",
    themeLabel: "THEME",
    returnToApp: "Return to SCOT",
    signOut: "Sign out",
    sidebarHeading: "Governance Modules",
    openMenu: "Open admin navigation",
    closeMenu: "Close admin navigation",
    tabs: {
      overview: {
        title: "Overview",
        subtitle: "KPIs, hubs & GPU health",
      },
      members: {
        title: "Member Directory",
        subtitle: "Roles, badges & standing",
      },
      approvals: {
        title: "Accreditation Queue",
        subtitle: "Club & Scout review",
      },
      metrics: {
        title: "Sports Schemas",
        subtitle: "Thresholds & visibility",
      },
      telemetry: {
        title: "WebGPU Diagnostics",
        subtitle: "Latency & shader state",
      },
      codes: {
        title: "Special Codes",
        subtitle: "Issue & revoke keys",
      },
      audit: {
        title: "Audit Journal",
        subtitle: "Security activity log",
      },
    },
    auth: {
      loadingTitle: "Checking Governance Clearance",
      loadingDesc:
        "Querying Supabase Auth session and Row-Level Security profiles.",
      restrictedKicker: "Security Clearance Restricted",
      restrictedTitle: "Unauthorized Access",
      restrictedDesc:
        "Your authenticated account does not possess the admin role in the SCOT platform database.",
      authenticatedUser: "Authenticated user",
      assignedRole: "Assigned role",
      rlsPolicy: "RLS policy",
      signOutSession: "Sign out current session",
      elevateDev: "Elevate to Admin (Developer Preview)",
      returnDashboard: "Return to SCOT dashboard",
      gatewayKicker: "Central Security Gateway",
      gatewayTitle: "SCOT Admin Console",
      gatewayDesc:
        "Elevated access required. Sign in with administrator credentials.",
      emailLabel: "Administrator Email",
      passwordLabel: "Access Key / Password",
      submitBtn: "Access Governance Portal",
      submittingBtn: "Authenticating…",
      devShortcutLabel: "Developer preview shortcut",
      devShortcutBtn: "Instant enter as Primary Admin (Yussef Essam)",
      backToMain: "Return to main application",
    },
  },
  ar: {
    brandTitle: "إدارة SCOT",
    brandBadge: "صلاحية كاملة",
    brandSubtitle: "لوحة الاعتماد والحوكمة المركزية",
    pendingAudit: "طلبات معلّقة",
    applicants: "طلب",
    registeredUsers: "الأعضاء",
    members: "مسجّل",
    aiVision: "محرك الرؤية",
    ready: "فريم/ث جاهز",
    themeLabel: "المظهر",
    returnToApp: "رجوع للتطبيق",
    signOut: "خروج",
    sidebarHeading: "أقسام الإدارة",
    openMenu: "افتح قائمة الإدارة",
    closeMenu: "اقفل قائمة الإدارة",
    tabs: {
      overview: {
        title: "نظرة عامة",
        subtitle: "المؤشرات والمدن والأداء",
      },
      members: {
        title: "دليل الأعضاء",
        subtitle: "الأدوار والتوثيق والحالة",
      },
      approvals: {
        title: "طلبات الاعتماد",
        subtitle: "مراجعة الأندية والكشافين",
      },
      metrics: {
        title: "إعدادات الرياضات",
        subtitle: "الحدود وإظهار المؤشرات",
      },
      telemetry: {
        title: "تشخيص WebGPU",
        subtitle: "زمن المعالجة والـ Shaders",
      },
      codes: {
        title: "أكواد الاعتماد",
        subtitle: "إصدار وإلغاء الأكواد",
      },
      audit: {
        title: "سجل التدقيق",
        subtitle: "العمليات الإدارية الموثقة",
      },
    },
    auth: {
      loadingTitle: "جاري التحقق من الصلاحيات",
      loadingDesc: "يتم فحص جلسة الدخول وسياسات الأمان في قاعدة البيانات.",
      restrictedKicker: "الصلاحية غير كافية",
      restrictedTitle: "دخول غير مصرح به",
      restrictedDesc:
        "الحساب المسجل حالياً لا يمتلك صلاحية مدير في منصة SCOT. هذه اللوحة مخصصة للإدارة فقط.",
      authenticatedUser: "المستخدم الحالي",
      assignedRole: "الدور المسند",
      rlsPolicy: "سياسة الأمان",
      signOutSession: "تسجيل الخروج من الجلسة",
      elevateDev: "الدخول بصلاحية مدير (معاينة التطوير)",
      returnDashboard: "الرجوع للوحة تحكم SCOT",
      gatewayKicker: "بوابة الأمان المركزية",
      gatewayTitle: "لوحة تحكم إدارة SCOT",
      gatewayDesc:
        "الدخول يتطلب صلاحيات إدارية. سجّل الدخول ببيانات المشرف المعتمدة.",
      emailLabel: "البريد الإلكتروني للإدارة",
      passwordLabel: "كلمة المرور / مفتاح الدخول",
      submitBtn: "دخول لوحة الحوكمة",
      submittingBtn: "جاري التحقق…",
      devShortcutLabel: "اختصار معاينة التطوير",
      devShortcutBtn: "دخول فوري كمدير رئيسي (Yussef Essam)",
      backToMain: "الرجوع للتطبيق الرئيسي",
    },
  },
}

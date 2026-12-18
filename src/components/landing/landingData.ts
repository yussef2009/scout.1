import type { LandingIconName } from "./LandingIcons"

export interface LandingNavItem {
  id: "features" | "how-it-works" | "roles" | "pricing"
  href: string
  labelEn: string
  labelAr: string
}

export const LANDING_NAV_ITEMS: readonly LandingNavItem[] = [
  {
    id: "features",
    href: "#features",
    labelEn: "Features",
    labelAr: "المميزات",
  },
  {
    id: "how-it-works",
    href: "#how-it-works",
    labelEn: "How it works",
    labelAr: "كيف يعمل",
  },
  {
    id: "roles",
    href: "#roles",
    labelEn: "Roles",
    labelAr: "الأدوار",
  },
  {
    id: "pricing",
    href: "#pricing",
    labelEn: "Pricing",
    labelAr: "الأسعار",
  },
] as const

export interface HeroProofPill {
  id: string
  icon: LandingIconName
  labelEn: string
  labelAr: string
}

export const HERO_PROOF_PILLS: readonly HeroProofPill[] = [
  {
    id: "cv",
    icon: "cpu",
    labelEn: "60 FPS Computer Vision",
    labelAr: "رؤية حاسوبية 60 إطاراً/ث",
  },
  {
    id: "zones",
    icon: "court",
    labelEn: "6-Zone Court Mapping",
    labelAr: "تتبع 6 مناطق للملعب",
  },
  {
    id: "nosensor",
    icon: "zap",
    labelEn: "Zero Sensors Required",
    labelAr: "بدون مستشعرات إضافية",
  },
  {
    id: "bilingual",
    icon: "dossier",
    labelEn: "Bilingual EN / AR Dossiers",
    labelAr: "تقارير ثنائية اللغة EN / AR",
  },
] as const

export interface FeatureCardItem {
  id: string
  icon: LandingIconName
  labelEn: string
  labelAr: string
  valueEn: string
  valueAr: string
  unitEn: string
  unitAr: string
  badgeEn: string
  badgeAr: string
  detailEn: string
  detailAr: string
}

export const FEATURE_CARDS: readonly FeatureCardItem[] = [
  {
    id: "approach-jump",
    icon: "vertical",
    labelEn: "Approach Jump",
    labelAr: "ارتفاع القفز الهجومي",
    valueEn: "81.2",
    valueAr: "81.2",
    unitEn: "cm",
    unitAr: "سم",
    badgeEn: "+4.1% vs baseline",
    badgeAr: "+4.1% عن المعدل",
    detailEn:
      "Frame-accurate takeoff-to-peak elevation across spike, pipe, and block repetitions.",
    detailAr:
      "قياس دقيق لأقصى ارتفاع من لحظة الارتقاء في الضرب الساحق والهجوم الخلفي والصد.",
  },
  {
    id: "hang-time",
    icon: "clock",
    labelEn: "Hang Time",
    labelAr: "زمن الطيران",
    valueEn: "0.86",
    valueAr: "0.86",
    unitEn: "s",
    unitAr: "ث",
    badgeEn: "Peak apex window",
    badgeAr: "نافذة الذروة",
    detailEn:
      "Airborne suspension timing paired with ball-contact apex and arm-swing cues.",
    detailAr:
      "حساب مدة البقاء في الهواء ومزامنتها مع لحظة لمس الكرة وقمة الارتقاء.",
  },
  {
    id: "ground-contact",
    icon: "zap",
    labelEn: "Ground Contact",
    labelAr: "زمن التلامس الأرضي",
    valueEn: "192",
    valueAr: "192",
    unitEn: "ms",
    unitAr: "م.ث",
    badgeEn: "Optimal elasticity",
    badgeAr: "مرونة مثالية",
    detailEn:
      "Transition speed from penultimate plant step to explosive vertical impulse.",
    detailAr:
      "سرعة التحول من خطوة الارتكاز الأخيرة إلى الدفع العمودي الانفجاري.",
  },
  {
    id: "court-zones",
    icon: "court",
    labelEn: "6-Zone Court Mapping",
    labelAr: "تغطية مناطق الملعب الست",
    valueEn: "6 Zones",
    valueAr: "6 مناطق",
    unitEn: "mapped",
    unitAr: "مغطاة",
    badgeEn: "Full rotation sync",
    badgeAr: "مزامنة الدوران",
    detailEn:
      "Attack lanes, setter tempo distributions, and landing safety heatmaps per set.",
    detailAr:
      "خرائط حرارية لمسارات الهجوم وإيقاع الإعداد ونقاط الهبوط لكل شوط.",
  },
  {
    id: "multi-player",
    icon: "users",
    labelEn: "Multi-Player CV Tracking",
    labelAr: "تتبع جماعي للاعبين",
    valueEn: "Auto-Lock",
    valueAr: "تتبع تلقائي",
    unitEn: "vision",
    unitAr: "بصري",
    badgeEn: "Sideline & baseline ready",
    badgeAr: "جاهز من أي زاوية",
    detailEn:
      "Locks onto jersey numbers and movement trajectories without wearable chips.",
    detailAr:
      "يتعرّف على أرقام القمصان ومسارات الحركة تلقائياً من زاوية الكاميرا الجانبية أو الخلفية.",
  },
  {
    id: "scout-dossiers",
    icon: "dossier",
    labelEn: "Verified Scout Dossiers",
    labelAr: "ملفات كشفية موثقة",
    valueEn: "EN / AR",
    valueAr: "EN / AR",
    unitEn: "PDF",
    unitAr: "PDF",
    badgeEn: "Shareable benchmarks",
    badgeAr: "جاهز للمشاركة",
    detailEn:
      "Structured scouting reports with percentile context ready for coaches and clubs.",
    detailAr:
      "تقارير كشفية منظمة بمقارنات معيارية جاهزة للإرسال للأندية والكشافين.",
  },
] as const

export interface HowItWorksStep {
  index: string
  icon: LandingIconName
  titleEn: string
  titleAr: string
  bodyEn: string
  bodyAr: string
  metaEn: string
  metaAr: string
}

export const HOW_IT_WORKS_STEPS: readonly HowItWorksStep[] = [
  {
    index: "01",
    icon: "upload",
    titleEn: "Upload volleyball clip",
    titleAr: "ارفع فيديو الكرة الطائرة",
    bodyEn:
      "Drop MP4, MOV, or WebM footage from a phone, sideline tripod, or match camera (30–60 FPS).",
    bodyAr:
      "أضف مقطع MP4 أو MOV أو WebM من الهاتف أو الحامل الجانبي أو كاميرا المباراة (30–60 إطاراً/ث).",
    metaEn: "No sensors or calibration rig",
    metaAr: "بدون مستشعرات أو معايرة معقدة",
  },
  {
    index: "02",
    icon: "cpu",
    titleEn: "AI tracks players & jumps",
    titleAr: "الذكاء الاصطناعي يحلل اللقطة",
    bodyEn:
      "Computer vision measures approach jump, hang time, ground contact, and 6-zone court heatmaps.",
    bodyAr:
      "تقيس الرؤية الحاسوبية ارتفاع القفز وزمن الطيران والتلامس الأرضي وخرائط المناطق الست.",
    metaEn: "Frame-accurate volleyball CV",
    metaAr: "تحليل دقيق إطاراً بإطار",
  },
  {
    index: "03",
    icon: "share",
    titleEn: "Review & share your report",
    titleAr: "راجع وشارك التقرير الكشفي",
    bodyEn:
      "Inspect player benchmarks, compare sets, and export an actionable scouting breakdown.",
    bodyAr:
      "استعرض مؤشرات اللاعب وقارن الأشواط وصدّر تقريراً كشفياً واضحاً وقابلاً للمشاركة.",
    metaEn: "Built for match & tryout decisions",
    metaAr: "مصمم لقرارات المباريات والاختبارات",
  },
] as const

export interface RoleCardItem {
  id: string
  icon: LandingIconName
  kickerEn: string
  kickerAr: string
  titleEn: string
  titleAr: string
  bodyEn: string
  bodyAr: string
  highlightsEn: readonly string[]
  highlightsAr: readonly string[]
}

export const ROLE_CARDS: readonly RoleCardItem[] = [
  {
    id: "players",
    icon: "player",
    kickerEn: "ATHLETES",
    kickerAr: "اللاعبون",
    titleEn: "Players",
    titleAr: "اللاعبون",
    bodyEn:
      "Track vertical progression across training blocks, verify landing mechanics, and export shareable highlight dossiers.",
    bodyAr:
      "تابع تطور قفزك عبر حصص التدريب، وتحقق من سلامة الهبوط، وصدّر ملفات أداء موثقة للمشاركة.",
    highlightsEn: [
      "Session-by-session jump progression",
      "Landing symmetry & knee-flexion check",
      "Verified athlete profile link",
    ],
    highlightsAr: [
      "تتبع تطور القفز من جلسة لأخرى",
      "فحص توازن الهبوط وثبات الركبة",
      "رابط ملف رياضي موثق للمشاركة",
    ],
  },
  {
    id: "coaches",
    icon: "coach",
    kickerEn: "STAFF & ACADEMIES",
    kickerAr: "المدربون والأكاديميات",
    titleEn: "Coaches & Clubs",
    titleAr: "المدربون والأندية",
    bodyEn:
      "Compare jump load, attack tempo, and rotation spacing across your full squad from a single match video.",
    bodyAr:
      "قارن حمل القفز وإيقاع الهجوم وتمركز التشكيلة كاملة من مقطع مباراة واحد فقط.",
    highlightsEn: [
      "Full-squad jump load & fatigue alerts",
      "Zone-by-zone attack & block breakdowns",
      "Bilingual EN / AR staff reports",
    ],
    highlightsAr: [
      "مقارنة حمل القفز ومؤشرات الإجهاد للفريق",
      "تفصيل مناطق الهجوم والصد لكل دوران",
      "تقارير فنية ثنائية اللغة عربي / إنجليزي",
    ],
  },
  {
    id: "scouts",
    icon: "scout",
    kickerEn: "TALENT DISCOVERY",
    kickerAr: "اكتشاف المواهب",
    titleEn: "Scouts & Agents",
    titleAr: "الكشافون والوكلاء",
    bodyEn:
      "Standardize prospect evaluation with verified biomechanical benchmarks before inviting athletes to live tryouts.",
    bodyAr:
      "وحّد تقييم المواهب بمؤشرات بيوميكانيكية موثقة قبل دعوة اللاعبين للاختبارات الميدانية.",
    highlightsEn: [
      "Comparable metrics across regions",
      "Accredited club & scout verification",
      "Fast shortlisting from raw match clips",
    ],
    highlightsAr: [
      "مقارنة موضوعية عبر المدن والمناطق",
      "شارات اعتماد موثقة للأندية والكشافين",
      "فرز سريع للمواهب من فيديوهات المباريات",
    ],
  },
] as const

export interface LandingPricingPlan {
  id: "FREE" | "STARTER" | "PRO ACADEMY" | "ENTERPRISE"
  titleEn: string
  titleAr: string
  taglineEn: string
  taglineAr: string
  badgeEn: string
  badgeAr: string
  priceUsd: { monthly: number; annual: number }
  priceEgp: { monthly: number; annual: number }
  limitsEn: readonly string[]
  limitsAr: readonly string[]
  ctaEn: string
  ctaAr: string
  popular?: boolean
}

export const LANDING_PRICING_PLANS: readonly LandingPricingPlan[] = [
  {
    id: "FREE",
    titleEn: "Free Scout",
    titleAr: "المستكشف المجاني",
    taglineEn: "For athletes and scouts testing volleyball AI analysis",
    taglineAr: "للاعبين والمستكشفين لتجربة تحليل الكرة الطائرة بالذكاء الاصطناعي",
    badgeEn: "Free Forever",
    badgeAr: "مجاني دائماً",
    priceUsd: { monthly: 0, annual: 0 },
    priceEgp: { monthly: 0, annual: 0 },
    limitsEn: [
      "3 match uploads / month",
      "15 mins video max",
      "3 AI scouting reports",
      "5 athlete profiles",
    ],
    limitsAr: [
      "3 مباريات شهرياً",
      "15 دقيقة فيديو بحد أقصى",
      "3 تقارير بالذكاء الاصطناعي",
      "حتى 5 ملفات لاعبين",
    ],
    ctaEn: "Analyze free",
    ctaAr: "حلّل مجاناً",
  },
  {
    id: "STARTER",
    titleEn: "Starter Coach",
    titleAr: "المدرب المستقل",
    taglineEn: "For private trainers, local analysts & independent scouts",
    taglineAr: "للمدربين الخصوصيين ومحللي الأداء والكشافين المستقلين",
    badgeEn: "Coach Choice",
    badgeAr: "خيار المدربين",
    priceUsd: { monthly: 15, annual: 149 },
    priceEgp: { monthly: 499, annual: 4990 },
    limitsEn: [
      "15 match uploads / month",
      "90 mins video processing",
      "15 deep AI scouting reports",
      "25 athlete profiles",
    ],
    limitsAr: [
      "15 مباراة شهرياً",
      "90 دقيقة معالجة فيديو",
      "15 تقرير تكتيكي متعمق",
      "حتى 25 ملف لاعب",
    ],
    ctaEn: "Analyze free",
    ctaAr: "ابدأ الآن",
  },
  {
    id: "PRO ACADEMY",
    titleEn: "Pro Academy",
    titleAr: "الأكاديمية المحترفة",
    taglineEn: "Built for premier volleyball academies & regional clubs",
    taglineAr: "مصمم لأكاديميات الكرة الطائرة والأندية التنافسية",
    badgeEn: "Most Popular",
    badgeAr: "الأكثر طلباً",
    priceUsd: { monthly: 49, annual: 490 },
    priceEgp: { monthly: 1999, annual: 19990 },
    limitsEn: [
      "60 match uploads / month",
      "Multi-player CV court scanning",
      "60 verified tactical dossiers",
      "100 athlete profiles + EN/AR",
    ],
    limitsAr: [
      "60 مباراة شهرياً",
      "مسح بصري جماعي داخل الملعب",
      "60 ملف تكتيكي موثق",
      "100 لاعب + تقارير عربي/إنجليزي",
    ],
    ctaEn: "Analyze free",
    ctaAr: "ابدأ بالأكاديمية",
    popular: true,
  },
  {
    id: "ENTERPRISE",
    titleEn: "Enterprise Club",
    titleAr: "الأندية والاتحادات",
    taglineEn: "Full infrastructure for premier clubs & national federations",
    taglineAr: "بنية متكاملة لأندية الدوري الممتاز والاتحادات الرياضية",
    badgeEn: "Federation Tier",
    badgeAr: "للأندية والاتحادات",
    priceUsd: { monthly: 199, annual: 1990 },
    priceEgp: { monthly: 6999, annual: 69990 },
    limitsEn: [
      "500+ match uploads / month",
      "Unlimited AI scouting reports",
      "1,000+ full club roster",
      "Dedicated GPU queue & support",
    ],
    limitsAr: [
      "500+ مباراة شهرياً",
      "تقارير ذكاء اصطناعي غير محدودة",
      "إدارة كامل قطاع النادي (1000+)",
      "خادم GPU مخصص ودعم مباشر",
    ],
    ctaEn: "Analyze free",
    ctaAr: "تواصل للبدء",
  },
] as const

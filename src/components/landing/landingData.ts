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
    labelAr: "إزاي بيشتغل",
  },
  {
    id: "roles",
    href: "#roles",
    labelEn: "Roles",
    labelAr: "لمين المنصة",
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
    labelAr: "تحليل ذكي 60 فريم/ث",
  },
  {
    id: "zones",
    icon: "court",
    labelEn: "6-Zone Court Mapping",
    labelAr: "خريطة 6 مناطق للملعب",
  },
  {
    id: "nosensor",
    icon: "zap",
    labelEn: "Zero Sensors Required",
    labelAr: "من غير أي سنسورات",
  },
  {
    id: "bilingual",
    icon: "dossier",
    labelEn: "Bilingual EN / AR Reports",
    labelAr: "تقارير عربي وإنجليزي",
  },
  {
    id: "fivb",
    icon: "award",
    labelEn: "FIVB-Aligned Metrics",
    labelAr: "مقاييس متوافقة مع FIVB",
  },
  {
    id: "formats",
    icon: "film",
    labelEn: "MP4 · MOV · WebM",
    labelAr: "MP4 · MOV · WebM",
  },
] as const

export interface HeroSampleRally {
  id: string
  labelEn: string
  labelAr: string
  timeLabel: string
  durationLabel: string
  progressPct: number
  jumpCm: string
  jumpDelta: string
  secondaryLabelEn: string
  secondaryLabelAr: string
  secondaryValue: string
  secondaryUnitEn: string
  secondaryUnitAr: string
  secondaryDelta: string
  contactRating: string
  contactSegments: number
  ballApexX: number
  ballApexY: number
  ballEndX: number
  ballEndY: number
  activePlayerId: string
}

export const HERO_SAMPLE_RALLIES: readonly HeroSampleRally[] = [
  {
    id: "rally-24",
    labelEn: "Rally 24 (Sample)",
    labelAr: "نقطة 24 (عينة)",
    timeLabel: "00:18",
    durationLabel: "00:32",
    progressPct: 56,
    jumpCm: "62",
    jumpDelta: "8%",
    secondaryLabelEn: "SPIKE SPEED",
    secondaryLabelAr: "سرعة الضرب",
    secondaryValue: "89",
    secondaryUnitEn: "km/h",
    secondaryUnitAr: "كم/س",
    secondaryDelta: "12%",
    contactRating: "9.4",
    contactSegments: 5,
    ballApexX: 318,
    ballApexY: 36,
    ballEndX: 468,
    ballEndY: 162,
    activePlayerId: "oh-12",
  },
  {
    id: "rally-14",
    labelEn: "Rally 14 (Sample)",
    labelAr: "نقطة 14 (معاينة)",
    timeLabel: "00:09",
    durationLabel: "00:24",
    progressPct: 38,
    jumpCm: "78.4",
    jumpDelta: "+3.2%",
    secondaryLabelEn: "HANG TIME",
    secondaryLabelAr: "مدة الطيران",
    secondaryValue: "0.86",
    secondaryUnitEn: "sec",
    secondaryUnitAr: "ثانية",
    secondaryDelta: "Elite",
    contactRating: "9.1",
    contactSegments: 4,
    ballApexX: 256,
    ballApexY: 48,
    ballEndX: 386,
    ballEndY: 148,
    activePlayerId: "s-7",
  },
  {
    id: "rally-31",
    labelEn: "Rally 31 (Sample)",
    labelAr: "نقطة 31 (معاينة)",
    timeLabel: "00:26",
    durationLabel: "00:36",
    progressPct: 72,
    jumpCm: "82.6",
    jumpDelta: "+4.8%",
    secondaryLabelEn: "GROUND CONTACT",
    secondaryLabelAr: "لمس الأرض",
    secondaryValue: "192",
    secondaryUnitEn: "ms",
    secondaryUnitAr: "م.ث",
    secondaryDelta: "Optimal",
    contactRating: "9.2",
    contactSegments: 5,
    ballApexX: 334,
    ballApexY: 42,
    ballEndX: 472,
    ballEndY: 174,
    activePlayerId: "op-9",
  },
] as const

export interface MockupFeaturePillar {
  id: "positions" | "speed" | "movement"
  icon: LandingIconName
  titleEn: string
  titleAr: string
  bodyEn: string
  bodyAr: string
}

export const MOCKUP_FEATURE_PILLARS: readonly MockupFeaturePillar[] = [
  {
    id: "positions",
    icon: "users",
    titleEn: "Positions",
    titleAr: "التمركز والمناطق",
    bodyEn:
      "Map every rotation, coverage and role in real time. See who plays where — and why it works.",
    bodyAr:
      "اعرف كل دوران وتغطية ودور لكل لاعب في الملعب، وشوف مين بيغطي فين وليـه.",
  },
  {
    id: "speed",
    icon: "gauge",
    titleEn: "Speed",
    titleAr: "السرعة والقفز",
    bodyEn:
      "Measure jump reach, spike velocity and reaction time on every contact with frame-level precision.",
    bodyAr:
      "قيس ارتفاع القفز وسرعة الضرب وزمن رد الفعل في كل لمسة بدقة فريم بفريم.",
  },
  {
    id: "movement",
    icon: "film",
    titleEn: "Movement review",
    titleAr: "مراجعة الحركة",
    bodyEn:
      "Break down footwork, approach and timing rally by rally. Share clips your athletes can act on.",
    bodyAr:
      "حلّل خطوات الاقتراب والتوقيت والهبوط نقطة بنقطة، وشارك لقطات واضحة تساعد اللاعبين يتطوروا.",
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
    badgeAr: "+4.1% عن مستواك",
    detailEn:
      "Frame-accurate takeoff-to-peak elevation across spike, pipe, and block repetitions.",
    detailAr:
      "قياس دقيق لأعلى نقطة قفز من لحظة الارتقاء في الضرب الساحق والبايب والبلوك.",
  },
  {
    id: "hang-time",
    icon: "clock",
    labelEn: "Hang Time",
    labelAr: "مدة الثبات في الهواء",
    valueEn: "0.86",
    valueAr: "0.86",
    unitEn: "s",
    unitAr: "ث",
    badgeEn: "Peak apex window",
    badgeAr: "لحظة أعلى قفزة",
    detailEn:
      "Airborne suspension timing paired with ball-contact apex and arm-swing cues.",
    detailAr:
      "بيحسب وقت ثباتك في الهواء مع لحظة لمس الكورة وأعلى نقطة للذراع.",
  },
  {
    id: "ground-contact",
    icon: "zap",
    labelEn: "Ground Contact",
    labelAr: "وقت لمس الأرض",
    valueEn: "192",
    valueAr: "192",
    unitEn: "ms",
    unitAr: "م.ث",
    badgeEn: "Optimal elasticity",
    badgeAr: "رد فعل ممتاز",
    detailEn:
      "Transition speed from penultimate plant step to explosive vertical impulse.",
    detailAr:
      "سرعة انتقالك من آخر خطوة ارتكاز على الأرض لدفع القفزة لفوق.",
  },
  {
    id: "court-zones",
    icon: "court",
    labelEn: "6-Zone Court Mapping",
    labelAr: "توزيع 6 مناطق الملعب",
    valueEn: "6 Zones",
    valueAr: "6 مناطق",
    unitEn: "mapped",
    unitAr: "مغطاة",
    badgeEn: "Full rotation sync",
    badgeAr: "متابعة كل دوران",
    detailEn:
      "Attack lanes, setter tempo distributions, and landing safety heatmaps per set.",
    detailAr:
      "خرائط حرارية لمسارات الضرب وإيقاع الإعداد ونقط الهبوط في كل شوط.",
  },
  {
    id: "multi-player",
    icon: "users",
    labelEn: "Multi-Player CV Tracking",
    labelAr: "متابعة اللاعيبة في اللقطة",
    valueEn: "Auto-Lock",
    valueAr: "تتبع تلقائي",
    unitEn: "vision",
    unitAr: "بالفيديو",
    badgeEn: "Sideline & baseline ready",
    badgeAr: "من أي زاوية تصوير",
    detailEn:
      "Locks onto jersey numbers and movement trajectories without wearable chips.",
    detailAr:
      "بيتعرّف تلقائي على أرقام التيشيرتات وحركة اللاعيبة من الكاميرا الجانبية أو الخلفية.",
  },
  {
    id: "scout-dossiers",
    icon: "dossier",
    labelEn: "Verified Scout Dossiers",
    labelAr: "تقارير كشفية جاهزة",
    valueEn: "EN / AR",
    valueAr: "عربي / EN",
    unitEn: "PDF",
    unitAr: "PDF",
    badgeEn: "Shareable benchmarks",
    badgeAr: "جاهز للمشاركة",
    detailEn:
      "Structured scouting reports with percentile context ready for coaches and clubs.",
    detailAr:
      "تقرير منظم بأرقام ومقارنات واضحة جاهز تبعته للمدربين والأندية.",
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
    titleAr: "ارفع فيديو الماتش أو التمرين",
    bodyEn:
      "Drop MP4, MOV, or WebM footage from a phone, sideline tripod, or match camera (30–60 FPS).",
    bodyAr:
      "ارفع أي فيديو MP4 أو MOV أو WebM متصور بالموبايل أو على ترايبود جانبي (30–60 فريم/ث).",
    metaEn: "No sensors or calibration rig",
    metaAr: "من غير سنسورات ولا تجهيزات معقدة",
  },
  {
    index: "02",
    icon: "cpu",
    titleEn: "AI tracks players & jumps",
    titleAr: "الذكاء الاصطناعي بيحلّل اللقطة",
    bodyEn:
      "Computer vision measures approach jump, hang time, ground contact, and 6-zone court heatmaps.",
    bodyAr:
      "التحليل البصري بيقيس ارتفاع القفز، مدة الثبات في الهواء، وقت لمس الأرض، وخريطة الـ 6 مناطق.",
    metaEn: "Frame-accurate volleyball CV",
    metaAr: "دقة فريم بفريم للكرة الطائرة",
  },
  {
    index: "03",
    icon: "share",
    titleEn: "Review & share your report",
    titleAr: "راجع التقرير وشاركه فوراً",
    bodyEn:
      "Inspect player benchmarks, compare sets, and export an actionable scouting breakdown.",
    bodyAr:
      "شوف أرقامك، قارن بين الأشواط، ونزّل تقرير كشفي واضح تقدر تشاركه في ثواني.",
    metaEn: "Built for match & tryout decisions",
    metaAr: "مثالي للماتشات والاختبارات",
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
    kickerAr: "للاعبي الكرة الطائرة",
    titleEn: "Players",
    titleAr: "اللاعبين",
    bodyEn:
      "Track vertical progression across training blocks, verify landing mechanics, and export shareable highlight dossiers.",
    bodyAr:
      "تابع تطور قفزتك من تمرين للتاني، اطّمن على طريقة هبوطك، وشارك ملف أرقامك الموثق مع الأندية.",
    highlightsEn: [
      "Session-by-session jump progression",
      "Landing symmetry & knee-flexion check",
      "Verified athlete profile link",
    ],
    highlightsAr: [
      "متابعة تطور القفز تمرين بعد تمرين",
      "فحص توازن الهبوط وسلامة الركبة",
      "لينك ملف رياضي موثق للمشاركة",
    ],
  },
  {
    id: "coaches",
    icon: "coach",
    kickerEn: "STAFF & ACADEMIES",
    kickerAr: "المدربين والأكاديميات",
    titleEn: "Coaches & Clubs",
    titleAr: "المدربين والأندية",
    bodyEn:
      "Compare jump load, attack tempo, and rotation spacing across your full squad from a single match video.",
    bodyAr:
      "قارن حمل القفز وسرعة الهجوم وتمركز الفريق كله من فيديو ماتش واحد بس.",
    highlightsEn: [
      "Full-squad jump load & fatigue alerts",
      "Zone-by-zone attack & block breakdowns",
      "Bilingual EN / AR staff reports",
    ],
    highlightsAr: [
      "متابعة حمل القفز وعلامات الإرهاق للفريق",
      "تحليل الهجوم والبلوك في كل منطقة ودوران",
      "تقارير فنية جاهزة بالعربي والإنجليزي",
    ],
  },
  {
    id: "scouts",
    icon: "scout",
    kickerEn: "TALENT DISCOVERY",
    kickerAr: "اكتشاف المواهب",
    titleEn: "Scouts & Agents",
    titleAr: "الكشافين والوكلاء",
    bodyEn:
      "Standardize prospect evaluation with verified biomechanical benchmarks before inviting athletes to live tryouts.",
    bodyAr:
      "قيّم المواهب بأرقام حقيقية وموحدة قبل ما تدعو أي لاعب للاختبارات في الملعب.",
    highlightsEn: [
      "Comparable metrics across regions",
      "Accredited club & scout verification",
      "Fast shortlisting from raw match clips",
    ],
    highlightsAr: [
      "مقارنة عادلة بين اللاعبين من كل المحافظات",
      "شارة اعتماد موثقة للأندية والكشافين",
      "فرز سريع للمواهب من فيديوهات الماتشات",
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
    titleAr: "الباقة المجانية",
    taglineEn: "For athletes and scouts testing volleyball AI analysis",
    taglineAr: "للاعبين والكشافين اللي عايزين يجربوا تحليل الطائرة بالذكاء الاصطناعي",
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
      "3 فيديوهات ماتشات / شهر",
      "حتى 15 دقيقة للفيديو",
      "3 تقارير ذكاء اصطناعي",
      "حتى 5 ملفات لاعبين",
    ],
    ctaEn: "Analyze free",
    ctaAr: "حلّل مجاناً",
  },
  {
    id: "STARTER",
    titleEn: "Starter Coach",
    titleAr: "باقة المدرب",
    taglineEn: "For private trainers, local analysts & independent scouts",
    taglineAr: "للمدربين الخصوصيين ومحللي الأداء والكشافين المستقلين",
    badgeEn: "Most Popular",
    badgeAr: "الأكثر طلباً",
    priceUsd: { monthly: 15, annual: 144 },
    priceEgp: { monthly: 499, annual: 4990 },
    limitsEn: [
      "15 match uploads / month",
      "90 mins video processing",
      "15 deep AI scouting reports",
      "25 athlete profiles",
    ],
    limitsAr: [
      "15 فيديو ماتش / شهر",
      "90 دقيقة تحليل فيديو",
      "15 تقرير فني متعمق",
      "حتى 25 ملف لاعب",
    ],
    ctaEn: "Choose Starter Coach",
    ctaAr: "اختر باقة المدرب",
    popular: true,
  },
  {
    id: "PRO ACADEMY",
    titleEn: "Pro Academy",
    titleAr: "باقة الأكاديمية",
    taglineEn: "Built for premier volleyball academies & regional clubs",
    taglineAr: "مصممة لأكاديميات الكرة الطائرة والأندية التنافسية",
    badgeEn: "Academy Tier",
    badgeAr: "للأكاديميات",
    priceUsd: { monthly: 49, annual: 470 },
    priceEgp: { monthly: 1999, annual: 19990 },
    limitsEn: [
      "60 match uploads / month",
      "Multi-player CV court scanning",
      "60 verified tactical dossiers",
      "100 athlete profiles + EN/AR",
    ],
    limitsAr: [
      "60 فيديو ماتش / شهر",
      "تحليل جماعي لكل اللاعيبة في الملعب",
      "60 تقرير تكتيكي موثق",
      "100 لاعب + تقارير عربي/إنجليزي",
    ],
    ctaEn: "Choose Pro Academy",
    ctaAr: "اختر باقة الأكاديمية",
    popular: false,
  },
  {
    id: "ENTERPRISE",
    titleEn: "Enterprise Club",
    titleAr: "الأندية والاتحادات",
    taglineEn: "Full infrastructure for premier clubs & national federations",
    taglineAr: "منظومة كاملة لأندية الدوري الممتاز والاتحادات الرياضية",
    badgeEn: "Federation Tier",
    badgeAr: "للأندية الكبرى",
    priceUsd: { monthly: 199, annual: 1910 },
    priceEgp: { monthly: 6999, annual: 69990 },
    limitsEn: [
      "500+ match uploads / month",
      "Unlimited AI scouting reports",
      "1,000+ full club roster",
      "Dedicated GPU queue & support",
    ],
    limitsAr: [
      "500+ فيديو ماتش / شهر",
      "تقارير ذكاء اصطناعي بلا حدود",
      "إدارة قطاع النادي بالكامل (1,000+ لاعب)",
      "سيرفر GPU مخصص ودعم فني مباشر",
    ],
    ctaEn: "Contact sales",
    ctaAr: "تواصل مع المبيعات",
    popular: false,
  },
] as const

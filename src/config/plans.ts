export interface PlanTier {
  id: "FREE" | "STARTER" | "PRO ACADEMY" | "ENTERPRISE"
  titleEn: string
  titleAr: string
  taglineEn: string
  taglineAr: string
  priceEgp: { monthly: number; annual: number }
  priceUsd: { monthly: number; annual: number }
  badgeEn: string
  badgeAr: string
  limitsEn: string[]
  limitsAr: string[]
  popular: boolean
}

export const SCOT_PLANS: PlanTier[] = [
  {
    id: "FREE",
    titleEn: "Free Explorer",
    titleAr: "الاستكشاف المجاني",
    taglineEn: "Try SCOT on Volleyball clips with core biomechanical feedback",
    taglineAr: "جرّب SCOT على مقاطع كرة الطائرة مع مؤشرات الحركة الأساسية",
    priceEgp: { monthly: 0, annual: 0 },
    priceUsd: { monthly: 0, annual: 0 },
    badgeEn: "Open Access",
    badgeAr: "وصول مفتوح",
    limitsEn: [
      "3 monthly clip reviews",
      "Core vertical jump & court speed readouts",
      "Personal athlete card",
      "Public Volleyball leaderboard eligibility",
    ],
    limitsAr: [
      "3 مراجعات فيديو شهرياً",
      "قياسات القفز العمودي وسرعة التحرك في الملعب",
      "بطاقة رياضي شخصية",
      "أهلية الظهور في تصنيف كرة الطائرة العام",
    ],
    popular: false,
  },
  {
    id: "STARTER",
    titleEn: "Starter Coach",
    titleAr: "المدرب المستقل",
    taglineEn: "Built for individual athletes & private trainers",
    taglineAr: "مصمم للرياضيين الأفراد والمدربين الخصوصيين",
    priceEgp: { monthly: 499, annual: 4790 },
    priceUsd: { monthly: 15, annual: 144 },
    badgeEn: "Trainer & Analyst Choice",
    badgeAr: "المفضل للمدربين والمحللين",
    limitsEn: [
      "Up to 15 match breakdowns monthly",
      "Frame-by-frame biomechanics timeline",
      "25 managed player profiles",
      "Local Meeza & Fawry cash billing",
    ],
    limitsAr: [
      "حتى 15 تحليلاً للمباريات شهرياً",
      "خط زمني للميكانيكا الحيوية إطاراً بإطار",
      "إدارة حتى 25 ملف لاعب",
      "دعم السداد المحلي عبر ميزة وفوري كاش",
    ],
    popular: false,
  },
  {
    id: "PRO ACADEMY",
    titleEn: "Pro Academy",
    titleAr: "الأكاديمية المحترفة",
    taglineEn: "Built for competitive Volleyball clubs & academies",
    taglineAr: "مصمم لأندية وأكاديميات كرة الطائرة التنافسية",
    priceEgp: { monthly: 1999, annual: 19190 },
    priceUsd: { monthly: 49, annual: 470 },
    badgeEn: "Most Popular for Clubs",
    badgeAr: "الأكثر طلباً للأندية",
    limitsEn: [
      "60 full-match court evaluations",
      "Multi-player jersey tracking",
      "Bilingual EN/AR scouting dossiers",
      "Up to 100 squad roster slots",
    ],
    limitsAr: [
      "60 تقييماً كاملاً لمباريات الملعب",
      "تتبع متعدد للاعبين وأرقام القمصان",
      "ملفات استكشاف ثنائية اللغة (عربي / إنجليزي)",
      "استيعاب حتى 100 لاعب في القائمة",
    ],
    popular: true,
  },
  {
    id: "ENTERPRISE",
    titleEn: "Enterprise Club",
    titleAr: "الأندية والاتحادات",
    taglineEn: "Built for leagues & national federations",
    taglineAr: "مصمم للدوريات والاتحادات الرياضية الوطنية",
    priceEgp: { monthly: 6999, annual: 67190 },
    priceUsd: { monthly: 199, annual: 1910 },
    badgeEn: "League & Federation Tier",
    badgeAr: "مستوى الدوريات والاتحادات",
    limitsEn: [
      "Unlimited club video volume",
      "Live ESP32 wearable telemetry sync",
      "Dedicated Cairo onboarding & support",
      "Custom federation export API",
    ],
    limitsAr: [
      "حجم فيديو غير محدود للنادي",
      "مزامنة فورية لمستشعرات ESP32 القابلة للارتداء",
      "تهيئة ودعم مخصص في القاهرة",
      "واجهة برمجية مخصصة لتصدير بيانات الاتحاد",
    ],
    popular: false,
  },
]

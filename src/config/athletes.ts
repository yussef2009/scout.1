export const IS_SAMPLE_DATA = true

export interface RadarDatum {
  label: string
  labelAr: string
  value: number
}

export interface HistoryDatum {
  label: string
  score: number
}

export interface MetricBreakdown {
  label: string
  labelAr: string
  value: number
  note?: string
  noteAr?: string
}

export interface VolleyballAthleteRecord {
  id: string
  rank: number
  name: string
  position: string
  meta: string
  age: number
  team: string
  town: string
  country: string
  countryCode: string
  flag: string
  sport: "Volleyball"
  score: number
  trend: string
  primaryMetric: string
  primaryLabel: string
  secondaryMetric: string
  secondaryLabel: string
  acceleration: string
  hang: number
  vertical: number
  image: string
  verified: boolean
  scoutAudited: boolean
  bio: string
  strongPoints: string[]
  weakPoints: string[]
  // Optional SCOT — Design fields (sample data preview)
  tags?: string[]
  positionShort?: string
  jerseyNumber?: string
  jumpReach?: string
  spikeSpeed?: string
  reception?: string
  attackEff?: string
  serve?: string
  height?: string
  weight?: string
  hand?: string
  nationalRank?: string
  positionRank?: string
  trendLabel?: string
  trendDirection?: "up" | "down" | "flat"
  radar?: RadarDatum[]
  history?: HistoryDatum[]
  form?: number[]
  strengthsMetrics?: MetricBreakdown[]
  developmentMetrics?: MetricBreakdown[]
  isFeaturedSample?: boolean
  bioAr?: string
}

export const VOLLEYBALL_ATHLETES: VolleyballAthleteRecord[] = [
  {
    id: "vb-1",
    rank: 1,
    name: "Sofia Laurent",
    position: "Outside Hitter",
    positionShort: "OH",
    jerseyNumber: "7",
    meta: "Outside Hitter · 20",
    age: 20,
    team: "ASPTT Mulhouse",
    town: "Mulhouse",
    country: "France",
    countryCode: "FRA",
    flag: "🇫🇷",
    sport: "Volleyball",
    score: 91,
    trend: "+1.4",
    trendLabel: "▲ 1.4",
    trendDirection: "up",
    primaryMetric: "312 cm",
    primaryLabel: "Jump Reach",
    secondaryMetric: "91 km/h",
    secondaryLabel: "Spike Speed",
    acceleration: "3.78 m/s²",
    hang: 0.84,
    vertical: 64.0,
    jumpReach: "312 cm",
    spikeSpeed: "91 km/h",
    reception: "88%",
    attackEff: "+0.39",
    serve: "9.1",
    height: "187 cm",
    weight: "74 kg",
    hand: "Right",
    nationalRank: "#1",
    positionRank: "#1 OH",
    image: "https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=160&h=160&q=80",
    verified: false,
    scoutAudited: false,
    tags: ["oh", "domestic"],
    bio: "Sample profile: high-contact left-side terminal attacker with balanced serve-receive platform and sharp seam tooling.",
    bioAr: "ملف عينة: ضاربة طرف يسار بارتفاع لمس قوي واستقبال متوازن مع قدرة عالية على الاستفادة من حائط الصد.",
    strongPoints: [
      "Peak 312 cm approach reach",
      "Consistent seam-splitting crosscourt swing",
      "Steady six-rotation serve-receive",
    ],
    weakPoints: [
      "Out-of-system back-row spacing",
      "Block timing on fast shoot sets",
    ],
    radar: [
      { label: "Attack", labelAr: "الهجوم", value: 93 },
      { label: "Jump", labelAr: "القفز", value: 90 },
      { label: "Serve", labelAr: "الإرسال", value: 89 },
      { label: "Receive", labelAr: "الاستقبال", value: 88 },
      { label: "Block", labelAr: "الصد", value: 84 },
      { label: "Speed", labelAr: "السرعة", value: 92 },
    ],
    history: [
      { label: "M1", score: 87 },
      { label: "M2", score: 88 },
      { label: "M3", score: 90 },
      { label: "M4", score: 89 },
      { label: "M5", score: 91 },
      { label: "M6", score: 91 },
    ],
    form: [1, 1, 1, 0, 1],
    strengthsMetrics: [
      { label: "Approach Jump Reach", labelAr: "ارتفاع الوصول بالقفز", value: 94, note: "312 cm", noteAr: "312 سم" },
      { label: "Pin Attack Velocity", labelAr: "سرعة الضرب الطرفي", value: 91, note: "91 km/h", noteAr: "91 كم/س" },
      { label: "Serve-Receive Stability", labelAr: "ثبات الاستقبال", value: 88, note: "88% pos.", noteAr: "88% إيجابي" },
    ],
    developmentMetrics: [
      { label: "Pipe Transition Timing", labelAr: "توقيت الهجوم الخلفي", value: 74, note: "Needs reps", noteAr: "يحتاج تدريب" },
      { label: "Quick-Set Block Close", labelAr: "إغلاق حائط الصد السريع", value: 71, note: "Late seal", noteAr: "تأخير بسيط" },
    ],
  },
  {
    id: "vb-2",
    rank: 2,
    name: "Elena Kovac",
    position: "Outside Hitter",
    positionShort: "OH",
    jerseyNumber: "9",
    meta: "Outside Hitter · 21",
    age: 21,
    team: "VK Prostejov",
    town: "Prostejov",
    country: "Czechia",
    countryCode: "CZE",
    flag: "🇨🇿",
    sport: "Volleyball",
    score: 89,
    trend: "+0.8",
    trendLabel: "▲ 0.8",
    trendDirection: "up",
    primaryMetric: "308 cm",
    primaryLabel: "Jump Reach",
    secondaryMetric: "88 km/h",
    secondaryLabel: "Spike Speed",
    acceleration: "3.71 m/s²",
    hang: 0.81,
    vertical: 61.5,
    jumpReach: "308 cm",
    spikeSpeed: "88 km/h",
    reception: "85%",
    attackEff: "+0.35",
    serve: "8.6",
    height: "185 cm",
    weight: "72 kg",
    hand: "Right",
    nationalRank: "#2",
    positionRank: "#2 OH",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&h=160&q=80",
    verified: false,
    scoutAudited: false,
    tags: ["oh"],
    bio: "Sample profile: physical wing hitter known for crisp sharp-line swings, heavy jump-float pressure, and disciplined perimeter defense.",
    bioAr: "ملف عينة: ضاربة جناح تتميز بضربات الخط الحادة وإرسال عائم مؤثر وتمركز دفاعي منضبط.",
    strongPoints: [
      "Sharp down-the-line pin finishing",
      "Consistent float-serve zone control",
      "High defensive dig recovery rate",
    ],
    weakPoints: [
      "Penultimate stride length under fatigue",
      "High-ball shot selection against triple block",
    ],
    radar: [
      { label: "Attack", labelAr: "الهجوم", value: 90 },
      { label: "Jump", labelAr: "القفز", value: 87 },
      { label: "Serve", labelAr: "الإرسال", value: 86 },
      { label: "Receive", labelAr: "الاستقبال", value: 85 },
      { label: "Block", labelAr: "الصد", value: 82 },
      { label: "Speed", labelAr: "السرعة", value: 88 },
    ],
    history: [
      { label: "M1", score: 85 },
      { label: "M2", score: 87 },
      { label: "M3", score: 88 },
      { label: "M4", score: 87 },
      { label: "M5", score: 88 },
      { label: "M6", score: 89 },
    ],
    form: [1, 1, 0, 1, 1],
    strengthsMetrics: [
      { label: "Line Shot Precision", labelAr: "دقة ضرب الخط", value: 90, note: "Top 10%", noteAr: "أفضل 10%" },
      { label: "Float Serve Pressure", labelAr: "قوة الإرسال العائم", value: 86, note: "8.6 / 10", noteAr: "8.6 / 10" },
      { label: "Perimeter Dig Speed", labelAr: "سرعة الدفاع الخلفي", value: 85, note: "Reliable", noteAr: "موثوق" },
    ],
    developmentMetrics: [
      { label: "Penultimate Stride", labelAr: "طول الخطوة قبل الأخيرة", value: 72, note: "Drills set", noteAr: "خطة تدريب" },
      { label: "Triple-Block Recycling", labelAr: "التدوير أمام الصد الثلاثي", value: 68, note: "In review", noteAr: "قيد المراجعة" },
    ],
  },
  {
    id: "vb-3",
    rank: 3,
    name: "Maya Torres",
    position: "Outside Hitter",
    positionShort: "OH",
    jerseyNumber: "12",
    meta: "Outside Hitter · 19",
    age: 19,
    team: "VBC Leuven",
    town: "Leuven",
    country: "Belgium",
    countryCode: "BEL",
    flag: "🇧🇪",
    sport: "Volleyball",
    score: 87,
    trend: "+3.2",
    trendLabel: "▲ 3.2",
    trendDirection: "up",
    primaryMetric: "306 cm",
    primaryLabel: "Jump Reach",
    secondaryMetric: "89 km/h",
    secondaryLabel: "Spike Speed",
    acceleration: "3.82 m/s²",
    hang: 0.85,
    vertical: 62.0,
    jumpReach: "306 cm",
    spikeSpeed: "89 km/h",
    reception: "84%",
    attackEff: "+0.36",
    serve: "8.9",
    height: "184 cm",
    weight: "70 kg",
    hand: "Right",
    nationalRank: "#3",
    positionRank: "#3 OH",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&h=160&q=80",
    verified: false,
    scoutAudited: false,
    tags: ["oh", "u20", "domestic"],
    isFeaturedSample: true,
    bio: "Sample spotlight: breakout U20 outside hitter combining a 62 cm explosive vertical with fast approach rhythm and fearless back-row pipe attacks.",
    bioAr: "عينة مميزة: ضاربة طرف تحت 20 سنة تجمع بين قفز عمودي 62 سم وإيقاع اقتراب سريع وهجوم خلفي جريء.",
    strongPoints: [
      "Explosive 62 cm vertical takeoff",
      "High-velocity 89 km/h spike swing",
      "Fastest U20 monthly rating gain (+3.2)",
    ],
    weakPoints: [
      "Serve-receive drift on short floats",
      "Net-front hand angle on tip coverage",
    ],
    radar: [
      { label: "Attack", labelAr: "الهجوم", value: 89 },
      { label: "Jump", labelAr: "القفز", value: 92 },
      { label: "Serve", labelAr: "الإرسال", value: 87 },
      { label: "Receive", labelAr: "الاستقبال", value: 82 },
      { label: "Block", labelAr: "الصد", value: 78 },
      { label: "Speed", labelAr: "السرعة", value: 90 },
    ],
    history: [
      { label: "M1", score: 80 },
      { label: "M2", score: 82 },
      { label: "M3", score: 83 },
      { label: "M4", score: 85 },
      { label: "M5", score: 86 },
      { label: "M6", score: 87 },
    ],
    form: [1, 1, 1, 1, 1],
    strengthsMetrics: [
      { label: "Vertical Takeoff Power", labelAr: "قوة القفز العمودي", value: 92, note: "62 cm", noteAr: "62 سم" },
      { label: "Spike Swing Speed", labelAr: "سرعة الضربة", value: 89, note: "89 km/h", noteAr: "89 كم/س" },
      { label: "Transition Acceleration", labelAr: "سرعة التحول", value: 90, note: "3.82 m/s²", noteAr: "3.82 م/ث²" },
    ],
    developmentMetrics: [
      { label: "Short-Float Reception", labelAr: "استقبال الإرسال القصير", value: 69, note: "Priority", noteAr: "أولوية" },
      { label: "Double-Block Sealing", labelAr: "إغلاق الصد المزدوج", value: 73, note: "Improving", noteAr: "يتحسن" },
    ],
  },
  {
    id: "vb-4",
    rank: 4,
    name: "Ava Novak",
    position: "Middle Blocker",
    positionShort: "MB",
    jerseyNumber: "11",
    meta: "Middle Blocker · 22",
    age: 22,
    team: "LKS Commercecon",
    town: "Lodz",
    country: "Poland",
    countryCode: "POL",
    flag: "🇵🇱",
    sport: "Volleyball",
    score: 86,
    trend: "-0.6",
    trendLabel: "▼ 0.6",
    trendDirection: "down",
    primaryMetric: "310 cm",
    primaryLabel: "Jump Reach",
    secondaryMetric: "84 km/h",
    secondaryLabel: "Spike Speed",
    acceleration: "3.60 m/s²",
    hang: 0.79,
    vertical: 59.5,
    jumpReach: "310 cm",
    spikeSpeed: "84 km/h",
    reception: "72%",
    attackEff: "+0.41",
    serve: "8.0",
    height: "192 cm",
    weight: "79 kg",
    hand: "Right",
    nationalRank: "#4",
    positionRank: "#1 MB",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=160&h=160&q=80",
    verified: false,
    scoutAudited: false,
    tags: [],
    bio: "Sample profile: imposing middle blocker with sharp lateral closing speed, high quick-tempo efficiency, and clean net penetration.",
    bioAr: "ملف عينة: لاعبة وسط قوية بسرعة إغلاق جانبية مميزة وكفاءة عالية في الكرات السريعة واختراق الشبكة.",
    strongPoints: [
      "Lateral pin-to-pin block closing",
      "First-tempo attack efficiency (+0.41)",
      "Consistent vertical net reach",
    ],
    weakPoints: [
      "Back-court transition speed",
      "Landing symmetry after repeat blocks",
    ],
    radar: [
      { label: "Attack", labelAr: "الهجوم", value: 86 },
      { label: "Jump", labelAr: "القفز", value: 88 },
      { label: "Serve", labelAr: "الإرسال", value: 78 },
      { label: "Receive", labelAr: "الاستقبال", value: 68 },
      { label: "Block", labelAr: "الصد", value: 94 },
      { label: "Speed", labelAr: "السرعة", value: 80 },
    ],
    history: [
      { label: "M1", score: 87 },
      { label: "M2", score: 88 },
      { label: "M3", score: 87 },
      { label: "M4", score: 86 },
      { label: "M5", score: 87 },
      { label: "M6", score: 86 },
    ],
    form: [1, 0, 1, 0, 1],
    strengthsMetrics: [
      { label: "Block Penetration", labelAr: "اختراق حائط الصد", value: 94, note: "#1 MB", noteAr: "#1 وسط" },
      { label: "Quick Attack Eff.", labelAr: "كفاءة الهجوم السريع", value: 89, note: "+0.41", noteAr: "+0.41" },
      { label: "Vertical Reach", labelAr: "ارتفاع الوصول", value: 88, note: "310 cm", noteAr: "310 سم" },
    ],
    developmentMetrics: [
      { label: "Serve Consistency", labelAr: "ثبات الإرسال", value: 68, note: "Focus", noteAr: "تركيز" },
      { label: "Slide Approach Angle", labelAr: "زاوية الهجوم المنزلق", value: 72, note: "Adjusting", noteAr: "قيد التعديل" },
    ],
  },
  {
    id: "vb-5",
    rank: 5,
    name: "Julia Meyer",
    position: "Outside Hitter",
    positionShort: "OH",
    jerseyNumber: "14",
    meta: "Outside Hitter · 20",
    age: 20,
    team: "Allianz MTV Stuttgart",
    town: "Stuttgart",
    country: "Germany",
    countryCode: "GER",
    flag: "🇩🇪",
    sport: "Volleyball",
    score: 85,
    trend: "+2.1",
    trendLabel: "▲ 2.1",
    trendDirection: "up",
    primaryMetric: "301 cm",
    primaryLabel: "Jump Reach",
    secondaryMetric: "85 km/h",
    secondaryLabel: "Spike Speed",
    acceleration: "3.69 m/s²",
    hang: 0.78,
    vertical: 58.0,
    jumpReach: "301 cm",
    spikeSpeed: "85 km/h",
    reception: "86%",
    attackEff: "+0.32",
    serve: "8.2",
    height: "183 cm",
    weight: "71 kg",
    hand: "Right",
    nationalRank: "#5",
    positionRank: "#4 OH",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=160&h=160&q=80",
    verified: false,
    scoutAudited: false,
    tags: ["oh", "domestic"],
    bio: "Sample profile: high-IQ domestic outside hitter with crisp passing angles, steady rally tempo, and reliable out-of-system tooling.",
    bioAr: "ملف عينة: ضاربة طرف محلية بذكاء تكتيكي عالٍ وزوايا تمرير دقيقة وإيقاع لعب ثابت.",
    strongPoints: [
      "Accurate serve-receive platform (86%)",
      "Smart wipe-off shots under pressure",
      "Strong +2.1 recent rating momentum",
    ],
    weakPoints: [
      "Top-end jump reach vs elite pins",
      "Heavy topspin serve speed ceiling",
    ],
    radar: [
      { label: "Attack", labelAr: "الهجوم", value: 84 },
      { label: "Jump", labelAr: "القفز", value: 82 },
      { label: "Serve", labelAr: "الإرسال", value: 81 },
      { label: "Receive", labelAr: "الاستقبال", value: 88 },
      { label: "Block", labelAr: "الصد", value: 79 },
      { label: "Speed", labelAr: "السرعة", value: 86 },
    ],
    history: [
      { label: "M1", score: 80 },
      { label: "M2", score: 81 },
      { label: "M3", score: 83 },
      { label: "M4", score: 83 },
      { label: "M5", score: 84 },
      { label: "M6", score: 85 },
    ],
    form: [1, 1, 0, 1, 1],
    strengthsMetrics: [
      { label: "Platform Passing", labelAr: "استقبال الساعدين", value: 88, note: "86% pos.", noteAr: "86% إيجابي" },
      { label: "Defensive Reading", labelAr: "قراءة الدفاع", value: 85, note: "Consistent", noteAr: "ثابت" },
      { label: "Rally Efficiency", labelAr: "كفاءة الرالي", value: 84, note: "Low errors", noteAr: "أخطاء قليلة" },
    ],
    developmentMetrics: [
      { label: "Peak Jump Elevation", labelAr: "أقصى ارتفاع للقفز", value: 70, note: "Plyo focus", noteAr: "تدريب قفز" },
      { label: "Jump-Serve Velocity", labelAr: "سرعة الإرسال القفزي", value: 66, note: "Building", noteAr: "تطوير" },
    ],
  },
  {
    id: "vb-6",
    rank: 6,
    name: "Lena Petrova",
    position: "Setter",
    positionShort: "S",
    jerseyNumber: "10",
    meta: "Setter · 23",
    age: 23,
    team: "Maritza Plovdiv",
    town: "Plovdiv",
    country: "Bulgaria",
    countryCode: "BUL",
    flag: "🇧🇬",
    sport: "Volleyball",
    score: 84,
    trend: "0.0",
    trendLabel: "— 0.0",
    trendDirection: "flat",
    primaryMetric: "294 cm",
    primaryLabel: "Jump Reach",
    secondaryMetric: "76 km/h",
    secondaryLabel: "Spike Speed",
    acceleration: "3.56 m/s²",
    hang: 0.75,
    vertical: 55.0,
    jumpReach: "294 cm",
    spikeSpeed: "76 km/h",
    reception: "81%",
    attackEff: "+0.28",
    serve: "8.3",
    height: "179 cm",
    weight: "67 kg",
    hand: "Right",
    nationalRank: "#6",
    positionRank: "#1 S",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&h=160&q=80",
    verified: false,
    scoutAudited: false,
    tags: [],
    bio: "Sample profile: composed tempo setter with neutral hand release, deceptive quick-middle sets, and calm out-of-system decision making.",
    bioAr: "ملف عينة: معدة ألعاب هادئة بإطلاق محايد لليدين وخداع متميز في الكرات السريعة واتخاذ قرارات دقيقة.",
    strongPoints: [
      "Neutral jump-set wrist release",
      "Deceptive middle-tempo distribution",
      "Calm leadership on tight late sets",
    ],
    weakPoints: [
      "Net-front block height vs tall pins",
      "Left-drift back-set accuracy",
    ],
    radar: [
      { label: "Attack", labelAr: "الهجوم", value: 74 },
      { label: "Jump", labelAr: "القفز", value: 78 },
      { label: "Serve", labelAr: "الإرسال", value: 84 },
      { label: "Receive", labelAr: "الاستقبال", value: 83 },
      { label: "Block", labelAr: "الصد", value: 75 },
      { label: "Speed", labelAr: "السرعة", value: 88 },
    ],
    history: [
      { label: "M1", score: 84 },
      { label: "M2", score: 83 },
      { label: "M3", score: 84 },
      { label: "M4", score: 85 },
      { label: "M5", score: 84 },
      { label: "M6", score: 84 },
    ],
    form: [1, 0, 1, 1, 0],
    strengthsMetrics: [
      { label: "Tempo Control", labelAr: "التحكم في الإيقاع", value: 91, note: "#1 S", noteAr: "#1 معدة" },
      { label: "Middle Connection", labelAr: "الربط مع الوسط", value: 87, note: "High trust", noteAr: "ثقة عالية" },
      { label: "Transition Speed", labelAr: "سرعة التحول", value: 88, note: "Fast footwork", noteAr: "خطوات سريعة" },
    ],
    developmentMetrics: [
      { label: "Perimeter Block Reach", labelAr: "ارتفاع الصد الطرفي", value: 65, note: "Reach limit", noteAr: "حد الوصول" },
      { label: "Drift Back-Set Precision", labelAr: "دقة الإعداد الخلفي", value: 73, note: "Under drill", noteAr: "قيد التدريب" },
    ],
  },
  {
    id: "vb-7",
    rank: 7,
    name: "Clara Klein",
    position: "Outside Hitter",
    positionShort: "OH",
    jerseyNumber: "4",
    meta: "Outside Hitter · 19",
    age: 19,
    team: "Sliedrecht Sport",
    town: "Sliedrecht",
    country: "Netherlands",
    countryCode: "NED",
    flag: "🇳🇱",
    sport: "Volleyball",
    score: 83,
    trend: "+0.9",
    trendLabel: "▲ 0.9",
    trendDirection: "up",
    primaryMetric: "299 cm",
    primaryLabel: "Jump Reach",
    secondaryMetric: "83 km/h",
    secondaryLabel: "Spike Speed",
    acceleration: "3.64 m/s²",
    hang: 0.77,
    vertical: 57.5,
    jumpReach: "299 cm",
    spikeSpeed: "83 km/h",
    reception: "80%",
    attackEff: "+0.29",
    serve: "8.1",
    height: "182 cm",
    weight: "68 kg",
    hand: "Right",
    nationalRank: "#7",
    positionRank: "#5 OH",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=160&h=160&q=80",
    verified: false,
    scoutAudited: false,
    tags: ["oh", "u20"],
    bio: "Sample profile: agile U20 wing prospect with energetic approach tempo, creative tip-and-roll touches, and steady upward trajectory.",
    bioAr: "ملف عينة: لاعبة جناح شابة تحت 20 سنة سريعة الإيقاع بلمسات هجومية مبتكرة وتطور مستمر.",
    strongPoints: [
      "Energetic first-step acceleration",
      "Creative roll-shot court placement",
      "Clean U20 growth curve (+0.9)",
    ],
    weakPoints: [
      "Arm-swing torque on high tight sets",
      "Back-row digging stance depth",
    ],
    radar: [
      { label: "Attack", labelAr: "الهجوم", value: 82 },
      { label: "Jump", labelAr: "القفز", value: 84 },
      { label: "Serve", labelAr: "الإرسال", value: 80 },
      { label: "Receive", labelAr: "الاستقبال", value: 81 },
      { label: "Block", labelAr: "الصد", value: 76 },
      { label: "Speed", labelAr: "السرعة", value: 87 },
    ],
    history: [
      { label: "M1", score: 79 },
      { label: "M2", score: 80 },
      { label: "M3", score: 81 },
      { label: "M4", score: 82 },
      { label: "M5", score: 82 },
      { label: "M6", score: 83 },
    ],
    form: [1, 0, 1, 1, 1],
    strengthsMetrics: [
      { label: "Court Coverage Speed", labelAr: "سرعة تغطية الملعب", value: 87, note: "U20 leader", noteAr: "متصدرة" },
      { label: "Shot Variety", labelAr: "تنوع الضربات", value: 83, note: "Smart tips", noteAr: "لمسات ذكية" },
      { label: "Approach Rhythm", labelAr: "إيقاع الاقتراب", value: 82, note: "Smooth", noteAr: "سلس" },
    ],
    developmentMetrics: [
      { label: "Tight-Set Power", labelAr: "قوة الضرب في الكرات القريبة", value: 67, note: "In progress", noteAr: "قيد التقدم" },
      { label: "Deep Dig Balance", labelAr: "توازن الدفاع العميق", value: 70, note: "Drills", noteAr: "تدريبات" },
    ],
  },
  {
    id: "vb-8",
    rank: 8,
    name: "Sara Silva",
    position: "Libero",
    positionShort: "L",
    jerseyNumber: "8",
    meta: "Libero · 21",
    age: 21,
    team: "Sporting CP",
    town: "Lisbon",
    country: "Portugal",
    countryCode: "POR",
    flag: "🇵🇹",
    sport: "Volleyball",
    score: 82,
    trend: "-1.2",
    trendLabel: "▼ 1.2",
    trendDirection: "down",
    primaryMetric: "282 cm",
    primaryLabel: "Jump Reach",
    secondaryMetric: "72 km/h",
    secondaryLabel: "Spike Speed",
    acceleration: "3.92 m/s²",
    hang: 0.71,
    vertical: 51.0,
    jumpReach: "282 cm",
    spikeSpeed: "72 km/h",
    reception: "92%",
    attackEff: "—",
    serve: "—",
    height: "169 cm",
    weight: "61 kg",
    hand: "Right",
    nationalRank: "#8",
    positionRank: "#1 L",
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=160&h=160&q=80",
    verified: false,
    scoutAudited: false,
    tags: ["domestic"],
    bio: "Sample profile: tenacious defensive libero leading the sample roster in serve-receive efficiency (92%) and low-center lateral reaction speed.",
    bioAr: "ملف عينة: ليبرو دفاعية تتصدر عينة اللاعبين في كفاءة الاستقبال (92%) وسرعة الاستجابة الجانبية.",
    strongPoints: [
      "Top serve-receive rating (92%)",
      "Elite first-step lateral reaction",
      "Reliable out-of-system bump setting",
    ],
    weakPoints: [
      "Overhand float-serve stability",
      "Deep-seam tip coverage sync",
    ],
    radar: [
      { label: "Attack", labelAr: "الهجوم", value: 60 },
      { label: "Jump", labelAr: "القفز", value: 70 },
      { label: "Serve", labelAr: "الإرسال", value: 65 },
      { label: "Receive", labelAr: "الاستقبال", value: 94 },
      { label: "Block", labelAr: "الصد", value: 58 },
      { label: "Speed", labelAr: "السرعة", value: 95 },
    ],
    history: [
      { label: "M1", score: 85 },
      { label: "M2", score: 84 },
      { label: "M3", score: 83 },
      { label: "M4", score: 84 },
      { label: "M5", score: 83 },
      { label: "M6", score: 82 },
    ],
    form: [0, 1, 0, 1, 0],
    strengthsMetrics: [
      { label: "Serve-Receive Eff.", labelAr: "كفاءة الاستقبال", value: 94, note: "92%", noteAr: "92%" },
      { label: "Reaction Speed", labelAr: "سرعة رد الفعل", value: 95, note: "3.92 m/s²", noteAr: "3.92 م/ث²" },
      { label: "Bump-Set Accuracy", labelAr: "دقة الإعداد بالساعدين", value: 87, note: "Clean", noteAr: "دقيق" },
    ],
    developmentMetrics: [
      { label: "Deep-Seam Tip Read", labelAr: "قراءة الكرات الساقطة", value: 72, note: "Focus", noteAr: "تركيز" },
      { label: "Communication Timing", labelAr: "توقيت التوجيه الدفاعي", value: 75, note: "In review", noteAr: "قيد المراجعة" },
    ],
  },
]

export interface TierDistribution {
  elitePct: number
  proPct: number
  academyPct: number
  total: number
}

export function computeTierDistribution(athletes: { score: number }[]): TierDistribution {
  const total = athletes.length
  if (total === 0) {
    return { elitePct: 0, proPct: 0, academyPct: 0, total: 0 }
  }

  let elite = 0
  let pro = 0
  let academy = 0
  for (const athlete of athletes) {
    if (athlete.score >= 90) elite += 1
    else if (athlete.score >= 80) pro += 1
    else academy += 1
  }

  const raw = [(elite / total) * 100, (pro / total) * 100, (academy / total) * 100]
  const floors = raw.map((val) => Math.floor(val))
  const remainder = 100 - (floors[0] + floors[1] + floors[2])

  const order = raw
    .map((val, idx) => ({ idx, frac: val - floors[idx] }))
    .sort((a, b) => b.frac - a.frac)

  for (let i = 0; i < remainder; i++) {
    floors[order[i].idx] += 1
  }

  return {
    elitePct: floors[0],
    proPct: floors[1],
    academyPct: floors[2],
    total,
  }
}

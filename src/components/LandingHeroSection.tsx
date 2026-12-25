import { motion } from "motion/react"
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion"
import { Icon } from "./ui/Icons"
import { SampleTag } from "./ui/SampleTag"
import { VolleyballCourtSvg } from "./ui/VolleyballCourtSvg"

export interface LandingHeroSectionProps {
  sport: string
  lang: "en" | "ar"
  demoMode: boolean
  authenticated: boolean
  userName: string
  networkStatValue: string
  networkStatLabel: string
  networkStatBadge: string
  onGetStarted: () => void
  onExploreRankings: () => void
  onSearchAthletes: () => void
  onSeePlans?: () => void
}

const SPORTS_STRIP = [
  { key: "volleyball", en: "Volleyball", ar: "كرة الطائرة", live: true },
  { key: "basketball", en: "Basketball", ar: "كرة السلة", live: false },
  { key: "football", en: "Football", ar: "كرة القدم", live: false },
  { key: "handball", en: "Handball", ar: "كرة اليد", live: false },
] as const

const HOW_STEPS = [
  {
    num: "01",
    titleEn: "Upload",
    titleAr: "ارفع الفيديو",
    descEn:
      "Drop any match or practice clip straight from your phone or laptop. No sensors or special rigs required.",
    descAr:
      "ارفع أي فيديو لمباراة أو تمرين مباشرة من موبايلك أو اللابتوب، من غير أي حساسات أو أجهزة إضافية.",
  },
  {
    num: "02",
    titleEn: "Track",
    titleAr: "تتبّع الأداء",
    descEn:
      "SCOT reads each rally to map player positions, jump height, movement speed, and court coverage.",
    descAr:
      "SCOT بيقرأ كل هجمة عشان يرسم أماكن اللاعبين، وارتفاع القفز، والسرعة، وتغطية الملعب.",
  },
  {
    num: "03",
    titleEn: "Decide",
    titleAr: "خد القرار",
    descEn:
      "Turn visual timelines and player comparisons into clear coaching notes, scouting lists, and next-match focus.",
    descAr:
      "حوّل الأرقام والمقارنات لملاحظات تدريب واضحة، وقوايم استكشاف، وتركيز جاهز للمباراة الجاية.",
  },
] as const

export function LandingHeroSection({
  lang,
  authenticated,
  userName,
  onGetStarted,
  onExploreRankings,
  onSearchAthletes,
  onSeePlans,
}: LandingHeroSectionProps) {
  const isArabic = lang === "ar"
  const reduce = useShouldReduceMotion()

  const telemetryCards = [
    {
      label: isArabic ? "ارتفاع القفز" : "Jump height",
      value: "62",
      unit: "cm",
      delta: "▲ 8%",
    },
    {
      label: isArabic ? "سرعة الضرب" : "Spike speed",
      value: "89",
      unit: "km/h",
      delta: "▲ 12%",
    },
    {
      label: isArabic ? "تقييم اللمسة" : "Contact rating",
      value: "9.4",
      unit: "/ 10",
      delta: isArabic ? "عينة" : "Sample",
    },
  ]

  return (
    <>
      <section className="scot-hero" aria-label="SCOT overview">
        <div className="scot-hero-grid">
          <div className="scot-hero-copy">
            <span className="scot-eyebrow">
              {isArabic
                ? "منصة ذكاء اصطناعي لاستكشاف كرة الطائرة"
                : "AI Volleyball Scouting Platform"}
            </span>

            <h1 className="scot-hero-title">
              {isArabic ? (
                <>
                  شوف كل لاعب. افهم
                  <span className="scot-serif">كل هجمة.</span>
                </>
              ) : (
                <>
                  See every player. Understand
                  <span className="scot-serif">every rally.</span>
                </>
              )}
            </h1>

            <p className="scot-hero-lead">
              {isArabic
                ? "SCOT بيحوّل فيديو مباريات كرة الطائرة لتتبّع واضح للمواقع، وقياسات القفز والسرعة، وتصنيفات شفافة تساعد اللاعبين والمدربين والكشافين ياخدوا قرار أصح."
                : "SCOT turns volleyball match footage into clear player tracking, jump and speed telemetry, and transparent scouting views built for athletes, coaches, and clubs."}
            </p>

            <div className="scot-hero-actions">
              <motion.button
                type="button"
                className="scot-btn scot-btn-gold"
                onClick={onGetStarted}
                whileTap={reduce ? undefined : { scale: 0.97 }}
                title={
                  authenticated && userName
                    ? isArabic
                      ? `ملف ${userName}`
                      : `${userName} profile`
                    : undefined
                }
              >
                <span>
                  {authenticated
                    ? isArabic
                      ? "ابدأ التحليل الآن"
                      : "Analyze now"
                    : isArabic
                      ? "حلّل مجاناً"
                      : "Analyze free"}
                </span>
                <Icon
                  name="arrow"
                  size={15}
                  className={isArabic ? "scot-arrow-flip" : undefined}
                />
              </motion.button>

              <motion.button
                type="button"
                className="scot-btn scot-btn-ghost"
                onClick={onExploreRankings}
                whileTap={reduce ? undefined : { scale: 0.97 }}
              >
                {isArabic ? "شوف تصنيفات العينة" : "See sample rankings"}
              </motion.button>
            </div>

            <ul className="scot-hero-checks">
              <li>
                <Icon name="check" size={15} />
                <span>
                  {isArabic ? "بدون بطاقة بنكية" : "No credit card required"}
                </span>
              </li>
              <li>
                <Icon name="check" size={15} />
                <span>
                  {isArabic ? "ارفع أي فيديو مباراة" : "Upload any match video"}
                </span>
              </li>
              <li>
                <Icon name="check" size={15} />
                <span>
                  {isArabic
                    ? "8 لاعبات عينة في صفحة التصنيفات"
                    : "8 sample athletes listed in Rankings"}
                </span>
              </li>
            </ul>

            <button
              type="button"
              className="scot-hero-sublink"
              onClick={onSearchAthletes}
            >
              <Icon name="search" size={13} />
              <span>
                {isArabic ? "ابحث في قائمة اللاعبين" : "Search athletes"}
              </span>
            </button>
          </div>

          <div className="scot-analysis-shell">
            <VolleyballCourtSvg
              variant="hero"
              lang={lang}
              interactive
              showControls
            />

            <div className="scot-telemetry">
              {telemetryCards.map((item) => (
                <div key={item.label} className="scot-telemetry-card">
                  <small>{item.label}</small>
                  <strong className="num">
                    {item.value}
                    <em>{item.unit}</em>
                  </strong>
                  <span className="scot-telemetry-delta num">{item.delta}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        className="scot-sports-strip"
        aria-label={isArabic ? "الرياضات على SCOT" : "Sports on SCOT"}
      >
        <span className="scot-sports-strip__label">
          {isArabic ? "الرياضات على SCOT" : "Sports on SCOT"}
        </span>
        <div className="scot-sports-strip__items">
          {SPORTS_STRIP.map((item) => (
            <span
              key={item.key}
              className={`scot-sport-chip ${item.live ? "is-live" : ""}`}
            >
              <span>{isArabic ? item.ar : item.en}</span>
              <span className="scot-sport-chip__tag">
                {item.live
                  ? isArabic
                    ? "متاح الآن"
                    : "Live now"
                  : isArabic
                    ? "قريباً"
                    : "Coming soon"}
              </span>
            </span>
          ))}
        </div>
      </section>

      <section
        className="scot-section"
        aria-label={isArabic ? "إيه اللي بيشوفه SCOT" : "What SCOT sees"}
      >
        <div className="scot-section-head">
          <div>
            <span className="scot-eyebrow">
              {isArabic ? "إيه اللي بيشوفه SCOT" : "What SCOT sees"}
            </span>
            <h2>
              {isArabic ? (
                <>
                  من الفيديو <span className="scot-serif">لقرارات واضحة</span>
                </>
              ) : (
                <>
                  From footage <span className="scot-serif">to decisions</span>
                </>
              )}
            </h2>
          </div>
          <SampleTag lang={lang} />
        </div>

        <div className="scot-feat-grid">
          <article className="scot-feat-card">
            <div className="scot-feat-card__head">
              <h3>{isArabic ? "المواقع" : "Positions"}</h3>
              <SampleTag lang={lang} label={isArabic ? "عينة" : "Sample"} />
            </div>
            <div className="scot-feat-card__preview" aria-hidden="true">
              <svg viewBox="0 0 260 118" width="100%" height="118">
                <rect x="8" y="8" width="244" height="102" rx="8" fill="#12100b" stroke="#2b2517" />
                <line x1="130" y1="8" x2="130" y2="110" stroke="#d4af37" strokeOpacity="0.45" strokeDasharray="4 4" />
                <circle cx="58" cy="40" r="10" fill="#d4af37" fillOpacity="0.22" stroke="#eccd72" strokeWidth="1.5" />
                <circle cx="88" cy="76" r="10" fill="#d4af37" fillOpacity="0.18" stroke="#d4af37" strokeWidth="1.4" />
                <circle cx="172" cy="48" r="10" fill="#cfe08a" fillOpacity="0.2" stroke="#cfe08a" strokeWidth="1.4" />
                <circle cx="204" cy="82" r="10" fill="#eccd72" fillOpacity="0.2" stroke="#f4e2a4" strokeWidth="1.4" />
                <path d="M58 40 L88 76 M172 48 L204 82" stroke="#d4af37" strokeOpacity="0.38" strokeDasharray="3 3" />
                <text x="58" y="44" textAnchor="middle" fill="#f6f0dd" fontSize="9" fontWeight="700">7</text>
                <text x="88" y="80" textAnchor="middle" fill="#f6f0dd" fontSize="9" fontWeight="700">3</text>
                <text x="172" y="52" textAnchor="middle" fill="#f6f0dd" fontSize="9" fontWeight="700">12</text>
                <text x="204" y="86" textAnchor="middle" fill="#f6f0dd" fontSize="9" fontWeight="700">5</text>
              </svg>
            </div>
            <p>
              {isArabic
                ? "اقرأ انتشار كل لاعبة داخل الملعب وتبديلات المراكز خلال الهجمة من زاوية واحدة."
                : "Read court spacing, defensive rotations, and net coverage across every point."}
            </p>
          </article>

          <article className="scot-feat-card">
            <div className="scot-feat-card__head">
              <h3>{isArabic ? "السرعة" : "Speed"}</h3>
              <SampleTag lang={lang} label={isArabic ? "عينة" : "Sample"} />
            </div>
            <div className="scot-feat-card__preview" aria-hidden="true">
              <svg viewBox="0 0 260 118" width="100%" height="118">
                <defs>
                  <linearGradient id="featSpeedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d4af37" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="#d4af37" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <rect x="8" y="8" width="244" height="102" rx="8" fill="#12100b" stroke="#2b2517" />
                <line x1="20" y1="42" x2="240" y2="42" stroke="#2b2517" strokeDasharray="3 4" />
                <line x1="20" y1="74" x2="240" y2="74" stroke="#2b2517" strokeDasharray="3 4" />
                <path
                  d="M22,86 L62,72 L96,46 L132,58 L168,28 L206,40 L238,32 L238,100 L22,100 Z"
                  fill="url(#featSpeedGrad)"
                />
                <path
                  d="M22,86 L62,72 L96,46 L132,58 L168,28 L206,40 L238,32"
                  fill="none"
                  stroke="#eccd72"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="168" cy="28" r="4.5" fill="#f4e2a4" stroke="#1a1405" strokeWidth="1.5" />
                <text x="168" y="20" textAnchor="middle" fill="#eccd72" fontSize="9" fontWeight="700">89 km/h</text>
              </svg>
            </div>
            <p>
              {isArabic
                ? "قارن سرعة الاقتراب، وانفجار القفزة، وزخم الكرة عبر الهجمات والأشواط."
                : "Compare approach velocity, jump burst, and ball pace trends across sets and rallies."}
            </p>
          </article>

          <article className="scot-feat-card">
            <div className="scot-feat-card__head">
              <h3>{isArabic ? "مراجعة الحركة" : "Movement review"}</h3>
              <SampleTag lang={lang} label={isArabic ? "عينة" : "Sample"} />
            </div>
            <div className="scot-feat-card__preview" aria-hidden="true">
              <svg viewBox="0 0 260 118" width="100%" height="118">
                <defs>
                  <radialGradient id="heatA" cx="35%" cy="55%" r="36%">
                    <stop offset="0%" stopColor="#e07a5f" stopOpacity="0.65" />
                    <stop offset="55%" stopColor="#d4af37" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="heatB" cx="72%" cy="42%" r="34%">
                    <stop offset="0%" stopColor="#eccd72" stopOpacity="0.68" />
                    <stop offset="60%" stopColor="#d4af37" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect x="8" y="8" width="244" height="102" rx="8" fill="#12100b" stroke="#2b2517" />
                <rect x="8" y="8" width="244" height="102" rx="8" fill="url(#heatA)" />
                <rect x="8" y="8" width="244" height="102" rx="8" fill="url(#heatB)" />
                <line x1="130" y1="8" x2="130" y2="110" stroke="#f6f0dd" strokeOpacity="0.22" />
                <path
                  d="M46,82 C70,54 98,64 118,40 S178,34 212,56"
                  fill="none"
                  stroke="#f4e2a4"
                  strokeWidth="1.8"
                  strokeDasharray="4 4"
                />
              </svg>
            </div>
            <p>
              {isArabic
                ? "اكتشف المناطق اللي بيتركز فيها التحرك والزوايا اللي محتاجة شغل قبل الماتش الجاي."
                : "Spot high-traffic zones, recovery paths, and positioning gaps before the next match."}
            </p>
          </article>
        </div>
      </section>

      <section
        id="how-scot-works"
        className="scot-section"
        aria-label="How SCOT works"
      >
        <div className="scot-section-head">
          <div>
            <span className="scot-eyebrow">
              {isArabic ? "كيف يعمل" : "How it works"}
            </span>
            <h2>
              {isArabic ? (
                <>
                  ارفع. تتبّع. <span className="scot-serif">خد القرار.</span>
                </>
              ) : (
                <>
                  Upload. Track. <span className="scot-serif">Decide.</span>
                </>
              )}
            </h2>
          </div>
        </div>

        <div className="scot-how-grid">
          {HOW_STEPS.map((step) => (
            <article key={step.num} className="scot-how-card">
              <span className="scot-how-num num">{step.num}</span>
              <h3>{isArabic ? step.titleAr : step.titleEn}</h3>
              <p>{isArabic ? step.descAr : step.descEn}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="scot-cta-band" aria-label="Get started with SCOT">
        <div>
          <h2>
            {isArabic
              ? "جاهز تشوف لعبتك بوضوح؟"
              : "Ready to see your game clearly?"}
          </h2>
          <p>
            {isArabic
              ? "ابدأ مجاناً على كرة الطائرة النهارده، واستعرض الخطط بالجنيه المصري."
              : "Start free on volleyball today and explore transparent EGP plans."}
          </p>
        </div>
        <button
          type="button"
          className="scot-btn scot-btn-gold"
          onClick={onSeePlans ?? onExploreRankings}
        >
          <span>{isArabic ? "شوف الخطط" : "See plans"}</span>
          <Icon
            name="arrow"
            size={15}
            className={isArabic ? "scot-arrow-flip" : undefined}
          />
        </button>
      </section>
    </>
  )
}

export default LandingHeroSection

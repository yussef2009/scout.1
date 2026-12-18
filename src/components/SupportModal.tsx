import { useEffect, useState, type FormEvent } from "react"

export interface SupportModalProps {
  isOpen: boolean
  onClose: () => void
  lang: "en" | "ar"
  userEmail?: string
  userRole?: string
  onStartTutorial?: () => void
}

interface FaqItem {
  qEn: string
  qAr: string
  aEn: string
  aAr: string
}

const FAQ_ITEMS: FaqItem[] = [
  {
    qEn: "Which video formats and angles work best for volleyball analysis?",
    qAr: "ما هي صيغ الفيديو وزوايا التصوير الأنسب لتحليل الكرة الطائرة؟",
    aEn: "Upload MP4, MOV, or WebM clips recorded at 30–60 FPS from a sideline or baseline tripod. Keep the full approach run and net clearance visible. Free accounts include 3 match uploads.",
    aAr: "ارفع مقاطع MP4 أو MOV أو WebM بسرعة 30–60 إطاراً في الثانية من زاوية جانبية أو خلفية ثابتة بحيث يظهر الاقتراب والارتقاء بوضوح. تشمل الباقة المجانية 3 مقاطع.",
  },
  {
    qEn: "How does SCOT measure approach jump, hang time, and ground contact?",
    qAr: "كيف يقيس SCOT ارتفاع القفز وزمن الطيران ووقت التلامس؟",
    aEn: "Our computer vision pipeline extracts key takeoff, apex, and landing frames locally in your browser before running biomechanical scoring across court zones.",
    aAr: "يستخرج محرك الرؤية الحاسوبية إطارات الإقلاع والذروة والهبوط محلياً في المتصفح ثم يحسب المؤشرات الحيوية وتوزيع مناطق الملعب بدقة.",
  },
  {
    qEn: "How do I pair an ESP32 / MPU6050 wearable motion sensor?",
    qAr: "كيف أربط مستشعر الحركة القابل للارتداء ESP32 / MPU6050؟",
    aEn: "Open the Wearable tab and choose USB Web Serial (Chrome or Edge on desktop) or Wi-Fi telemetry mode to stream live acceleration and jump impulse data.",
    aAr: "افتح تبويب أجهزة الاستشعار واختر الربط عبر USB Web Serial في متصفح Chrome أو Edge، أو وضع Wi-Fi لبث بيانات التسارع والقفز مباشرة.",
  },
  {
    qEn: "How do Club and Scout verification codes work?",
    qAr: "كيف تعمل أكواد اعتماد الأندية والكشافين؟",
    aEn: "Clubs and licensed scouts submit an accreditation request during registration. Once approved by an administrator, your Special Code unlocks verified scouting badges.",
    aAr: "تقدم الأندية والكشافون طلب اعتماد أثناء التسجيل، وعند مراجعته من الإدارة يتم إصدار كود خاص لتفعيل شارة الاعتماد الموثقة.",
  },
]

const TOPICS = [
  { value: "video", en: "Video Analysis & Uploads", ar: "تحليل الفيديو والرفع" },
  { value: "billing", en: "Account, Sign-in & Plans", ar: "الحساب والباقات" },
  { value: "wearable", en: "Wearable Sensor (ESP32)", ar: "مستشعرات الحركة (ESP32)" },
  { value: "verification", en: "Club / Scout Verification", ar: "اعتماد الأندية والكشافين" },
] as const

export function SupportModal({
  isOpen,
  onClose,
  lang,
  userEmail,
  userRole,
  onStartTutorial,
}: SupportModalProps) {
  const isAr = lang === "ar"
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [topic, setTopic] = useState<string>("video")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [ticketRef, setTicketRef] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setError("")
    const trimmed = message.trim()
    if (!trimmed) {
      setError(
        isAr
          ? "يرجى كتابة وصف مختصر للمشكلة أو الاستفسار."
          : "Please enter a brief description of your question or issue.",
      )
      return
    }
    const randomCode = Math.floor(1000 + Math.random() * 9000)
    setTicketRef(`SCOT-SUP-${randomCode}`)
    setMessage("")
  }

  return (
    <div
      className="modal-backdrop support-modal-backdrop"
      role="presentation"
      onMouseDown={onClose}
    >
      <section
        className="support-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="support-modal-title"
        data-testid="support-modal"
        dir={isAr ? "rtl" : "ltr"}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="icon-button close-button support-close-btn"
          onClick={onClose}
          aria-label={isAr ? "إغلاق نافذة الدعم" : "Close support dialog"}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="m6 6 12 12" />
            <path d="M18 6 6 18" />
          </svg>
        </button>

        <header className="support-modal-header">
          <p className="eyebrow">
            <span aria-hidden="true" />
            {isAr ? "مركز دعم SCOT" : "SCOT SUPPORT CENTER"}
          </p>
          <h2 id="support-modal-title">
            {isAr ? "كيف يمكننا مساعدتك؟" : "HOW CAN WE HELP?"}
          </h2>
          <p className="support-modal-subtitle">
            {isAr
              ? "اطّلع على الأسئلة الشائعة، شغّل الجولة الإرشادية، أو أرسل رسالة مباشرة لفريق الدعم."
              : "Browse quick answers, launch the guided product tour, or send a direct message to our support team."}
          </p>
        </header>

        {onStartTutorial && (
          <div className="support-tutorial-card">
            <div className="support-tutorial-copy">
              <strong>
                {isAr ? "الجولة التفاعلية السريعة" : "Interactive Guided Tour"}
              </strong>
              <span>
                {isAr
                  ? `استعرض أدوات ${userRole || "اللاعب"} خطوة بخطوة.`
                  : `Walk through ${userRole || "Player"} tools and video analysis step by step.`}
              </span>
            </div>
            <button
              type="button"
              className="outline-button support-tutorial-btn"
              onClick={() => {
                onClose()
                onStartTutorial()
              }}
            >
              <span>{isAr ? "بدء الجولة" : "Start tour"}</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m14 7 5 5-5 5" />
              </svg>
            </button>
          </div>
        )}

        <div className="support-section">
          <h3 className="support-section-heading">
            {isAr ? "الأسئلة الشائعة" : "FREQUENTLY ASKED QUESTIONS"}
          </h3>
          <div className="support-faq-list">
            {FAQ_ITEMS.map((item, idx) => {
              const expanded = openFaq === idx
              return (
                <div
                  key={item.qEn}
                  className={`support-faq-item ${expanded ? "open" : ""}`}
                >
                  <button
                    type="button"
                    className="support-faq-trigger"
                    aria-expanded={expanded}
                    onClick={() => setOpenFaq(expanded ? null : idx)}
                  >
                    <span>{isAr ? item.qAr : item.qEn}</span>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="support-faq-chevron"
                      aria-hidden="true"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                  {expanded && (
                    <div className="support-faq-panel">
                      <p>{isAr ? item.aAr : item.aEn}</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="support-section">
          <h3 className="support-section-heading">
            {isAr ? "تواصل مع الدعم الفني" : "CONTACT SUPPORT"}
          </h3>

          {ticketRef ? (
            <div
              className="support-ticket-success"
              role="status"
              data-testid="support-ticket-confirmation"
            >
              <div className="support-ticket-badge">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>
                  {isAr ? "تم إرسال طلب الدعم بنجاح" : "Support request received"}
                </span>
              </div>
              <p>
                {isAr
                  ? `رقم المتابعة المرجعي: ${ticketRef}. سيرد عليك فريق SCOT على ${userEmail || "بريدك الإلكتروني"}.`
                  : `Reference ID: ${ticketRef}. Our team will follow up via ${userEmail || "your account email"}.`}
              </p>
              <button
                type="button"
                className="outline-button support-another-btn"
                onClick={() => setTicketRef(null)}
              >
                {isAr ? "إرسال رسالة أخرى" : "Send another message"}
              </button>
            </div>
          ) : (
            <form className="support-form" onSubmit={handleSubmit} noValidate>
              <label className="field-label">
                {isAr ? "موضوع الطلب" : "TOPIC"}
                <select
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                >
                  {TOPICS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {isAr ? t.ar : t.en}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field-label">
                {isAr ? "تفاصيل الرسالة" : "MESSAGE"}
                <textarea
                  rows={3}
                  value={message}
                  onChange={(event) => {
                    setMessage(event.target.value)
                    if (error) setError("")
                  }}
                  placeholder={
                    isAr
                      ? "اشرح ما تواجهه وسنساعدك في أسرع وقت..."
                      : "Describe what you need help with..."
                  }
                />
              </label>

              {error && (
                <p className="analysis-error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="primary-button support-submit-btn"
                data-testid="support-submit-btn"
              >
                <span>{isAr ? "إرسال إلى الدعم" : "Send support request"}</span>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14" />
                  <path d="m14 7 5 5-5 5" />
                </svg>
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  )
}

export default SupportModal

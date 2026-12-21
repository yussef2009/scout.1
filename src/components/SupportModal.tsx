import { useEffect, useState, type FormEvent } from "react"
import { STORAGE_KEYS } from "../services/storageKeys"
import { notifySupportInboxUpdated } from "../admin/adminSiteConfig"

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
    qAr: "إيه أفضل صيغ فيديو وزوايا تصوير لتحليل الكرة الطائرة؟",
    aEn: "Upload MP4, MOV, or WebM clips recorded at 30–60 FPS from a sideline or baseline tripod. Keep the full approach run and net clearance visible. Free accounts include 3 match uploads.",
    aAr: "ارفع فيديوهات MP4 أو MOV أو WebM بسرعة 30–60 فريم في الثانية من زاوية جانبية أو خلفية ثابتة بحيث يظهر الاقتراب والارتقاء فوق الشبكة بوضوح. الباقة المجانية بتشمل 3 فيديوهات.",
  },
  {
    qEn: "How does SCOT measure approach jump, hang time, and ground contact?",
    qAr: "إزاي SCOT بيقيس ارتفاع القفز ومدة الطيران ووقت لمس الأرض؟",
    aEn: "Our computer vision pipeline extracts key takeoff, apex, and landing frames locally in your browser before running biomechanical scoring across court zones.",
    aAr: "محرك التحليل البصري بيستخرج فريمات الارتقاء والذروة والهبوط محلياً في المتصفح وبعدها بيحسب المؤشرات الحيوية وتوزيع مناطق الملعب بدقة.",
  },
  {
    qEn: "How do Club and Scout verification codes work?",
    qAr: "إزاي بتشتغل أكواد اعتماد الأندية والكشافين؟",
    aEn: "Clubs and licensed scouts submit an accreditation request during registration. Once approved by an administrator, your Special Code unlocks verified scouting badges.",
    aAr: "الأندية والكشافين المعتمدين بيبعتوا طلب اعتماد وقت التسجيل، ولما الإدارة توافق عليه بيوصلك كود خاص بيفعّل شارة الاعتماد الموثقة.",
  },
]

const TOPICS = [
  { value: "video", en: "Video Analysis & Uploads", ar: "تحليل الفيديو والرفع" },
  { value: "billing", en: "Account, Sign-in & Plans", ar: "الحساب والباقات" },
  { value: "technical", en: "Technical Issue & Support", ar: "مشكلة تقنية أو استفسار عام" },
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
  const [contactEmail, setContactEmail] = useState(userEmail || "")
  const [topic, setTopic] = useState<string>("video")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [ticketRef, setTicketRef] = useState<string | null>(null)
  const [submittedEmail, setSubmittedEmail] = useState("")

  useEffect(() => {
    if (isOpen && userEmail) {
      setContactEmail((prev) => prev || userEmail)
    }
  }, [isOpen, userEmail])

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
    const cleanEmail = contactEmail.trim()
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError(
        isAr
          ? "من فضلك اكتب بريد إلكتروني صحيح عشان نقدر نرد عليك."
          : "Please enter a valid email address so our team can reply.",
      )
      return
    }
    const trimmed = message.trim()
    if (!trimmed) {
      setError(
        isAr
          ? "من فضلك اكتب وصف بسيط لسؤالك أو مشكلتك."
          : "Please enter a brief description of your question or issue.",
      )
      return
    }
    const randomCode = Math.floor(1000 + Math.random() * 9000)
    const ticketId = `SCOT-SUP-${randomCode}`
    const matchedTopic = TOPICS.find((t) => t.value === topic)
    const newTicket = {
      id: ticketId,
      category: matchedTopic ? matchedTopic.en : topic,
      subject: matchedTopic ? matchedTopic.en : "Support Request",
      message: trimmed,
      replyEmail: cleanEmail,
      rating: null,
      submittedBy: cleanEmail.split("@")[0] || "Member",
      status: "Open" as const,
      createdAt: new Date().toISOString(),
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.SUPPORT_FEEDBACK)
      const existing = raw ? JSON.parse(raw) : []
      const list = Array.isArray(existing) ? existing : []
      window.localStorage.setItem(
        STORAGE_KEYS.SUPPORT_FEEDBACK,
        JSON.stringify([newTicket, ...list].slice(0, 50)),
      )
      notifySupportInboxUpdated()
    } catch {
      // Ignore storage quota errors
    }
    setSubmittedEmail(cleanEmail)
    setTicketRef(ticketId)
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
            {isAr ? "إزاي نقدر نساعدك؟" : "HOW CAN WE HELP?"}
          </h2>
          <p className="support-modal-subtitle">
            {isAr
              ? "شوف إجابات سريعة لأشهر الأسئلة، أو ابعتلنا رسالة وهنرد عليك على طول."
              : "Browse quick answers, launch the guided product tour, or send a direct message to our support team."}
          </p>
        </header>

        {onStartTutorial && (
          <div className="support-tutorial-card">
            <div className="support-tutorial-copy">
              <strong>
                {isAr ? "جولة سريعة في المنصة" : "Interactive Guided Tour"}
              </strong>
              <span>
                {isAr
                  ? `اتعرف على أدوات ${userRole || "اللاعب"} وتحليل الفيديو خطوة بخطوة.`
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
              <span>{isAr ? "ابدأ الجولة" : "Start tour"}</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="scot-icon scot-icon-arrow"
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
            {isAr ? "ابعتلنا رسالة" : "CONTACT SUPPORT"}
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
                  {isAr ? "رسالتك وصلت للدعم بنجاح" : "Support request received"}
                </span>
              </div>
              <p>
                {isAr ? (
                  <>
                    رقم المتابعة: <bdi dir="ltr">{ticketRef}</bdi>. فريق{" "}
                    <bdi dir="ltr">SCOT</bdi> هيرد عليك على{" "}
                    <bdi dir="ltr">{submittedEmail}</bdi>.
                  </>
                ) : (
                  <>
                    Reference ID: <bdi dir="ltr">{ticketRef}</bdi>. Our team
                    will follow up via <bdi dir="ltr">{submittedEmail}</bdi>.
                  </>
                )}
              </p>
              <button
                type="button"
                className="outline-button support-another-btn"
                onClick={() => setTicketRef(null)}
              >
                {isAr ? "ابعت رسالة تانية" : "Send another message"}
              </button>
            </div>
          ) : (
            <form className="support-form" onSubmit={handleSubmit} noValidate>
              <label className="field-label">
                {isAr ? "البريد الإلكتروني" : "EMAIL ADDRESS"}
                <input
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  required
                  value={contactEmail}
                  onChange={(event) => {
                    setContactEmail(event.target.value)
                    if (error) setError("")
                  }}
                  placeholder="name@example.com"
                  data-testid="support-email-input"
                />
              </label>

              <label className="field-label">
                {isAr ? "الموضوع" : "TOPIC"}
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
                {isAr ? "رسالتك" : "MESSAGE"}
                <textarea
                  rows={3}
                  value={message}
                  onChange={(event) => {
                    setMessage(event.target.value)
                    if (error) setError("")
                  }}
                  placeholder={
                    isAr
                      ? "اكتب مشكلتك أو سؤالك وهنساعدك في أسرع وقت..."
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
                <span>{isAr ? "ابعت للدعم" : "Send support request"}</span>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="scot-icon scot-icon-arrow"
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

import { useEffect, useRef, useState, type FormEvent } from "react"
import { Icon } from "../App"
import { STORAGE_KEYS } from "../services/storageKeys"
import {
  SUPPORT_UPDATED_EVENT,
  notifySupportInboxUpdated,
} from "../admin/adminSiteConfig"

export interface SupportFeedbackPageProps {
  lang: "en" | "ar"
  userName: string
  userEmail: string
  isAdminLoggedIn: boolean
  onBack: () => void
}

type SupportCategory =
  | "Bug Report"
  | "Feature Request"
  | "Volleyball Analysis Feedback"
  | "Account / General Support"

interface SupportTicket {
  id: string
  category: SupportCategory
  subject: string
  message: string
  replyEmail: string
  rating: number | null
  submittedBy: string
  status: "Open" | "Reviewed"
  createdAt: string
  adminReply?: string
  repliedAt?: string
}

const CATEGORIES: Array<{ value: SupportCategory; labelAr: string }> = [
  { value: "Bug Report", labelAr: "الإبلاغ عن خطأ" },
  { value: "Feature Request", labelAr: "طلب ميزة جديدة" },
  { value: "Volleyball Analysis Feedback", labelAr: "ملاحظات تحليل كرة الطائرة" },
  { value: "Account / General Support", labelAr: "الحساب / الدعم العام" },
]

const FAQ_ITEMS = [
  {
    qEn: "Which sports are active on SCOT?",
    qAr: "ما هي الرياضات النشطة حالياً على SCOT؟",
    aEn: "Volleyball is active now for live biomechanical film analysis and scouting. Additional sports are listed in the selector and marked Coming Soon until their sport-specific verification models are calibrated.",
    aAr: "كرة الطائرة نشطة حالياً لتحليل الفيديو الميكانيكي الحيوي والاستكشاف المباشر. الرياضات الأخرى مدرجة وتظهر بعلامة قريباً حتى اكتمال معايرة نماذجها.",
  },
  {
    qEn: "How are athlete scores and counts calculated?",
    qAr: "كيف يتم احتساب درجات الرياضيين وأعدادهم؟",
    aEn: "Athlete scores come from browser-native biomechanical tracking of movement velocity, jump mechanics, and consistency. All headline athlete counts directly match the athletes actually listed in each view.",
    aAr: "تُحسب درجات الرياضيين من التتبع الميكانيكي الحيوي عبر المتصفح لسرعة الحركة وميكانيكا القفز والثبات. جميع الأعداد الرئيسية تطابق الرياضيين المدرجين فعلياً.",
  },
  {
    qEn: "Who operates SCOT?",
    qAr: "من يدير منصة SCOT؟",
    aEn: "SCOT is built and administered by Yussef Essam at scottech.tech.",
    aAr: "تم تطوير منصة SCOT وإدارتها بواسطة يوسف عصام عبر scottech.tech.",
  },
] as const

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function loadStoredTickets(): SupportTicket[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.SUPPORT_FEEDBACK)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is SupportTicket =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as SupportTicket).id === "string" &&
        typeof (item as SupportTicket).subject === "string" &&
        typeof (item as SupportTicket).message === "string"
    )
  } catch {
    return []
  }
}

function saveStoredTickets(tickets: SupportTicket[]): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.SUPPORT_FEEDBACK,
      JSON.stringify(tickets)
    )
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function SupportFeedbackPage({
  lang,
  userName,
  userEmail,
  isAdminLoggedIn,
  onBack,
}: SupportFeedbackPageProps) {
  const isArabic = lang === "ar"

  const [category, setCategory] = useState<SupportCategory>("Bug Report")
  const [subject, setSubject] = useState("")
  const [message, setMessage] = useState("")
  const [replyEmail, setReplyEmail] = useState(() => userEmail || "")
  const [rating, setRating] = useState<number | null>(null)
  const [errorMsg, setErrorMsg] = useState("")
  const [subjectError, setSubjectError] = useState("")
  const [messageError, setMessageError] = useState("")
  const [emailError, setEmailError] = useState("")
  const [successMsg, setSuccessMsg] = useState("")
  const [tickets, setTickets] = useState<SupportTicket[]>(() =>
    loadStoredTickets()
  )
  useEffect(() => {
    const refresh = () => setTickets(loadStoredTickets())
    window.addEventListener(SUPPORT_UPDATED_EVENT, refresh)
    return () => window.removeEventListener(SUPPORT_UPDATED_EVENT, refresh)
  }, [])
  const subjectRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMsg("")
    setSubjectError("")
    setMessageError("")
    setEmailError("")
    setSuccessMsg("")

    const trimmedSubject = subject.trim()
    const trimmedMessage = message.trim()
    const trimmedEmail = replyEmail.trim()

    let nextSubjectErr = ""
    let nextMessageErr = ""
    let nextEmailErr = ""

    if (!trimmedSubject) {
      nextSubjectErr = isArabic
        ? "يرجى إدخال عنوان الموضوع."
        : "Please enter a subject for your request."
    } else if (trimmedSubject.length > 120) {
      nextSubjectErr = isArabic
        ? "يجب ألا يتجاوز الموضوع 120 حرفاً."
        : "Subject must be 120 characters or fewer."
    }

    if (trimmedMessage.length < 10) {
      nextMessageErr = isArabic
        ? "يرجى كتابة رسالة لا تقل عن 10 أحرف."
        : "Please enter a message of at least 10 characters."
    } else if (trimmedMessage.length > 2000) {
      nextMessageErr = isArabic
        ? "يجب ألا تتجاوز الرسالة 2000 حرف."
        : "Message must be 2000 characters or fewer."
    }

    if (trimmedEmail && !EMAIL_REGEX.test(trimmedEmail)) {
      nextEmailErr = isArabic
        ? "يرجى إدخال بريد إلكتروني صحيح للرد."
        : "Please enter a valid reply email address."
    }

    if (nextSubjectErr || nextMessageErr || nextEmailErr) {
      setSubjectError(nextSubjectErr)
      setMessageError(nextMessageErr)
      setEmailError(nextEmailErr)
      setErrorMsg(nextSubjectErr || nextMessageErr || nextEmailErr)
      if (nextSubjectErr) {
        subjectRef.current?.focus()
      } else if (nextMessageErr) {
        messageRef.current?.focus()
      } else if (nextEmailErr) {
        emailRef.current?.focus()
      }
      return
    }

    const ticketId = `SCOT-${Math.floor(1000 + Math.random() * 9000)}`
    const newTicket: SupportTicket = {
      id: ticketId,
      category,
      subject: trimmedSubject,
      message: trimmedMessage,
      replyEmail: trimmedEmail,
      rating,
      submittedBy: userName.trim() || (isArabic ? "زائر" : "Visitor"),
      status: "Open",
      createdAt: new Date().toISOString(),
    }

    const updatedTickets = [newTicket, ...tickets].slice(0, 25)
    setTickets(updatedTickets)
    saveStoredTickets(updatedTickets)
    notifySupportInboxUpdated()

    setSubject("")
    setMessage("")
    setRating(null)
    setSuccessMsg(
      isArabic
        ? `تم استلام رسالتك بنجاح. رقم التذكرة: ${ticketId}`
        : `Feedback submitted successfully. Ticket ID: ${ticketId}`
    )
  }

  const toggleTicketReviewed = (ticketId: string) => {
    if (!isAdminLoggedIn) return
    const updated = tickets.map((ticket) =>
      ticket.id === ticketId
        ? {
            ...ticket,
            status:
              ticket.status === "Reviewed"
                ? ("Open" as const)
                : ("Reviewed" as const),
          }
        : ticket
    )
    setTickets(updated)
    saveStoredTickets(updated)
    notifySupportInboxUpdated()
  }

  return (
    <main className="scot-support-shell" dir={isArabic ? "rtl" : "ltr"} aria-label="Support and feedback">
      <header className="scot-support-header">
        <div>
          <button
            type="button"
            className="outline-button"
            onClick={onBack}
            style={{ marginBottom: 16 }}
          >
            <span>{isArabic ? "العودة إلى لوحة التحكم" : "Back to Dashboard"}</span>
          </button>
          <p className="eyebrow">
            <span /> {isArabic ? "الدعم والملاحظات" : "SUPPORT & FEEDBACK"}
          </p>
          <h1>{isArabic ? "كيف يمكننا مساعدتك؟" : "How can we help?"}</h1>
          <p className="scot-support-subtitle">
            {isArabic
              ? "أرسل تقارير الأخطاء أو طلبات الميزات أو ملاحظات تحليل كرة الطائرة مباشرة إلى فريق SCOT."
              : "Send bug reports, feature requests, or Volleyball analysis feedback directly to the SCOT team."}
          </p>
        </div>
      </header>

      <div className="scot-support-grid">
        <div className="scot-support-card-stack">
          <section className="scot-support-card" aria-label="Submit support or feedback">
            <h2>{isArabic ? "إرسال رسالة دعم أو ملاحظات" : "Submit Support or Feedback"}</h2>
            <form className="scot-support-form" onSubmit={handleSubmit} noValidate>
              {errorMsg && (
                <div className="scot-support-alert" role="alert">
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="scot-support-success" role="status">
                  {successMsg}
                </div>
              )}

              <div className="scot-support-field">
                <label htmlFor="support-category">
                  {isArabic ? "الفئة" : "Category"}
                </label>
                <select
                  id="support-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SupportCategory)}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {isArabic ? cat.labelAr : cat.value}
                    </option>
                  ))}
                </select>
              </div>

              <div className="scot-support-field">
                <label htmlFor="support-subject">
                  {isArabic ? "الموضوع" : "Subject"}
                </label>
                <input
                  ref={subjectRef}
                  id="support-subject"
                  type="text"
                  required
                  maxLength={120}
                  value={subject}
                  aria-invalid={Boolean(subjectError) || undefined}
                  onChange={(e) => {
                    setSubject(e.target.value)
                    if (subjectError) setSubjectError("")
                  }}
                  placeholder={
                    isArabic
                      ? "ملخص قصير للمشكلة أو الاقتراح"
                      : "Brief summary of your issue or suggestion"
                  }
                />
                {subjectError && (
                  <span className="scot-field-error">{subjectError}</span>
                )}
              </div>

              <div className="scot-support-field">
                <label htmlFor="support-message">
                  {isArabic ? "الرسالة" : "Message"}
                </label>
                <textarea
                  ref={messageRef}
                  id="support-message"
                  required
                  rows={5}
                  maxLength={2000}
                  value={message}
                  aria-invalid={Boolean(messageError) || undefined}
                  onChange={(e) => {
                    setMessage(e.target.value)
                    if (messageError) setMessageError("")
                  }}
                  placeholder={
                    isArabic
                      ? "اشرح ما حدث أو كيف يمكننا تحسين التجربة (10 أحرف على الأقل)"
                      : "Describe what happened or how we can improve (at least 10 characters)"
                  }
                />
                {messageError && (
                  <span className="scot-field-error">{messageError}</span>
                )}
              </div>

              <div className="scot-support-field">
                <label htmlFor="support-email">
                  {isArabic ? "البريد الإلكتروني للرد (اختياري)" : "Reply Email (optional)"}
                </label>
                <input
                  ref={emailRef}
                  id="support-email"
                  type="email"
                  value={replyEmail}
                  aria-invalid={Boolean(emailError) || undefined}
                  onChange={(e) => {
                    setReplyEmail(e.target.value)
                    if (emailError) setEmailError("")
                  }}
                  placeholder="name@example.com"
                />
                {emailError && (
                  <span className="scot-field-error">{emailError}</span>
                )}
              </div>

              <div className="scot-support-field">
                <span>
                  {isArabic ? "تقييم التجربة (اختياري 1–5)" : "Product Rating (optional, 1–5)"}
                </span>
                <div className="scot-rating-group" role="group" aria-label="Product rating">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      className={`scot-rating-btn ${rating === value ? "active" : ""}`}
                      aria-pressed={rating === value}
                      onClick={() => setRating((prev) => (prev === value ? null : value))}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <button type="submit" className="primary-button">
                  <span>{isArabic ? "إرسال الملاحظات" : "Submit Feedback"}</span>
                  <Icon name="arrow" size={14} />
                </button>
              </div>
            </form>
          </section>

          <section className="scot-support-card" aria-label="Recent submissions">
            <h2>{isArabic ? "الطلبات الأخيرة" : "Recent Submissions"}</h2>
            {tickets.length === 0 ? (
              <p className="scot-support-subtitle">
                {isArabic
                  ? "لا توجد طلبات مسجلة على هذا المتصفح بعد."
                  : "No support or feedback tickets recorded in this browser yet."}
              </p>
            ) : (
              <div className="scot-ticket-list">
                {tickets.map((ticket) => (
                  <article key={ticket.id} className="scot-ticket-item">
                    <div className="scot-ticket-meta">
                      <strong>{ticket.id}</strong>
                      <span>{ticket.category}</span>
                      <span
                        className={`scot-ticket-status ${
                          ticket.status === "Reviewed" ? "reviewed" : "open"
                        }`}
                      >
                        {ticket.status}
                      </span>
                      {ticket.rating !== null && (
                        <span>
                          {isArabic ? `التقييم: ${ticket.rating}/5` : `Rating: ${ticket.rating}/5`}
                        </span>
                      )}
                      <time dateTime={ticket.createdAt}>
                        {new Date(ticket.createdAt).toLocaleDateString()}
                      </time>
                    </div>
                    <h3>{ticket.subject}</h3>
                    <p>{ticket.message}</p>
                    {ticket.adminReply && (
                      <div
                        className="scot-ticket-admin-reply"
                        style={{
                          marginTop: 10,
                          padding: "10px 12px",
                          borderRadius: 8,
                          border: "1px solid rgba(212, 175, 55, 0.3)",
                          background: "rgba(212, 175, 55, 0.08)",
                        }}
                      >
                        <strong style={{ display: "block", fontSize: 12, color: "var(--gold-bright, #ffd700)", marginBottom: 4 }}>
                          {isArabic ? "رد إدارة SCOT" : "SCOT Admin Reply"}
                        </strong>
                        <p style={{ margin: 0 }}>{ticket.adminReply}</p>
                      </div>
                    )}
                    {isAdminLoggedIn && (
                      <div className="scot-ticket-actions">
                        <button
                          type="button"
                          className="outline-button"
                          onClick={() => toggleTicketReviewed(ticket.id)}
                        >
                          {ticket.status === "Reviewed"
                            ? isArabic
                              ? "تمت المراجعة"
                              : "Reviewed"
                            : isArabic
                              ? "تحديد كمُراجع"
                              : "Mark Reviewed"}
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="scot-support-card-stack" aria-label="Direct contact and FAQ">
          <section className="scot-support-card">
            <h2>{isArabic ? "التواصل المباشر" : "Direct Contact"}</h2>
            <p>
              <strong>Yussef Essam</strong>
              <br />
              <span>Founder &amp; Sole Admin · scottech.tech</span>
            </p>
            <p>
              <a
                className="scot-contact-link"
                href="mailto:yussefessam21@gmail.com"
              >
                yussefessam21@gmail.com
              </a>
            </p>
            <p className="scot-support-subtitle">
              {isArabic
                ? "تحليل كرة الطائرة متاح الآن في المرحلة التجريبية النشطة. شاركنا مقاطع الاختبار أو أي مشكلات في الواجهة لمراجعتها بسرعة."
                : "Volleyball beta analysis is active now. Share film test notes, scouting workflow questions, or bug reports for direct review."}
            </p>
          </section>

          <section className="scot-support-card">
            <h2>{isArabic ? "الأسئلة الشائعة" : "Frequently Asked Questions"}</h2>
            <div className="scot-faq-list">
              {FAQ_ITEMS.map((item) => (
                <details key={item.qEn} className="scot-faq-item">
                  <summary>{isArabic ? item.qAr : item.qEn}</summary>
                  <p>{isArabic ? item.aAr : item.aEn}</p>
                </details>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </main>
  )
}

export default SupportFeedbackPage

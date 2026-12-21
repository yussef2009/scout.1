import { useMemo, useState } from "react"
import { AdminIcon } from "../AdminIcons"
import { AdminEmptyState } from "./AdminEmptyState"

export interface AdminSupportTicket {
  id: string
  category: string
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

interface AdminSupportTabProps {
  lang: "en" | "ar"
  tickets: AdminSupportTicket[]
  onRefresh: () => void
  onToggleStatus: (ticketId: string) => void
  onReplyTicket?: (ticketId: string, reply: string) => void
  onDeleteTicket?: (ticketId: string) => void
  onOpenMembers: () => void
}

export function AdminSupportTab({
  lang,
  tickets,
  onRefresh,
  onToggleStatus,
  onReplyTicket,
  onDeleteTicket,
  onOpenMembers,
}: AdminSupportTabProps) {
  const isAr = lang === "ar"
  const [statusFilter, setStatusFilter] = useState<"all" | "Open" | "Reviewed">(
    "all",
  )
  const [searchQuery, setSearchQuery] = useState("")
  const [expandedTechnicalId, setExpandedTechnicalId] = useState<string | null>(
    null,
  )
  const [replyingId, setReplyingId] = useState<string | null>(null)
  const [replyDraft, setReplyDraft] = useState("")

  const openCount = tickets.filter((t) => t.status === "Open").length
  const reviewedCount = tickets.filter((t) => t.status === "Reviewed").length

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      if (statusFilter !== "all" && ticket.status !== statusFilter) return false
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        return (
          ticket.subject.toLowerCase().includes(q) ||
          ticket.message.toLowerCase().includes(q) ||
          ticket.category.toLowerCase().includes(q) ||
          (ticket.submittedBy || "").toLowerCase().includes(q) ||
          (ticket.replyEmail || "").toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [tickets, statusFilter, searchQuery])

  const hasFilters = statusFilter !== "all" || Boolean(searchQuery.trim())

  return (
    <div className="admin-tab-pane" data-testid="admin-support-tab">
      <div className="admin-pane-header">
        <div>
          <span className="admin-section-kicker">
            {isAr ? "الدعم الفني والتواصل" : "Member Support Operations"}
          </span>
          <h2>{isAr ? "صندوق الدعم والملاحظات" : "Support Inbox"}</h2>
          <p>
            {isAr
              ? "تابع رسائل اللاعبين والأندية والكشافين ورد عليها وحدّث حالة المراجعة."
              : "Review feedback, bug reports, and support requests submitted from both the Support modal and Support page."}
          </p>
        </div>

        <div className="admin-header-actions-group">
          <span className="admin-source-tag">
            <i className="admin-sem-dot is-warn" aria-hidden="true" />
            <span>
              {isAr ? "تخزين محلي بالمتصفح" : "Local Storage (Browser)"}
            </span>
          </span>
          <button
            type="button"
            className="admin-secondary-btn"
            onClick={onRefresh}
          >
            <AdminIcon name="refresh" size={14} />
            <span>{isAr ? "تحديث الصندوق" : "Refresh inbox"}</span>
          </button>
        </div>
      </div>

      <div className="admin-controls-bar">
        <div className="admin-search-input-wrap">
          <AdminIcon name="search" size={15} />
          <input
            type="text"
            placeholder={
              isAr
                ? "ابحث بالعنوان أو الرسالة أو البريد الإلكتروني..."
                : "Search tickets by subject, message, category, or email…"
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label={isAr ? "بحث في تذاكر الدعم" : "Search support tickets"}
          />
          {searchQuery && (
            <button
              type="button"
              className="admin-clear-btn"
              onClick={() => setSearchQuery("")}
              aria-label={isAr ? "مسح البحث" : "Clear search"}
            >
              <AdminIcon name="x" size={14} />
            </button>
          )}
        </div>

        <div
          className="admin-filter-pills"
          role="group"
          aria-label={isAr ? "تصفية التذاكر" : "Filter tickets"}
        >
          {(
            [
              { id: "all", label: isAr ? "الكل" : "All", count: tickets.length },
              { id: "Open", label: isAr ? "مفتوح" : "Open", count: openCount },
              { id: "Reviewed", label: isAr ? "تمت المراجعة" : "Reviewed", count: reviewedCount },
            ] as const
          ).map((pill) => (
            <button
              key={pill.id}
              type="button"
              className={`admin-filter-pill ${statusFilter === pill.id ? "active" : ""}`}
              onClick={() => setStatusFilter(pill.id)}
            >
              <span>{pill.label}</span>
              <b className="admin-filter-pill-count admin-num">{pill.count}</b>
            </button>
          ))}
        </div>
      </div>

      {filteredTickets.length === 0 ? (
        <AdminEmptyState
          icon="inbox"
          testId="admin-support-empty"
          title={
            hasFilters
              ? isAr
                ? "لا توجد تذاكر مطابقة"
                : "No matching support tickets"
              : isAr
                ? "صندوق الدعم فارغ"
                : "Support inbox is clear"
          }
          description={
            hasFilters
              ? isAr
                ? "جرّب مسح البحث أو تغيير حالة التصفية لعرض جميع الطلبات."
                : "Clear your search or switch the status filter to see all submitted requests."
              : isAr
                ? "لم يتم استلام أي بلاغات أو رسائل دعم محلية حتى الآن. يمكنك تحديث الصندوق أو مراجعة دليل الأعضاء."
                : "No local support tickets have been submitted yet. Refresh the inbox to check again, or inspect registered members."
          }
          primaryAction={
            hasFilters
              ? {
                  label: isAr ? "إعادة ضبط التصفية" : "Reset filters",
                  icon: "refresh",
                  onClick: () => {
                    setStatusFilter("all")
                    setSearchQuery("")
                  },
                }
              : {
                  label: isAr ? "تحديث الصندوق" : "Refresh inbox",
                  icon: "refresh",
                  onClick: onRefresh,
                }
          }
          secondaryAction={{
            label: isAr ? "فتح دليل الأعضاء" : "Open Member Directory",
            icon: "users",
            onClick: onOpenMembers,
          }}
        />
      ) : (
        <div className="admin-support-list">
          {filteredTickets.map((ticket) => {
            const isOpen = ticket.status === "Open"
            const showTech = expandedTechnicalId === ticket.id
            const isReplying = replyingId === ticket.id
            const formattedDate = ticket.createdAt
              ? new Date(ticket.createdAt).toLocaleString(
                  isAr ? "ar-EG" : "en-US",
                )
              : isAr
                ? "مؤخراً"
                : "Recently"

            return (
              <article key={ticket.id} className="admin-support-card">
                <div className="admin-support-card-top">
                  <div className="admin-support-badges">
                    <span className="admin-gold-chip">{ticket.category}</span>
                    <span
                      className={`admin-status-tag ${isOpen ? "pending" : "verified"}`}
                    >
                      <i
                        className={`admin-sem-dot ${isOpen ? "is-warn" : "is-ok"}`}
                        aria-hidden="true"
                      />
                      <span>
                        {isOpen
                          ? isAr
                            ? "مفتوح"
                            : "Open"
                          : isAr
                            ? "تمت المراجعة"
                            : "Reviewed"}
                      </span>
                    </span>
                  </div>
                  <span className="admin-timestamp admin-num" dir="ltr">
                    {formattedDate}
                  </span>
                </div>

                <div className="admin-support-card-body">
                  <h3>{ticket.subject}</h3>
                  <p>{ticket.message}</p>
                  {ticket.adminReply && (
                    <div className="admin-reply-saved">
                      <strong>
                        {isAr ? "رد الإدارة:" : "Admin Reply:"}
                      </strong>
                      <p>{ticket.adminReply}</p>
                    </div>
                  )}
                </div>

                <div className="admin-support-meta">
                  <span>
                    {isAr ? "المرسل:" : "From:"}{" "}
                    <strong>{ticket.submittedBy || (isAr ? "عضو" : "Member")}</strong>
                  </span>
                  {ticket.replyEmail && (
                    <span dir="ltr">{ticket.replyEmail}</span>
                  )}
                  {typeof ticket.rating === "number" && (
                    <span className="admin-num">
                      {isAr ? "التقييم:" : "Rating:"} {ticket.rating}/5
                    </span>
                  )}
                </div>

                {isReplying && onReplyTicket && (
                  <div className="admin-reply-box">
                    <textarea
                      rows={3}
                      value={replyDraft}
                      onChange={(e) => setReplyDraft(e.target.value)}
                      placeholder={
                        isAr
                          ? "اكتب رد الإدارة الذي سيظهر داخل صفحة الدعم..."
                          : "Write an admin reply visible in the Support page…"
                      }
                      aria-label={isAr ? "رد الإدارة" : "Admin reply"}
                    />
                    <div className="admin-support-card-actions">
                      <button
                        type="button"
                        className="admin-primary-btn"
                        disabled={!replyDraft.trim()}
                        onClick={() => {
                          onReplyTicket(ticket.id, replyDraft.trim())
                          setReplyingId(null)
                          setReplyDraft("")
                        }}
                      >
                        <AdminIcon name="check" size={14} />
                        <span>{isAr ? "إرسال الرد" : "Save reply"}</span>
                      </button>
                      <button
                        type="button"
                        className="admin-secondary-btn"
                        onClick={() => {
                          setReplyingId(null)
                          setReplyDraft("")
                        }}
                      >
                        {isAr ? "إلغاء" : "Cancel"}
                      </button>
                    </div>
                  </div>
                )}

                {showTech && (
                  <div className="admin-tech-details-panel">
                    <div className="admin-detail-row">
                      <span>{isAr ? "معرّف التذكرة" : "Ticket Reference"}</span>
                      <strong className="code-text" dir="ltr">
                        {ticket.id}
                      </strong>
                    </div>
                    <div className="admin-detail-row">
                      <span>{isAr ? "مصدر البيانات" : "Storage Source"}</span>
                      <strong>
                        {isAr
                          ? "تخزين صندوق الدعم (محلي)"
                          : "Support Inbox Storage (Local)"}
                      </strong>
                    </div>
                  </div>
                )}

                <div className="admin-support-card-actions">
                  <button
                    type="button"
                    className={isOpen ? "admin-primary-btn" : "admin-secondary-btn"}
                    onClick={() => onToggleStatus(ticket.id)}
                  >
                    <AdminIcon name={isOpen ? "check" : "refresh"} size={14} />
                    <span>
                      {isOpen
                        ? isAr
                          ? "تحديد كمُراجع"
                          : "Mark as reviewed"
                        : isAr
                          ? "إعادة فتح"
                          : "Reopen ticket"}
                    </span>
                  </button>

                  {onReplyTicket && (
                    <button
                      type="button"
                      className="admin-secondary-btn"
                      onClick={() => {
                        setReplyingId(isReplying ? null : ticket.id)
                        setReplyDraft(ticket.adminReply || "")
                      }}
                    >
                      <AdminIcon name="headphones" size={14} />
                      <span>{isAr ? "رد" : "Reply"}</span>
                    </button>
                  )}

                  {onDeleteTicket && (
                    <button
                      type="button"
                      className="admin-sm-btn danger"
                      onClick={() => onDeleteTicket(ticket.id)}
                    >
                      <AdminIcon name="trash" size={13} />
                      <span>{isAr ? "حذف" : "Delete"}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    className="admin-link-btn"
                    aria-expanded={showTech}
                    onClick={() =>
                      setExpandedTechnicalId(showTech ? null : ticket.id)
                    }
                  >
                    <AdminIcon
                      name={showTech ? "chevronUp" : "chevronDown"}
                      size={14}
                    />
                    <span>
                      {isAr ? "تفاصيل تقنية" : "Technical details"}
                    </span>
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default AdminSupportTab

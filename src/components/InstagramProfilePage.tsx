import { useEffect, useState, type FormEvent } from "react"
import { createPortal } from "react-dom"
import { Icon, type IconName } from "../App"
import { getSportName, getTranslations } from "../config/i18n"

export interface InstagramProfilePageProps {
  lang: "en" | "ar"
  sport: string
  role: string
  authenticated: boolean
  userName: string
  userHandle?: string
  userEmail: string
  userPlan: string
  country: string
  city: string
  mediaClips: any[]
  profileRecords: any[]
  followers: string[]
  following: string[]
  onRequireAuth: () => void
  onOpenAnalyze: () => void
  onOpenPlans: () => void
  onOpenSettings: () => void
  onOpenPerformanceReport: (report?: any) => void
  onUpdateUserName: (name: string) => void
}

interface StoredProfileBio {
  bio: string
  club: string
  position: string
  city: string
}

const BIO_STORAGE_KEY = "scot_profile_bio_v1"

const PROFILE_FALLBACK_POSTER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="#111827"/><circle cx="200" cy="180" r="56" fill="none" stroke="#D4A738" stroke-width="4"/><path d="M168 180h64M200 148v64" stroke="#3B82F6" stroke-width="3" stroke-linecap="round"/><text x="200" y="290" fill="#94A3B8" font-family="sans-serif" font-size="18" text-anchor="middle">SCOT FILM</text></svg>'
  )

function loadProfileBio(defaultCity: string): StoredProfileBio {
  try {
    const raw = window.localStorage.getItem(BIO_STORAGE_KEY)
    if (!raw) {
      return {
        bio: "",
        club: "",
        position: "",
        city: defaultCity || "",
      }
    }
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed === "object" && parsed !== null) {
      const obj = parsed as Partial<StoredProfileBio>
      return {
        bio: typeof obj.bio === "string" ? obj.bio : "",
        club: typeof obj.club === "string" ? obj.club : "",
        position: typeof obj.position === "string" ? obj.position : "",
        city: typeof obj.city === "string" ? obj.city : defaultCity || "",
      }
    }
  } catch {
    // Ignore malformed JSON or storage restrictions
  }
  return {
    bio: "",
    club: "",
    position: "",
    city: defaultCity || "",
  }
}

function saveProfileBio(data: StoredProfileBio): void {
  try {
    window.localStorage.setItem(BIO_STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Ignore storage quota errors
  }
}

type ProfileTab = "posts" | "reports" | "saved"

export function InstagramProfilePage({
  lang,
  sport,
  role,
  authenticated,
  userName,
  userHandle,
  userEmail,
  userPlan,
  country,
  city,
  mediaClips,
  profileRecords,
  followers,
  following,
  onRequireAuth,
  onOpenAnalyze,
  onOpenPlans,
  onOpenSettings,
  onOpenPerformanceReport,
  onUpdateUserName,
}: InstagramProfilePageProps) {
  const isAr = lang === "ar"
  const t = getTranslations(lang)
  const p = t.instagramProfile

  const [activeTab, setActiveTab] = useState<ProfileTab>("posts")
  const [profileBio, setProfileBio] = useState<StoredProfileBio>(() =>
    loadProfileBio(city)
  )
  const [editOpen, setEditOpen] = useState(false)
  const [connectionsModal, setConnectionsModal] = useState<
    "followers" | "following" | null
  >(null)

  // Edit modal drafts
  const [draftName, setDraftName] = useState(userName)
  const [draftBio, setDraftBio] = useState(profileBio.bio)
  const [draftClub, setDraftClub] = useState(profileBio.club)
  const [draftPosition, setDraftPosition] = useState(profileBio.position)
  const [draftCity, setDraftCity] = useState(profileBio.city || city)

  useEffect(() => {
    if (!editOpen && !connectionsModal) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setEditOpen(false)
        setConnectionsModal(null)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKey)
    }
  }, [editOpen, connectionsModal])

  if (!authenticated) {
    return (
      <main
        className="page-shell ig-profile-shell"
        dir={isAr ? "rtl" : "ltr"}
        aria-label={p.guestTitle}
      >
        <section className="ig-guest-gate">
          <div className="ig-guest-icon" aria-hidden="true">
            <Icon name="user" size={28} />
          </div>
          <p className="eyebrow">
            <span /> {getSportName(sport, lang).toUpperCase()} ·{" "}
            {isAr ? "ملف الرياضي" : "ATHLETE PROFILE"}
          </p>
          <h1>{p.guestTitle}</h1>
          <p className="ig-guest-subtitle">{p.guestSubtitle}</p>

          <ul className="ig-guest-features">
            {p.guestHighlights.map((item) => (
              <li key={item}>
                <Icon name="shield" size={14} />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="ig-guest-actions">
            <button
              type="button"
              className="primary-button"
              onClick={onRequireAuth}
            >
              <span>{p.guestSignInBtn}</span>
              <Icon name="arrow" size={14} />
            </button>
            <button
              type="button"
              className="outline-button"
              onClick={onOpenAnalyze}
            >
              <span>{p.goToAnalyze}</span>
            </button>
          </div>
        </section>
      </main>
    )
  }

  const displayName = userName.trim() || (isAr ? "رياضي SCOT" : "SCOT Athlete")
  const handleSlug =
    (userHandle && userHandle.trim().toLowerCase().replace(/^@+/, "")) ||
    displayName
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, "")
      .slice(0, 24) ||
    "athlete"
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "SC"

  const displayCity = profileBio.city.trim() || city
  const latestScore =
    typeof profileRecords[0]?.score === "number"
      ? profileRecords[0].score
      : typeof mediaClips[0]?.score === "number"
        ? mediaClips[0].score
        : null

  const savedItems = [
    ...mediaClips.filter((clip) => Boolean(clip?.saved)),
    ...profileRecords.filter((rec) => Boolean(rec?.saved)),
  ]

  const highlights: Array<{
    id: string
    label: string
    icon: IconName
    action: () => void
  }> = [
    {
      id: "film",
      label: p.highlights.matchFilm,
      icon: "video",
      action: onOpenAnalyze,
    },
    {
      id: "jump",
      label: p.highlights.jumpLab,
      icon: "activity",
      action: onOpenAnalyze,
    },
    {
      id: "telemetry",
      label: p.highlights.telemetry,
      icon: "cpu",
      action: onOpenAnalyze,
    },
    {
      id: "reports",
      label: p.highlights.reports,
      icon: "chart",
      action: () => setActiveTab("reports"),
    },
    {
      id: "verified",
      label: p.highlights.verified,
      icon: "shield",
      action: onOpenPlans,
    },
  ]

  const openEditModal = () => {
    setDraftName(userName)
    setDraftBio(profileBio.bio)
    setDraftClub(profileBio.club)
    setDraftPosition(profileBio.position)
    setDraftCity(profileBio.city || city)
    setEditOpen(true)
  }

  const handleSaveProfile = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const cleanName = draftName.trim()
    if (cleanName) {
      onUpdateUserName(cleanName)
    }
    const nextBio: StoredProfileBio = {
      bio: draftBio.trim(),
      club: draftClub.trim(),
      position: draftPosition.trim(),
      city: draftCity.trim(),
    }
    setProfileBio(nextBio)
    saveProfileBio(nextBio)
    setEditOpen(false)
  }

  const connectionsList =
    connectionsModal === "followers" ? followers : following

  return (
    <main
      className="page-shell ig-profile-shell"
      dir={isAr ? "rtl" : "ltr"}
      aria-label={displayName}
    >
      {/* Profile Header */}
      <header className="ig-profile-header">
        <div className="ig-avatar-wrap">
          <div className="ig-avatar-ring" aria-hidden="true">
            <span className="ig-avatar-initials">{initials}</span>
          </div>
        </div>

        <div className="ig-profile-meta">
          <div className="ig-username-row">
            <h1 className="ig-username">@{handleSlug}</h1>
            <span
              className="ig-verified-badge"
              title={p.verifiedLabel}
              aria-label={p.verifiedLabel}
            >
              <Icon name="shield" size={14} />
            </span>
            <button
              type="button"
              className="ig-plan-pill"
              onClick={onOpenPlans}
            >
              {userPlan || "FREE"}
            </button>
          </div>

          <div className="ig-identity-subline">
            <strong>{displayName}</strong>
            <span>
              {role} · {getSportName(sport, lang)}
            </span>
            {(displayCity || country) && (
              <span>
                {[displayCity, country].filter(Boolean).join(", ")}
              </span>
            )}
          </div>

          {/* Stats Row */}
          <div className="ig-stats-row">
            <div className="ig-stat-box">
              <strong>{mediaClips.length}</strong>
              <span>{p.postsLabel}</span>
            </div>
            <button
              type="button"
              className="ig-stat-box ig-stat-btn"
              onClick={() => setConnectionsModal("followers")}
            >
              <strong>{followers.length}</strong>
              <span>{p.followersLabel}</span>
            </button>
            <button
              type="button"
              className="ig-stat-box ig-stat-btn"
              onClick={() => setConnectionsModal("following")}
            >
              <strong>{following.length}</strong>
              <span>{p.followingLabel}</span>
            </button>
            <div className="ig-stat-box">
              <strong>{latestScore !== null ? latestScore : "--"}</strong>
              <span>{p.ratingLabel}</span>
            </div>
          </div>

          {/* Bio Block */}
          <div className="ig-bio-block">
            {(profileBio.club || profileBio.position) && (
              <p className="ig-bio-club">
                {[profileBio.position, profileBio.club]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
            <p className="ig-bio-text">
              {profileBio.bio ||
                (isAr
                  ? `ملف ${getSportName(sport, lang)} موثق عبر SCOT — تتبع السرعة والقفز والتحليل التكتيكي.`
                  : `SCOT ${getSportName(sport, lang)} profile — film velocity, jump mechanics, and scouting telemetry.`)}
            </p>
            {userEmail && <p className="ig-bio-email">{userEmail}</p>}
          </div>

          {/* Action Buttons */}
          <div className="ig-action-row">
            <button
              type="button"
              className="outline-button"
              onClick={openEditModal}
            >
              <span>{p.editProfile}</span>
            </button>
            <button
              type="button"
              className="primary-button"
              onClick={onOpenAnalyze}
            >
              <Icon name="video" size={14} />
              <span>{p.analyzeVideo}</span>
            </button>
            <button
              type="button"
              className="ig-settings-btn"
              aria-label={p.settingsBtn}
              title={p.settingsBtn}
              onClick={onOpenSettings}
            >
              <Icon name="settings" size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Story Highlights Row (SVG only, zero emojis) */}
      <section
        className="ig-highlights-row"
        aria-label={isAr ? "أبرز المحاور" : "Profile highlights"}
      >
        {highlights.map((item) => (
          <button
            key={item.id}
            type="button"
            className="ig-highlight-item"
            onClick={item.action}
          >
            <span className="ig-highlight-circle" aria-hidden="true">
              <Icon name={item.icon} size={18} />
            </span>
            <span className="ig-highlight-label">{item.label}</span>
          </button>
        ))}
      </section>

      {/* 3-Tab Navigation Bar */}
      <div className="ig-tabs-bar" role="tablist" aria-label={p.tabPosts}>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "posts"}
          className={`ig-tab-btn ${activeTab === "posts" ? "active" : ""}`}
          onClick={() => setActiveTab("posts")}
        >
          <Icon name="video" size={15} />
          <span>{p.tabPosts}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "reports"}
          className={`ig-tab-btn ${activeTab === "reports" ? "active" : ""}`}
          onClick={() => setActiveTab("reports")}
        >
          <Icon name="chart" size={15} />
          <span>{p.tabReports}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "saved"}
          className={`ig-tab-btn ${activeTab === "saved" ? "active" : ""}`}
          onClick={() => setActiveTab("saved")}
        >
          <Icon name="shield" size={15} />
          <span>{p.tabSaved}</span>
        </button>
      </div>

      {/* Tab Content Grids */}
      {activeTab === "posts" && (
        <section aria-label={p.tabPosts}>
          {mediaClips.length === 0 ? (
            <div className="ig-empty-state">
              <Icon name="camera" size={28} />
              <h3>{p.emptyPostsTitle}</h3>
              <p>{p.emptyPostsDesc}</p>
              <button
                type="button"
                className="primary-button"
                onClick={onOpenAnalyze}
              >
                <span>{p.goToAnalyze}</span>
                <Icon name="arrow" size={14} />
              </button>
            </div>
          ) : (
            <div className="ig-media-grid">
              {mediaClips.map((clip, idx) => {
                const thumbSrc =
                  clip?.thumbnail || clip?.posterUrl || PROFILE_FALLBACK_POSTER
                const title =
                  clip?.title ||
                  clip?.fileName ||
                  `${getSportName(clip?.sport || sport, lang)} #${idx + 1}`
                return (
                  <button
                    key={clip?.id || `clip-${idx}`}
                    type="button"
                    className="ig-media-tile"
                    onClick={() => onOpenPerformanceReport(clip)}
                  >
                    <img
                      src={thumbSrc}
                      alt={title}
                      onError={(e) => {
                        e.currentTarget.src = PROFILE_FALLBACK_POSTER
                      }}
                    />
                    <div className="ig-media-tile-overlay">
                      <span className="ig-media-tile-badge">
                        <Icon name="play" size={12} />
                        <span>
                          {getSportName(clip?.sport || sport, lang)}
                        </span>
                      </span>
                      <strong>{title}</strong>
                      {typeof clip?.score === "number" && (
                        <small>{clip.score} / 100</small>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </section>
      )}

      {activeTab === "reports" && (
        <section aria-label={p.tabReports}>
          {profileRecords.length === 0 ? (
            <div className="ig-empty-state">
              <Icon name="chart" size={28} />
              <h3>{p.emptyReportsTitle}</h3>
              <p>{p.emptyReportsDesc}</p>
              <button
                type="button"
                className="primary-button"
                onClick={onOpenAnalyze}
              >
                <span>{p.goToAnalyze}</span>
                <Icon name="arrow" size={14} />
              </button>
            </div>
          ) : (
            <div className="ig-media-grid">
              {profileRecords.map((rec, idx) => {
                const recSport = getSportName(rec?.sport || sport, lang)
                const recTitle =
                  rec?.title || `${recSport} · ${p.tabReports} #${idx + 1}`
                return (
                  <article
                    key={rec?.id || `report-${idx}`}
                    className="ig-media-tile ig-report-tile"
                  >
                    <div className="ig-report-card-body">
                      <span className="ig-media-tile-badge">
                        <Icon name="shield" size={12} />
                        <span>{recSport}</span>
                      </span>
                      <strong>{recTitle}</strong>
                      {typeof rec?.score === "number" && (
                        <span className="ig-report-score">
                          {rec.score} / 100
                        </span>
                      )}
                      {rec?.createdAt && (
                        <small>
                          {new Date(rec.createdAt).toLocaleDateString()}
                        </small>
                      )}
                      <button
                        type="button"
                        className="outline-button"
                        onClick={() => onOpenPerformanceReport(rec)}
                      >
                        {p.viewReport}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      )}

      {activeTab === "saved" && (
        <section aria-label={p.tabSaved}>
          {savedItems.length === 0 ? (
            <div className="ig-empty-state">
              <Icon name="shield" size={28} />
              <h3>{p.emptySavedTitle}</h3>
              <p>{p.emptySavedDesc}</p>
              <button
                type="button"
                className="outline-button"
                onClick={onOpenAnalyze}
              >
                <span>{p.goToAnalyze}</span>
              </button>
            </div>
          ) : (
            <div className="ig-media-grid">
              {savedItems.map((item, idx) => (
                <button
                  key={item?.id || `saved-${idx}`}
                  type="button"
                  className="ig-media-tile"
                  onClick={() => onOpenPerformanceReport(item)}
                >
                  <img
                    src={
                      item?.thumbnail ||
                      item?.posterUrl ||
                      PROFILE_FALLBACK_POSTER
                    }
                    alt={item?.title || "Saved clip"}
                    onError={(e) => {
                      e.currentTarget.src = PROFILE_FALLBACK_POSTER
                    }}
                  />
                  <div className="ig-media-tile-overlay">
                    <strong>
                      {item?.title ||
                        `${getSportName(item?.sport || sport, lang)} #${idx + 1}`}
                    </strong>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Edit Profile Modal (portaled to body so transforms never trap fixed positioning) */}
      {editOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="modal-backdrop ig-modal-backdrop"
            data-testid="ig-edit-backdrop"
            dir={isAr ? "rtl" : "ltr"}
            onClick={() => setEditOpen(false)}
          >
            <div
              className="ig-edit-modal"
              data-testid="ig-edit-modal"
              role="dialog"
              aria-modal="true"
              aria-label={p.editModal.title}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="ig-modal-header">
                <h2>{p.editModal.title}</h2>
                <button
                  type="button"
                  className="modal-close-icon"
                  aria-label={p.closeModal}
                  onClick={() => setEditOpen(false)}
                >
                  <Icon name="close" size={16} />
                </button>
              </div>

              <form className="ig-edit-form" onSubmit={handleSaveProfile}>
                <div className="ig-edit-grid">
                  <label className="scot-support-field">
                    <span>{p.editModal.displayName}</span>
                    <input
                      type="text"
                      maxLength={80}
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                    />
                  </label>
                  <label className="scot-support-field">
                    <span>{p.editModal.club}</span>
                    <input
                      type="text"
                      maxLength={80}
                      value={draftClub}
                      onChange={(e) => setDraftClub(e.target.value)}
                    />
                  </label>
                  <label className="scot-support-field">
                    <span>{p.editModal.position}</span>
                    <input
                      type="text"
                      maxLength={60}
                      value={draftPosition}
                      onChange={(e) => setDraftPosition(e.target.value)}
                    />
                  </label>
                  <label className="scot-support-field">
                    <span>{p.editModal.city}</span>
                    <input
                      type="text"
                      maxLength={60}
                      value={draftCity}
                      onChange={(e) => setDraftCity(e.target.value)}
                    />
                  </label>
                  <label className="scot-support-field ig-edit-field-full">
                    <span>{p.editModal.bio}</span>
                    <textarea
                      rows={2}
                      maxLength={240}
                      value={draftBio}
                      onChange={(e) => setDraftBio(e.target.value)}
                    />
                  </label>
                </div>

                <div className="ig-modal-actions">
                  <button
                    type="button"
                    className="outline-button"
                    onClick={() => setEditOpen(false)}
                  >
                    {p.editModal.cancel}
                  </button>
                  <button type="submit" className="primary-button">
                    {p.editModal.save}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {/* Followers / Following Modal (portaled to body) */}
      {connectionsModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="modal-backdrop ig-modal-backdrop"
            dir={isAr ? "rtl" : "ltr"}
            onClick={() => setConnectionsModal(null)}
          >
            <div
              className="ig-edit-modal ig-connections-modal"
              role="dialog"
              aria-modal="true"
              aria-label={
                connectionsModal === "followers"
                  ? p.followersLabel
                  : p.followingLabel
              }
              onClick={(e) => e.stopPropagation()}
            >
              <div className="ig-modal-header">
                <h2>
                  {connectionsModal === "followers"
                    ? p.followersLabel
                    : p.followingLabel}{" "}
                  ({connectionsList.length})
                </h2>
                <button
                  type="button"
                  className="modal-close-icon"
                  aria-label={p.closeModal}
                  onClick={() => setConnectionsModal(null)}
                >
                  <Icon name="close" size={16} />
                </button>
              </div>
              {connectionsList.length === 0 ? (
                <p className="ig-bio-text">{p.noConnections}</p>
              ) : (
                <ul className="ig-connections-list">
                  {connectionsList.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>,
          document.body,
        )}
    </main>
  )
}

export default InstagramProfilePage

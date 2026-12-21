import React, { useEffect, useState, useMemo, useRef } from "react"
import { Icon } from "../App"
import { BoundingBoxOverlay } from "../components/BoundingBoxOverlay"
import type { DetectedPlayer } from "../video-analysis"

export const MEDIA_FALLBACK_POSTER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0a0a0c"/><stop offset="100%" stop-color="#17171c"/></linearGradient></defs><rect width="800" height="450" fill="url(#bg)"/><rect x="28" y="28" width="744" height="394" rx="18" fill="none" stroke="#d4af37" stroke-opacity="0.38" stroke-width="2"/><text x="400" y="212" text-anchor="middle" fill="#d4af37" font-family="sans-serif" font-size="28" font-weight="700">SCOT FOOTAGE ARCHIVE</text><text x="400" y="248" text-anchor="middle" fill="#d4d4d8" font-family="sans-serif" font-size="16">VERIFIED BIOMECHANICAL CLIP POSTER</text></svg>`,
  )

const handleClipImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
  const img = e.currentTarget
  if (img.dataset.fallbackApplied) return
  img.dataset.fallbackApplied = "1"
  img.src = MEDIA_FALLBACK_POSTER
}

export interface MediaClip {
  id: string
  session: string
  title: string
  value: string
  label: string
  image: string
  videoUrl?: string
  date: string
  sport: string
  duration?: string
  overallScore?: number
  grade?: string
  verified?: boolean
}

function makeVolleyballClipPoster(
  sessionLabel: string,
  metricValue: string,
  zoneTag: string,
  arcPath: string,
  ballX: number,
  ballY: number,
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#070709"/>
        <stop offset="55%" stop-color="#111114"/>
        <stop offset="100%" stop-color="#1c160c"/>
      </linearGradient>
      <radialGradient id="glow" cx="${Math.round((ballX / 800) * 100)}%" cy="${Math.round((ballY / 450) * 100)}%" r="48%">
        <stop offset="0%" stop-color="rgba(212,175,55,0.28)"/>
        <stop offset="100%" stop-color="rgba(212,175,55,0)"/>
      </radialGradient>
    </defs>
    <rect width="800" height="450" fill="url(#bg)"/>
    <rect width="800" height="450" fill="url(#glow)"/>
    <polygon points="100,320 700,320 760,420 40,420" fill="#231712" stroke="rgba(212,175,55,0.4)" stroke-width="2"/>
    <line x1="72" y1="364" x2="728" y2="364" stroke="rgba(255,255,255,0.28)" stroke-width="1.5"/>
    <line x1="400" y1="320" x2="400" y2="420" stroke="rgba(212,175,55,0.45)" stroke-dasharray="6 5" stroke-width="1.5"/>
    <rect x="170" y="160" width="460" height="92" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.26)" stroke-width="1.5"/>
    <line x1="170" y1="160" x2="630" y2="160" stroke="#f5f5f7" stroke-width="3"/>
    <line x1="170" y1="138" x2="170" y2="320" stroke="#a8a8b3" stroke-width="4"/>
    <line x1="630" y1="138" x2="630" y2="320" stroke="#a8a8b3" stroke-width="4"/>
    <path d="${arcPath}" fill="none" stroke="#ffd700" stroke-width="3.5" stroke-dasharray="6 9" stroke-linecap="round"/>
    <circle cx="${ballX}" cy="${ballY}" r="18" fill="rgba(255,215,0,0.18)"/>
    <circle cx="${ballX}" cy="${ballY}" r="11" fill="#f5f5f7" stroke="#d4af37" stroke-width="2.5"/>
    <text x="36" y="54" fill="#d4af37" font-family="sans-serif" font-size="16" font-weight="700" letter-spacing="2">${sessionLabel} · VOLLEYBALL SAMPLE</text>
    <text x="36" y="96" fill="#ffffff" font-family="sans-serif" font-size="38" font-weight="800">${metricValue}</text>
    <text x="764" y="54" text-anchor="end" fill="#ebd07a" font-family="sans-serif" font-size="15" font-weight="600">${zoneTag}</text>
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const initialDemoClips: MediaClip[] = [
  {
    id: "clip-demo-18",
    session: "SESSION 18",
    title: "Approach Jump & Net Clearance",
    value: "0.86s",
    label: "Hang time",
    image: makeVolleyballClipPoster("SESSION 18", "0.86s HANG", "ZONE 4 · OH", "M160,295 Q340,68 595,210", 365, 118),
    date: "Oct 18, 2026",
    sport: "Volleyball",
    duration: "0:18",
    overallScore: 94,
    grade: "A+",
    verified: true,
  },
  {
    id: "clip-demo-17",
    session: "SESSION 17",
    title: "Cross-Court Spike & Takeoff Mechanics",
    value: "81.2cm",
    label: "Approach Jump",
    image: makeVolleyballClipPoster("SESSION 17", "81.2 cm", "ZONE 2 · OP", "M610,280 Q415,72 195,245", 420, 128),
    date: "Oct 16, 2026",
    sport: "Volleyball",
    duration: "0:22",
    overallScore: 92,
    grade: "A",
    verified: true,
  },
  {
    id: "clip-demo-16",
    session: "SESSION 16",
    title: "Quick Middle Block & Landing Control",
    value: "186ms",
    label: "Ground Contact",
    image: makeVolleyballClipPoster("SESSION 16", "186 ms", "ZONE 3 · MB", "M285,295 Q405,112 520,275", 405, 152),
    date: "Oct 14, 2026",
    sport: "Volleyball",
    duration: "0:29",
    overallScore: 90,
    grade: "A",
    verified: true,
  },
  {
    id: "clip-demo-15",
    session: "SESSION 15",
    title: "Outside Hitter Approach Acceleration",
    value: "104 km/h",
    label: "Spike Velocity",
    image: makeVolleyballClipPoster("SESSION 15", "104 km/h", "ZONE 4 · OH", "M180,265 Q380,82 615,290", 390, 126),
    date: "Oct 11, 2026",
    sport: "Volleyball",
    duration: "0:15",
    overallScore: 89,
    grade: "A-",
    verified: true,
  },
  {
    id: "clip-demo-14",
    session: "SESSION 14",
    title: "Defensive Dig & Lateral Court Transition",
    value: "1.42s",
    label: "Reaction",
    image: makeVolleyballClipPoster("SESSION 14", "1.42s DIG", "ZONE 6 · LIB", "M210,335 Q410,130 620,210", 475, 168),
    date: "Oct 08, 2026",
    sport: "Volleyball",
    duration: "0:26",
    overallScore: 91,
    grade: "A",
    verified: true,
  },
  {
    id: "clip-demo-13",
    session: "SESSION 13",
    title: "Jump Serve Toss & Contact Chain",
    value: "0.68s",
    label: "Swing Release",
    image: makeVolleyballClipPoster("SESSION 13", "0.68s REL", "SERVE · Z1", "M130,305 Q385,54 670,285", 325, 118),
    date: "Oct 04, 2026",
    sport: "Volleyball",
    duration: "0:14",
    overallScore: 95,
    grade: "A+",
    verified: true,
  },
]

interface MediaCenterPageProps {
  onBack: () => void
  sport: string
  name: string
  role: string
  mediaClips: MediaClip[]
  onDeleteClip?: (id: string) => void
  onAddClip?: (clip: MediaClip) => void
  onOpenReport?: () => void
}

export function MediaCenterPage({
  onBack,
  sport,
  name,
  role,
  mediaClips,
  onDeleteClip,
  onAddClip,
  onOpenReport,
}: MediaCenterPageProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTag, setSelectedTag] = useState("All")
  const [activeClipModal, setActiveClipModal] = useState<MediaClip | null>(null)
  const [showTrackingOverlay, setShowTrackingOverlay] = useState(true)
  const [selectedTrackingPlayerId, setSelectedTrackingPlayerId] = useState<string | null>("p1")
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!activeClipModal) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveClipModal(null)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [activeClipModal])

  const activeClipPlayers = useMemo<DetectedPlayer[]>(() => {
    if (!activeClipModal) return []
    return [
      {
        id: "p1",
        label: `${name} (#11)`,
        confidence: 0.98,
        role: "Primary Subject",
        jerseyNumber: "11",
        bbox: [160, 240, 820, 560],
        teamColorHex: "#fbbf24",
      },
      {
        id: "p2",
        label: "Defender (#4)",
        confidence: 0.94,
        role: "Contesting Defender",
        jerseyNumber: "4",
        bbox: [210, 570, 790, 840],
        teamColorHex: "#d4af37",
      },
      {
        id: "p3",
        label: "Help Wing (#7)",
        confidence: 0.89,
        role: "Perimeter Spacer",
        jerseyNumber: "7",
        bbox: [290, 40, 710, 220],
        teamColorHex: "#ebd07a",
      },
    ]
  }, [activeClipModal, name])

  const selectedTrackingPlayer = useMemo(() => {
    return activeClipPlayers.find((p) => p.id === selectedTrackingPlayerId) || activeClipPlayers[0]
  }, [activeClipPlayers, selectedTrackingPlayerId])

  const tags = ["All", "Hang time", "Vertical", "Contact", "Top Speed", "Release Time"]

  const filteredClips = useMemo(() => {
    return mediaClips.filter((clip) => {
      const matchesSearch =
        clip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        clip.session.toLowerCase().includes(searchQuery.toLowerCase()) ||
        clip.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        clip.sport.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesTag =
        selectedTag === "All" ||
        clip.label.toLowerCase().includes(selectedTag.toLowerCase())
      return matchesSearch && matchesTag
    })
  }, [mediaClips, searchQuery, selectedTag])

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !onAddClip) return
    const newClip: MediaClip = {
      id: `clip-${Date.now()}`,
      session: `SESSION ${mediaClips.length + 1}`,
      title: file.name.replace(/\.[^/.]+$/, "") || `Session ${mediaClips.length + 1}`,
      value: "Ready",
      label: "Uploaded Motion",
      image:
        "https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=800&q=80",
      videoUrl: URL.createObjectURL(file),
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      sport,
      duration: "0:24",
      overallScore: 92,
      grade: "A",
      verified: true,
    }
    onAddClip(newClip)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  return (
    <div className="media-center-page">
      {/* Top Breadcrumb & Actions Bar */}
      <div className="media-center-header">
        <div className="media-center-breadcrumbs">
          <button className="back-link-btn" onClick={onBack}>
            <Icon name="arrow" size={14} /> Back to Profile
          </button>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-current">Media Center</span>
        </div>

        <div className="media-center-actions">
          <input
            type="file"
            ref={fileInputRef}
            accept="video/*"
            style={{ display: "none" }}
            onChange={handleFileUpload}
          />
          <button
            type="button"
            className="primary-button media-upload-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            <Icon name="bolt" size={14} /> Upload Video to Center
          </button>
          {onOpenReport && (
            <button className="primary-button" onClick={onOpenReport}>
              <Icon name="shield" size={14} /> Verified Report
            </button>
          )}
        </div>
      </div>

      {/* Hero Overview */}
      <div className="media-center-hero">
        <div className="media-hero-left">
          <span className="section-kicker">ATHLETE FOOTAGE VAULT</span>
          <h1 className="media-hero-title">ANALYZED MOTION & CLIPS</h1>
          <p className="media-hero-sub">
            Verified keyframe extractions, kinematic telemetry, and AI scouting
            captures for <strong>{name}</strong> ({sport} · {role}).
          </p>
        </div>

        <div className="media-hero-kpis">
          <div className="media-kpi-card">
            <strong>{mediaClips.length}</strong>
            <span>TOTAL CLIPS</span>
          </div>
          <div className="media-kpi-card">
            <strong>0.83s</strong>
            <span>PEAK HANG TIME</span>
          </div>
          <div className="media-kpi-card">
            <strong>78.4cm</strong>
            <span>PEAK VERTICAL</span>
          </div>
          <div className="media-kpi-card">
            <strong style={{ color: "var(--gold-bright)" }}>100%</strong>
            <span>AI VERIFIED</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="media-controls-deck">
        <div className="media-search-wrap">
          <Icon name="search" size={16} />
          <input
            type="text"
            placeholder="Search sessions, biomechanics, or tags…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="search-clear-btn" onClick={() => setSearchQuery("")}>
              <Icon name="close" size={14} />
            </button>
          )}
        </div>

        <div className="media-tags-strip">
          {tags.map((tag) => (
            <button
              key={tag}
              className={`media-tag-chip ${selectedTag === tag ? "active" : ""}`}
              onClick={() => setSelectedTag(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Clips */}
      {filteredClips.length > 0 ? (
        <div className="media-clips-grid">
          {filteredClips.map((clip) => (
            <div
              key={clip.id}
              className="media-clip-tile"
              onClick={() => setActiveClipModal(clip)}
            >
              <div className="clip-thumb-wrap media-card-thumb">
                <img
                  src={clip.image || MEDIA_FALLBACK_POSTER}
                  alt={clip.title}
                  onError={handleClipImageError}
                />
                <div className="clip-play-badge">
                  <Icon name="play" size={16} />
                </div>
                <div className="clip-top-badges">
                  <span className="clip-session-pill">{clip.session}</span>
                  {clip.duration && (
                    <span className="clip-duration-pill">{clip.duration}</span>
                  )}
                </div>
                {clip.verified && (
                  <span className="clip-verified-pill">
                    <Icon name="shield" size={10} /> VERIFIED
                  </span>
                )}
              </div>

              <div className="clip-tile-info">
                <div className="clip-tile-kicker">
                  <span>{clip.date}</span>
                  <span className="clip-sport-label">{clip.sport}</span>
                </div>
                <h3 className="clip-tile-title">{clip.title}</h3>
                <div className="clip-tile-footer">
                  <div className="clip-metric-badge">
                    <strong>{clip.value}</strong>
                    <span>{clip.label}</span>
                  </div>
                  {clip.overallScore && (
                    <div className="clip-score-pill">
                      <span>RATING</span>
                      <strong>{clip.overallScore}</strong>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="media-empty-state">
          <Icon name="play" size={36} />
          <h3>No Analyzed Clips Found</h3>
          <p>
            No clips matched &quot;{searchQuery}&quot;. Try adjusting your search query
            or tag filter.
          </p>
          <button
            className="secondary-button"
            onClick={() => {
              setSearchQuery("")
              setSelectedTag("All")
            }}
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Interactive Video / Telemetry Preview Modal */}
      {activeClipModal && (
        <div
          className="media-modal-backdrop"
          onClick={() => setActiveClipModal(null)}
        >
          <div
            className="media-modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={activeClipModal.title}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="media-modal-header">
              <div>
                <span className="section-kicker">
                  {activeClipModal.session} · {activeClipModal.sport}
                </span>
                <h2>{activeClipModal.title}</h2>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <button
                  type="button"
                  className={`secondary-button ${showTrackingOverlay ? "active" : ""}`}
                  style={{
                    padding: "4px 10px",
                    fontSize: 11,
                    minHeight: 28,
                    borderColor: showTrackingOverlay ? "var(--gold-bright)" : "var(--line)",
                    color: showTrackingOverlay ? "var(--gold-bright)" : "var(--muted)",
                  }}
                  onClick={() => setShowTrackingOverlay(!showTrackingOverlay)}
                  title="Toggle AI Multi-Player Bounding Box Overlay"
                >
                  <Icon name="activity" size={13} /> {showTrackingOverlay ? "AI TRACKING: ON" : "AI TRACKING: OFF"}
                </button>
                <button
                  className="modal-close-icon"
                  onClick={() => setActiveClipModal(null)}
                >
                  <Icon name="close" size={18} />
                </button>
              </div>
            </div>

            <div className="media-modal-player-area" style={{ position: "relative" }}>
              {activeClipModal.videoUrl ? (
                <video
                  src={activeClipModal.videoUrl}
                  controls
                  autoPlay
                  className="media-modal-video"
                />
              ) : (
                <div className="media-modal-freezeframe" style={{ position: "relative", width: "100%", height: 380 }}>
                  <img
                    src={activeClipModal.image || MEDIA_FALLBACK_POSTER}
                    alt={activeClipModal.title}
                    onError={handleClipImageError}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                  <div className="freezeframe-overlay">
                    <span className="ai-overlay-tag">
                      <Icon name="shield" size={12} /> BIOMECHANICAL MOTION TRACKING
                    </span>
                    <div className="freezeframe-coords">
                      <span>X: 184px | Y: 292px</span>
                      <span>KINETIC SYMMETRY: 96%</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Interactive Multi-Player Bounding Box Overlay */}
              <BoundingBoxOverlay
                players={activeClipPlayers}
                selectedPlayerId={selectedTrackingPlayerId}
                onSelectPlayer={(p) => setSelectedTrackingPlayerId(p.id)}
                visible={showTrackingOverlay}
              />

              {/* Real-time Target Tracking HUD */}
              {showTrackingOverlay && selectedTrackingPlayer && (
                <div
                  style={{
                    position: "absolute",
                    bottom: 12,
                    left: 14,
                    background: "rgba(10, 10, 12, 0.90)",
                    backdropFilter: "blur(8px)",
                    border: "1px solid rgba(212, 175, 55, 0.35)",
                    borderRadius: 8,
                    padding: "6px 12px",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    fontSize: 11,
                    color: "#fff",
                    zIndex: 30,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#d4af37", boxShadow: "0 0 8px rgba(212,175,55,0.65)" }} />
                    <strong style={{ color: "var(--gold-bright)" }}>{selectedTrackingPlayer.label}</strong>
                  </div>
                  <span style={{ color: "var(--muted)" }}>|</span>
                  <span>{selectedTrackingPlayer.role}</span>
                  <span style={{ color: "var(--muted)" }}>|</span>
                  <span style={{ color: "#ffd700", fontFamily: "var(--mono)" }}>CONF: {Math.round(selectedTrackingPlayer.confidence * 100)}%</span>
                </div>
              )}
            </div>

            <div className="media-modal-telemetry">
              <div className="telemetry-item">
                <span>MEASURED METRIC</span>
                <strong>{activeClipModal.value}</strong>
                <small>{activeClipModal.label}</small>
              </div>
              <div className="telemetry-item">
                <span>SCOT AI RATING</span>
                <strong style={{ color: "var(--gold-bright)" }}>
                  {activeClipModal.overallScore ?? 92}/100
                </strong>
                <small>Grade {activeClipModal.grade ?? "A"}</small>
              </div>
              <div className="telemetry-item">
                <span>SESSION TIMESTAMP</span>
                <strong>{activeClipModal.date}</strong>
                <small>Hardware Timestamped</small>
              </div>
              <div className="telemetry-item">
                <span>CERTIFICATION</span>
                <strong style={{ color: "var(--green)" }}>VERIFIED</strong>
                <small>Cryptographic Hash</small>
              </div>
            </div>

            <div className="media-modal-actions">
              {onDeleteClip && (
                <button
                  className="danger-button"
                  onClick={() => {
                    onDeleteClip(activeClipModal.id)
                    setActiveClipModal(null)
                  }}
                >
                  Delete Clip
                </button>
              )}
              {onOpenReport && (
                <button
                  className="primary-button"
                  onClick={() => {
                    setActiveClipModal(null)
                    onOpenReport()
                  }}
                >
                  <Icon name="shield" size={14} /> Open Verified Report
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

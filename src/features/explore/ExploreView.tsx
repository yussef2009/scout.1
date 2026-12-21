import React, { useEffect, useState } from "react"
import { STORAGE_KEYS } from "../../services/storageKeys"
import { ACTIVE_SPORT, isSportActive } from "../../config/sports"
import {
  FEED_POSTS_EVENT,
  getAdminSiteConfig,
  subscribeSiteConfig,
} from "../../admin/adminSiteConfig"
import {
  ExploreStreamTabs,
  type StreamTab,
} from "../../components/ExploreStreamTabs"
import ReelCard9x16 from "../../components/ReelCard9x16"
import NewsBulletinCard from "../../components/NewsBulletinCard"
import SocialPostCard from "../../components/SocialPostCard"
import ReelsStreamModal from "../../components/ReelsStreamModal"
import MediaEditorModal, {
  type MediaEditorPublishData,
} from "../../components/MediaEditorModal"
import ScoutReportViewerModal, {
  type AttachedReportData,
} from "../../components/ScoutReportViewerModal"
import LiveMatchStreamView from "../../components/LiveMatchStreamView"

export type PostComment = {
  id: string
  authorName: string
  authorRole: string
  content: string
  timestamp: string
}

export type FeedPost = {
  id: string
  authorName: string
  authorRole: "Player" | "Club" | "Scout"
  authorImage: string
  sport: string
  timestamp: string
  content: string
  mediaUrl?: string
  likes: number
  isLiked?: boolean
  commentsCount: number
  comments?: PostComment[]
  metrics?: { label: string; value: string }[]
  isVerified?: boolean
  postType?: "dispatch" | "reel" | "news"
  streamType?: "dispatch" | "reel" | "news"
  rating?: number
  ratingGrade?: string
  newsCategory?: string
  newsHeadline?: string
  videoUrl?: string
  isFollowing?: boolean
  isAudioMuted?: boolean
  isMuted?: boolean
  sharesCount?: number
  hasReport?: boolean
  reportData?: AttachedReportData
}

export function calculateGrade(rating: number): string {
  if (rating >= 96) return "A+"
  if (rating >= 93) return "A"
  if (rating >= 90) return "A-"
  if (rating >= 85) return "B+"
  if (rating >= 80) return "B"
  if (rating >= 75) return "B-"
  if (rating >= 70) return "C+"
  if (rating >= 65) return "C"
  if (rating >= 60) return "C-"
  return "D"
}

export function isVideoMediaUrl(url?: string): boolean {
  if (!url) return false
  const clean = url.split("?")[0].toLowerCase()
return (
    /\.(mp4|webm|ogg|mov|m4v)(\b|$)/.test(clean) ||
    url.startsWith("blob:") ||
    url.startsWith("data:video/")
  )
}

export const INITIAL_POSTS: FeedPost[] = [
  {
    id: "post-vb-1",
    authorName: "Elena Rostova",
    authorRole: "Player",
    authorImage:
      "https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=160&h=160&q=80",
    sport: "Volleyball",
    timestamp: "12m ago",
    content:
      "High-reach approach spike and block timing audit from Milan training camp. 3.12m contact height with 104 km/h spike velocity.",
    mediaUrl:
      "https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=800&q=80",
    videoUrl:
      "https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=800&q=80",
    likes: 54,
    commentsCount: 0,
    comments: [],
    isVerified: true,
    postType: "reel",
    streamType: "reel",
    rating: 96,
    ratingGrade: "A+",
    hasReport: true,
    reportData: {
      title: "Elena Rostova · Volleyball Combine Dossier",
      reportType: "Match Scouting",
      overallScore: 96,
      overallGrade: "A+",
      athleteName: "Elena Rostova",
      sport: "Volleyball",
      fileName: "elena_rostova_volleyball_dossier.pdf",
      fileSize: "2.1 MB (PDF)",
      tacticalNotes:
        "Explosive 4-step approach with consistent 3.12m contact reach.",
      strengths: [
        "3.12m spike reach",
        "104 km/h arm swing velocity",
        "Quick block recovery",
      ],
      weaknesses: ["Back-row dig transition speed"],
      recommendation: "Verified Volleyball Prospect.",
      verifiedBadge: true,
    },
    metrics: [
      { label: "SPIKE REACH", value: "3.12 M" },
      { label: "SPIKE VELOCITY", value: "104 KM/H" },
    ],
  },
  {
    id: "post-1",
    authorName: "Al Ahly SC Academy",
    authorRole: "Club",
    authorImage:
      "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=160&h=160&q=80",
    sport: "Soccer",
    timestamp: "18m ago",
    content:
      "Official lineup assessment for our U-18 squad completed ahead of the Cairo youth cup. Scot AI registered a 97 squad rating with top-tier counter-press transition metrics!",
    mediaUrl:
      "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=800&q=80",
    likes: 42,
    commentsCount: 2,
    isVerified: true,
    postType: "news",
    streamType: "news",
    newsCategory: "Scouting Bulletin",
    newsHeadline: "U-18 Cairo Youth Cup Squad Assessment",
    rating: 97,
    ratingGrade: "A+",
    hasReport: true,
    reportData: {
      title: "U-18 Cairo Youth Cup Squad Assessment",
      reportType: "Match Scouting",
      overallScore: 97,
      overallGrade: "A+",
      athleteName: "Al Ahly SC U18",
      sport: "Soccer",
      scoutName: "EMEA Talent Scouts Ltd",
      scoutRole: "UEFA Certified Talent Evaluator",
      fileName: "cairo_youth_cup_squad_report.pdf",
      fileSize: "3.4 MB (PDF)",
      tacticalNotes:
        "Aggressive counter-pressing transition completed in 3.2s average. Compact defensive structure across 90 minutes.",
      strengths: [
        "High-press recovery times",
        "Organized backline compactness",
        "High vertical block",
      ],
      weaknesses: ["Wide area transition defending"],
      recommendation:
        "Elite Academy Cohort. Ready for international youth tournament showcase.",
      verifiedBadge: true,
    },
    metrics: [
      { label: "SQUAD RATING", value: "97/100" },
      { label: "COUNTER-PRESS", value: "3.2s" },
      { label: "TRANSITION SPEED", value: "+14.8%" },
    ],
    comments: [
      {
        id: "c1",
        authorName: "EMEA Talent Scouts Ltd",
        authorRole: "Scout",
        content:
          "Outstanding defensive transition phase. We have indexed three players from this keyframe audit.",
        timestamp: "12m ago",
      },
      {
        id: "c2",
        authorName: "Coach Hassan",
        authorRole: "Club",
        content:
          "The high-press recovery times are consistent with our first-team benchmarks.",
        timestamp: "5m ago",
      },
    ],
  },
  {
    id: "post-2",
    authorName: "Omar Khalil",
    authorRole: "Player",
    authorImage:
      "https://images.unsplash.com/photo-1772480476707-cc5170235189?auto=format&fit=crop&w=160&h=160&q=80",
    sport: "Basketball",
    timestamp: "1h ago",
    content:
      "Vertical takeoff workout today in Alexandria. Hit 78.4 cm with 0.83 sec hang time. Verified directly with Scot AI Vision Engine keyframe analysis!",
    mediaUrl:
      "https://images.unsplash.com/photo-1762025884013-8a42741468e2?auto=format&fit=crop&w=800&q=80",
    videoUrl:
      "https://images.unsplash.com/photo-1762025884013-8a42741468e2?auto=format&fit=crop&w=800&q=80",
    likes: 67,
    commentsCount: 1,
    isVerified: true,
    postType: "reel",
    streamType: "reel",
    rating: 94,
    ratingGrade: "A",
    hasReport: true,
    reportData: {
      title: "Omar Khalil · Biomechanical Combine Report",
      reportType: "Combine Biomechanics",
      overallScore: 94,
      overallGrade: "A",
      athleteName: "Omar Khalil",
      sport: "Basketball",
      scoutName: "Coach Henderson",
      scoutRole: "Combine Evaluation Lead",
      fileName: "omar_khalil_jump_telemetry.pdf",
      fileSize: "2.8 MB (PDF)",
      tacticalNotes:
        "Exceptional vertical elevation (78.4 cm) with 0.83 sec hang time. Zero knee valgus asymmetry upon landing phase.",
      strengths: [
        "78.4 cm vertical elevation",
        "0.83s hang time",
        "Reactive ground contact 186ms",
      ],
      weaknesses: ["Second-jump lateral reaction", "Post defense positioning"],
      recommendation: "Division 1 Prospect. Combine-certified athlete.",
      verifiedBadge: true,
    },
    isFollowing: false,
    isAudioMuted: true,
    metrics: [
      { label: "VERTICAL ELEVATION", value: "78.4 CM" },
      { label: "HANG TIME", value: "0.83 SEC" },
      { label: "TAKEOFF ACCEL", value: "3.84 M/S²" },
    ],
    comments: [
      {
        id: "c3",
        authorName: "Mateo Ruiz",
        authorRole: "Player",
        content:
          "Insane elevation Omar! The hip flexion on takeoff is text-book.",
        timestamp: "45m ago",
      },
    ],
  },
  {
    id: "post-3",
    authorName: "EMEA Talent Scouts Ltd",
    authorRole: "Scout",
    authorImage:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&h=160&q=80",
    sport: "Soccer",
    timestamp: "3h ago",
    content:
      "Scouting bulletin: Evaluating high-pace wingers and point guards in North Africa & Southern Europe. Video submissions reviewed daily on Scot network.",
    likes: 31,
    commentsCount: 0,
    isVerified: true,
    postType: "news",
    streamType: "news",
    newsCategory: "Scouting Bulletin",
    newsHeadline: "EMEA & MENA High-Pace Winger Evaluation",
    rating: 92,
    ratingGrade: "A-",
    metrics: [
      { label: "SCOUT STATUS", value: "LICENSED" },
      { label: "COVERAGE", value: "EMEA / MENA" },
    ],
    comments: [],
  },
  {
    id: "post-4",
    authorName: "Real Madrid Cantera",
    authorRole: "Club",
    authorImage:
      "https://images.unsplash.com/photo-1517927033932-b3d18e61fb3a?auto=format&fit=crop&w=160&h=160&q=80",
    sport: "Soccer",
    timestamp: "5h ago",
    content:
      "Youth biomechanical audit in Madrid: Precision movement symmetry and sprint acceleration tracking using edge computer vision. The future of talent scouting is here.",
    likes: 89,
    commentsCount: 1,
    isVerified: true,
    postType: "news",
    streamType: "news",
    newsCategory: "Combine Report",
    newsHeadline: "Youth Biomechanical Audit in Madrid",
    rating: 98,
    ratingGrade: "A+",
    metrics: [
      { label: "MOVEMENT SYMMETRY", value: "98.2%" },
      { label: "ACCELERATION", value: "4.12 M/S²" },
    ],
    comments: [
      {
        id: "c4",
        authorName: "Al Ahly SC Academy",
        authorRole: "Club",
        content:
          "Exemplary precision metrics. Modern scouting is truly quantitative.",
        timestamp: "3h ago",
      },
    ],
  },
  {
    id: "post-5",
    authorName: "Mateo Ruiz",
    authorRole: "Player",
    authorImage:
      "https://images.unsplash.com/photo-1759694390162-bf13852b2650?auto=format&fit=crop&w=160&h=160&q=80",
    sport: "Basketball",
    timestamp: "8h ago",
    content:
      "Catch-and-shoot mechanics breakdown from morning drills. Release angle dialed in at 48° with zero wasted motion.",
    mediaUrl:
      "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80",
    videoUrl:
      "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80",
    likes: 29,
    commentsCount: 0,
    isVerified: true,
    postType: "reel",
    streamType: "reel",
    rating: 90,
    ratingGrade: "A-",
    isFollowing: false,
    isAudioMuted: true,
    metrics: [
      { label: "RELEASE ANGLE", value: "48.2°" },
      { label: "RELEASE TIME", value: "0.38S" },
    ],
    comments: [],
  },
]

const SAMPLE_MEDIA_OPTIONS = [
  { label: "No media attachment", url: "" },
  {
    label: "Soccer Match Footage",
    url: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=800&q=80",
  },
  {
    label: "Basketball Jump Drill",
    url: "https://images.unsplash.com/photo-1762025884013-8a42741468e2?auto=format&fit=crop&w=800&q=80",
  },
  {
    label: "Stadium Session",
    url: "https://images.unsplash.com/photo-1517927033932-b3d18e61fb3a?auto=format&fit=crop&w=800&q=80",
  },
  {
    label: "Field Agility Drill",
    url: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80",
  },
]

const QUICK_METRICS_LIST = [
  { label: "VERTICAL JUMP", value: "78.4 cm" },
  { label: "SPRINT SPEED", value: "34.8 km/h" },
  { label: "HANG TIME", value: "0.83 sec" },
  { label: "ACCELERATION", value: "3.84 m/s²" },
  { label: "GROUND CONTACT", value: "186 ms" },
  { label: "RELEASE ANGLE", value: "48.2°" },
]

export const SPOTLIGHT_ATHLETES = [
  {
    name: "Elena Rostova",
    sport: "Volleyball",
    role: "Opposite Hitter",
    rating: 96,
    breakthrough: "3.12m Spike Reach · 104 km/h Velocity",
    location: "Milan, Italy",
    image:
      "https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=400&q=80",
    badge: "FIVB TOP PROSPECT",
  },
  {
    name: "Omar Khalil",
    sport: "Basketball",
    role: "Shooting Guard",
    rating: 94,
    breakthrough: "48.2° Release Angle · 88cm Leap",
    location: "Alexandria, Egypt",
    image:
      "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=400&q=80",
    badge: "NBA ACADEMY EVAL",
  },
  {
    name: "Tariq Mansour",
    sport: "Soccer",
    role: "Winger",
    rating: 91,
    breakthrough: "34.8 km/h Sprint · 3.84 m/s² Accel",
    location: "Cairo, Egypt",
    image:
      "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=400&q=80",
    badge: "SPEED ACCELERATOR",
  },
  {
    name: "Maya Lin",
    sport: "Combat Sports",
    role: "Featherweight",
    rating: 93,
    breakthrough: "118ms Strike Reaction · 98% Balance",
    location: "Tokyo, Japan",
    image:
      "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=400&q=80",
    badge: "NEUROMUSCULAR ELITE",
  },
]

const DEFAULT_SPORTS = [
  "Soccer",
  "Basketball",
  "Tennis",
  "Boxing",
  "Swimming",
  "Track & Field",
  "Volleyball",
  "Gymnastics",
  "Cycling",
  "Baseball",
]

function loadSavedPostIds(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PLAYER_VAULT)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.reduce<Record<string, boolean>>((acc, id) => {
        if (typeof id === "string") acc[id] = true
        return acc
      }, {})
    }
    if (parsed && typeof parsed === "object") {
      return parsed as Record<string, boolean>
    }
    return {}
  } catch {
    return {}
  }
}

export interface ExploreViewProps {
  sport: string
  onSelectProfile: (profile: any) => void
  currentUserName: string
  currentUserRole: string
  followingList: string[]
  onToggleFollow?: (authorName: string) => void
  sports?: string[]
  directoryProfiles?: any[]
  authenticated?: boolean
  onRequireAuth?: () => void
}

export function ExploreView({
  sport,
  onSelectProfile,
  currentUserName,
  currentUserRole,
  followingList,
  onToggleFollow,
  sports = DEFAULT_SPORTS,
  directoryProfiles = [],
  authenticated = false,
  onRequireAuth,
}: ExploreViewProps) {
  const [streamFilter, setStreamFilter] = useState<StreamTab>("all")
  const [filter, setFilter] = useState<
    "all" | "following" | "clubs" | "scouts" | "players" | "sport"
  >("all")
  const [selectedSportFilter, setSelectedSportFilter] = useState<string>("all")
  const [sortBy, setSortBy] = useState<"latest" | "respected" | "footage">(
    "latest",
  )
  const [searchQuery, setSearchQuery] = useState("")
  const [posts, setPosts] = useState<FeedPost[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.FEED_POSTS)
      if (stored) {
        const parsed = JSON.parse(stored) as FeedPost[]
        return parsed.map((p) => {
          if (!p.postType && !p.streamType) {
            const initialMatch = INITIAL_POSTS.find((ip) => ip.id === p.id)
            if (initialMatch) {
              return {
                ...p,
                postType: initialMatch.postType,
                streamType: initialMatch.streamType,
                rating: p.rating ?? initialMatch.rating,
                ratingGrade: p.ratingGrade ?? initialMatch.ratingGrade,
                newsCategory: p.newsCategory ?? initialMatch.newsCategory,
                newsHeadline: p.newsHeadline ?? initialMatch.newsHeadline,
                videoUrl: p.videoUrl ?? initialMatch.videoUrl,
                isFollowing: p.isFollowing ?? initialMatch.isFollowing,
                isAudioMuted: p.isAudioMuted ?? initialMatch.isAudioMuted,
              }
            }
          }
          return p
        })
      }
      return INITIAL_POSTS
    } catch {
      return INITIAL_POSTS
    }
  })
  const [newContent, setNewContent] = useState("")
  const [newSport, setNewSport] = useState(() =>
    isSportActive(sport) ? sport : ACTIVE_SPORT,
  )
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0)
  const [selectedMetrics, setSelectedMetrics] = useState<
    {
      label: string
      value: string
    }[]
  >([])
  const [expandedComments, setExpandedComments] = useState<
    Record<string, boolean>
  >({})
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({})
  const [savedPostIds, setSavedPostIds] = useState<Record<string, boolean>>(
    loadSavedPostIds,
  )
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [showComposer, setShowComposer] = useState(false)
  const [composerStreamType, setComposerStreamType] = useState<
    "dispatch" | "reel" | "news"
  >("dispatch")
  const [newRating, setNewRating] = useState<number>(95)
  const [newNewsHeadline, setNewNewsHeadline] = useState("")
  const [newNewsCategory, setNewNewsCategory] = useState("Scouting Bulletin")
  const [newReelDuration, setNewReelDuration] = useState("30s")
  const [showMediaEditor, setShowMediaEditor] = useState(false)
  const [reelsStreamPostId, setReelsStreamPostId] = useState<string | null>(
    null,
  )
  const [viewingReportPost, setViewingReportPost] = useState<FeedPost | null>(
    null,
  )
  const [showLiveStreamView, setShowLiveStreamView] = useState(false)
  const [composerAttachReport, setComposerAttachReport] = useState(false)
  const [composerReportTitle, setComposerReportTitle] = useState("")
  const [composerReportNotes, setComposerReportNotes] = useState("")
  const [siteConfig, setSiteConfig] = useState(() => getAdminSiteConfig())

  useEffect(() => {
    const syncConfig = () => setSiteConfig(getAdminSiteConfig())
    const unsubConfig = subscribeSiteConfig(syncConfig)
    const syncPosts = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEYS.FEED_POSTS)
        if (stored) {
          const parsed = JSON.parse(stored)
          if (Array.isArray(parsed)) setPosts(parsed as FeedPost[])
        }
      } catch {
        // Ignore parse errors
      }
    }
    window.addEventListener(FEED_POSTS_EVENT, syncPosts)
    return () => {
      unsubConfig()
      window.removeEventListener(FEED_POSTS_EVENT, syncPosts)
    }
  }, [])

  const streamCounts = {
    all: posts.length,
    reels: posts.filter(
      (p) => p.postType === "reel" || p.streamType === "reel",
    ).length,
    news: posts.filter(
      (p) => p.postType === "news" || p.streamType === "news",
    ).length,
  }

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  const requireAuthAction = (): boolean => {
    if (authenticated) return true
    onRequireAuth?.()
    showToast("Sign in required to publish, comment, follow, or save intel.")
    return false
  }

  const savePosts = (updated: FeedPost[]) => {
    setPosts(updated)
    try {
      localStorage.setItem(STORAGE_KEYS.FEED_POSTS, JSON.stringify(updated))
    } catch {}
  }

  const handleSelectAuthor = (target: any) => {
    const authorName = typeof target === "string" ? target : target?.name
    if (!authorName) return
    const match = directoryProfiles.find((d) => d.name === authorName)
    if (match) {
      onSelectProfile(match)
    } else if (typeof target === "object" && target !== null) {
      const fallback = {
        id: `spotlight-${authorName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        name: authorName,
        role: "Player",
        sport: target.sport || ACTIVE_SPORT,
        score: target.rating || 90,
        image: target.image,
        meta: `${target.role || "Athlete"} · ${target.location || "Verified"}`,
        town: target.location || "Global",
        country: "",
        flag: "",
        rank: 1,
        trend: "+2.4",
        followers: 0,
        following: 0,
        bio: target.breakthrough || "Verified SCOT athlete spotlight.",
      }
      onSelectProfile(fallback)
    }
  }

  const handleToggleMetricTag = (tag: { label: string; value: string }) => {
    if (selectedMetrics.some((m) => m.label === tag.label)) {
      setSelectedMetrics(selectedMetrics.filter((m) => m.label !== tag.label))
    } else {
      setSelectedMetrics([...selectedMetrics, tag])
    }
  }

  const handleCreatePost = () => {
    if (!requireAuthAction()) return
    if (siteConfig.maintenanceMode || !siteConfig.enableCommunityPosting) {
      showToast(
        "Community posting is currently paused by SCOT Administration.",
      )
      return
    }
    if (!newContent.trim()) return
    const mediaUrl = SAMPLE_MEDIA_OPTIONS[selectedMediaIndex]?.url || undefined
    const computedGrade = calculateGrade(newRating)
    const effectiveType: "dispatch" | "reel" | "news" =
      composerStreamType === "news"
        ? "news"
        : composerStreamType === "reel" || mediaUrl
          ? "reel"
          : "dispatch"

    const post: FeedPost = {
      id: `post-${Date.now()}`,
      authorName: currentUserName || "Verified Athlete",
      authorRole:
        currentUserRole === "Club"
          ? "Club"
          : currentUserRole === "Scout"
            ? "Scout"
            : "Player",
      authorImage:
        "https://images.unsplash.com/photo-1772480476707-cc5170235189?auto=format&fit=crop&w=160&h=160&q=80",
      sport: newSport,
      timestamp: "Just now",
      content: newContent.trim(),
      mediaUrl:
        effectiveType === "reel" && !mediaUrl
          ? "https://images.unsplash.com/photo-1762025884013-8a42741468e2?auto=format&fit=crop&w=800&q=80"
          : mediaUrl,
      videoUrl:
        effectiveType === "reel"
          ? mediaUrl ||
            "https://images.unsplash.com/photo-1762025884013-8a42741468e2?auto=format&fit=crop&w=800&q=80"
          : undefined,
      likes: 0,
      commentsCount: 0,
      comments: [],
      metrics: selectedMetrics.length > 0 ? selectedMetrics : undefined,
      isVerified: true,
      postType: effectiveType,
      streamType: effectiveType,
      rating: newRating,
      ratingGrade: computedGrade,
      newsHeadline:
        effectiveType === "news"
          ? newNewsHeadline.trim() || "Scouting Intelligence Bulletin"
          : undefined,
      newsCategory: effectiveType === "news" ? newNewsCategory : undefined,
      hasReport: composerAttachReport,
      reportData: composerAttachReport
        ? {
            title:
              composerReportTitle.trim() ||
              `${currentUserName || "Verified Athlete"} · Match Scouting Dossier`,
            reportType: "Match Scouting",
            overallScore: newRating,
            overallGrade: computedGrade,
            athleteName: currentUserName || "Verified Athlete",
            sport: newSport,
            fileName: `${(currentUserName || "athlete").toLowerCase().replace(/\s+/g, "_")}_scouting_dossier.pdf`,
            fileSize: "2.4 MB (PDF)",
            tacticalNotes:
              composerReportNotes.trim() ||
              "Verified 60 FPS athletic kinematics performance report with zero asymmetry.",
            strengths: [
              "Explosive acceleration burst",
              "High spatial IQ under pressing",
              "Rapid transition recovery",
            ],
            weaknesses: ["Physical contact balance in low post"],
            recommendation: "Tier 1 Prospect. Combine-certified athlete.",
            verifiedBadge: true,
          }
        : undefined,
    }
    savePosts([post, ...posts])
    setNewContent("")
    setNewNewsHeadline("")
    setSelectedMetrics([])
    setSelectedMediaIndex(0)
    setComposerStreamType("dispatch")
    setComposerAttachReport(false)
    setComposerReportTitle("")
    setComposerReportNotes("")
    setShowComposer(false)
    showToast("Performance intel published to SCOT network!")
  }

  const handlePublishFromMediaEditor = (data: MediaEditorPublishData) => {
    if (!requireAuthAction()) return
    if (siteConfig.maintenanceMode || !siteConfig.enableCommunityPosting) {
      showToast(
        "Community posting is currently paused by SCOT Administration.",
      )
      return
    }
    const computedGrade = calculateGrade(data.rating)
    const post: FeedPost = {
      id: `post-${Date.now()}`,
      authorName: currentUserName || "Verified Athlete",
      authorRole:
        currentUserRole === "Club"
          ? "Club"
          : currentUserRole === "Scout"
            ? "Scout"
            : "Player",
      authorImage:
        "https://images.unsplash.com/photo-1772480476707-cc5170235189?auto=format&fit=crop&w=160&h=160&q=80",
      sport: data.sport,
      timestamp: "Just now",
      content: data.content,
      mediaUrl: data.mediaUrl,
      videoUrl: data.postType === "reel" ? data.mediaUrl : undefined,
      likes: 0,
      commentsCount: 0,
      comments: [],
      metrics: [
        { label: "PEAK SPRINT", value: "33.8 KM/H" },
        { label: "AI RATING", value: `${data.rating}/100` },
      ],
      isVerified: true,
      postType: data.postType,
      streamType: data.postType,
      rating: data.rating,
      ratingGrade: computedGrade,
      hasReport: data.hasReport,
      reportData: data.reportData,
    }
    savePosts([post, ...posts])
    showToast(
      `${data.postType === "reel" ? "Highlight Reel" : "Intel Post"} published with Media Editor!`,
    )
  }

  const toggleLike = (id: string) => {
    if (!requireAuthAction()) return
    savePosts(
      posts.map((p) => {
        if (p.id !== id) return p
        const isLiked = !p.isLiked
        return {
          ...p,
          isLiked,
          likes: isLiked ? p.likes + 1 : Math.max(0, p.likes - 1),
        }
      }),
    )
  }

  const toggleBookmark = (id: string) => {
    if (!requireAuthAction()) return
    setSavedPostIds((prev) => {
      const isSaved = !prev[id]
      const next = { ...prev, [id]: isSaved }
      try {
        localStorage.setItem(STORAGE_KEYS.PLAYER_VAULT, JSON.stringify(next))
      } catch {}
      showToast(
        isSaved ? "Intel saved to Scout Vault!" : "Removed from saved intel.",
      )
      return next
    })
  }

  const handleAddComment = (postId: string) => {
    if (!requireAuthAction()) return
    const draft = commentDrafts[postId]?.trim()
    if (!draft) return
    const newComment: PostComment = {
      id: `comm-${Date.now()}`,
      authorName: currentUserName || "Athletic Scout",
      authorRole: currentUserRole,
      content: draft,
      timestamp: "Just now",
    }
    savePosts(
      posts.map((p) => {
        if (p.id !== postId) return p
        const existingComments = p.comments || []
        return {
          ...p,
          commentsCount: (p.commentsCount || 0) + 1,
          comments: [...existingComments, newComment],
        }
      }),
    )
    setCommentDrafts({ ...commentDrafts, [postId]: "" })
    setExpandedComments({ ...expandedComments, [postId]: true })
    showToast("Comment recorded on telemetry log.")
  }

  const filteredPosts = posts
    .filter((p) => {
      if (streamFilter === "reels") {
        const isReel = p.postType === "reel" || p.streamType === "reel"
        if (!isReel) return false
      } else if (streamFilter === "news") {
        const isNews = p.postType === "news" || p.streamType === "news"
        if (!isNews) return false
      }

      if (
        selectedSportFilter !== "all" &&
        p.sport.toLowerCase() !== selectedSportFilter.toLowerCase()
      ) {
        return false
      }
      if (filter === "following" && !followingList.includes(p.authorName))
        return false
      if (filter === "clubs" && p.authorRole !== "Club") return false
      if (filter === "scouts" && p.authorRole !== "Scout") return false
      if (filter === "players" && p.authorRole !== "Player") return false
      if (filter === "sport" && p.sport !== sport) return false
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const matchText = (p.content || "").toLowerCase().includes(q)
        const matchAuthor = (p.authorName || "").toLowerCase().includes(q)
        const matchSport = (p.sport || "").toLowerCase().includes(q)
        const matchHeadline = (p.newsHeadline || "").toLowerCase().includes(q)
        const matchCategory = (p.newsCategory || "").toLowerCase().includes(q)
        const matchMetrics = (p.metrics || []).some(
          (m) =>
            m.label.toLowerCase().includes(q) ||
            m.value.toLowerCase().includes(q),
        )
        if (
          !matchText &&
          !matchAuthor &&
          !matchSport &&
          !matchMetrics &&
          !matchHeadline &&
          !matchCategory
        )
          return false
      }
      return true
    })
    .sort((a, b) => {
      if (sortBy === "respected") return (b.likes || 0) - (a.likes || 0)
      if (sortBy === "footage")
        return (b.mediaUrl || b.videoUrl ? 1 : 0) - (a.mediaUrl || a.videoUrl ? 1 : 0)
      return 0
    })

  const visibleSpotlights =
    selectedSportFilter === "all"
      ? SPOTLIGHT_ATHLETES
      : SPOTLIGHT_ATHLETES.filter((a) => a.sport === selectedSportFilter)

  const listedAthletesCount = directoryProfiles.filter(
    (p) => p.role === "Player",
  ).length
  const listedScoutsClubsCount = directoryProfiles.filter(
    (p) => p.role === "Scout" || p.role === "Club",
  ).length

  return (
    <div className="feed-shell">
      {/* Toast banner */}
      {toastMessage && (
        <div className="feed-toast" role="status">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Compact Above-the-Fold Explore Header + Live Match Pill + Network Stats */}
      <section className="explore-header-card !p-3.5 sm:!p-4 !mb-3">
        <div className="explore-header-top-row">
          <div className="explore-header-meta min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span
                className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_#d4af37] inline-block shrink-0"
                aria-hidden="true"
              />
              <span className="section-kicker !m-0">
                LIVE TALENT RADAR · 60 FPS COMPUTER VISION
              </span>
            </div>
            <h2 className="!text-base sm:!text-lg !mb-0.5">
              EXPLORE ATHLETIC INTEL & SCOUT NETWORK
            </h2>
            <p className="explore-tagline !text-xs !m-0 opacity-80">
              Real-time kinematics, verified athlete keyframes, and talent
              discovery across international scouting networks.
            </p>
          </div>

          <div className="explore-header-right">
            <div className="explore-stats-row !flex !flex-wrap !gap-1.5">
              <div className="explore-stat-badge !px-2.5 !py-1.5 !min-w-0">
                <span className="!text-[9px]">INDEXED</span>
                <strong className="!text-xs">{listedAthletesCount}</strong>
              </div>
              <div className="explore-stat-badge !px-2.5 !py-1.5 !min-w-0">
                <span className="!text-[9px]">SCOUTS</span>
                <strong className="!text-xs">{listedScoutsClubsCount}</strong>
              </div>
              <div className="explore-stat-badge !px-2.5 !py-1.5 !min-w-0">
                <span className="!text-[9px]">CV</span>
                <strong className="!text-xs">60 FPS</strong>
              </div>
              <div className="explore-stat-badge !px-2.5 !py-1.5 !min-w-0">
                <span className="!text-[9px]">INTEGRITY</span>
                <strong className="!text-xs">99.2%</strong>
              </div>
            </div>

            {/* Compact Live Match Pill */}
            <button
              type="button"
              onClick={() => setShowLiveStreamView(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-950/70 hover:bg-red-900/80 border border-red-500/50 text-white text-[11px] font-mono font-bold transition-colors motion-reduce:transition-none cursor-pointer shadow-sm"
              title="Watch Live Scouting Match: Ajax U19 vs Benfica U19"
            >
              <span
                className="w-2 h-2 rounded-full bg-red-500 animate-pulse motion-reduce:animate-none shrink-0"
                aria-hidden="true"
              />
              <span className="text-red-300">LIVE 68&apos;</span>
              <span className="text-neutral-200 hidden sm:inline">
                Ajax U19 2-1 Benfica U19
              </span>
              <span className="text-amber-300 font-extrabold">WATCH →</span>
            </button>
          </div>
        </div>

        {/* Quick Sport Filters Bar */}
        <div
          className="explore-hero-sport-pills !mt-2.5 !pt-2 border-t border-white/10"
          role="toolbar"
          aria-label="Sport category quick filters"
        >
          <button
            type="button"
            className={`sport-hero-pill ${selectedSportFilter === "all" ? "active" : ""}`}
            onClick={() => setSelectedSportFilter("all")}
          >
            <span>ALL SPORTS</span>
          </button>
          {sports.map((s) => {
            const active = isSportActive(s)
            return (
              <button
                type="button"
                key={s}
                className={`sport-hero-pill ${selectedSportFilter === s ? "active" : ""} ${!active ? "coming-soon" : ""}`}
                aria-disabled={!active || undefined}
                onClick={() => {
                  if (!active) {
                    showToast(
                      `${s} is coming soon. Volleyball is currently active.`,
                    )
                    return
                  }
                  setSelectedSportFilter(selectedSportFilter === s ? "all" : s)
                }}
              >
                <span>{s.toUpperCase()}</span>
                {!active && <span className="sport-hero-soon-tag">SOON</span>}
              </button>
            )
          })}
        </div>
      </section>

      {/* Live Stream View Overlay when active */}
      {showLiveStreamView && (
        <div className="my-3">
          <LiveMatchStreamView
            onClose={() => setShowLiveStreamView(false)}
            currentUserName={currentUserName}
            currentUserRole={currentUserRole}
            defaultSport={sport}
          />
        </div>
      )}

      {/* Instagram-Style Compact Stories / Weekly Spotlights Ring Strip */}
      <section
        className="explore-spotlights-section !py-2 !px-3 !mb-3"
        aria-label="Weekly Talent Spotlights"
      >
        <div className="explore-spotlights-header !mb-2">
          <div className="flex items-center gap-2">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="m3 17 6-6 4 4 8-9" />
              <path d="M15 6h6v6" />
            </svg>
            <span>SCOUT RADAR · TOP RECRUITS OF THE WEEK</span>
          </div>
          <small className="text-[10px] text-neutral-400">
            Select athlete story to inspect dossier
          </small>
        </div>

        <div className="explore-spotlights-container !flex !items-stretch !gap-2.5 !overflow-x-auto !pb-1">
          {visibleSpotlights.map((athlete) => (
            <button
              type="button"
              key={athlete.name}
              className="explore-spotlight-card !flex !items-center !gap-2.5 !p-2 !min-w-[215px] !text-left cursor-pointer"
              onClick={() => handleSelectAuthor(athlete)}
              title={`View ${athlete.name}'s talent dossier (${athlete.breakthrough})`}
            >
              <div className="relative shrink-0">
                <div className="w-11 h-11 rounded-full p-[2px] bg-gradient-to-tr from-amber-400 via-rose-500 to-emerald-400">
                  <img
                    src={athlete.image}
                    alt={`${athlete.name} — ${athlete.sport} ${athlete.role}`}
                    className="w-full h-full rounded-full object-cover bg-black border border-black"
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&h=160&q=80"
                    }}
                  />
                </div>
                <span className="explore-spotlight-rating !static !mt-1 !block !text-center !text-[9px] !px-1.5 !py-0.5">
                  {athlete.rating}/100
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <strong className="block text-xs font-bold text-white truncate">
                  {athlete.name}
                </strong>
                <small className="block text-[10px] text-neutral-400 truncate">
                  {athlete.sport} · {athlete.role}
                </small>
                <span className="block text-[9px] font-mono text-amber-400 truncate mt-0.5">
                  {athlete.badge}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Stream Tabs, Sort Pills, Search & Composer Trigger Bar */}
      <div className="feed-controls-bar">
        {!authenticated && (
          <div className="explore-auth-banner" role="status">
            <span>Public read-only view — Sign in to publish or interact</span>
            <button
              type="button"
              className="explore-auth-banner-btn"
              onClick={() => onRequireAuth?.()}
            >
              Sign In
            </button>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2.5 w-full">
          <div className="flex flex-wrap items-center gap-2">
            <ExploreStreamTabs
              activeTab={streamFilter}
              onSelectTab={setStreamFilter}
              counts={streamCounts}
            />

            {/* Sort Pills */}
            <div
              className="inline-flex items-center gap-1 bg-black/40 border border-white/10 rounded-lg p-1"
              role="group"
              aria-label="Sort feed posts"
            >
              {(
                [
                  { id: "latest", label: "Latest" },
                  { id: "respected", label: "Top Rated" },
                  { id: "footage", label: "Footage" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id)}
                  aria-pressed={sortBy === opt.id}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold tracking-wide transition-colors motion-reduce:transition-none cursor-pointer ${
                    sortBy === opt.id
                      ? "bg-amber-400 text-black"
                      : "text-neutral-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={`feed-filter-btn feed-new-dispatch-btn ${showComposer ? "active" : ""}`}
              onClick={() => {
                if (!showComposer && !requireAuthAction()) return
                setShowComposer(!showComposer)
              }}
              title={
                showComposer ? "Close dispatch composer" : "Add new post (+)"
              }
              aria-label={
                showComposer ? "Close dispatch composer" : "Add new post (+)"
              }
              aria-expanded={showComposer}
              style={{
                width: "auto",
                minWidth: "36px",
                height: "36px",
                padding: "0 12px",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "14px",
                fontWeight: 700,
                lineHeight: 1,
                borderRadius: "8px",
                background: "linear-gradient(135deg, #fbbf24 0%, #d97706 100%)",
                color: "#0a0a0c",
                border: "1px solid #f59e0b",
                boxShadow: "0 2px 10px rgba(251, 191, 36, 0.3)",
                cursor: "pointer",
              }}
            >
              <span aria-hidden="true" style={{ fontSize: "16px" }}>
                {showComposer ? "×" : "+"}
              </span>
              <span style={{ fontSize: "10px", letterSpacing: "0.08em" }}>
                POST / REEL
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!requireAuthAction()) return
                setShowMediaEditor(true)
              }}
              className="feed-filter-btn media-editor-btn"
              title="Open full Media Editor for highlights and reels"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 12px",
                borderRadius: "8px",
                background: "rgba(251, 191, 36, 0.12)",
                border: "1px solid rgba(251, 191, 36, 0.4)",
                color: "#fbbf24",
                fontSize: "10px",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="6" cy="6" r="3" />
                <circle cx="6" cy="18" r="3" />
                <line x1="20" y1="4" x2="8.12" y2="15.88" />
                <line x1="14.47" y1="14.48" x2="20" y2="20" />
                <line x1="8.12" y1="8.12" x2="12" y2="12" />
              </svg>
              <span>MEDIA EDITOR</span>
            </button>

            <button
              type="button"
              onClick={() => setReelsStreamPostId(posts[0]?.id || "default")}
              className="feed-filter-btn reels-stream-btn"
              title="Open Instagram Style Fullscreen Reels Stream"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 12px",
                borderRadius: "8px",
                background: "rgba(239, 68, 68, 0.15)",
                border: "1px solid rgba(239, 68, 68, 0.4)",
                color: "#f87171",
                fontSize: "10px",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m22 8-6 4 6 4V8Z" />
                <rect width="14" height="12" x="2" y="6" rx="2" ry="2" />
              </svg>
              <span>REELS STREAM</span>
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div
          className={`feed-search-wrap explore-icon-search-wrap ${searchQuery ? "has-query" : ""}`}
        >
          <span className="feed-search-icon-indicator" aria-hidden="true">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </span>
          <input
            type="text"
            aria-label="Search athletic intel feed"
            placeholder="Search by athlete name, club, sport, or biometric keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="feed-search-clear"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Role & Category Filter Tabs */}
        <div
          className="feed-filters-nav"
          role="tablist"
          aria-label="Role and category filters"
        >
          {[
            { key: "all", label: "ALL INTEL", count: posts.length },
            {
              key: "following",
              label: "FOLLOWING",
              count: followingList.length,
            },
            { key: "players", label: "VERIFIED ATHLETES" },
            { key: "clubs", label: "CLUBS & ACADEMIES" },
            { key: "scouts", label: "PRO SCOUTS" },
            { key: "sport", label: `${sport.toUpperCase()} ONLY` },
          ].map(({ key, label, count }) => (
            <button
              type="button"
              key={key}
              role="tab"
              aria-selected={filter === key}
              className={`feed-filter-btn ${filter === key ? "active" : ""}`}
              onClick={() => setFilter(key as any)}
            >
              <span>{label}</span>
              {typeof count === "number" && (
                <b className="filter-count-badge">{count}</b>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Professional Intel Composer (hidden by default under (+)) */}
      {showComposer && (
        <div className="create-post-card animate-fadeIn motion-reduce:animate-none">
          <div className="create-post-header">
            <div className="composer-user-avatar">
              <span>
                {(currentUserName || "Athlete").slice(0, 2).toUpperCase()}
              </span>
            </div>
            <div className="composer-user-info">
              <strong>{currentUserName || "Verified Athlete"}</strong>
              <span className="role-badge">
                <i /> {currentUserRole.toUpperCase()} DISPATCH
              </span>
            </div>
            <span className="composer-badge">AI BIOMECHANICS LOG</span>
          </div>

          {/* Stream Type Selector Tabs */}
          <div className="composer-stream-type-tabs flex items-center gap-1.5 p-1 bg-black/40 rounded-lg border border-amber-500/20 mb-3">
            <button
              type="button"
              className={`stream-type-btn flex-1 py-1.5 px-2 rounded text-[11px] font-mono font-bold tracking-wider transition-all motion-reduce:transition-none ${
                composerStreamType === "dispatch"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
              onClick={() => setComposerStreamType("dispatch")}
            >
              DISPATCH
            </button>
            <button
              type="button"
              className={`stream-type-btn flex-1 py-1.5 px-2 rounded text-[11px] font-mono font-bold tracking-wider transition-all motion-reduce:transition-none ${
                composerStreamType === "reel"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
              onClick={() => {
                setComposerStreamType("reel")
                if (selectedMediaIndex === 0) setSelectedMediaIndex(1)
              }}
            >
              REEL (9:16 HIGHLIGHT)
            </button>
            <button
              type="button"
              className={`stream-type-btn flex-1 py-1.5 px-2 rounded text-[11px] font-mono font-bold tracking-wider transition-all motion-reduce:transition-none ${
                composerStreamType === "news"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
              onClick={() => setComposerStreamType("news")}
            >
              NEWS BULLETIN
            </button>
          </div>

          {/* News Bulletin Specific Fields */}
          {composerStreamType === "news" && (
            <div className="composer-news-fields flex flex-col gap-2 mb-3 p-2.5 rounded bg-black/40 border border-amber-500/20">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-mono text-neutral-400">
                  BULLETIN HEADLINE:
                </span>
                <input
                  type="text"
                  placeholder="e.g. U-18 Cairo Youth Cup Squad Assessment"
                  value={newNewsHeadline}
                  onChange={(e) => setNewNewsHeadline(e.target.value)}
                  className="composer-headline-input bg-black/60 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-mono text-neutral-400">
                  INTELLIGENCE CATEGORY:
                </span>
                <select
                  value={newNewsCategory}
                  onChange={(e) => setNewNewsCategory(e.target.value)}
                  className="composer-category-select bg-black/60 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="Scouting Bulletin">Scouting Bulletin</option>
                  <option value="Combine Report">Combine Report</option>
                  <option value="Tactical Analysis">Tactical Analysis</option>
                  <option value="Talent Announcement">
                    Talent Announcement
                  </option>
                </select>
              </div>
            </div>
          )}

          {/* Reel Specific Fields */}
          {composerStreamType === "reel" && (
            <div className="composer-reel-fields flex items-center justify-between mb-3 p-2.5 rounded bg-black/40 border border-amber-500/20 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-neutral-400">
                  DURATION:
                </span>
                <select
                  value={newReelDuration}
                  onChange={(e) => setNewReelDuration(e.target.value)}
                  className="composer-duration-select bg-black/60 border border-white/10 rounded px-2 py-1 text-xs text-white"
                >
                  <option value="15s">15 Seconds</option>
                  <option value="30s">30 Seconds</option>
                  <option value="45s">45 Seconds</option>
                  <option value="60s">60 Seconds</option>
                </select>
              </div>
              <span className="text-[10px] font-mono text-amber-300">
                9:16 VERTICAL HUD ENABLED (YOLOv11 VISION)
              </span>
            </div>
          )}

          {/* Rating Score Slider with Live Dynamic Grade Display */}
          <div className="composer-rating-group p-2.5 rounded bg-black/40 border border-amber-500/20 mb-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-mono text-neutral-400">
                SCOT AI RATING SCORE:
              </span>
              <div className="flex items-center gap-2">
                <span className="composer-rating-val text-xs font-mono font-bold text-amber-300">
                  {newRating}/100
                </span>
                <span className="composer-grade-stamp text-[10px] font-mono font-black px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-500/40">
                  GRADE {calculateGrade(newRating)}
                </span>
              </div>
            </div>
            <input
              type="range"
              min={50}
              max={100}
              value={newRating}
              onChange={(e) => setNewRating(Number(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
              aria-label="Scot AI Rating"
            />
          </div>

          <textarea
            rows={3}
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder={`Log training telemetry, match keyframes, or talent announcements in ${sport}...`}
            autoFocus
          />

          {/* Quick telemetry tags picker */}
          <div className="quick-metrics-container">
            <span className="quick-metrics-label">ATTACH TELEMETRY TAG:</span>
            <div className="quick-metrics-pills">
              {QUICK_METRICS_LIST.map((tag) => {
                const isSelected = selectedMetrics.some(
                  (m) => m.label === tag.label,
                )
              return (
                  <button
                    type="button"
                    key={tag.label}
                    className={`metric-tag-chip ${isSelected ? "selected" : ""}`}
                    onClick={() => handleToggleMetricTag(tag)}
                  >
                    <span>{tag.label}</span>
                    <small>{tag.value}</small>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Optional Scouting / Match Report Attachment */}
          <div className="p-3 rounded-xl bg-black/40 border border-amber-500/20 my-3 flex flex-col gap-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-mono font-bold text-amber-300">
              <input
                type="checkbox"
                checked={composerAttachReport}
                onChange={(e) => setComposerAttachReport(e.target.checked)}
                className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
              />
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
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
              <span>ATTACH SCOUTING / MATCH REPORT (OPTIONAL)</span>
            </label>
            {composerAttachReport && (
              <div className="flex flex-col gap-2 pt-2 border-t border-white/10 text-xs animate-fadeIn motion-reduce:animate-none">
                <input
                  type="text"
                  value={composerReportTitle}
                  onChange={(e) => setComposerReportTitle(e.target.value)}
                  placeholder="Report title (e.g. U-18 Combine Keyframe Assessment)..."
                  className="bg-black/60 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                />
                <textarea
                  rows={2}
                  value={composerReportNotes}
                  onChange={(e) => setComposerReportNotes(e.target.value)}
                  placeholder="Scout tactical verdict, strengths, and recommendations..."
                  className="bg-black/60 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>
            )}
          </div>

          {/* Composer Footer Actions */}
          <div className="composer-footer flex items-center justify-between flex-wrap gap-2">
            <div className="composer-selectors">
              <div className="composer-select-group">
                <span>SPORT:</span>
                <select
                  value={newSport}
                  onChange={(e) => {
                    if (isSportActive(e.target.value)) {
                      setNewSport(e.target.value)
                    }
                  }}
                >
                  {sports.map((s) => (
                    <option key={s} value={s} disabled={!isSportActive(s)}>
                      {isSportActive(s) ? s : `${s} — Coming Soon`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="composer-select-group">
                <span>FOOTAGE:</span>
                <select
                  value={selectedMediaIndex}
                  onChange={(e) =>
                    setSelectedMediaIndex(Number(e.target.value))
                  }
                >
                  {SAMPLE_MEDIA_OPTIONS.map((opt, idx) => (
                    <option key={opt.label} value={idx}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="outline-button"
                onClick={() => {
                  if (!requireAuthAction()) return
                  setShowComposer(false)
                  setShowMediaEditor(true)
                }}
                style={{
                  minHeight: "36px",
                  padding: "0 12px",
                  fontSize: "10px",
                  gap: "6px",
                  borderColor: "rgba(251, 191, 36, 0.4)",
                  color: "#fbbf24",
                }}
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="6" cy="6" r="3" />
                  <circle cx="6" cy="18" r="3" />
                  <line x1="20" y1="4" x2="8.12" y2="15.88" />
                  <line x1="14.47" y1="14.48" x2="20" y2="20" />
                  <line x1="8.12" y1="8.12" x2="12" y2="12" />
                </svg>
                <span>MEDIA EDITOR</span>
              </button>

              <button
                type="button"
                className="primary-button"
                onClick={handleCreatePost}
                disabled={!newContent.trim()}
              >
                PUBLISH INTEL{" "}
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Posts Stream */}
      {filteredPosts.length === 0 ? (
        <div className="empty-state" style={{ padding: "54px 16px" }}>
          <div className="empty-icon-ring">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="m3 17 6-6 4 4 8-9" />
              <path d="M15 6h6v6" />
            </svg>
          </div>
          <strong>NO INTEL LOGS FOUND</strong>
          <p>
            No posts match your selected filter or keyword. Try switching
            categories, resetting filters, or publish your first performance
            dispatch.
          </p>
          <button
            type="button"
            className="outline-button"
            onClick={() => {
              setStreamFilter("all")
              setFilter("all")
              setSelectedSportFilter("all")
              setSearchQuery("")
            }}
          >
            RESET ALL FILTERS
          </button>
        </div>
      ) : (
        <div className="posts-stack">
          {filteredPosts.map((post) => {
            const isCommentsOpen = !!expandedComments[post.id]
            const isSaved = !!savedPostIds[post.id]
            const commentsList = post.comments || []
            const isReel =
              post.postType === "reel" || post.streamType === "reel"

            if (isReel) {
              const postIsFollowing =
                post.isFollowing ?? followingList.includes(post.authorName)
            return (
                <ReelCard9x16
                  key={post.id}
                  post={post}
                  isFollowing={postIsFollowing}
                  onToggleFollow={(authorName) => {
                    if (!requireAuthAction()) return
                    if (onToggleFollow) {
                      onToggleFollow(authorName)
                    }
                    const nextFollowing = !postIsFollowing
                    savePosts(
                      posts.map((p) =>
                        p.authorName === authorName
                          ? { ...p, isFollowing: nextFollowing }
                          : p,
                      ),
                    )
                    showToast(
                      nextFollowing
                        ? `Now following ${authorName}`
                        : `Unfollowed ${authorName}`,
                    )
                  }}
                  onToggleLike={(postId) => toggleLike(postId)}
                  onToggleComments={(postId) =>
                    setExpandedComments((prev) => ({
                      ...prev,
                      [postId]: !prev[postId],
                    }))
                  }
                  onShare={(p) => {
                    try {
                      const res = navigator.clipboard.writeText(
                        `${window.location.origin}/reel/${p.id}`,
                      )
                      if (res && typeof res.catch === "function") {
                        res
                          .then(() =>
                            showToast("Reel link copied to clipboard!"),
                          )
                          .catch(() => showToast("Intel link indexed."))
                      } else {
                        showToast("Reel link copied to clipboard!")
                      }
                    } catch {
                      showToast("Intel link indexed.")
                    }
                  }}
                  onSelectProfile={(target) => handleSelectAuthor(target || post.authorName)}
                  isCommentsOpen={isCommentsOpen}
                  comments={commentsList}
                  commentDraft={commentDrafts[post.id] || ""}
                  onCommentDraftChange={(val) =>
                    setCommentDrafts((prev) => ({ ...prev, [post.id]: val }))
                  }
                  onAddComment={(postId) => handleAddComment(postId)}
                  currentUserName={currentUserName}
                  currentUserRole={currentUserRole}
                  onSaveToVault={(postId) => toggleBookmark(postId)}
                  isSaved={isSaved}
                  onOpenReport={(p) => setViewingReportPost(p)}
                  onOpenStream={(postId) => setReelsStreamPostId(postId)}
                />
              )
            }

            const isNews =
              post.postType === "news" ||
              post.streamType === "news" ||
              !!post.newsCategory ||
              !!post.newsHeadline

            if (isNews) {
            return (
                <NewsBulletinCard
                  key={post.id}
                  post={post}
                  onToggleLike={(postId) => toggleLike(postId)}
                  onToggleComments={(postId) =>
                    setExpandedComments((prev) => ({
                      ...prev,
                      [postId]: !prev[postId],
                    }))
                  }
                  onShare={() => {
                    try {
                      navigator.clipboard.writeText(window.location.href)
                      showToast("Post link copied to clipboard!")
                    } catch {
                      showToast("Intel link indexed.")
                    }
                  }}
                  onSaveToVault={(postId) => toggleBookmark(postId)}
                  onSelectProfile={(target) => handleSelectAuthor(target || post.authorName)}
                  isCommentsOpen={isCommentsOpen}
                  comments={commentsList}
                  commentDraft={commentDrafts[post.id] || ""}
                  onCommentDraftChange={(val) =>
                    setCommentDrafts((prev) => ({ ...prev, [post.id]: val }))
                  }
                  onAddComment={(postId) => handleAddComment(postId)}
                  currentUserName={currentUserName}
                  currentUserRole={currentUserRole}
                  isSaved={isSaved}
                />
              )
            }

          return (
              <SocialPostCard
                key={post.id}
                post={post}
                onToggleLike={(postId) => toggleLike(postId)}
                onToggleComments={(postId) =>
                  setExpandedComments((prev) => ({
                    ...prev,
                    [postId]: !prev[postId],
                  }))
                }
                onShare={() => {
                  try {
                    navigator.clipboard.writeText(window.location.href)
                    showToast("Post link copied to clipboard!")
                  } catch {
                    showToast("Intel link indexed.")
                  }
                }}
                onSaveToVault={(postId) => toggleBookmark(postId)}
                onSelectProfile={(target) => handleSelectAuthor(target || post.authorName)}
                isCommentsOpen={isCommentsOpen}
                comments={commentsList}
                commentDraft={commentDrafts[post.id] || ""}
                onCommentDraftChange={(val) =>
                  setCommentDrafts((prev) => ({ ...prev, [post.id]: val }))
                }
                onAddComment={(postId) => handleAddComment(postId)}
                currentUserName={currentUserName}
                currentUserRole={currentUserRole}
                isSaved={isSaved}
                onOpenReport={(p) => setViewingReportPost(p)}
              />
            )
          })}
        </div>
      )}

      {/* Fullscreen Instagram Reels Vertical Snap Stream */}
      {reelsStreamPostId && (
        <ReelsStreamModal
          isOpen={Boolean(reelsStreamPostId)}
          onClose={() => setReelsStreamPostId(null)}
          initialPostId={reelsStreamPostId}
          posts={posts}
          onToggleLike={toggleLike}
          onToggleFollow={(author) => {
            if (!requireAuthAction()) return
            if (onToggleFollow) onToggleFollow(author)
          }}
          onAddComment={(postId, text) => {
            if (!requireAuthAction()) return
            setCommentDrafts((prev) => ({ ...prev, [postId]: text }))
            const newComment: PostComment = {
              id: `comm-${Date.now()}`,
              authorName: currentUserName || "Scout",
              authorRole: currentUserRole,
              content: text,
              timestamp: "Just now",
            }
            savePosts(
              posts.map((p) =>
                p.id === postId
                  ? {
                      ...p,
                      commentsCount: (p.commentsCount || 0) + 1,
                      comments: [...(p.comments || []), newComment],
                    }
                  : p,
              ),
            )
            showToast("Comment recorded on telemetry log.")
          }}
          onShare={(p) => {
            try {
              navigator.clipboard?.writeText(
                `${window.location.origin}/reel/${p.id}`,
              )
              showToast("Reel link copied to clipboard!")
            } catch {
              showToast("Intel link indexed.")
            }
          }}
          onSaveToVault={toggleBookmark}
          savedPostIds={savedPostIds}
          followingList={followingList}
          onOpenReport={(p) => setViewingReportPost(p)}
          onSelectProfile={handleSelectAuthor}
          currentUserName={currentUserName}
          currentUserRole={currentUserRole}
          authenticated={authenticated}
          onRequireAuth={onRequireAuth}
        />
      )}

      {/* Rich Media Editor Modal for Highlights and Posts */}
      {showMediaEditor && (
        <MediaEditorModal
          isOpen={showMediaEditor}
          onClose={() => setShowMediaEditor(false)}
          onPublish={handlePublishFromMediaEditor}
          currentUserName={currentUserName}
          currentUserRole={currentUserRole}
          defaultSport={sport}
          sports={sports}
        />
      )}

      {/* Interactive Scout Report Viewer Modal */}
      {viewingReportPost && (
        <ScoutReportViewerModal
          isOpen={Boolean(viewingReportPost)}
          onClose={() => setViewingReportPost(null)}
          report={viewingReportPost.reportData}
          athleteName={viewingReportPost.authorName}
          sport={viewingReportPost.sport}
        />
      )}
    </div>
  )
}

export default ExploreView

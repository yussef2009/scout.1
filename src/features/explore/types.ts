import type { AttachedReportData } from "../../components/ScoutReportViewerModal"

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

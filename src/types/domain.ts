export interface PerformanceReport {
  id: string
  date: string
  sport: string
  playerName: string
  overallScore: number
  overallGrade: string
  verticalCm?: string
  flightSec?: string
  contactMs?: string
  strengths: string[]
  areasToImprove: string[]
  recommendations: string[]
  narrative?: string
  verified: boolean
}

export type ProfileRecord = PerformanceReport

export interface NotificationItem {
  id: string
  type: "message" | "follower" | "post"
  senderName: string
  senderRole?: string
  title: string
  body: string
  time: string
  read: boolean
  badge?: string
}

export type ManualPlayerEntry = {
  id: string
  number: string
  name: string
  position: string
  team: string
  pinX?: number
  pinY?: number
  cropFrame?: string
}

export type DirectoryProfile = {
  id: string
  rank: number
  name: string
  meta: string
  town: string
  country: string
  flag: string
  score: number
  trend: string
  image: string
  role: "Player" | "Club" | "Scout"
  sport: string
  followers: number
  following: number
  bio: string
  strongPoints?: string[]
  weakPoints?: string[]
}

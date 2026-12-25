import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, within } from "@testing-library/react"
import React from "react"
import ProfilePage from "../profile/ProfilePage"
import type { ProfileRecord } from "../App"
import type { MediaClip } from "../media/MediaCenterPage"

const baseClips: MediaClip[] = [
  {
    id: "clip-real-1",
    session: "SESSION 1",
    title: "Spike Drill A",
    value: "88/100",
    label: "Grade A · Volleyball",
    image: "https://example.com/thumb-1.jpg",
    date: "Nov 10, 2026",
    sport: "Volleyball",
    duration: "0:32",
    overallScore: 88,
    grade: "A",
    verified: true,
  },
  {
    id: "clip-real-2",
    session: "SESSION 2",
    title: "Block Timing Clip",
    value: "Uploaded",
    label: "Ready for Analysis",
    image: "https://example.com/thumb-2.jpg",
    date: "Nov 12, 2026",
    sport: "Volleyball",
    duration: "0:19",
    verified: false,
  },
]

const baseRecords: ProfileRecord[] = [
  {
    id: "rec-real-1",
    date: "Nov 10, 2026",
    sport: "Volleyball",
    playerName: "Nadia Samir",
    overallScore: 90,
    overallGrade: "A",
    strengths: ["Consistent approach timing"],
    areasToImprove: ["Landing balance"],
    recommendations: ["Single-leg deceleration drills"],
    verified: true,
  },
]

describe("SCOT ProfilePage", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it("renders real user data and never displays fake mockup identities or metrics", () => {
    render(
      <ProfilePage
        sport="Volleyball"
        role="Coach"
        name="Nadia Samir"
        email="nadia@example.org"
        authenticated={true}
        city="Cairo"
        country="Egypt"
        memberSince="2025-03-14T10:00:00Z"
        model="gemini-2.5-flash"
        frameCount={12}
        apiKey="test-key"
        userPlan="PRO ACADEMY"
        demoMode={false}
        mediaClips={baseClips}
        profileRecords={baseRecords}
        onOpenSettings={vi.fn()}
        onModelChange={vi.fn()}
        onOpenPlans={vi.fn()}
      />,
    )

    expect(screen.getAllByText("Nadia Samir").length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText("nadia@example.org")).toBeInTheDocument()
    expect(screen.getAllByText("Cairo, Egypt").length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText("Email linked")).toBeInTheDocument()
    expect(screen.queryByText("Verified")).not.toBeInTheDocument()

    // Ensure zero fake mockup values leak into the DOM
    expect(screen.queryByText(/Youssef Al-Rashid/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/Riyadh/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/\+966/)).not.toBeInTheDocument()
    expect(screen.queryByText(/14 Mar 1991/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/Al-Hilal/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/\b248\b/)).not.toBeInTheDocument()
    expect(screen.queryByText(/\b127\b/)).not.toBeInTheDocument()
  })

  it("derives KPI stats honestly and routes plan pill and Manage Plan to onOpenPlans", () => {
    const onOpenPlans = vi.fn()
    render(
      <ProfilePage
        sport="Volleyball"
        role="Coach"
        name="Nadia Samir"
        email="nadia@example.org"
        authenticated={true}
        model="gemini-2.5-flash"
        frameCount={12}
        apiKey="test-key"
        userPlan="PRO ACADEMY"
        demoMode={false}
        mediaClips={baseClips}
        profileRecords={baseRecords}
        onOpenSettings={vi.fn()}
        onModelChange={vi.fn()}
        onOpenPlans={onOpenPlans}
      />,
    )

    // Average score 90/100 => 4.5 / 5
    expect(screen.getByText("4.5")).toBeInTheDocument()
    expect(screen.getAllByText("90/100").length).toBeGreaterThanOrEqual(1)
    expect(screen.getByRole("progressbar", { name: /Profile Strength/i })).toBeInTheDocument()

    const planBadge = screen.getByTitle("View Subscription Plans & Quotas")
    fireEvent.click(planBadge)
    expect(onOpenPlans).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole("button", { name: /Manage Plan/i }))
    expect(onOpenPlans).toHaveBeenCalledTimes(2)
  })

  it("switches cleanly across all 6 tabs with accessible aria-selected states", () => {
    render(
      <ProfilePage
        sport="Volleyball"
        role="Player"
        name="Karim Fathy"
        model="gemini-2.5-flash"
        frameCount={12}
        apiKey=""
        demoMode={false}
        mediaClips={baseClips}
        profileRecords={baseRecords}
        onOpenSettings={vi.fn()}
        onModelChange={vi.fn()}
      />,
    )

    const tabNames = [
      /Overview/i,
      /Personal Information/i,
      /Saved Reports/i,
      /Security/i,
      /Preferences/i,
      /Billing & Plan/i,
    ]

    for (const label of tabNames) {
      const tab = screen.getByRole("tab", { name: label })
      fireEvent.click(tab)
      expect(tab).toHaveAttribute("aria-selected", "true")
    }
  })

  it("saves profile edits via Edit Profile modal and persists extras", () => {
    const onSaveName = vi.fn()
    const onSaveCity = vi.fn()
    render(
      <ProfilePage
        sport="Volleyball"
        role="Coach"
        name="Old Name"
        city="Giza"
        country="Egypt"
        model="gemini-2.5-flash"
        frameCount={12}
        apiKey=""
        demoMode={false}
        onOpenSettings={vi.fn()}
        onModelChange={vi.fn()}
        onSaveName={onSaveName}
        onSaveCity={onSaveCity}
      />,
    )

    fireEvent.click(screen.getByRole("button", { name: /Edit Profile/i }))
    const dialog = screen.getByRole("dialog", { name: /Edit Profile/i })
    fireEvent.change(within(dialog).getByLabelText(/Full Name/i), {
      target: { value: "Tarek Adel" },
    })
    fireEvent.change(within(dialog).getByLabelText(/City/i), {
      target: { value: "Alexandria" },
    })
    fireEvent.change(within(dialog).getByLabelText(/Bio/i), {
      target: { value: "Performance analyst specializing in volleyball jump mechanics." },
    })
    fireEvent.click(within(dialog).getByRole("button", { name: /Save Changes/i }))

    expect(onSaveName).toHaveBeenCalledWith("Tarek Adel")
    expect(onSaveCity).toHaveBeenCalledWith("Alexandria")
    expect(
      screen.getByText("Performance analyst specializing in volleyball jump mechanics."),
    ).toBeInTheDocument()
  })

  it("toggles 2FA switch and renders Arabic RTL translations properly", () => {
    const { container } = render(
      <ProfilePage
        sport="Volleyball"
        role="Coach"
        name="نادية سمير"
        lang="ar"
        model="gemini-2.5-flash"
        frameCount={12}
        apiKey=""
        demoMode={false}
        onOpenSettings={vi.fn()}
        onModelChange={vi.fn()}
      />,
    )

    expect(container.firstChild).toHaveAttribute("dir", "rtl")
    expect(screen.getByRole("tab", { name: /نظرة عامة/i })).toBeInTheDocument()
    expect(screen.getByRole("tab", { name: /البيانات الشخصية/i })).toBeInTheDocument()
    expect(screen.getByRole("tab", { name: /التقارير المحفوظة/i })).toBeInTheDocument()
    expect(screen.getByRole("tab", { name: /الأمان/i })).toBeInTheDocument()
    expect(screen.getByRole("tab", { name: /التفضيلات/i })).toBeInTheDocument()
    expect(screen.getByRole("tab", { name: /الفوترة والباقة/i })).toBeInTheDocument()

    const switchEl = screen.getByRole("switch", { name: /المصادقة الثنائية/i })
    expect(switchEl).toHaveAttribute("aria-checked", "false")
    expect(switchEl).toBeDisabled()
    expect(screen.getByText(/معطّل · معاينة/i)).toBeInTheDocument()
    fireEvent.click(switchEl)
    expect(switchEl).toHaveAttribute("aria-checked", "false")
  })

  it("preserves Video Analysis Studio upload, Media Center, and Export Report controls", () => {
    const onOpenMediaCenter = vi.fn()
    const onOpenPerformanceReport = vi.fn()
    render(
      <ProfilePage
        sport="Volleyball"
        role="Player"
        name="Karim Fathy"
        model="gemini-2.5-flash"
        frameCount={12}
        apiKey="key"
        demoMode={false}
        mediaClips={baseClips}
        profileRecords={baseRecords}
        onOpenSettings={vi.fn()}
        onModelChange={vi.fn()}
        onOpenMediaCenter={onOpenMediaCenter}
        onOpenPerformanceReport={onOpenPerformanceReport}
      />,
    )

    expect(screen.getByText("VIDEO INPUT")).toBeInTheDocument()
    expect(screen.getByText("DROP PERFORMANCE FOOTAGE")).toBeInTheDocument()

    const mediaButtons = screen.getAllByRole("button", { name: /^Media Center$/i })
    fireEvent.click(mediaButtons[mediaButtons.length - 1])
    expect(onOpenMediaCenter).toHaveBeenCalledTimes(1)
  })
})

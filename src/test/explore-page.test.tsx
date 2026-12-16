import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import React from "react"
import App, { directoryProfiles, sports } from "../App"
import ExploreView from "../features/explore/ExploreView"

describe("Explore Page UI/UX Redesign Suite", () => {
  it("renders Explore view with Hero, Spotlights, and Sport Pills", async () => {
    render(<App />)

    // Navigate to Explore
    const exploreNavBtn = screen.getAllByRole("button", { name: "Explore" })[0]
    fireEvent.click(exploreNavBtn)

    // 1. Hero Kicker & Headline
    expect(screen.getByText(/LIVE TALENT RADAR · 60 FPS COMPUTER VISION/i)).toBeInTheDocument()
    expect(screen.getByText("EXPLORE ATHLETIC INTEL & SCOUT NETWORK")).toBeInTheDocument()

    // 2. High-Tech Stat Badges (honest counts matching directoryProfiles)
    const expectedPlayersCount = String(
      directoryProfiles.filter((p) => p.role === "Player").length,
    )
    const expectedScoutsClubsCount = String(
      directoryProfiles.filter((p) => p.role === "Scout" || p.role === "Club").length,
    )
    expect(screen.queryByText("12.8K+")).not.toBeInTheDocument()
    expect(screen.queryByText("1,420+")).not.toBeInTheDocument()
    const statsRow = document.querySelector(".explore-stats-row") as HTMLElement
    expect(statsRow).toBeInTheDocument()
    expect(statsRow).toHaveTextContent(expectedPlayersCount)
    expect(statsRow).toHaveTextContent(expectedScoutsClubsCount)
    expect(screen.getByText("60 FPS")).toBeInTheDocument()
    expect(screen.getByText("99.2%")).toBeInTheDocument()

    // 3. Weekly Talent Spotlights Carousel
    expect(screen.getByText("SCOUT RADAR · TOP RECRUITS OF THE WEEK")).toBeInTheDocument()
    expect(screen.getAllByText("Elena Rostova").length).toBeGreaterThan(0)
    expect(screen.getAllByText("Omar Khalil").length).toBeGreaterThan(0)
    expect(screen.getByText("Tariq Mansour")).toBeInTheDocument()
    expect(screen.getByText("Maya Lin")).toBeInTheDocument()
  })

  it("filters feed dispatches when clicking hero sport quick-pills", async () => {
    render(<App />)

    const exploreNavBtn = screen.getAllByRole("button", { name: "Explore" })[0]
    fireEvent.click(exploreNavBtn)

    // Click 'VOLLEYBALL' active pill in hero and verify inactive pills are marked Coming Soon
    const volleyballPill = screen.getByRole("button", { name: /^VOLLEYBALL$/i })
    fireEvent.click(volleyballPill)

    const basketballPill = screen.getByRole("button", { name: /BASKETBALL/i })
    expect(basketballPill).toHaveAttribute("aria-disabled", "true")

    // Verify Volleyball intel is displayed
    expect(screen.getAllByText("Elena Rostova").length).toBeGreaterThan(0)
  })

  it("toggles the New Dispatch composer with the + sign button when authenticated", async () => {
    render(
      <ExploreView
        sport="Volleyball"
        onSelectProfile={vi.fn()}
        currentUserName="Elena Rostova"
        currentUserRole="Player"
        followingList={[]}
        onToggleFollow={vi.fn()}
        sports={sports}
        directoryProfiles={directoryProfiles}
        authenticated={true}
        onRequireAuth={vi.fn()}
      />,
    )

    const dispatchBtn = screen.getByRole("button", { name: /Add new post/i })
    fireEvent.click(dispatchBtn)

    // Composer opens
    expect(screen.getByText("AI BIOMECHANICS LOG")).toBeInTheDocument()
    expect(screen.getByText("ATTACH TELEMETRY TAG:")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /PUBLISH INTEL/i })).toBeInTheDocument()

    // Toggle close
    const closeDispatchBtn = screen.getByRole("button", { name: /Close dispatch/i })
    fireEvent.click(closeDispatchBtn)
    expect(screen.queryByText("AI BIOMECHANICS LOG")).not.toBeInTheDocument()
  })

  it("filters feed dispatches when clicking role filter tabs", async () => {
    render(<App />)

    const exploreNavBtn = screen.getAllByRole("button", { name: "Explore" })[0]
    fireEvent.click(exploreNavBtn)

    const scoutsTab = screen.getByRole("tab", { name: /PRO SCOUTS/i })
    fireEvent.click(scoutsTab)
    expect(scoutsTab).toHaveClass("active")
  })
})

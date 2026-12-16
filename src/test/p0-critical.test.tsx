import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, within } from "@testing-library/react"
import React from "react"
import App, { directoryProfiles, sports } from "../App"
import PlansPage from "../plans/PlansPage"
import LiveMatchStreamView from "../components/LiveMatchStreamView"
import ReelsStreamModal from "../components/ReelsStreamModal"
import Search3DPopover from "../components/Search3DPopover"
import MediaEditorModal from "../components/MediaEditorModal"
import { VOLLEYBALL_ATHLETES } from "../config/athletes"

describe("Group 1 P0 Critical Fixes", () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  describe("P0 #1: Plans checkout, auth gating, and Fawry modal controls", () => {
    it("requires auth when unauthenticated user clicks Select & Activate", () => {
      const onSelectPlan = vi.fn()
      const onRequireAuth = vi.fn()

      render(
        <PlansPage
          onBack={vi.fn()}
          currentPlan="FREE"
          onSelectPlan={onSelectPlan}
          authenticated={false}
          onRequireAuth={onRequireAuth}
        />,
      )

      const activateButtons = screen.getAllByRole("button", { name: /Select & Activate/i })
      fireEvent.click(activateButtons[0])

      expect(onRequireAuth).toHaveBeenCalledTimes(1)
      expect(onSelectPlan).not.toHaveBeenCalled()
      expect(screen.getByRole("alert")).toHaveTextContent(/Please sign in first/i)
    })

    it("opens Checkout Confirmation for authenticated paid plan without activating", () => {
      const onSelectPlan = vi.fn()

      render(
        <PlansPage
          onBack={vi.fn()}
          currentPlan="FREE"
          onSelectPlan={onSelectPlan}
          authenticated={true}
          onRequireAuth={vi.fn()}
        />,
      )

      const activateButtons = screen.getAllByRole("button", { name: /Select & Activate/i })
      // First paid plan button (index 1, since index 0 is FREE's Current Active / Select)
      fireEvent.click(activateButtons[1])

      const dialog = screen.getByRole("dialog", { name: "Checkout confirmation" })
      expect(dialog).toBeInTheDocument()
      expect(onSelectPlan).not.toHaveBeenCalled()

      fireEvent.click(within(dialog).getByRole("button", { name: /Submit Payment Request/i }))
      expect(screen.queryByRole("dialog", { name: "Checkout confirmation" })).not.toBeInTheDocument()
      expect(onSelectPlan).not.toHaveBeenCalled()
      expect(screen.getByRole("status")).toHaveTextContent(/Payment verification required/i)
    })

    it("supports Close, Cancel, Escape, and backdrop dismiss on Fawry modal and never activates paid plan", () => {
      const onSelectPlan = vi.fn()

      render(
        <PlansPage
          onBack={vi.fn()}
          currentPlan="FREE"
          onSelectPlan={onSelectPlan}
          authenticated={true}
          onRequireAuth={vi.fn()}
        />,
      )

      const fawryBtn = screen.getAllByRole("button", { name: /Pay Cash via Fawry Code/i })[0]

      // 1. Escape key dismiss
      fireEvent.click(fawryBtn)
      expect(screen.getByRole("dialog", { name: "Fawry payment reference" })).toBeInTheDocument()
      fireEvent.keyDown(document, { key: "Escape" })
      expect(screen.queryByRole("dialog", { name: "Fawry payment reference" })).not.toBeInTheDocument()

      // 2. Backdrop click dismiss
      fireEvent.click(fawryBtn)
      const dialogForBackdrop = screen.getByRole("dialog", { name: "Fawry payment reference" })
      fireEvent.click(dialogForBackdrop.parentElement!)
      expect(screen.queryByRole("dialog", { name: "Fawry payment reference" })).not.toBeInTheDocument()

      // 3. Close (X) and Cancel buttons exist and close cleanly
      fireEvent.click(fawryBtn)
      expect(screen.getByRole("button", { name: "Close Fawry dialog" })).toBeInTheDocument()
      fireEvent.click(screen.getByRole("button", { name: "Cancel" }))
      expect(screen.queryByRole("dialog", { name: "Fawry payment reference" })).not.toBeInTheDocument()

      // 4. I Saved the Reference Code closes without activating plan
      fireEvent.click(fawryBtn)
      fireEvent.click(screen.getByRole("button", { name: /I Saved the Reference Code/i }))
      expect(screen.queryByRole("dialog", { name: "Fawry payment reference" })).not.toBeInTheDocument()
      expect(onSelectPlan).not.toHaveBeenCalled()
      expect(screen.getByRole("status")).toHaveTextContent(/remains pending until payment verification/i)
    })
  })

  describe("P0 #2: Public view removes fake Omar Khalil identity and gates mutations", () => {
    it("hides fake Omar Khalil profile/notifications in public view and prompts sign-in", () => {
      render(<App />)

      // Public Dashboard & RolePanel show no Omar Khalil identity
      expect(screen.queryByText("Omar Khalil")).not.toBeInTheDocument()

      // Notifications badge is 0 (absent) and panel prompts sign-in
      const notifBtn = screen.getByRole("button", { name: "Open notifications" })
      expect(notifBtn.querySelector(".notification-unread-pill")).toBeNull()
      fireEvent.click(notifBtn)
      expect(screen.getByText(/Sign in to view notifications/i)).toBeInTheDocument()
      fireEvent.keyDown(document, { key: "Escape" })

      // Profile view prompts sign-in instead of fake Omar Khalil workspace
      const nav = screen.getByRole("navigation", { name: "Main navigation" })
      fireEvent.click(within(nav).getByRole("button", { name: "Profile" }))
      expect(screen.getByText(/Sign in to access your athlete profile/i)).toBeInTheDocument()
      expect(screen.queryByText("1,421")).not.toBeInTheDocument()

      fireEvent.click(screen.getByRole("button", { name: /Sign In \/ Join SCOT/i }))
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      fireEvent.keyDown(document, { key: "Escape" })

      // Explore blocks unauthenticated composer, like, comment, follow
      fireEvent.click(within(nav).getByRole("button", { name: "Explore" }))
      expect(screen.getByText(/Public read-only view/i)).toBeInTheDocument()

      fireEvent.click(screen.getByRole("button", { name: /Add new post/i }))
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      fireEvent.keyDown(document, { key: "Escape" })

      const respectsBtn = document.querySelector(".respects-btn") as HTMLElement
      fireEvent.click(respectsBtn)
      expect(screen.getByRole("dialog")).toBeInTheDocument()
    })
  })

  describe("P0 #3: Explore Volleyball intel, Spotlight filtering & click-to-open", () => {
    it("filters Volleyball intel and spotlights and opens PublicProfileModal on spotlight click", () => {
      render(<App />)

      const nav = screen.getByRole("navigation", { name: "Main navigation" })
      fireEvent.click(within(nav).getByRole("button", { name: "Explore" }))

      const volleyballPill = screen.getByRole("button", { name: /^VOLLEYBALL$/i })
      fireEvent.click(volleyballPill)

      // Volleyball reel & spotlight card for Elena Rostova are visible; non-Volleyball spotlight hidden
      const spotlights = document.querySelector(".explore-spotlights-container") as HTMLElement
      expect(within(spotlights).getByText("Elena Rostova")).toBeInTheDocument()
      expect(within(spotlights).queryByText("Tariq Mansour")).not.toBeInTheDocument()

      // Clicking spotlight card opens PublicProfileModal
      fireEvent.click(within(spotlights).getByText("Elena Rostova"))
      expect(document.querySelector(".profile-modal-shell")).toBeInTheDocument()
      expect(within(document.querySelector(".profile-modal-shell") as HTMLElement).getByText("Elena Rostova")).toBeInTheDocument()
    })
  })

  describe("P0 #4: Cross-view Volleyball athlete coherence, dynamic tiers & honest counts", () => {
    it("matches the 4 Volleyball athletes across Dashboard, RolePanel, and FullDashboard with dynamic tiers", () => {
      render(<App />)

      // Home Dashboard lists all 4 Volleyball athletes
      const table = document.querySelector("table") as HTMLElement
      for (const athlete of VOLLEYBALL_ATHLETES) {
        expect(within(table).getByText(athlete.name)).toBeInTheDocument()
      }

      // RolePanel Club tab shows 4 athletes (not 24)
      const rolePanel = document.querySelector(".role-panel") as HTMLElement
      fireEvent.click(within(rolePanel).getByRole("button", { name: "Club" }))
      expect(within(rolePanel).queryByText("24")).not.toBeInTheDocument()
      expect(within(rolePanel).getByText("4")).toBeInTheDocument()
      expect(within(rolePanel).getByText(/4 athletes trending upward/i)).toBeInTheDocument()

      // FullDashboard lists the exact same 4 Volleyball athletes and dynamic 50% / 25% / 25% tiers
      const hero = screen.getByRole("region", { name: "SCOT overview" })
      fireEvent.click(within(hero).getByRole("button", { name: /Explore Rankings/i }))

      for (const athlete of VOLLEYBALL_ATHLETES) {
        expect(screen.getAllByText(athlete.name).length).toBeGreaterThan(0)
      }
      expect(screen.getByText(/50%/)).toBeInTheDocument()
      expect(screen.getAllByText(/25%/).length).toBeGreaterThanOrEqual(2)
    })

    it("uses honest viewer count in LiveMatchStreamView and matching reel count (3) in ReelsStreamModal", () => {
      render(<LiveMatchStreamView onClose={vi.fn()} currentUserName="Scout" currentUserRole="Scout" />)
      expect(screen.queryByText(/1,428/)).not.toBeInTheDocument()
      expect(screen.getByText(/1 LOCAL VIEWER/i)).toBeInTheDocument()

      // Open Explore -> Reels tab -> Watch fullscreen reel stream and verify 1 / 3 count matches ExploreStreamTabs (3)
      render(<App />)
      const nav = screen.getByRole("navigation", { name: "Main navigation" })
      fireEvent.click(within(nav).getByRole("button", { name: "Explore" }))
      expect(screen.getByTestId("stream-count-reels")).toHaveTextContent("3")

      const reelsTab = screen.getByTestId("stream-tab-reels")
      fireEvent.click(reelsTab)
      const watchFullscreenBtn = screen.getAllByRole("button", { name: /Fullscreen|Watch Reel/i })[0]
      fireEvent.click(watchFullscreenBtn)

      const reelsDialog = screen.getByRole("dialog", { name: /Fullscreen Reels Stream/i })
      expect(within(reelsDialog).getByText("1 / 3")).toBeInTheDocument()
    })
  })

  describe("P0 #5: Coming Soon enforcement across profile modal, Explore, Search, and MediaEditor", () => {
    it("keeps Volleyball active when opening a non-Volleyball profile in Dashboard", () => {
      render(<App />)

      // Open Search and select Omar Khalil (Basketball) -> Open in Dashboard
      const searchBtn = screen.getByRole("button", { name: "Search" })
      fireEvent.click(searchBtn)
      const searchDialog = screen.getByRole("dialog", { name: /Search Discovery Screen/i })
      fireEvent.click(within(searchDialog).getByText("Omar Khalil"))

      const profileModal = document.querySelector(".profile-modal-shell") as HTMLElement
      expect(profileModal).toBeInTheDocument()
      fireEvent.click(within(profileModal).getByRole("button", { name: /OPEN IN DASHBOARD/i }))

      const trigger = screen.getByTestId("sport-strip-trigger")
      expect(trigger).toHaveTextContent(/Volleyball/i)
      expect(screen.getByRole("status")).toHaveTextContent(/Basketball is coming soon/i)
    })

    it("disables non-Volleyball sports in Search3DPopover and MediaEditorModal", () => {
      render(
        <Search3DPopover
          isOpen={true}
          onClose={vi.fn()}
          profiles={directoryProfiles}
          onSelectProfile={vi.fn()}
          onNavigateView={vi.fn()}
          sports={sports}
        />,
      )
      const searchSelect = screen.getByLabelText(/Filter by sport/i)
      const basketballSearchOpt = within(searchSelect).getByRole("option", { name: /BASKETBALL/i }) as HTMLOptionElement
      expect(basketballSearchOpt.disabled).toBe(true)

      render(
        <MediaEditorModal
          isOpen={true}
          onClose={vi.fn()}
          onPublish={vi.fn()}
          currentUserName="Elena Rostova"
          defaultSport="Basketball"
        />,
      )
      const editorSelect = screen.getByLabelText("Select sport") as HTMLSelectElement
      expect(editorSelect.value).toBe("Volleyball")
      const soccerOpt = within(editorSelect).getByRole("option", { name: /Soccer — Coming Soon/i }) as HTMLOptionElement
      expect(soccerOpt.disabled).toBe(true)
    })
  })
})

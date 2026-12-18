import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, within, waitFor } from "@testing-library/react"
import React from "react"

const { mockSupabase, createFakeSession } = vi.hoisted(() => {
  const createFakeSession = () => ({
    access_token: "fake-access-token",
    refresh_token: "fake-refresh-token",
    expires_in: 3600,
    token_type: "bearer",
    user: {
      id: "test-user-1",
      email: "athlete@scot.test",
      aud: "authenticated",
      role: "authenticated",
      user_metadata: {
        full_name: "Test Athlete",
        username: "test_athlete",
        role: "Player",
        sport: "Volleyball",
        country: "Egypt",
        city: "Cairo",
      },
      app_metadata: {},
      created_at: "2026-01-01T00:00:00Z",
    },
  })
  let currentSession: ReturnType<typeof createFakeSession> | null = null
  const client = {
    auth: {
      getSession: vi.fn(async () => ({ data: { session: currentSession }, error: null })),
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
      signOut: vi.fn(async () => {
        currentSession = null
        return { error: null }
      }),
    },
    from: vi.fn(() => {
      const chain: any = {
        select: vi.fn(() => chain),
        eq: vi.fn(() => chain),
        maybeSingle: vi.fn(async () => ({
          data: currentSession
            ? {
                id: currentSession.user.id,
                email: currentSession.user.email,
                full_name: "Test Athlete",
                role: "Player",
                sport: "Volleyball",
                country: "Egypt",
                city: "Cairo",
                preferences: {},
                created_at: "2026-01-01T00:00:00Z",
                updated_at: "2026-01-01T00:00:00Z",
              }
            : null,
          error: null,
        })),
        upsert: vi.fn(() => ({
          select: vi.fn(() => ({ single: vi.fn(async () => ({ data: null, error: null })) })),
          then: (cb: any) => Promise.resolve({ error: null }).then(cb),
        })),
      }
      return chain
    }),
    __setSession: (s: ReturnType<typeof createFakeSession> | null) => {
      currentSession = s
    },
  }
  return { mockSupabase: client, createFakeSession }
})

vi.mock("../supabase", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../supabase")>()
  return { ...actual, supabase: mockSupabase }
})

import App, { directoryProfiles, sports } from "../App"
import PlansPage from "../plans/PlansPage"
import InstagramProfilePage from "../components/InstagramProfilePage"
import LiveMatchStreamView from "../components/LiveMatchStreamView"
import ReelsStreamModal from "../components/ReelsStreamModal"
import Search3DPopover from "../components/Search3DPopover"
import MediaEditorModal from "../components/MediaEditorModal"
import { VOLLEYBALL_ATHLETES } from "../config/athletes"

describe("Group 1 P0 Critical Fixes", () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    mockSupabase.__setSession(null)
    window.history.replaceState(null, "", "/")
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

      fireEvent.click(fawryBtn)
      expect(screen.getByRole("dialog", { name: "Fawry payment reference" })).toBeInTheDocument()
      fireEvent.keyDown(document, { key: "Escape" })
      expect(screen.queryByRole("dialog", { name: "Fawry payment reference" })).not.toBeInTheDocument()

      fireEvent.click(fawryBtn)
      const dialogForBackdrop = screen.getByRole("dialog", { name: "Fawry payment reference" })
      fireEvent.click(dialogForBackdrop.parentElement!)
      expect(screen.queryByRole("dialog", { name: "Fawry payment reference" })).not.toBeInTheDocument()

      fireEvent.click(fawryBtn)
      expect(screen.getByRole("button", { name: "Close Fawry dialog" })).toBeInTheDocument()
      fireEvent.click(screen.getByRole("button", { name: "Cancel" }))
      expect(screen.queryByRole("dialog", { name: "Fawry payment reference" })).not.toBeInTheDocument()

      fireEvent.click(fawryBtn)
      fireEvent.click(screen.getByRole("button", { name: /I Saved the Reference Code/i }))
      expect(screen.queryByRole("dialog", { name: "Fawry payment reference" })).not.toBeInTheDocument()
      expect(onSelectPlan).not.toHaveBeenCalled()
      expect(screen.getByRole("status")).toHaveTextContent(/remains pending until payment verification/i)
    })
  })

  describe("P0 #2: Public view removes fake Omar Khalil identity and gates mutations", () => {
    it("hides fake Omar Khalil profile/notifications in public view and gates /profile behind sign-up", async () => {
      // Guest at / sees standalone Landing with no Omar Khalil
      const { unmount } = render(<App />)
      expect(screen.getByTestId("landing-page")).toBeInTheDocument()
      expect(screen.queryByText("Omar Khalil")).not.toBeInTheDocument()
      unmount()

      // Guest navigating to /profile is redirected to /signup (no fake Omar Khalil workspace or 1,421)
      window.history.replaceState(null, "", "/profile")
      const { unmount: unmountProfileGate } = render(<App />)
      await waitFor(() => {
        expect(window.location.pathname).toBe("/signup")
        expect(screen.getByTestId("auth-page")).toBeInTheDocument()
      })
      expect(screen.queryByText("Omar Khalil")).not.toBeInTheDocument()
      expect(screen.queryByText("1,421")).not.toBeInTheDocument()
      unmountProfileGate()

      // InstagramProfilePage unauthenticated gate calls onRequireAuth
      const onRequireAuth = vi.fn()
      const { unmount: unmountIG } = render(
        <InstagramProfilePage
          lang="en"
          sport="Volleyball"
          role="Player"
          authenticated={false}
          userName=""
          userEmail=""
          userPlan="FREE"
          country="Egypt"
          city="Cairo"
          mediaClips={[]}
          profileRecords={[]}
          followers={[]}
          following={[]}
          onRequireAuth={onRequireAuth}
          onOpenAnalyze={vi.fn()}
          onOpenPlans={vi.fn()}
          onOpenSettings={vi.fn()}
          onOpenPerformanceReport={vi.fn()}
          onUpdateUserName={vi.fn()}
        />,
      )
      expect(screen.getByText(/Sign in to access your athlete profile/i)).toBeInTheDocument()
      fireEvent.click(screen.getByRole("button", { name: /Sign In \/ Join SCOT/i }))
      expect(onRequireAuth).toHaveBeenCalledTimes(1)
      unmountIG()

      // Signed-in /dashboard has Analyze nav and no Explore
      mockSupabase.__setSession(createFakeSession())
      window.history.replaceState(null, "", "/dashboard")
      render(<App />)
      const nav = await screen.findByRole("navigation", { name: "Main navigation" })
      expect(within(nav).queryByRole("button", { name: "Explore" })).not.toBeInTheDocument()
      fireEvent.click(within(nav).getByRole("button", { name: "Analyze" }))
      expect(screen.getByRole("button", { name: /VIDEO ANALYSIS/i })).toBeInTheDocument()
    })
  })

  describe("P0 #3: Landing Plans preview and Analyze/Profile separation", () => {
    it("renders Landing Plans section on Landing and keeps sport strip off Analyze", async () => {
      // Guest at / has Landing Plans and sport strip
      const { unmount } = render(<App />)
      expect(screen.getByTestId("landing-plans-section")).toBeInTheDocument()
      expect(screen.getByTestId("sport-strip-trigger")).toBeInTheDocument()
      unmount()

      // Signed-in at /dashboard -> Analyze has no sport strip and shows Live Cam button
      mockSupabase.__setSession(createFakeSession())
      window.history.replaceState(null, "", "/dashboard")
      render(<App />)
      const nav = await screen.findByRole("navigation", { name: "Main navigation" })
      fireEvent.click(within(nav).getByRole("button", { name: "Analyze" }))
      expect(screen.queryByTestId("sport-strip-trigger")).not.toBeInTheDocument()
      expect(screen.getByRole("button", { name: /LIVE CAM & TOUCH ANALYSIS/i })).toBeInTheDocument()
    })
  })

  describe("P0 #4: Cross-view Volleyball athlete coherence, dynamic tiers & honest counts", () => {
    it("matches the 4 Volleyball athletes across Dashboard, RolePanel, and FullDashboard with dynamic tiers", async () => {
      mockSupabase.__setSession(createFakeSession())
      window.history.replaceState(null, "", "/dashboard")
      render(<App />)

      await screen.findByRole("navigation", { name: "Main navigation" })

      const table = document.querySelector("table") as HTMLElement
      for (const athlete of VOLLEYBALL_ATHLETES) {
        expect(within(table).getByText(athlete.name)).toBeInTheDocument()
      }

      const rolePanel = document.querySelector(".role-panel") as HTMLElement
      fireEvent.click(within(rolePanel).getByRole("button", { name: "Club" }))
      expect(within(rolePanel).queryByText("24")).not.toBeInTheDocument()
      expect(within(rolePanel).getByText("4")).toBeInTheDocument()
      expect(within(rolePanel).getByText(/4 athletes trending upward/i)).toBeInTheDocument()

      fireEvent.click(screen.getByRole("button", { name: /EXPLORE FULL RANKINGS & PROFILES/i }))

      for (const athlete of VOLLEYBALL_ATHLETES) {
        expect(screen.getAllByText(athlete.name).length).toBeGreaterThan(0)
      }
      expect(screen.getByText(/50%/)).toBeInTheDocument()
      expect(screen.getAllByText(/25%/).length).toBeGreaterThanOrEqual(2)
    })

    it("uses honest viewer count in LiveMatchStreamView and filters strictly to reels in ReelsStreamModal", () => {
      render(<LiveMatchStreamView onClose={vi.fn()} currentUserName="Scout" currentUserRole="Scout" />)
      expect(screen.queryByText(/1,428/)).not.toBeInTheDocument()
      expect(screen.getByText(/1 LOCAL VIEWER/i)).toBeInTheDocument()

      const samplePosts = [
        {
          id: "r1",
          authorName: "Elena Rostova",
          authorRole: "Player" as const,
          authorImage: "",
          sport: "Volleyball",
          timestamp: "1m ago",
          content: "Reel 1",
          mediaUrl: "https://example.com/1.jpg",
          likes: 10,
          commentsCount: 0,
          comments: [],
          isVerified: true,
          postType: "reel" as const,
          streamType: "reel" as const,
        },
        {
          id: "r2",
          authorName: "Mateo Alvarez",
          authorRole: "Player" as const,
          authorImage: "",
          sport: "Volleyball",
          timestamp: "2m ago",
          content: "Reel 2",
          mediaUrl: "https://example.com/2.jpg",
          likes: 8,
          commentsCount: 0,
          comments: [],
          isVerified: true,
          postType: "reel" as const,
          streamType: "reel" as const,
        },
        {
          id: "r3",
          authorName: "Karim Mansour",
          authorRole: "Player" as const,
          authorImage: "",
          sport: "Volleyball",
          timestamp: "3m ago",
          content: "Reel 3",
          mediaUrl: "https://example.com/3.jpg",
          likes: 5,
          commentsCount: 0,
          comments: [],
          isVerified: true,
          postType: "reel" as const,
          streamType: "reel" as const,
        },
        {
          id: "n1",
          authorName: "Academy News",
          authorRole: "Club" as const,
          authorImage: "",
          sport: "Volleyball",
          timestamp: "4m ago",
          content: "News bulletin with image",
          mediaUrl: "https://example.com/news.jpg",
          likes: 3,
          commentsCount: 0,
          comments: [],
          isVerified: true,
          postType: "news" as const,
          streamType: "news" as const,
        },
      ]

      render(
        <ReelsStreamModal
          isOpen={true}
          onClose={vi.fn()}
          posts={samplePosts}
          onToggleLike={vi.fn()}
          onToggleFollow={vi.fn()}
          onAddComment={vi.fn()}
          onShare={vi.fn()}
        />,
      )

      const reelsDialog = screen.getByRole("dialog", { name: /Fullscreen Reels Stream/i })
      expect(within(reelsDialog).getByText("1 / 3")).toBeInTheDocument()
    })
  })

  describe("P0 #5: Coming Soon enforcement across profile modal, Search, and MediaEditor", () => {
    it("keeps Volleyball active when opening a non-Volleyball profile in Dashboard", async () => {
      mockSupabase.__setSession(createFakeSession())
      window.history.replaceState(null, "", "/dashboard")
      render(<App />)

      const searchBtn = await screen.findByRole("button", { name: "Search" })
      fireEvent.click(searchBtn)
      const searchDialog = screen.getByRole("dialog", { name: /Search Discovery Screen/i })
      fireEvent.click(within(searchDialog).getByText("Omar Khalil"))

      const profileModal = document.querySelector(".profile-modal-shell") as HTMLElement
      expect(profileModal).toBeInTheDocument()
      fireEvent.click(within(profileModal).getByRole("button", { name: /OPEN IN DASHBOARD/i }))

      expect(screen.getByRole("status")).toHaveTextContent(/Basketball is coming soon/i)
      expect(screen.getByText(/VOLLEYBALL SIGNAL/i)).toBeInTheDocument()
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

import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, within } from "@testing-library/react"
import React from "react"
import fs from "node:fs"
import path from "node:path"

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

import App from "../App"
import InstagramProfilePage from "../components/InstagramProfilePage"
import AdminPortalPage from "../admin/AdminPortalPage"
import { ADMIN_ACCOUNTS } from "../admin/adminInfo"
import PlansPage from "../plans/PlansPage"
import { SCOT_PLANS } from "../config/plans"
import { STORAGE_KEYS } from "../services/storageKeys"

describe("Platform Upgrade Suite — Arabic/RTL, Analyze/Profile Split, Upgraded Admin & Explore Removal", () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    mockSupabase.__setSession(null)
    window.history.replaceState(null, "", "/")
    document.documentElement.lang = "en"
    document.documentElement.dir = "ltr"
  })

  it("1. Toggles full Arabic translation and RTL direction across Landing, nav, leaderboard, plans, and analyze", async () => {
    // Landing in Arabic
    const { unmount } = render(<App />)
    const landingLangBtn = screen.getByTestId("landing-lang-toggle")
    expect(landingLangBtn).toHaveTextContent("عربي")
    fireEvent.click(landingLangBtn)

    expect(document.documentElement.dir).toBe("rtl")
    expect(document.documentElement.lang).toBe("ar")
    expect(screen.getByText("كرة الطائرة نشطة")).toBeInTheDocument()
    expect(screen.getByText("الرياضات الأخرى قريباً")).toBeInTheDocument()

    const landingPlans = screen.getByTestId("landing-plans-section")
    expect(landingPlans).toHaveAttribute("dir", "rtl")
    expect(within(landingPlans).getByText("الاستكشاف المجاني")).toBeInTheDocument()
    unmount()

    // Signed-in Dashboard & Analyze in Arabic
    mockSupabase.__setSession(createFakeSession())
    window.history.replaceState(null, "", "/dashboard")
    render(<App />)

    const langBtn = await screen.findByTestId("lang-toggle-btn")
    expect(langBtn).toHaveTextContent("EN")

    const nav = screen.getByRole("navigation", { name: "Main navigation" })
    expect(within(nav).getByRole("button", { name: "لوحة التحكم" })).toBeInTheDocument()
    expect(within(nav).getByRole("button", { name: "التحليل" })).toBeInTheDocument()
    expect(within(nav).getByRole("button", { name: "الملف الشخصي" })).toBeInTheDocument()
    expect(within(nav).getByRole("button", { name: "الخطط" })).toBeInTheDocument()
    expect(screen.getByText(/متصدرو المدن والمحافظات/i)).toBeInTheDocument()

    fireEvent.click(within(nav).getByRole("button", { name: "التحليل" }))
    expect(screen.getByRole("button", { name: /تحليل الفيديو/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /الكاميرا المباشرة والمستشعر/i })).toBeInTheDocument()
  })

  it("2. Enforces RTL dropdown viewport containment in CSS and opens Account menu visibly in Arabic mode", async () => {
    const cssPath = path.resolve(process.cwd(), "src", "styles", "redesign.css")
    const cssText = fs.readFileSync(cssPath, "utf8")
    expect(cssText).toContain('[dir="rtl"] .account-dropdown-panel')
    expect(cssText).toContain("left: 0 !important;")
    expect(cssText).toContain("right: auto !important;")
    expect(cssText).toContain("max-width: calc(100vw - 24px);")

    mockSupabase.__setSession(createFakeSession())
    window.history.replaceState(null, "", "/dashboard")
    render(<App />)
    fireEvent.click(await screen.findByTestId("lang-toggle-btn"))
    expect(document.documentElement.dir).toBe("rtl")

    fireEvent.click(screen.getByRole("button", { name: "Account options" }))
    const menu = screen.getByRole("menu")
    expect(menu).toBeInTheDocument()
    expect(within(menu).getByRole("button", { name: /الدعم والملاحظات/i })).toBeInTheDocument()
  })

  it("3. Removes Support from top desktop nav and opens Support & Feedback from Account menu", async () => {
    mockSupabase.__setSession(createFakeSession())
    window.history.replaceState(null, "", "/dashboard")
    render(<App />)

    const nav = await screen.findByRole("navigation", { name: "Main navigation" })
    expect(within(nav).queryByRole("button", { name: /Support/i })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Account options" }))
    const menu = screen.getByRole("menu")
    fireEvent.click(within(menu).getByRole("button", { name: "Support & Feedback" }))

    expect(screen.getByLabelText("Support and feedback")).toBeInTheDocument()
    expect(window.location.pathname).toBe("/support")
  })

  it("4. Removes Wearable from top/mobile/account nav and mounts + Wearable drawer inside Live Cam", async () => {
    mockSupabase.__setSession(createFakeSession())
    window.history.replaceState(null, "", "/dashboard")
    render(<App />)

    const nav = await screen.findByRole("navigation", { name: "Main navigation" })
    expect(within(nav).queryByRole("button", { name: /Wearable/i })).not.toBeInTheDocument()

    const bottomNav = screen.getByLabelText("Mobile navigation bar")
    expect(within(bottomNav).queryByRole("button", { name: /Wearable/i })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Account options" }))
    const menu = screen.getByRole("menu")
    expect(within(menu).queryByRole("button", { name: /Wearable/i })).not.toBeInTheDocument()
    fireEvent.keyDown(document, { key: "Escape" })

    fireEvent.click(within(nav).getByRole("button", { name: "Analyze" }))
    fireEvent.click(screen.getByRole("button", { name: /LIVE CAM & TOUCH ANALYSIS/i }))

    const wearableBtn = screen.getByTestId("live-cam-wearable-btn")
    expect(wearableBtn).toBeInTheDocument()
    fireEvent.click(wearableBtn)

    expect((await screen.findAllByText(/SCOT MOTION SENSOR/i)).length).toBeGreaterThan(0)
  })

  it("5. Renders 4 distinct, non-repetitive Volleyball-first plans without football/FIFA boilerplate", () => {
    expect(SCOT_PLANS).toHaveLength(4)
    const serialized = JSON.stringify(SCOT_PLANS).toLowerCase()
    expect(serialized).not.toContain("free analyze")
    expect(serialized).not.toContain("football")
    expect(serialized).not.toContain("fifa")
    expect(serialized).not.toContain("pitch scanning")

    const taglines = new Set(SCOT_PLANS.map((p) => p.taglineEn))
    expect(taglines.size).toBe(4)

    render(<App />)
    const landingPlans = screen.getByTestId("landing-plans-section")
    expect(within(landingPlans).getByText("Free Explorer")).toBeInTheDocument()
    expect(within(landingPlans).getByText("Starter Coach")).toBeInTheDocument()
    expect(within(landingPlans).getByText("Pro Academy")).toBeInTheDocument()
    expect(within(landingPlans).getByText("Enterprise Club")).toBeInTheDocument()

    const { container } = render(<PlansPage onBack={vi.fn()} lang="en" authenticated={true} />)
    expect(container.textContent?.toLowerCase()).not.toContain("football")
    expect(container.textContent?.toLowerCase()).not.toContain("fifa")
  })

  it("6. Renders Scot sports strip ONLY on Landing and keeps Volleyball active on inactive click", async () => {
    // Visible on Landing /
    const { unmount } = render(<App />)
    const trigger = screen.getByTestId("sport-strip-trigger")
    expect(trigger).toBeInTheDocument()
    fireEvent.click(trigger)
    fireEvent.click(screen.getByTestId("sport-item-tennis"))
    expect(screen.getByRole("status")).toHaveTextContent(/Tennis is coming soon/i)
    expect(trigger).toHaveTextContent(/Volleyball/i)
    unmount()

    // Absent on signed-in Dashboard, Analyze, Profile, Plans, and FullDashboard
    mockSupabase.__setSession(createFakeSession())
    window.history.replaceState(null, "", "/dashboard")
    render(<App />)
    const nav = await screen.findByRole("navigation", { name: "Main navigation" })
    expect(screen.queryByTestId("sport-strip-trigger")).not.toBeInTheDocument()

    fireEvent.click(within(nav).getByRole("button", { name: "Analyze" }))
    expect(screen.queryByTestId("sport-strip-trigger")).not.toBeInTheDocument()

    fireEvent.click(within(nav).getByRole("button", { name: "Profile" }))
    expect(screen.queryByTestId("sport-strip-trigger")).not.toBeInTheDocument()

    fireEvent.click(within(nav).getByRole("button", { name: "Plans" }))
    expect(screen.queryByTestId("sport-strip-trigger")).not.toBeInTheDocument()

    fireEvent.click(within(nav).getByRole("button", { name: "Dashboard" }))
    fireEvent.click(screen.getByRole("button", { name: /EXPLORE FULL RANKINGS & PROFILES/i }))
    expect(screen.queryByTestId("sport-strip-trigger")).not.toBeInTheDocument()
  })

  it("7. Separates /analyze (AnalyzeView) from /profile (InstagramProfilePage guest gate & authenticated grid)", () => {
    const { rerender } = render(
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
        onRequireAuth={vi.fn()}
        onOpenAnalyze={vi.fn()}
        onOpenPlans={vi.fn()}
        onOpenSettings={vi.fn()}
        onOpenPerformanceReport={vi.fn()}
        onUpdateUserName={vi.fn()}
      />,
    )
    expect(screen.getByText(/Sign in to access your athlete profile/i)).toBeInTheDocument()
    expect(screen.queryByText("Omar Khalil")).not.toBeInTheDocument()

    rerender(
      <InstagramProfilePage
        lang="en"
        sport="Volleyball"
        role="Player"
        authenticated={true}
        userName="Nadia Hassan"
        userEmail="nadia@scottech.tech"
        userPlan="STARTER"
        country="Egypt"
        city="Cairo"
        mediaClips={[
          { id: "c1", title: "Block Timing Clip", sport: "Volleyball", score: 88, saved: true },
        ]}
        profileRecords={[
          { id: "r1", title: "Cairo Combine Audit", sport: "Volleyball", score: 88 },
        ]}
        followers={["Coach A"]}
        following={["Elena Rostova"]}
        onRequireAuth={vi.fn()}
        onOpenAnalyze={vi.fn()}
        onOpenPlans={vi.fn()}
        onOpenSettings={vi.fn()}
        onOpenPerformanceReport={vi.fn()}
        onUpdateUserName={vi.fn()}
      />,
    )

    expect(screen.getByText("@nadiahassan")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Edit Profile/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Analyze Video/i })).toBeInTheDocument()
    expect(screen.getByRole("region", { name: "Profile highlights" })).toBeInTheDocument()
    expect(screen.getByRole("tab", { name: "Posts & Clips" })).toBeInTheDocument()
    expect(screen.getByRole("tab", { name: "AI Reports" })).toBeInTheDocument()
    expect(screen.getByRole("tab", { name: "Saved" })).toBeInTheDocument()
    expect(screen.getByText("Block Timing Clip")).toBeInTheDocument()
  })

  it("8. Renders upgraded Admin Dashboard Overview KPIs, SVG charts, Website Controls, and Support Inbox", () => {
    localStorage.setItem(
      STORAGE_KEYS.SUPPORT_FEEDBACK,
      JSON.stringify([
        {
          id: "SCOT-9102",
          category: "Volleyball Analysis Feedback",
          subject: "Serve velocity calibration",
          message: "Tested serve speed tracking on outdoor court.",
          replyEmail: "coach@example.com",
          rating: 5,
          submittedBy: "Coach A",
          status: "Open",
          createdAt: "2026-12-18T12:00:00.000Z",
        },
      ]),
    )

    const { container } = render(
      <AdminPortalPage
        onExitAdmin={vi.fn()}
        currentTheme="Dark"
        onThemeChange={vi.fn()}
        adminAccount={ADMIN_ACCOUNTS[0]}
        lang="en"
        demoMode={true}
        onToggleDemoMode={vi.fn()}
      />,
    )

    expect(container.querySelector(".scot-admin-kpi-grid")).toBeInTheDocument()
    expect(container.querySelectorAll(".scot-admin-chart-card").length).toBeGreaterThanOrEqual(2)

    fireEvent.click(screen.getByRole("button", { name: /Website Controls/i }))
    expect(container.querySelectorAll(".scot-admin-control-row").length).toBeGreaterThanOrEqual(3)

    fireEvent.click(screen.getByRole("button", { name: /Support Inbox/i }))
    expect(container.querySelector(".scot-admin-ticket-card")).toBeInTheDocument()
    expect(screen.getByText("SCOT-9102")).toBeInTheDocument()
    expect(screen.getByText("Serve velocity calibration")).toBeInTheDocument()
  })

  it("9. Removes Scout Vault from header & mobile tabs and uses Globe icon on language toggle", async () => {
    mockSupabase.__setSession(createFakeSession())
    window.history.replaceState(null, "", "/dashboard")
    render(<App />)

    const langBtn = await screen.findByTestId("lang-toggle-btn")
    expect(screen.queryByRole("button", { name: /Scout Vault/i })).not.toBeInTheDocument()
    expect(document.querySelector(".scout-vault-anchor")).toBeNull()

    expect(langBtn).toHaveAttribute("data-icon", "globe")
    expect(langBtn.querySelector("svg")).not.toBeNull()
  })

  it("10. Removes ExploreView from source tree, nav, and renders 404 NotFound on /explore", async () => {
    const exploreFile = path.resolve(process.cwd(), "src", "features", "explore", "ExploreView.tsx")
    expect(fs.existsSync(exploreFile)).toBe(false)

    window.history.replaceState(null, "", "/explore")
    const { unmount } = render(<App />)
    expect(screen.getByLabelText("404 Page Not Found")).toBeInTheDocument()
    unmount()

    mockSupabase.__setSession(createFakeSession())
    window.history.replaceState(null, "", "/dashboard")
    render(<App />)
    const nav = await screen.findByRole("navigation", { name: "Main navigation" })
    expect(within(nav).queryByRole("button", { name: "Explore" })).not.toBeInTheDocument()
  })
})

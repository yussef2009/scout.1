import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, within, act, waitFor } from "@testing-library/react"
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
import { InteractiveTutorialTour } from "../components/InteractiveTutorial"
import { BoundingBoxOverlay } from "../components/BoundingBoxOverlay"
import PlansPage from "../plans/PlansPage"
import WearablePage from "../wearable/WearablePage"
import SupportFeedbackPage from "../components/SupportFeedbackPage"
import type { DetectedPlayer } from "../video-analysis"

describe("Group 2 P1 Major & P2 Polish Fixes", () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    mockSupabase.__setSession(null)
    window.history.replaceState(null, "", "/")
    document.documentElement.dir = "ltr"
    document.documentElement.lang = "en"
  })

  describe("Item 6: URL routing, popstate Back/Forward, deep links & branded 404", () => {
    it("updates URL on navigation and restores views on popstate Back/Forward", async () => {
      mockSupabase.__setSession(createFakeSession())
      window.history.replaceState(null, "", "/dashboard")
      render(<App />)

      const nav = await screen.findByRole("navigation", { name: "Main navigation" })
      fireEvent.click(within(nav).getByRole("button", { name: "Analyze" }))
      expect(window.location.pathname).toBe("/analyze")

      const footer = screen.getByRole("contentinfo", { name: "Site footer" })
      fireEvent.click(within(footer).getByRole("button", { name: "Plans" }))
      expect(window.location.pathname).toBe("/plans")

      fireEvent.click(within(footer).getByRole("button", { name: "Support & Feedback" }))
      expect(window.location.pathname).toBe("/support")

      act(() => {
        window.history.replaceState(null, "", "/analyze")
        window.dispatchEvent(new PopStateEvent("popstate"))
      })
      expect(screen.getByRole("button", { name: /VIDEO ANALYSIS/i })).toBeInTheDocument()
    })

    it("loads deep links directly and renders branded 404 on unknown paths and /explore", () => {
      window.history.replaceState(null, "", "/support")
      const { unmount } = render(<App />)
      expect(screen.getByLabelText("Support and feedback")).toBeInTheDocument()
      unmount()

      window.history.replaceState(null, "", "/explore")
      const { unmount: unmountExplore } = render(<App />)
      expect(screen.getByLabelText("404 Page Not Found")).toBeInTheDocument()
      unmountExplore()

      window.history.replaceState(null, "", "/unknown-page")
      render(<App />)
      const notFound = screen.getByLabelText("404 Page Not Found")
      expect(notFound).toBeInTheDocument()
      expect(within(notFound).getByText("/unknown-page")).toBeInTheDocument()

      fireEvent.click(within(notFound).getByRole("button", { name: "Back to Home" }))
      expect(window.location.pathname).toBe("/")
      expect(screen.getByRole("region", { name: "SCOT overview" })).toBeInTheDocument()
    })
  })

  describe("Item 8: Wearable simulator live data & disabled Connect styling", () => {
    it("immediately produces readings when simulator is toggled ON and styles disabled Connect button", () => {
      const { container } = render(<WearablePage theme="Dark" lang="en" />)

      const endpointInput = screen.getByPlaceholderText(/192\.168/i)
      fireEvent.change(endpointInput, { target: { value: "" } })
      const connectBtn = screen.getByRole("button", { name: /CONNECT DEVICE/i })
      expect(connectBtn).toBeDisabled()
      expect(connectBtn).toHaveClass("connect-btn-disabled")

      const simBtn = screen.getByRole("button", { name: /TEST SIMULATOR/i })
      fireEvent.click(simBtn)

      const packetsEl = container.querySelector(".telemetry-stats strong")
      expect(packetsEl).not.toBeNull()
      expect(Number(packetsEl!.textContent)).toBeGreaterThan(0)
    })
  })

  describe("Item 9: No nested buttons in InteractiveTutorial & typable header search", () => {
    it("renders InteractiveTutorialTour without nested button inside button", () => {
      const { container } = render(
        <InteractiveTutorialTour
          isOpen={true}
          role="Player"
          stepIndex={0}
          onNext={vi.fn()}
          onPrev={vi.fn()}
          onSkip={vi.fn()}
          onFinish={vi.fn()}
          onSelectStep={vi.fn()}
          onChangeRole={vi.fn()}
          onNavigateView={vi.fn()}
        />,
      )

      expect(container.querySelectorAll("button button").length).toBe(0)
    })

    it("allows typing directly in the header search input", async () => {
      mockSupabase.__setSession(createFakeSession())
      window.history.replaceState(null, "", "/dashboard")
      render(<App />)

      const openSearchBtn = await screen.findByRole("button", { name: "Search" })
      fireEvent.click(openSearchBtn)

      const searchInput = document.querySelector(".search-input") as HTMLInputElement
      expect(searchInput).not.toBeNull()
      fireEvent.change(searchInput, { target: { value: "Elena" } })
      expect(searchInput.value).toBe("Elena")
    })
  })

  describe("Item 11: Arabic target language toggle & RTL direction", () => {
    it("displays target language label ('عربي' in EN, 'EN' in AR) and toggles dir='rtl'", () => {
      render(<App />)

      const langBtn = screen.getByRole("button", { name: /عربي/i })
      expect(langBtn).toHaveTextContent("عربي")
      expect(document.documentElement.dir).toBe("ltr")

      fireEvent.click(langBtn)
      expect(document.documentElement.dir).toBe("rtl")
      expect(screen.getByRole("button", { name: /^EN$/i })).toBeInTheDocument()
    })
  })

  describe("Item 12: Trimmed Dashboard search, region filter & Clear Filters empty state", () => {
    it("trims whitespace in search, filters by Volleyball city region, and clears filters from empty state", async () => {
      mockSupabase.__setSession(createFakeSession())
      window.history.replaceState(null, "", "/dashboard")
      render(<App />)

      const searchInput = await screen.findByPlaceholderText("Name or team...")
      fireEvent.change(searchInput, { target: { value: "  Elena  " } })

      const table = document.querySelector("table") as HTMLElement
      expect(within(table).getByText("Elena Rostova")).toBeInTheDocument()
      expect(within(table).queryByText("Mateo Alvarez")).not.toBeInTheDocument()

      fireEvent.change(searchInput, { target: { value: "" } })
      const regionSelect = screen.getByLabelText(/REGION/i)
      fireEvent.change(regionSelect, { target: { value: "Milan" } })
      expect(within(table).getByText("Elena Rostova")).toBeInTheDocument()
      expect(within(table).queryByText("Mateo Alvarez")).not.toBeInTheDocument()

      fireEvent.change(searchInput, { target: { value: "zzznomatch" } })
      expect(screen.getByText("NO ATHLETES MATCH THIS SIGNAL.")).toBeInTheDocument()

      fireEvent.click(screen.getByRole("button", { name: "Clear Filters" }))
      expect(within(table).getByText("Elena Rostova")).toBeInTheDocument()
      expect(within(table).getByText("Mateo Alvarez")).toBeInTheDocument()
    })
  })

  describe("Item 13: Inline validation and focus on AuthPage and SupportFeedbackPage", () => {
    it("shows inline field error and focuses email input on Sign-Up Step 1 submit", async () => {
      render(<App />)

      fireEvent.click(screen.getByTestId("landing-analyze-btn"))
      await waitFor(() => {
        expect(window.location.pathname).toBe("/signup")
        expect(screen.getByTestId("auth-page")).toBeInTheDocument()
      })

      fireEvent.click(screen.getByRole("button", { name: /Continue/i }))

      const emailInput = screen.getByPlaceholderText("name@example.com")
      expect(emailInput).toHaveAttribute("aria-invalid", "true")
      expect(document.activeElement).toBe(emailInput)
      expect(screen.getByRole("alert")).toHaveTextContent(/Enter a valid email address/i)
    })

    it("shows inline field errors and focuses first invalid input on SupportFeedbackPage", () => {
      render(
        <SupportFeedbackPage
          lang="en"
          userName="Elena Rostova"
          userEmail=""
          isAdminLoggedIn={false}
          onBack={vi.fn()}
        />,
      )

      fireEvent.click(screen.getByRole("button", { name: /Submit Feedback/i }))

      const subjectInput = screen.getByLabelText("Subject")
      expect(subjectInput).toHaveAttribute("aria-invalid", "true")
      expect(document.activeElement).toBe(subjectInput)
      expect(screen.getByRole("alert")).toHaveTextContent(/Please enter a subject/i)
    })
  })

  describe("Item 14: BoundingBox percentage, Plans -20% annual USD & singular '1 athlete' grammar", () => {
    it("renders normalized confidence percentage in BoundingBoxOverlay", () => {
      const player: DetectedPlayer[] = [
        {
          id: "vb-p1",
          label: "Opposite #7",
          confidence: 0.98,
          bbox: [100, 150, 450, 650],
          teamColorHex: "#fbbf24",
          jerseyNumber: "7",
        },
      ]
      render(<BoundingBoxOverlay players={player} visible={true} />)
      expect(screen.getByText(/98% CONF/)).toBeInTheDocument()
      expect(screen.queryByText(/0\.98% CONF/)).not.toBeInTheDocument()
    })

    it("renders exact -20% annual USD pricing on PlansPage", () => {
      render(<PlansPage onBack={vi.fn()} lang="en" authenticated={true} />)
      fireEvent.click(screen.getByRole("button", { name: /USD \(Global\)/i }))
      fireEvent.click(screen.getByRole("button", { name: /Annual/i }))

      expect(screen.getByText("144")).toBeInTheDocument()
      expect(screen.getByText("470")).toBeInTheDocument()
      expect(screen.getByText("1,910")).toBeInTheDocument()
    })

    it("uses singular '1 athlete' grammar when filtering Dashboard to 1 athlete", async () => {
      mockSupabase.__setSession(createFakeSession())
      window.history.replaceState(null, "", "/dashboard")
      render(<App />)

      const regionSelect = await screen.findByLabelText(/REGION/i)
      fireEvent.change(regionSelect, { target: { value: "Milan" } })

      expect(screen.getByText(/Showing 1 of 4 ranked athlete$/i)).toBeInTheDocument()
      expect(screen.queryByText(/1 athletes/i)).not.toBeInTheDocument()
    })
  })

  describe("Item 15: vercel.json security headers & SPA rewrite", () => {
    it("defines CSP, X-Frame-Options, nosniff, HSTS, and SPA rewrite in vercel.json", () => {
      const vercelPath = path.resolve(process.cwd(), "vercel.json")
      expect(fs.existsSync(vercelPath)).toBe(true)

      const parsed = JSON.parse(fs.readFileSync(vercelPath, "utf8"))
      expect(Array.isArray(parsed.rewrites)).toBe(true)
      expect(parsed.rewrites.some((r: any) => r.destination === "/index.html")).toBe(true)

      const headerRule = parsed.headers?.find((h: any) => h.source === "/(.*)")
      expect(headerRule).toBeDefined()
      const headerMap = new Map<string, string>(
        headerRule.headers.map((h: { key: string; value: string }) => [h.key, h.value]),
      )
      expect(headerMap.get("X-Frame-Options")).toBe("DENY")
      expect(headerMap.get("X-Content-Type-Options")).toBe("nosniff")
      expect(headerMap.get("Strict-Transport-Security")).toContain("max-age=")
      expect(headerMap.get("Content-Security-Policy")).toContain("default-src 'self'")
    })
  })
})

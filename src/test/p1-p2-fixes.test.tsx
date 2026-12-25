import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, within, act } from "@testing-library/react"
import React from "react"
import fs from "node:fs"
import path from "node:path"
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
    window.history.replaceState(null, "", "/")
  })

  describe("Item 6: URL routing, popstate Back/Forward, deep links & branded 404", () => {
    it("updates URL on navigation and restores views on popstate Back/Forward", () => {
      render(<App />)

      const nav = screen.getByRole("navigation", { name: "Main navigation" })
      fireEvent.click(within(nav).getByRole("button", { name: "Explore" }))
      expect(window.location.pathname).toBe("/explore")

      const footer = screen.getByRole("contentinfo", { name: "Site footer" })
      fireEvent.click(within(footer).getByRole("button", { name: "Plans" }))
      expect(window.location.pathname).toBe("/plans")

      fireEvent.click(within(footer).getByRole("button", { name: "Support & Feedback" }))
      expect(window.location.pathname).toBe("/support")

      // Simulate browser Back to /explore
      act(() => {
        window.history.replaceState(null, "", "/explore")
        window.dispatchEvent(new PopStateEvent("popstate"))
      })
      expect(screen.getByText("EXPLORE ATHLETIC INTEL & SCOUT NETWORK")).toBeInTheDocument()
    }, 30000)

    it("loads deep links directly and renders branded 404 on unknown paths", () => {
      window.history.replaceState(null, "", "/support")
      const { unmount } = render(<App />)
      expect(screen.getByLabelText("Support and feedback")).toBeInTheDocument()
      unmount()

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

      // Clear endpoint so Wi-Fi Connect button enters disabled state
      const endpointInput = screen.getByPlaceholderText(/192\.168/i)
      fireEvent.change(endpointInput, { target: { value: "" } })
      const connectBtn = screen.getByRole("button", { name: /CONNECT DEVICE/i })
      expect(connectBtn).toBeDisabled()
      expect(connectBtn).toHaveClass("connect-btn-disabled")

      // Toggle simulator ON and verify reading packet count > 0 immediately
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

    it("allows typing directly in the header search input", () => {
      render(<App />)

      const openSearchBtn = screen.getByRole("button", { name: "Search" })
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
      const enBtn = screen.getByRole("button", { name: /Switch to English/i })
      expect(enBtn).toBeInTheDocument()
      expect(enBtn).toHaveTextContent("EN")
    })
  })

  describe("Item 12: Trimmed Dashboard search, region filter & Clear Filters empty state", () => {
    it("trims whitespace in search, filters by Volleyball city region, and clears filters from empty state", () => {
      render(<App />)

      const searchInput = screen.getByPlaceholderText("Name or team...")
      fireEvent.change(searchInput, { target: { value: "  Sofia  " } })

      const table = document.querySelector("table") as HTMLElement
      expect(within(table).getByText("Sofia Laurent")).toBeInTheDocument()
      expect(within(table).queryByText("Maya Torres")).not.toBeInTheDocument()

      // Clear search, test Mulhouse region filter
      fireEvent.change(searchInput, { target: { value: "" } })
      const regionSelect = screen.getByLabelText(/REGION/i)
      fireEvent.change(regionSelect, { target: { value: "Mulhouse" } })
      expect(within(table).getByText("Sofia Laurent")).toBeInTheDocument()
      expect(within(table).queryByText("Maya Torres")).not.toBeInTheDocument()

      // Combine impossible search to trigger empty state + Clear Filters button
      fireEvent.change(searchInput, { target: { value: "zzznomatch" } })
      expect(screen.getByText("NO ATHLETES MATCH THIS SIGNAL.")).toBeInTheDocument()

      fireEvent.click(screen.getByRole("button", { name: "Clear Filters" }))
      expect(within(table).getByText("Sofia Laurent")).toBeInTheDocument()
      expect(within(table).getByText("Maya Torres")).toBeInTheDocument()
    })
  })

  describe("Item 13: Inline validation and focus on AuthModal and SupportFeedbackPage", () => {
    it("shows inline field errors and focuses first invalid input on AuthModal submit", () => {
      render(<App />)

      const notifBtn = screen.getByRole("button", { name: "Open notifications" })
      fireEvent.click(notifBtn)
      fireEvent.click(screen.getByRole("button", { name: /Sign In \/ Join SCOT/i }))

      const dialog = screen.getByRole("dialog")
      const submitBtn = within(dialog).getByRole("button", {
        name: /VERIFY EMAIL & CREATE PLAYER PROFILE/i,
      })
      fireEvent.click(submitBtn)

      expect(within(dialog).getByText(/Enter your name or organization name/i)).toBeInTheDocument()
      expect(within(dialog).getByText(/Enter a valid email address/i)).toBeInTheDocument()
      expect(within(dialog).getByText(/Enter your password\./i)).toBeInTheDocument()

      const nameInput = within(dialog).getByPlaceholderText("Your full name")
      expect(document.activeElement).toBe(nameInput)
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

    it("renders exact 3-tier EGP monthly and yearly pricing on PlansPage", () => {
      render(<PlansPage onBack={vi.fn()} lang="en" authenticated={true} />)
      expect(screen.getByText("300")).toBeInTheDocument()
      expect(screen.getByText("1,800")).toBeInTheDocument()

      const billingToggle = screen.getByRole("group", { name: /Billing cycle/i })
      fireEvent.click(within(billingToggle).getByRole("button", { name: /Yearly/i }))
      expect(screen.getByText("250")).toBeInTheDocument()
      expect(screen.getByText("1,500")).toBeInTheDocument()
      expect(screen.getAllByText(/3,000 EGP/i).length).toBeGreaterThan(0)
      expect(screen.getAllByText(/18,000 EGP/i).length).toBeGreaterThan(0)
    })

    it("uses singular '1 athlete' grammar when filtering Dashboard to 1 athlete", () => {
      render(<App />)
      const regionSelect = screen.getByLabelText(/REGION/i)
      fireEvent.change(regionSelect, { target: { value: "Mulhouse" } })

      expect(screen.getByText(/Showing 1 of 8 ranked athlete$/i)).toBeInTheDocument()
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

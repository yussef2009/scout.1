import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import React from "react"
import App from "../App"

describe("Simplified SCOT Homepage, HomeHero & Pricing Navigation", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
    window.scrollTo = vi.fn()
    document.documentElement.dir = "ltr"
    document.documentElement.lang = "en"
  })

  it("renders simplified HomeHero by default and hides dense legacy dashboard controls", () => {
    render(<App />)

    expect(screen.getByText("Upload a volleyball clip.")).toBeInTheDocument()
    expect(screen.getByText("Get instant AI analysis.")).toBeInTheDocument()
    expect(screen.getByText("01")).toBeInTheDocument()
    expect(screen.getByText("02")).toBeInTheDocument()
    expect(screen.getByText("03")).toBeInTheDocument()

    const analyzeBtn = screen.getByTestId("hero-analyze-cta")
    expect(analyzeBtn).toHaveTextContent(/Analyze free/i)

    // Dense legacy benchmark tables are collapsed until requested
    expect(screen.queryByText("COMPETITION SCOPE")).not.toBeInTheDocument()
    expect(screen.queryByText("SMART METRICS")).not.toBeInTheDocument()
  })

  it("navigates to the video upload studio when clicking Analyze free", () => {
    render(<App />)

    fireEvent.click(screen.getByTestId("hero-analyze-cta"))

    expect(screen.getByText("VIDEO INPUT")).toBeInTheDocument()
    expect(screen.getByText("DROP PERFORMANCE FOOTAGE")).toBeInTheDocument()
  })

  it("toggles live benchmarks and scout rankings via progressive disclosure", () => {
    render(<App />)

    const toggleBtn = screen.getByTestId("toggle-live-benchmarks")
    expect(toggleBtn).toHaveAttribute("aria-expanded", "false")

    fireEvent.click(toggleBtn)
    expect(toggleBtn).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByText("COMPETITION SCOPE")).toBeInTheDocument()
    expect(screen.getByText("SMART METRICS")).toBeInTheDocument()

    fireEvent.click(toggleBtn)
    expect(toggleBtn).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryByText("COMPETITION SCOPE")).not.toBeInTheDocument()
    expect(screen.queryByText("SMART METRICS")).not.toBeInTheDocument()
  })

  it("opens PlansPage from top navigation Pricing button with '← Back to Home' and returns home", () => {
    render(<App />)

    const pricingNavBtn = screen.getByRole("button", { name: /^Pricing$/i })
    fireEvent.click(pricingNavBtn)

    expect(screen.getByText("Free Scout")).toBeInTheDocument()
    const backBtn = screen.getByRole("button", { name: /← Back to Home/i })
    expect(backBtn).toBeInTheDocument()

    fireEvent.click(backBtn)
    expect(screen.getByTestId("hero-analyze-cta")).toBeInTheDocument()
  })

  it("shows '← Back to Profile' and returns to Profile when opening Plans from Profile", () => {
    render(<App />)

    const profileNavBtn = screen.getAllByRole("button", { name: /^Profile$/i })[0]
    fireEvent.click(profileNavBtn)
    expect(screen.getByText("VIDEO INPUT")).toBeInTheDocument()

    const planBadgeBtn = screen.getByTitle("View Subscription Plans & Quotas")
    fireEvent.click(planBadgeBtn)

    const backToProfileBtn = screen.getByRole("button", { name: /← Back to Profile/i })
    expect(backToProfileBtn).toBeInTheDocument()

    fireEvent.click(backToProfileBtn)
    expect(screen.getByText("VIDEO INPUT")).toBeInTheDocument()
  })

  it("renders Arabic RTL HomeHero, Arabic Pricing nav, and Arabic back label on PlansPage", () => {
    render(<App />)

    const langToggle = screen.getByTitle("التبديل إلى العربية")
    fireEvent.click(langToggle)

    const heroSection = screen.getByRole("region", {
      name: /ارفع فيديو كرة طائرة/i,
    })
    expect(heroSection).toHaveAttribute("dir", "rtl")
    expect(screen.getByTestId("hero-analyze-cta")).toHaveTextContent("حلّل مجاناً")

    const arabicPricingBtn = screen.getByRole("button", { name: "الأسعار" })
    fireEvent.click(arabicPricingBtn)

    expect(screen.getByText("المستكشف المجاني")).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: /→ العودة للرئيسية/i }),
    ).toBeInTheDocument()
  })

  it("shows Pricing in mobile navigation tabs drawer and navigates to PlansPage", () => {
    render(<App />)

    const mobileMenuBtn = screen.getByRole("button", {
      name: /Open navigation tabs/i,
    })
    fireEvent.click(mobileMenuBtn)

    const dialog = screen.getByRole("dialog", { name: /Main navigation tabs/i })
    const mobilePricingBtn = Array.from(dialog.querySelectorAll("button")).find(
      (btn) => btn.textContent?.includes("Pricing"),
    )
    expect(mobilePricingBtn).toBeDefined()

    fireEvent.click(mobilePricingBtn!)
    expect(screen.getByText("Free Scout")).toBeInTheDocument()
  })
})

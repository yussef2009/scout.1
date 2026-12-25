import { describe, it, expect } from "vitest"
import { render, screen, fireEvent, within } from "@testing-library/react"
import React from "react"
import App from "../App"

describe("Design Task 1 — Landing Redesign, Footer, Header Gating & Escape Key", () => {
  it("renders SCOT — Design hero copy, CTAs, Sports strip, and How it works 3-step section", () => {
    render(<App />)

    const hero = screen.getByRole("region", { name: "SCOT overview" })
    expect(within(hero).getByText(/AI Volleyball Scouting Platform/i)).toBeInTheDocument()
    expect(within(hero).getByText(/See every player\. Understand/i)).toBeInTheDocument()
    expect(within(hero).getByText(/every rally\./i)).toBeInTheDocument()
    expect(within(hero).getByText(/8 sample athletes listed in Rankings/i)).toBeInTheDocument()

    const analyzeBtn = within(hero).getByRole("button", { name: /Analyze free/i })
    const rankingsBtn = within(hero).getByRole("button", { name: /See sample rankings/i })
    expect(analyzeBtn).toBeInTheDocument()
    expect(rankingsBtn).toBeInTheDocument()

    const sportsStrip = screen.getByRole("region", { name: "Sports on SCOT" })
    expect(within(sportsStrip).getByText("Volleyball")).toBeInTheDocument()
    expect(within(sportsStrip).getByText("Live now")).toBeInTheDocument()

    const howSection = screen.getByRole("region", { name: "How SCOT works" })
    expect(within(howSection).getByText(/How it works/i)).toBeInTheDocument()
    expect(within(howSection).getByText("01")).toBeInTheDocument()
    expect(within(howSection).getByText("02")).toBeInTheDocument()
    expect(within(howSection).getByText("03")).toBeInTheDocument()
    expect(within(howSection).getByText("Upload")).toBeInTheDocument()
    expect(within(howSection).getByText("Track")).toBeInTheDocument()
    expect(within(howSection).getByText("Decide")).toBeInTheDocument()

    // Clicking Analyze free navigates to Analyze workspace
    fireEvent.click(analyzeBtn)
    expect(screen.queryByRole("region", { name: "SCOT overview" })).not.toBeInTheDocument()
    expect(window.location.pathname).toBe("/analyze")
  })

  it("does not render the DEMO toggle button in the public header", () => {
    render(<App />)

    expect(screen.queryByLabelText("Toggle Demo Info")).not.toBeInTheDocument()
    expect(screen.queryByText(/DEMO:/i)).not.toBeInTheDocument()
  })

  it("renders the site footer with ownership info and working navigation buttons", () => {
    render(<App />)

    const footer = screen.getByRole("contentinfo", { name: "Site footer" })
    expect(within(footer).getByText(/Yussef Essam/i)).toBeInTheDocument()
    expect(within(footer).getByText(/© 2026 SCOT/i)).toBeInTheDocument()
    expect(within(footer).getAllByText(/scottech\.tech/i).length).toBeGreaterThanOrEqual(1)

    const exploreFooterBtn = within(footer).getByRole("button", { name: "Explore" })
    const plansFooterBtn = within(footer).getByRole("button", { name: "Plans" })
    expect(exploreFooterBtn).toBeInTheDocument()
    expect(plansFooterBtn).toBeInTheDocument()

    // Clicking Explore navigates away from Dashboard hero to Explore view
    fireEvent.click(exploreFooterBtn)
    expect(screen.queryByRole("region", { name: "SCOT overview" })).not.toBeInTheDocument()
    const nav = screen.getByRole("navigation", { name: "Main navigation" })
    expect(within(nav).getByRole("button", { name: "Explore" })).toHaveClass("active")

    // Clicking Plans navigates to Plans view
    fireEvent.click(plansFooterBtn)
    expect(within(nav).getByRole("button", { name: "Explore" })).not.toHaveClass("active")
  })

  it("closes Account dropdown, Notifications dropdown, and Auth modal on Escape key", () => {
    render(<App />)

    // 1. Account dropdown
    const accountBtn = screen.getByRole("button", { name: "Account options" })
    fireEvent.click(accountBtn)
    expect(screen.getByRole("menu")).toBeInTheDocument()

    fireEvent.keyDown(document, { key: "Escape" })
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()

    // 2. Notifications dropdown
    const notifBtn = screen.getByRole("button", { name: "Open notifications" })
    fireEvent.click(notifBtn)
    expect(screen.getByRole("region", { name: "Notifications panel" })).toBeInTheDocument()

    fireEvent.keyDown(document, { key: "Escape" })
    expect(screen.queryByRole("region", { name: "Notifications panel" })).not.toBeInTheDocument()

    // 3. Auth modal (opened from Notifications prompt for guests)
    fireEvent.click(notifBtn)
    fireEvent.click(screen.getByRole("button", { name: /Sign In \/ Join SCOT/i }))
    expect(screen.getByRole("dialog")).toBeInTheDocument()

    fireEvent.keyDown(document, { key: "Escape" })
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  }, 30000)
})

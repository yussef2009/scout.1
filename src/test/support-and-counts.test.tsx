import { describe, it, expect } from "vitest"
import { render, screen, fireEvent, within } from "@testing-library/react"
import React from "react"
import App from "../App"

describe("Design Tasks 3 & 4 — Support & Feedback + Honest Athlete Counts", () => {
  it("opens Support & Feedback from header Support button and footer Support & Feedback button", () => {
    render(<App />)

    // 1. Open from header Support nav button
    const nav = screen.getByRole("navigation", { name: "Main navigation" })
    fireEvent.click(within(nav).getByRole("button", { name: "Support" }))

    const supportMain = screen.getByLabelText("Support and feedback")
    expect(supportMain).toBeInTheDocument()
    expect(within(supportMain).getByText("How can we help?")).toBeInTheDocument()
    expect(within(supportMain).getAllByText(/Yussef Essam/i).length).toBeGreaterThanOrEqual(1)
    expect(within(supportMain).getAllByText(/scottech\.tech/i).length).toBeGreaterThanOrEqual(1)
    expect(within(supportMain).getByText("Which sports are active on SCOT?")).toBeInTheDocument()
    expect(
      within(supportMain).getByText(/Volleyball is active now for live biomechanical film analysis/i),
    ).toBeInTheDocument()

    // Return to Dashboard via Back button
    fireEvent.click(within(supportMain).getByRole("button", { name: /Back to Dashboard/i }))
    expect(screen.getByRole("region", { name: "SCOT overview" })).toBeInTheDocument()

    // 2. Open from footer Support & Feedback button
    const footer = screen.getByRole("contentinfo", { name: "Site footer" })
    fireEvent.click(within(footer).getByRole("button", { name: "Support & Feedback" }))
    expect(screen.getByLabelText("Support and feedback")).toBeInTheDocument()
  })

  it("validates Support & Feedback form and persists valid submission in Recent Submissions", () => {
    render(<App />)

    const nav = screen.getByRole("navigation", { name: "Main navigation" })
    fireEvent.click(within(nav).getByRole("button", { name: "Support" }))

    const subjectInput = screen.getByLabelText("Subject")
    const messageInput = screen.getByLabelText("Message")
    const submitBtn = screen.getByRole("button", { name: /Submit Feedback/i })

    // Empty subject triggers validation alert
    fireEvent.click(submitBtn)
    expect(screen.getByRole("alert")).toHaveTextContent(/Please enter a subject/i)

    // Short message (< 10 chars) triggers validation alert
    fireEvent.change(subjectInput, { target: { value: "Volleyball spike timing" } })
    fireEvent.change(messageInput, { target: { value: "Too short" } })
    fireEvent.click(submitBtn)
    expect(screen.getByRole("alert")).toHaveTextContent(/at least 10 characters/i)

    // Valid submission succeeds with SCOT-XXXX ticket ID and appears in Recent Submissions
    fireEvent.change(messageInput, {
      target: { value: "Approach jump height metrics matched our match video accurately." },
    })
    fireEvent.click(submitBtn)

    const statusBanner = screen.getByRole("status")
    expect(statusBanner).toHaveTextContent(/SCOT-\d{4}/)

    const recentSection = screen.getByRole("region", { name: "Recent submissions" })
    expect(within(recentSection).getByText("Volleyball spike timing")).toBeInTheDocument()
    expect(
      within(recentSection).getByText(
        "Approach jump height metrics matched our match video accurately.",
      ),
    ).toBeInTheDocument()
  })

  it("shows honest listed athlete counts and removes inflated counts across Dashboard, FullDashboard, and Explore", () => {
    render(<App />)

    // Dashboard: no 12,842 / 2,148; shows 4 listed athletes
    expect(screen.queryByText(/12,842/)).not.toBeInTheDocument()
    expect(screen.queryByText(/2,148/)).not.toBeInTheDocument()
    expect(screen.queryByText(/12\.8K\+/)).not.toBeInTheDocument()
    expect(screen.queryByText(/1,420\+/)).not.toBeInTheDocument()

    const hero = screen.getByRole("region", { name: "SCOT overview" })
    expect(within(hero).getByText("4")).toBeInTheDocument()
    expect(within(hero).getByText(/LISTED ATHLETES/i)).toBeInTheDocument()
    expect(screen.getByText(/Showing 4 of 4 ranked athletes/i)).toBeInTheDocument()

    // FullDashboard: 4 listed Volleyball athletes matching Home Dashboard, no 2,148
    fireEvent.click(within(hero).getByRole("button", { name: /Explore Rankings/i }))
    expect(screen.queryByText(/2,148/)).not.toBeInTheDocument()
    expect(screen.getByText(/LISTED VOLLEYBALL ATHLETES/i)).toBeInTheDocument()
    expect(
      screen.getByText(/Showing 4 of 4 filtered athletes \(4 total listed\)/i),
    ).toBeInTheDocument()

    // Explore: no 12.8K+ or 1,420+
    const nav = screen.getByRole("navigation", { name: "Main navigation" })
    fireEvent.click(within(nav).getByRole("button", { name: "Explore" }))
    expect(screen.queryByText("12.8K+")).not.toBeInTheDocument()
    expect(screen.queryByText("1,420+")).not.toBeInTheDocument()
  })
})

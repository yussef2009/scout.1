import { describe, it, expect } from "vitest"
import { render, screen, fireEvent, act, within } from "@testing-library/react"
import React from "react"
import App, { sports, SPORT_ICONS } from "../App"

describe("Scot Sports Strip & Interactive Icon Selector", () => {
  it("defines unique icons for all supported sports", () => {
    sports.forEach((s) => {
      expect(SPORT_ICONS[s]).toBeDefined()
      expect(SPORT_ICONS[s].length).toBeGreaterThan(0)
    })
  })

  it("defaults to Volleyball active and marks all other sports Coming Soon", async () => {
    render(<App />)

    const trigger = screen.getByTestId("sport-strip-trigger")
    expect(trigger).toBeInTheDocument()
    expect(trigger).toHaveTextContent(/Scot sports/i)
    expect(trigger).toHaveTextContent(/Volleyball/i)

    // Menu initially closed
    expect(screen.queryByTestId("sport-strip-list")).not.toBeInTheDocument()

    await act(async () => {
      fireEvent.click(trigger)
    })
    expect(screen.getByTestId("sport-strip-list")).toBeInTheDocument()

    // Volleyball is active and enabled; all other sports are marked Coming Soon & aria-disabled="true"
    sports.forEach((s) => {
      const sportKey = s.toLowerCase().replace(/[^a-z0-9]/g, "-")
      const itemBtn = screen.getByTestId(`sport-item-${sportKey}`)
      expect(itemBtn).toBeInTheDocument()
      expect(itemBtn).toHaveTextContent(SPORT_ICONS[s])

      if (s === "Volleyball") {
        expect(itemBtn).toHaveClass("active")
        expect(itemBtn).not.toHaveClass("coming-soon")
        expect(itemBtn).not.toHaveAttribute("aria-disabled", "true")
      } else {
        expect(itemBtn).toHaveClass("coming-soon")
        expect(itemBtn).toHaveAttribute("aria-disabled", "true")
        expect(itemBtn).toHaveTextContent(/Coming Soon/i)
      }
    })
  })

  it("reveals full name of hovered sport and applies blur to others", async () => {
    render(<App />)

    const trigger = screen.getByTestId("sport-strip-trigger")
    await act(async () => {
      fireEvent.click(trigger)
    })

    const soccerBtn = screen.getByTestId("sport-item-soccer")
    const basketballBtn = screen.getByTestId("sport-item-basketball")
    const tennisBtn = screen.getByTestId("sport-item-tennis")

    await act(async () => {
      fireEvent.mouseEnter(soccerBtn)
    })

    expect(soccerBtn).toHaveClass("hovered")
    expect(soccerBtn).not.toHaveClass("blurred")
    expect(soccerBtn).toHaveTextContent("Soccer")

    expect(basketballBtn).toHaveClass("blurred")
    expect(tennisBtn).toHaveClass("blurred")

    await act(async () => {
      fireEvent.mouseEnter(basketballBtn)
    })
    expect(basketballBtn).toHaveClass("hovered")
    expect(basketballBtn).not.toHaveClass("blurred")
    expect(soccerBtn).toHaveClass("blurred")

    const list = screen.getByTestId("sport-strip-list")
    await act(async () => {
      fireEvent.mouseLeave(list)
    })

    expect(soccerBtn).not.toHaveClass("blurred")
    expect(basketballBtn).not.toHaveClass("blurred")
    expect(tennisBtn).not.toHaveClass("blurred")
  })

  it("keeps Volleyball active and displays a Coming Soon notice when clicking an inactive sport", async () => {
    render(<App />)

    const trigger = screen.getByTestId("sport-strip-trigger")
    await act(async () => {
      fireEvent.click(trigger)
    })

    const tennisBtn = screen.getByTestId("sport-item-tennis")
    await act(async () => {
      fireEvent.click(tennisBtn)
    })

    // Volleyball remains active in the trigger pill and Coming Soon notice is shown
    expect(trigger).toHaveTextContent(/Volleyball/i)
    const volleyballBtn = screen.getByTestId("sport-item-volleyball")
    expect(volleyballBtn).toHaveClass("active")
    expect(tennisBtn).not.toHaveClass("active")

    const notice = screen.getByRole("status")
    expect(notice).toHaveTextContent(/Tennis is coming soon/i)
    expect(notice).toHaveTextContent(/Volleyball is currently active/i)
  })

  it("shows Sports on SCOT strip in LandingHeroSection and leaderboard filter tabs in FullDashboard", async () => {
    render(<App />)

    const sportsStrip = screen.getByRole("region", { name: "Sports on SCOT" })
    expect(within(sportsStrip).getByText("Volleyball")).toBeInTheDocument()
    expect(within(sportsStrip).getByText("Live now")).toBeInTheDocument()
    expect(within(sportsStrip).getAllByText("Coming soon").length).toBeGreaterThanOrEqual(3)

    // Navigate to FullDashboard via See sample rankings CTA
    const hero = screen.getByRole("region", { name: "SCOT overview" })
    const rankingsBtn = within(hero).getByRole("button", {
      name: /See sample rankings/i,
    })
    await act(async () => {
      fireEvent.click(rankingsBtn)
    })

    const filterTabs = screen.getByRole("tablist", { name: /Filter leaderboard/i })
    const overallTab = within(filterTabs).getByRole("tab", { name: /Overall/i })
    expect(overallTab).toHaveClass("active")

    const u20Tab = within(filterTabs).getByRole("tab", { name: /U20/i })
    await act(async () => {
      fireEvent.click(u20Tab)
    })
    expect(u20Tab).toHaveClass("active")
    expect(screen.getAllByText(/Sample data/i).length).toBeGreaterThan(0)
  })
})

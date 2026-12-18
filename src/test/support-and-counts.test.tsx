import { describe, it, expect, beforeEach, vi } from "vitest"
import { render, screen, fireEvent, within } from "@testing-library/react"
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
  let currentSession: ReturnType<typeof createFakeSession> | null = createFakeSession()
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

describe("Design Tasks 3 & 4 — Support & Feedback + Honest Athlete Counts", () => {
  beforeEach(() => {
    mockSupabase.__setSession(createFakeSession())
    window.history.replaceState(null, "", "/dashboard")
  })

  it("opens Support & Feedback from Account menu dropdown and footer Support & Feedback button", async () => {
    render(<App />)

    const nav = await screen.findByRole("navigation", { name: "Main navigation" })
    expect(within(nav).queryByRole("button", { name: "Support" })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Account options" }))
    const accountMenu = screen.getByRole("menu")
    fireEvent.click(within(accountMenu).getByRole("button", { name: "Support & Feedback" }))

    const supportMain = screen.getByLabelText("Support and feedback")
    expect(supportMain).toBeInTheDocument()
    expect(within(supportMain).getByText("How can we help?")).toBeInTheDocument()
    expect(within(supportMain).getAllByText(/Yussef Essam/i).length).toBeGreaterThanOrEqual(1)
    expect(within(supportMain).getAllByText(/scottech\.tech/i).length).toBeGreaterThanOrEqual(1)
    expect(within(supportMain).getByText("Which sports are active on SCOT?")).toBeInTheDocument()
    expect(
      within(supportMain).getByText(/Volleyball is active now for live biomechanical film analysis/i),
    ).toBeInTheDocument()

    fireEvent.click(within(supportMain).getByRole("button", { name: /Back to Dashboard/i }))
    expect(screen.getByText(/Welcome back, Test Athlete/i)).toBeInTheDocument()

    const footer = screen.getByRole("contentinfo", { name: "Site footer" })
    fireEvent.click(within(footer).getByRole("button", { name: "Support & Feedback" }))
    expect(screen.getByLabelText("Support and feedback")).toBeInTheDocument()
  })

  it("validates Support & Feedback form and persists valid submission in Recent Submissions", async () => {
    render(<App />)

    fireEvent.click(await screen.findByRole("button", { name: "Account options" }))
    fireEvent.click(within(screen.getByRole("menu")).getByRole("button", { name: "Support & Feedback" }))

    const subjectInput = screen.getByLabelText("Subject")
    const messageInput = screen.getByLabelText("Message")
    const submitBtn = screen.getByRole("button", { name: /Submit Feedback/i })

    fireEvent.click(submitBtn)
    expect(screen.getByRole("alert")).toHaveTextContent(/Please enter a subject/i)

    fireEvent.change(subjectInput, { target: { value: "Volleyball spike timing" } })
    fireEvent.change(messageInput, { target: { value: "Too short" } })
    fireEvent.click(submitBtn)
    expect(screen.getByRole("alert")).toHaveTextContent(/at least 10 characters/i)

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

  it("shows honest listed athlete counts and removes inflated counts across Landing, Dashboard, and FullDashboard", async () => {
    // Landing shows honest 4 listed athletes
    mockSupabase.__setSession(null)
    window.history.replaceState(null, "", "/")
    const { unmount } = render(<App />)
    const hero = screen.getByRole("region", { name: "SCOT overview" })
    expect(within(hero).getByText("4")).toBeInTheDocument()
    expect(within(hero).getByText(/LISTED ATHLETES/i)).toBeInTheDocument()
    unmount()

    // Signed-in Dashboard & FullDashboard
    mockSupabase.__setSession(createFakeSession())
    window.history.replaceState(null, "", "/dashboard")
    render(<App />)

    expect(await screen.findByText(/Showing 4 of 4 ranked athletes/i)).toBeInTheDocument()
    expect(screen.queryByText(/12,842/)).not.toBeInTheDocument()
    expect(screen.queryByText(/2,148/)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /EXPLORE FULL RANKINGS & PROFILES/i }))
    expect(screen.queryByText(/2,148/)).not.toBeInTheDocument()
    expect(screen.getByText(/LISTED VOLLEYBALL ATHLETES/i)).toBeInTheDocument()
    expect(
      screen.getByText(/Showing 4 of 4 filtered athletes \(4 total listed\)/i),
    ).toBeInTheDocument()

    const nav = screen.getByRole("navigation", { name: "Main navigation" })
    expect(within(nav).queryByRole("button", { name: "Explore" })).not.toBeInTheDocument()
  })
})

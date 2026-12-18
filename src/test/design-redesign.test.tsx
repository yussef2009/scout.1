import { describe, it, expect, beforeEach, vi } from "vitest"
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

import App from "../App"

describe("Design Task 1 — Standalone Landing Redesign, Footer, Header Gating & Escape Key", () => {
  beforeEach(() => {
    mockSupabase.__setSession(null)
    window.history.replaceState(null, "", "/")
  })

  it("renders standalone landing hero, How SCOT Works, and opens /signup when clicking Analyze", async () => {
    render(<App />)

    const hero = screen.getByRole("region", { name: "SCOT overview" })
    expect(within(hero).getByText("Athletes")).toBeInTheDocument()
    expect(within(hero).getByText("Coaches")).toBeInTheDocument()
    expect(within(hero).getByText("Clubs")).toBeInTheDocument()
    expect(within(hero).getByText("Scouts")).toBeInTheDocument()

    const analyzeBtn = within(hero).getByRole("button", { name: /Analyze your game/i })
    expect(analyzeBtn).toBeInTheDocument()
    expect(within(hero).getByRole("button", { name: /Sign in/i })).toBeInTheDocument()

    const howSection = screen.getByRole("region", { name: "How SCOT works" })
    expect(within(howSection).getByText(/HOW VERIFICATION & RANKING WORK/i)).toBeInTheDocument()
    expect(within(howSection).getByText("01")).toBeInTheDocument()
    expect(within(howSection).getByText("02")).toBeInTheDocument()
    expect(within(howSection).getByText("03")).toBeInTheDocument()
    expect(within(howSection).getByText("Capture Match Film")).toBeInTheDocument()
    expect(within(howSection).getByText("AI Biomechanical Scoring")).toBeInTheDocument()
    expect(within(howSection).getByText("Verified Rankings & Scouting")).toBeInTheDocument()

    // Clicking Analyze opens the full /signup page
    fireEvent.click(analyzeBtn)
    await waitFor(() => {
      expect(window.location.pathname).toBe("/signup")
      expect(screen.getByTestId("auth-page")).toBeInTheDocument()
    })
  })

  it("does not render the DEMO toggle button in the public header", () => {
    render(<App />)

    expect(screen.queryByLabelText("Toggle Demo Info")).not.toBeInTheDocument()
    expect(screen.queryByText(/DEMO:/i)).not.toBeInTheDocument()
  })

  it("renders the site footer with ownership info and working navigation buttons when signed in", async () => {
    mockSupabase.__setSession(createFakeSession())
    window.history.replaceState(null, "", "/dashboard")
    render(<App />)

    const footer = await screen.findByRole("contentinfo", { name: "Site footer" })
    expect(within(footer).getByText(/Yussef Essam/i)).toBeInTheDocument()
    expect(within(footer).getByText(/© 2026 SCOT/i)).toBeInTheDocument()
    expect(within(footer).getAllByText(/scottech\.tech/i).length).toBeGreaterThanOrEqual(1)

    const analyzeFooterBtn = within(footer).getByRole("button", { name: "Analyze" })
    const plansFooterBtn = within(footer).getByRole("button", { name: "Plans" })
    expect(analyzeFooterBtn).toBeInTheDocument()
    expect(plansFooterBtn).toBeInTheDocument()

    fireEvent.click(analyzeFooterBtn)
    const nav = screen.getByRole("navigation", { name: "Main navigation" })
    expect(within(nav).getByRole("button", { name: "Analyze" })).toHaveClass("active")

    fireEvent.click(plansFooterBtn)
    expect(within(nav).getByRole("button", { name: "Analyze" })).not.toHaveClass("active")
    expect(within(nav).getByRole("button", { name: "Plans" })).toHaveClass("active")
  })

  it("closes Account dropdown and Notifications dropdown on Escape key", async () => {
    mockSupabase.__setSession(createFakeSession())
    window.history.replaceState(null, "", "/dashboard")
    render(<App />)

    const accountBtn = await screen.findByRole("button", { name: "Account options" })
    fireEvent.click(accountBtn)
    expect(screen.getByRole("menu")).toBeInTheDocument()

    fireEvent.keyDown(document, { key: "Escape" })
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()

    const notifBtn = screen.getByRole("button", { name: "Open notifications" })
    fireEvent.click(notifBtn)
    expect(screen.getByRole("region", { name: "Notifications panel" })).toBeInTheDocument()

    fireEvent.keyDown(document, { key: "Escape" })
    expect(screen.queryByRole("region", { name: "Notifications panel" })).not.toBeInTheDocument()
  })
})

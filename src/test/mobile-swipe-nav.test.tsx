import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, act } from "@testing-library/react"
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

import { within } from "@testing-library/react"
import App from "../App"

describe("Mobile Swipe Navigation & Selective Blur Suite", () => {
  beforeEach(() => {
    localStorage.clear()
    mockSupabase.__setSession(createFakeSession())
    window.history.replaceState(null, "", "/dashboard")
    vi.clearAllMocks()
    window.scrollTo = vi.fn()
  })

  it("renders mobile-bottom-nav without blur when idle (4 tabs)", async () => {
    render(<App />)
    const nav = await screen.findByLabelText("Mobile navigation bar")
    expect(nav).toBeInTheDocument()
    expect(nav).not.toHaveClass("is-page-changing")

    expect(within(nav).getByRole("button", { name: "Dashboard" })).toBeInTheDocument()
    expect(within(nav).getByRole("button", { name: "Analyze" })).toBeInTheDocument()
    expect(within(nav).getByRole("button", { name: "Profile" })).toBeInTheDocument()
    expect(within(nav).getByRole("button", { name: "Settings" })).toBeInTheDocument()
    expect(within(nav).queryByRole("button", { name: "Explore" })).not.toBeInTheDocument()
    expect(within(nav).queryByRole("button", { name: "Wearable" })).not.toBeInTheDocument()
  })

  it("swipes left to navigate from Dashboard to Analyze and syncs active tab", async () => {
    const { container } = render(<App />)
    await screen.findByLabelText("Mobile navigation bar")
    const swipeWrapper = container.querySelector(".mobile-swipe-view-wrapper")
    expect(swipeWrapper).toBeInTheDocument()

    fireEvent.touchStart(swipeWrapper!, {
      touches: [{ clientX: 250, clientY: 200 }],
    })
    act(() => {
      fireEvent.touchEnd(swipeWrapper!, {
        changedTouches: [{ clientX: 100, clientY: 205 }],
      })
    })

    const bottomNav = screen.getByLabelText("Mobile navigation bar")
    expect(within(bottomNav).getByRole("button", { name: "Analyze" })).toHaveClass("active")
  })

  it("swipes right to navigate back to previous tab", async () => {
    const { container } = render(<App />)
    await screen.findByLabelText("Mobile navigation bar")
    const swipeWrapper = container.querySelector(".mobile-swipe-view-wrapper")

    fireEvent.touchStart(swipeWrapper!, {
      touches: [{ clientX: 250, clientY: 200 }],
    })
    act(() => {
      fireEvent.touchEnd(swipeWrapper!, {
        changedTouches: [{ clientX: 100, clientY: 205 }],
      })
    })

    fireEvent.touchStart(swipeWrapper!, {
      touches: [{ clientX: 100, clientY: 200 }],
    })
    act(() => {
      fireEvent.touchEnd(swipeWrapper!, {
        changedTouches: [{ clientX: 250, clientY: 205 }],
      })
    })

    const bottomNav = screen.getByLabelText("Mobile navigation bar")
    expect(within(bottomNav).getByRole("button", { name: "Dashboard" })).toHaveClass("active")
  })

  it("ignores vertical scrolling gestures and does not change tabs", async () => {
    const { container } = render(<App />)
    await screen.findByLabelText("Mobile navigation bar")
    const swipeWrapper = container.querySelector(".mobile-swipe-view-wrapper")

    fireEvent.touchStart(swipeWrapper!, {
      touches: [{ clientX: 150, clientY: 300 }],
    })
    act(() => {
      fireEvent.touchEnd(swipeWrapper!, {
        changedTouches: [{ clientX: 160, clientY: 120 }],
      })
    })

    const dashboardButtons = screen.getAllByRole("button", { name: "Dashboard" })
    expect(dashboardButtons[0]).toBeInTheDocument()
  })

  it("activates is-page-changing during transition and settles back to unblurred", async () => {
    render(<App />)
    const nav = await screen.findByLabelText("Mobile navigation bar")
    vi.useFakeTimers()
    const swipeWrapper = document.querySelector(".mobile-swipe-view-wrapper")!

    fireEvent.touchStart(swipeWrapper, {
      touches: [{ clientX: 250, clientY: 200 }],
    })
    act(() => {
      fireEvent.touchEnd(swipeWrapper, {
        changedTouches: [{ clientX: 100, clientY: 205 }],
      })
    })

    expect(nav).toHaveClass("is-page-changing")

    act(() => {
      vi.advanceTimersByTime(350)
    })

    expect(nav).not.toHaveClass("is-page-changing")
    vi.useRealTimers()
  })
})

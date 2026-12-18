import { describe, it, expect, beforeEach, vi } from "vitest"
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react"
import fs from "node:fs"
import path from "node:path"
import { STORAGE_KEYS } from "../services/storageKeys"
import InstagramProfilePage from "../components/InstagramProfilePage"

const { mockSupabase, createFakeSession } = vi.hoisted(() => {
  const createFakeSession = (opts: {
    id?: string
    email?: string
    full_name?: string
    username?: string
    role?: string
    sport?: string
  } = {}) => ({
    access_token: "fake-access-token",
    refresh_token: "fake-refresh-token",
    expires_in: 3600,
    token_type: "bearer",
    user: {
      id: opts.id ?? "test-user-1",
      email: opts.email ?? "player@scot.test",
      aud: "authenticated",
      role: "authenticated",
      user_metadata: {
        full_name: opts.full_name ?? "Yussef Player",
        username: opts.username ?? "yussef_vb",
        role: opts.role ?? "Player",
        sport: opts.sport ?? "Volleyball",
        country: "Egypt",
        city: "Cairo",
      },
      app_metadata: {},
      created_at: "2026-01-01T00:00:00Z",
    },
  })

  let currentSession: ReturnType<typeof createFakeSession> | null = null
  let profileRow: Record<string, any> | null = null

  const syncProfile = (s: ReturnType<typeof createFakeSession> | null) => {
    currentSession = s
    profileRow = s
      ? {
          id: s.user.id,
          email: s.user.email,
          full_name: s.user.user_metadata.full_name,
          role: s.user.user_metadata.role,
          sport: s.user.user_metadata.sport,
          country: "Egypt",
          city: "Cairo",
          preferences: {},
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
        }
      : null
  }

  let returnSessionOnSignUp = true

  const client = {
    auth: {
      getSession: vi.fn(async () => ({
        data: { session: currentSession },
        error: null,
      })),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
      signUp: vi.fn(async (args: { email: string; options?: { data?: Record<string, any> } }) => {
        const meta = args.options?.data ?? {}
        const s = createFakeSession({
          email: args.email,
          full_name: meta.full_name ?? "New Player",
          username: meta.username ?? "new_player",
          role: meta.role ?? "Player",
          sport: meta.sport ?? "Volleyball",
        })
        if (returnSessionOnSignUp) {
          syncProfile(s)
          return { data: { user: s.user, session: s }, error: null }
        }
        return { data: { user: s.user, session: null }, error: null }
      }),
      signInWithPassword: vi.fn(async (args: { email: string }) => {
        const s = createFakeSession({ email: args.email })
        syncProfile(s)
        return { data: { user: s.user, session: s }, error: null }
      }),
      signInWithOAuth: vi.fn(async () => ({ data: {}, error: null })),
      signOut: vi.fn(async () => {
        syncProfile(null)
        return { error: null }
      }),
    },
    from: vi.fn(() => {
      const chain: any = {
        select: vi.fn(() => chain),
        eq: vi.fn(() => chain),
        order: vi.fn(() => chain),
        limit: vi.fn(() => chain),
        maybeSingle: vi.fn(async () => ({ data: profileRow, error: null })),
        single: vi.fn(async () => ({ data: profileRow, error: null })),
        upsert: vi.fn((payload: Record<string, any>) => {
          profileRow = { ...(profileRow ?? {}), ...payload }
          return {
            select: vi.fn(() => ({
              single: vi.fn(async () => ({ data: profileRow, error: null })),
            })),
            then: (onFulfilled: any, onRejected?: any) =>
              Promise.resolve({ data: profileRow, error: null }).then(
                onFulfilled,
                onRejected,
              ),
          }
        }),
        insert: vi.fn(async () => ({ error: null })),
        update: vi.fn(() => chain),
      }
      return chain
    }),
    __setSession: syncProfile,
    __setReturnSessionOnSignUp: (v: boolean) => {
      returnSessionOnSignUp = v
    },
  }

  return { mockSupabase: client, createFakeSession }
})

vi.mock("../supabase", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../supabase")>()
  return {
    ...actual,
    supabase: mockSupabase,
  }
})

import App from "../App"

describe("SCOT Standalone Landing, 4-Step Sign-Up, Auth Cache & Typography", () => {
  beforeEach(() => {
    mockSupabase.__setSession(null)
    mockSupabase.__setReturnSessionOnSignUp(true)
    vi.clearAllMocks()
    window.history.replaceState(null, "", "/")
  })

  it("renders standalone landing page at / with no main topbar or mobile bottom nav", async () => {
    render(<App />)
    expect(screen.getByTestId("landing-page")).toBeInTheDocument()
    expect(document.querySelector(".topbar")).toBeNull()
    expect(document.querySelector(".mobile-bottom-nav")).toBeNull()
  })

  it("navigates to /signup Step 1 of 4 when clicking Analyze on the landing page", async () => {
    render(<App />)
    fireEvent.click(screen.getByTestId("landing-analyze-btn"))
    await waitFor(() => {
      expect(window.location.pathname).toBe("/signup")
      expect(screen.getByTestId("auth-page")).toBeInTheDocument()
      expect(screen.getByTestId("signup-step-indicator")).toHaveTextContent(
        "Step 1 of 4",
      )
    })
  })

  it("validates every step of the 4-step sign-up wizard and keeps Remember me checked", async () => {
    window.history.replaceState(null, "", "/signup")
    render(<App />)

    // Step 1: Email validation
    expect(screen.getByTestId("signup-step-email")).toBeInTheDocument()
    fireEvent.change(screen.getByPlaceholderText("name@example.com"), {
      target: { value: "not-an-email" },
    })
    fireEvent.click(screen.getByRole("button", { name: /continue/i }))
    expect(screen.getByRole("alert")).toHaveTextContent(/valid email/i)

    fireEvent.change(screen.getByPlaceholderText("name@example.com"), {
      target: { value: "player@scot.test" },
    })
    fireEvent.click(screen.getByRole("button", { name: /continue/i }))

    // Step 2: Username validation
    expect(screen.getByTestId("signup-step-username")).toBeInTheDocument()
    expect(screen.getByTestId("signup-step-indicator")).toHaveTextContent(
      "Step 2 of 4",
    )
    fireEvent.change(screen.getByPlaceholderText("volley_player"), {
      target: { value: "bad name!" },
    })
    fireEvent.click(screen.getByRole("button", { name: /continue/i }))
    expect(screen.getByRole("alert")).toHaveTextContent(/3-20 characters/i)

    fireEvent.change(screen.getByPlaceholderText("volley_player"), {
      target: { value: "yussef_vb" },
    })
    fireEvent.click(screen.getByRole("button", { name: /continue/i }))

    // Step 3: Player info validation
    expect(screen.getByTestId("signup-step-player")).toBeInTheDocument()
    expect(screen.getByTestId("signup-step-indicator")).toHaveTextContent(
      "Step 3 of 4",
    )
    fireEvent.click(screen.getByRole("button", { name: /continue/i }))
    expect(screen.getByRole("alert")).toHaveTextContent(/full name/i)

    fireEvent.change(screen.getByPlaceholderText("Your full name"), {
      target: { value: "Yussef Player" },
    })
    fireEvent.click(screen.getByRole("button", { name: /continue/i }))

    // Step 4: Password validation + remember me checked
    expect(screen.getByTestId("signup-step-password")).toBeInTheDocument()
    expect(screen.getByTestId("signup-step-indicator")).toHaveTextContent(
      "Step 4 of 4",
    )
    expect(screen.getByTestId("remember-me")).toBeChecked()

    fireEvent.change(screen.getByPlaceholderText(/At least 8 characters/i), {
      target: { value: "short" },
    })
    fireEvent.click(screen.getByRole("button", { name: /create account/i }))
    expect(screen.getByRole("alert")).toHaveTextContent(/at least 8 characters/i)

    fireEvent.change(screen.getByPlaceholderText(/At least 8 characters/i), {
      target: { value: "StrongPass123!" },
    })
    fireEvent.change(screen.getByPlaceholderText(/Re-enter password/i), {
      target: { value: "Mismatch123!" },
    })
    fireEvent.click(screen.getByRole("button", { name: /create account/i }))
    expect(screen.getByRole("alert")).toHaveTextContent(/do not match/i)
  })

  it("finishes sign-up into /dashboard with main topbar when session is returned", async () => {
    window.history.replaceState(null, "", "/signup")
    render(<App />)

    fireEvent.change(screen.getByPlaceholderText("name@example.com"), {
      target: { value: "player@scot.test" },
    })
    fireEvent.click(screen.getByRole("button", { name: /continue/i }))

    fireEvent.change(screen.getByPlaceholderText("volley_player"), {
      target: { value: "yussef_vb" },
    })
    fireEvent.click(screen.getByRole("button", { name: /continue/i }))

    fireEvent.change(screen.getByPlaceholderText("Your full name"), {
      target: { value: "Yussef Player" },
    })
    fireEvent.click(screen.getByRole("button", { name: /continue/i }))

    fireEvent.change(screen.getByPlaceholderText(/At least 8 characters/i), {
      target: { value: "StrongPass123!" },
    })
    fireEvent.change(screen.getByPlaceholderText(/Re-enter password/i), {
      target: { value: "StrongPass123!" },
    })
    fireEvent.click(screen.getByRole("button", { name: /create account/i }))

    await waitFor(() => {
      expect(mockSupabase.auth.signUp).toHaveBeenCalledTimes(1)
      expect(window.location.pathname).toBe("/dashboard")
      expect(document.querySelector(".topbar")).not.toBeNull()
    })
  })

  it("shows check-email screen when signUp returns no session", async () => {
    mockSupabase.__setReturnSessionOnSignUp(false)
    window.history.replaceState(null, "", "/signup")
    render(<App />)

    fireEvent.change(screen.getByPlaceholderText("name@example.com"), {
      target: { value: "confirm@scot.test" },
    })
    fireEvent.click(screen.getByRole("button", { name: /continue/i }))
    fireEvent.change(screen.getByPlaceholderText("volley_player"), {
      target: { value: "confirm_user" },
    })
    fireEvent.click(screen.getByRole("button", { name: /continue/i }))
    fireEvent.change(screen.getByPlaceholderText("Your full name"), {
      target: { value: "Confirm Player" },
    })
    fireEvent.click(screen.getByRole("button", { name: /continue/i }))
    fireEvent.change(screen.getByPlaceholderText(/At least 8 characters/i), {
      target: { value: "StrongPass123!" },
    })
    fireEvent.change(screen.getByPlaceholderText(/Re-enter password/i), {
      target: { value: "StrongPass123!" },
    })
    fireEvent.click(screen.getByRole("button", { name: /create account/i }))

    await waitFor(() => {
      expect(screen.getByTestId("signup-check-email")).toBeInTheDocument()
    })
  })

  it("redirects guest from /profile to /signup, or /signin when LAST_EMAIL is saved", async () => {
    window.history.replaceState(null, "", "/profile")
    const { unmount } = render(<App />)
    await waitFor(() => {
      expect(window.location.pathname).toBe("/signup")
    })
    unmount()

    localStorage.setItem(STORAGE_KEYS.LAST_EMAIL, "returning@scot.test")
    window.history.replaceState(null, "", "/profile")
    render(<App />)
    await waitFor(() => {
      expect(window.location.pathname).toBe("/signin")
    })
  })

  it("caches safe user snapshot on sign-in with Remember me and auto-enters /dashboard on revisit", async () => {
    window.history.replaceState(null, "", "/signin")
    const { unmount } = render(<App />)

    fireEvent.change(screen.getByPlaceholderText("name@example.com"), {
      target: { value: "player@scot.test" },
    })
    fireEvent.change(screen.getByPlaceholderText("Your password"), {
      target: { value: "SecretPass123!" },
    })
    fireEvent.click(screen.getByRole("button", { name: /^sign in$/i }))

    await waitFor(() => {
      expect(window.location.pathname).toBe("/dashboard")
      const raw = localStorage.getItem(STORAGE_KEYS.AUTH_CACHE)
      expect(raw).toBeTruthy()
      expect(raw).not.toContain("password")
      expect(raw).not.toContain("SecretPass123")
      expect(raw).not.toContain("access_token")
    })
    unmount()

    // Revisit root / with remembered session
    window.history.replaceState(null, "", "/")
    render(<App />)
    await waitFor(() => {
      expect(window.location.pathname).toBe("/dashboard")
      expect(document.querySelector(".topbar")).not.toBeNull()
    })
  })

  it("calls signOut on boot and shows Landing when REMEMBER_ME is false without session marker", async () => {
    mockSupabase.__setSession(createFakeSession())
    localStorage.setItem(STORAGE_KEYS.REMEMBER_ME, "false")
    sessionStorage.removeItem(STORAGE_KEYS.SESSION_MARKER)

    render(<App />)
    await waitFor(() => {
      expect(mockSupabase.auth.signOut).toHaveBeenCalledWith({ scope: "local" })
      expect(screen.getByTestId("landing-page")).toBeInTheDocument()
    })
  })

  it("signs in admin on /signin with configured credentials", async () => {
    window.history.replaceState(null, "", "/signin")
    render(<App />)

    fireEvent.change(screen.getByPlaceholderText("name@example.com"), {
      target: { value: "admin@scot.ai" },
    })
    fireEvent.change(screen.getByPlaceholderText("Your password"), {
      target: { value: "admin" },
    })
    fireEvent.click(screen.getByRole("button", { name: /^sign in$/i }))

    await waitFor(() => {
      expect(window.location.pathname).toBe("/admin")
    })
  })

  it("configures readable Inter font family without Space Grotesk", () => {
    const rootDir = path.resolve(process.cwd())
    const typography = fs.readFileSync(
      path.join(rootDir, "src", "styles", "typography.css"),
      "utf8",
    )
    const indexCss = fs.readFileSync(
      path.join(rootDir, "src", "index.css"),
      "utf8",
    )
    const fontImportLine = indexCss.split(/\r?\n/)[0]
    expect(typography).toContain("--font-sans")
    expect(typography).toContain("Inter")
    expect(fontImportLine).toContain("Inter")
    expect(fontImportLine).toContain("IBM+Plex+Sans+Arabic")
    expect(fontImportLine).not.toContain("Space+Grotesk")
  })

  it("wires scroll progress bar and IntersectionObserver reveal animations on Landing page", async () => {
    const originalIO = (globalThis as any).IntersectionObserver
    const observed: Element[] = []
    let triggerIntersect: ((entries: Array<{ isIntersecting: boolean; target: Element }>) => void) | null = null

    class MockIntersectionObserver {
      constructor(cb: typeof triggerIntersect) {
        triggerIntersect = cb
      }
      observe(el: Element) {
        observed.push(el)
      }
      unobserve() {}
      disconnect() {}
    }

    ;(globalThis as any).IntersectionObserver = MockIntersectionObserver
    try {
      const { container } = render(<App />)
      expect(screen.getByTestId("landing-scroll-progress")).toBeInTheDocument()
      expect(screen.getByTestId("landing-page")).toHaveClass("has-scroll-reveal")
      expect(observed.length).toBeGreaterThan(0)

      act(() => {
        triggerIntersect?.(
          observed.map((el) => ({ isIntersecting: true, target: el })),
        )
      })
      observed.forEach((el) => {
        expect(el).toHaveAttribute("data-revealed", "true")
      })

      const hero = container.querySelector('[data-scroll-reveal="hero"]')
      expect(hero).toBeInTheDocument()
    } finally {
      ;(globalThis as any).IntersectionObserver = originalIO
    }

    // Fallback when IntersectionObserver is unavailable: elements stay immediately revealed
    ;(globalThis as any).IntersectionObserver = undefined
    try {
      const { container } = render(<App />)
      const reveals = Array.from(container.querySelectorAll("[data-scroll-reveal]"))
      expect(reveals.length).toBeGreaterThan(0)
      reveals.forEach((el) => {
        expect(el).toHaveAttribute("data-revealed", "true")
      })
    } finally {
      ;(globalThis as any).IntersectionObserver = originalIO
    }
  })

  it("portals Edit Profile modal to document.body with compact 2-column laptop grid and Escape close", () => {
    const onUpdateUserName = vi.fn()
    const { container } = render(
      <InstagramProfilePage
        lang="en"
        sport="Volleyball"
        role="Player"
        authenticated={true}
        userName="Nadia Hassan"
        userHandle="nadia_vb"
        userEmail="nadia@scottech.tech"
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
        onUpdateUserName={onUpdateUserName}
      />,
    )

    fireEvent.click(screen.getByRole("button", { name: /Edit Profile/i }))
    const backdrop = screen.getByTestId("ig-edit-backdrop")
    const modal = screen.getByTestId("ig-edit-modal")

    // Portaled directly under document.body (outside transformed <main>)
    expect(backdrop.parentElement).toBe(document.body)
    expect(container.contains(modal)).toBe(false)
    expect(modal.querySelector(".ig-edit-grid")).not.toBeNull()

    // Updates & persists on Save
    const nameInput = screen.getByLabelText("Display Name")
    fireEvent.change(nameInput, { target: { value: "Nadia Updated" } })
    fireEvent.click(screen.getByRole("button", { name: /^Save/i }))
    expect(onUpdateUserName).toHaveBeenCalledWith("Nadia Updated")
    expect(screen.queryByTestId("ig-edit-modal")).not.toBeInTheDocument()

    // Closes on Escape
    fireEvent.click(screen.getByRole("button", { name: /Edit Profile/i }))
    expect(screen.getByTestId("ig-edit-modal")).toBeInTheDocument()
    fireEvent.keyDown(window, { key: "Escape" })
    expect(screen.queryByTestId("ig-edit-modal")).not.toBeInTheDocument()
  })

  it("defines viewport-safe wrapper reset and reduced-motion scroll-reveal CSS rules", () => {
    const redesignCss = fs.readFileSync(
      path.resolve(process.cwd(), "src", "styles", "redesign.css"),
      "utf8",
    )
    expect(redesignCss).toContain(".mobile-swipe-view-wrapper:not(.is-page-changing)")
    expect(redesignCss).toContain("transform: none !important;")
    expect(redesignCss).toContain(".landing-page.has-scroll-reveal [data-scroll-reveal]")
    expect(redesignCss).toContain(".landing-page [data-scroll-reveal]")
  })
})

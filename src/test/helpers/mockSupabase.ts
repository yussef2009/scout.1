import { vi } from "vitest"

export interface FakeSessionOptions {
  id?: string
  email?: string
  full_name?: string
  username?: string
  role?: string
  sport?: string
  country?: string
  city?: string
}

export function createFakeSession(opts: FakeSessionOptions = {}) {
  const id = opts.id ?? "test-user-1"
  const email = opts.email ?? "athlete@scot.test"
  const fullName = opts.full_name ?? "Test Athlete"
  const role = opts.role ?? "Player"
  const sport = opts.sport ?? "Volleyball"
  const username = opts.username ?? "test_athlete"
  return {
    access_token: "fake-access-token",
    refresh_token: "fake-refresh-token",
    expires_in: 3600,
    token_type: "bearer",
    user: {
      id,
      email,
      aud: "authenticated",
      role: "authenticated",
      user_metadata: {
        full_name: fullName,
        username,
        role,
        sport,
        country: opts.country ?? "Egypt",
        city: opts.city ?? "Cairo",
      },
      app_metadata: {},
      created_at: "2026-01-01T00:00:00Z",
    },
  }
}

export function createFakeProfile(opts: FakeSessionOptions = {}) {
  return {
    id: opts.id ?? "test-user-1",
    email: opts.email ?? "athlete@scot.test",
    full_name: opts.full_name ?? "Test Athlete",
    role: opts.role ?? "Player",
    sport: opts.sport ?? "Volleyball",
    country: opts.country ?? "Egypt",
    city: opts.city ?? "Cairo",
    preferences: {
      theme: "Dark",
      accent: "Pure Gold",
      units: "Metric",
      timeZone: "Africa/Cairo",
      model: "gemini-2.5-flash",
      frameCount: 12,
      filterMetrics: true,
      localLeaderboardFirst: true,
    },
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  }
}

export function createMockSupabase(initialSession: ReturnType<typeof createFakeSession> | null = null) {
  let currentSession = initialSession
  let profileRow = initialSession
    ? createFakeProfile({
        id: initialSession.user.id,
        email: initialSession.user.email,
        full_name: initialSession.user.user_metadata.full_name,
        username: initialSession.user.user_metadata.username,
        role: initialSession.user.user_metadata.role,
        sport: initialSession.user.user_metadata.sport,
        country: initialSession.user.user_metadata.country,
        city: initialSession.user.user_metadata.city,
      })
    : null

  const client = {
    auth: {
      getSession: vi.fn(async () => ({
        data: { session: currentSession },
        error: null,
      })),
      onAuthStateChange: vi.fn(() => ({
        data: {
          subscription: {
            unsubscribe: vi.fn(),
          },
        },
      })),
      signUp: vi.fn(async (args: { email: string; options?: { data?: Record<string, any> } }) => {
        const meta = args.options?.data ?? {}
        const session = createFakeSession({
          email: args.email,
          full_name: meta.full_name ?? "New Athlete",
          username: meta.username ?? "new_athlete",
          role: meta.role ?? "Player",
          sport: meta.sport ?? "Volleyball",
          country: meta.country ?? "Egypt",
          city: meta.city ?? "Cairo",
        })
        currentSession = session
        profileRow = createFakeProfile({
          id: session.user.id,
          email: session.user.email,
          full_name: session.user.user_metadata.full_name,
          username: session.user.user_metadata.username,
          role: session.user.user_metadata.role,
          sport: session.user.user_metadata.sport,
          country: session.user.user_metadata.country,
          city: session.user.user_metadata.city,
        })
        return { data: { user: session.user, session }, error: null }
      }),
      signInWithPassword: vi.fn(async (args: { email: string }) => {
        const session = createFakeSession({ email: args.email })
        currentSession = session
        profileRow = createFakeProfile({
          id: session.user.id,
          email: session.user.email,
        })
        return { data: { user: session.user, session }, error: null }
      }),
      signInWithOAuth: vi.fn(async () => ({ data: {}, error: null })),
      signOut: vi.fn(async () => {
        currentSession = null
        profileRow = null
        return { error: null }
      }),
    },
    from: vi.fn(() => {
      const chain = {
        select: vi.fn(() => chain),
        eq: vi.fn(() => chain),
        order: vi.fn(() => chain),
        limit: vi.fn(() => chain),
        maybeSingle: vi.fn(async () => ({ data: profileRow, error: null })),
        single: vi.fn(async () => ({ data: profileRow, error: null })),
        upsert: vi.fn((payload: Record<string, any>) => {
          profileRow = {
            ...(profileRow ?? createFakeProfile()),
            ...payload,
          }
          const result = {
            select: vi.fn(() => ({
              single: vi.fn(async () => ({ data: profileRow, error: null })),
            })),
            then: (onFulfilled: (v: any) => any, onRejected?: (e: any) => any) =>
              Promise.resolve({ data: profileRow, error: null }).then(
                onFulfilled,
                onRejected,
              ),
          }
          return result
        }),
        insert: vi.fn(async () => ({ error: null })),
        update: vi.fn(() => chain),
      }
      return chain
    }),
    setSession(next: ReturnType<typeof createFakeSession> | null) {
      currentSession = next
      profileRow = next
        ? createFakeProfile({
            id: next.user.id,
            email: next.user.email,
            full_name: next.user.user_metadata.full_name,
            username: next.user.user_metadata.username,
            role: next.user.user_metadata.role,
            sport: next.user.user_metadata.sport,
            country: next.user.user_metadata.country,
            city: next.user.user_metadata.city,
          })
        : null
    },
    getSessionState() {
      return currentSession
    },
  }

  return client
}

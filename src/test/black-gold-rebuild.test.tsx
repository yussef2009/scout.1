import { render, screen, fireEvent } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { resolveViewFromPath, getPathForView } from "../config/routes"
import { initialDemoClips } from "../media/MediaCenterPage"
import AdminPortalPage from "../admin/AdminPortalPage"
import { AdminWebsiteControlsTab } from "../admin/components/AdminWebsiteControlsTab"
import { AdminCodesTab } from "../admin/components/AdminCodesTab"
import {
  DEFAULT_ADMIN_SITE_CONFIG,
  DEFAULT_PLAN_OVERRIDES,
} from "../admin/adminSiteConfig"

vi.mock("../supabase", () => ({
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn().mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
      signOut: vi.fn().mockResolvedValue({}),
    },
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({ data: [], error: null }),
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
      insert: vi.fn().mockResolvedValue({ error: null }),
      update: vi.fn().mockReturnThis(),
      upsert: vi.fn().mockResolvedValue({ error: null }),
    }),
  },
  isSupabaseConfigured: true,
  fetchAdminProfiles: vi.fn().mockResolvedValue([]),
  updateAdminProfile: vi.fn().mockResolvedValue({ success: true }),
  fetchAdminSportSchemas: vi.fn().mockResolvedValue([]),
  upsertAdminSportSchema: vi.fn().mockResolvedValue({ success: true }),
  fetchAdminAuditLogs: vi.fn().mockResolvedValue([]),
  recordAdminAuditLog: vi.fn().mockResolvedValue(undefined),
}))

describe("SCOT Black+Gold Rebuild Verifications", () => {
  it("resolves /dashboard, /, /plans, /rankings, /explore, /support, /admin, and unknown routes cleanly", () => {
    expect(resolveViewFromPath("/")).toBe("Home")
    expect(resolveViewFromPath("/dashboard")).toBe("Dashboard")
    expect(resolveViewFromPath("/rankings")).toBe("FullDashboard")
    expect(resolveViewFromPath("/plans")).toBe("Plans")
    expect(resolveViewFromPath("/explore")).toBe("Explore")
    expect(resolveViewFromPath("/support")).toBe("Support")
    expect(resolveViewFromPath("/admin")).toBe("Admin")
    expect(resolveViewFromPath("/does-not-exist")).toBe("NotFound")
    expect(getPathForView("Dashboard")).toBe("/dashboard")
    expect(getPathForView("Home")).toBe("/")
  })

  it("shows Access Denied screen for signed-in non-admin visiting AdminPortalPage", async () => {
    const onExitAdmin = vi.fn()
    render(
      <AdminPortalPage
        onExitAdmin={onExitAdmin}
        currentTheme="Dark"
        onThemeChange={vi.fn()}
        lang="en"
        adminAccount={null}
        appAuthenticated={true}
        appUserEmail="player@example.com"
        appUserRole="Player"
      />,
    )

    expect(await screen.findByText(/Access Denied/i)).toBeInTheDocument()
    expect(screen.getByText("player@example.com")).toBeInTheDocument()
    expect(onExitAdmin).not.toHaveBeenCalled()
  })

  it("contains only Volleyball demo clips with inline SVG posters and no basketball titles", () => {
    expect(initialDemoClips.length).toBeGreaterThanOrEqual(6)
    for (const clip of initialDemoClips) {
      expect(clip.sport).toBe("Volleyball")
      expect(clip.title.toLowerCase()).not.toContain("rim elevation")
      expect(clip.title.toLowerCase()).not.toContain("eurostep")
      expect(clip.title.toLowerCase()).not.toContain("pick & roll")
      expect(clip.image.startsWith("data:image/svg+xml")).toBe(true)
    }
  })

  it("syncs AdminWebsiteControlsTab draft immediately when siteConfig resets to defaults", () => {
    const customConfig = {
      ...DEFAULT_ADMIN_SITE_CONFIG,
      banner: { ...DEFAULT_ADMIN_SITE_CONFIG.banner, textEn: "Custom Override Banner" },
    }
    const { rerender } = render(
      <AdminWebsiteControlsTab
        lang="en"
        siteConfig={customConfig}
        sportSchemas={[]}
        feedPosts={[]}
        onSaveSiteConfig={vi.fn()}
        onResetSiteConfig={vi.fn()}
        onToggleSportAndPersist={vi.fn()}
        onModeratePost={vi.fn()}
        onRefreshPosts={vi.fn()}
      />,
    )

    const input = screen.getByTestId("admin-banner-text-en") as HTMLInputElement
    expect(input.value).toBe("Custom Override Banner")
    fireEvent.change(input, { target: { value: "Dirty Local Edit" } })
    expect(input.value).toBe("Dirty Local Edit")

    rerender(
      <AdminWebsiteControlsTab
        lang="en"
        siteConfig={DEFAULT_ADMIN_SITE_CONFIG}
        sportSchemas={[]}
        feedPosts={[]}
        onSaveSiteConfig={vi.fn()}
        onResetSiteConfig={vi.fn()}
        onToggleSportAndPersist={vi.fn()}
        onModeratePost={vi.fn()}
        onRefreshPosts={vi.fn()}
      />,
    )

    expect(input.value).toBe(DEFAULT_ADMIN_SITE_CONFIG.banner.textEn)
  })

  it("syncs AdminCodesTab plan price draft immediately when planOverrides reset to defaults", () => {
    const overridden = {
      ...DEFAULT_PLAN_OVERRIDES,
      STARTER: { ...DEFAULT_PLAN_OVERRIDES.STARTER, egpMonthly: 999 },
    }
    const { rerender } = render(
      <AdminCodesTab
        lang="en"
        codes={[]}
        planOverrides={overridden}
        onSavePlanOverrides={vi.fn()}
        onResetPlanOverrides={vi.fn()}
        onOpenCodeModal={vi.fn()}
        onCopyCode={vi.fn()}
        onRequestRevoke={vi.fn()}
      />,
    )

    const priceInput = screen.getByTestId("plan-egp-monthly-starter") as HTMLInputElement
    expect(priceInput.value).toBe("999")

    rerender(
      <AdminCodesTab
        lang="en"
        codes={[]}
        planOverrides={DEFAULT_PLAN_OVERRIDES}
        onSavePlanOverrides={vi.fn()}
        onResetPlanOverrides={vi.fn()}
        onOpenCodeModal={vi.fn()}
        onCopyCode={vi.fn()}
        onRequestRevoke={vi.fn()}
      />,
    )

    expect(priceInput.value).toBe(String(DEFAULT_PLAN_OVERRIDES.STARTER.egpMonthly))
  })
})

import { describe, it, expect, beforeEach, vi } from "vitest"
import { render, screen, fireEvent, within, waitFor } from "@testing-library/react"
import React from "react"
import AdminPortalPage from "../admin/AdminPortalPage"
import { ADMIN_ACCOUNTS } from "../admin/adminInfo"
import { AdminOverviewTab } from "../admin/components/AdminOverviewTab"
import { AdminAuditTab } from "../admin/components/AdminAuditTab"
import { SPORTS, isSportActive } from "../config/sports"
import { VOLLEYBALL_ATHLETES } from "../config/athletes"
import { STORAGE_KEYS } from "../services/storageKeys"
import {
  DEFAULT_PLAN_OVERRIDES,
  saveAdminSiteConfig,
  getAdminSiteConfig,
} from "../admin/adminSiteConfig"
import { addSpecialCode, isValidClubCode } from "../admin/adminStore"
import { PlansPage } from "../plans/PlansPage"
import { SupportModal } from "../components/SupportModal"
import { AuthModal } from "../components/AuthModal"
import {
  maskAccessCode,
  humanizeStorageKey,
  formatReadableDetailEntries,
} from "../admin/adminFormatters"

// Mock supabase service functions cleanly so tests stay deterministic and offline
vi.mock("../supabase", () => ({
  isSupabaseConfigured: true,
  supabase: {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn().mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
      signOut: vi.fn().mockResolvedValue({}),
    },
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue({ data: [], error: null }),
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
      update: vi.fn().mockReturnThis(),
      insert: vi.fn().mockResolvedValue({ error: null }),
    }),
  },
  fetchAdminProfiles: vi.fn().mockResolvedValue([]),
  updateAdminProfile: vi.fn().mockResolvedValue({ success: true }),
  fetchAdminSportSchemas: vi.fn().mockResolvedValue([]),
  upsertAdminSportSchema: vi.fn().mockResolvedValue({ success: true }),
  fetchAdminAuditLogs: vi.fn().mockResolvedValue([]),
  recordAdminAuditLog: vi.fn().mockResolvedValue(undefined),
}))

describe("SCOT Admin Redesign — Black & Gold Governance Console", () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it("masks access codes and humanizes dev storage keys cleanly", () => {
    expect(maskAccessCode("SCOT-CLUB-VIP")).toBe("SCOT-••••-VIP")
    expect(maskAccessCode("SCOT-CLUB-4821-PRO")).toBe("SCOT-••••-PRO")
    expect(humanizeStorageKey("scot_site_banner_v1", "en")).toBe(
      "Site Banner Settings",
    )
    expect(humanizeStorageKey("scot_support_feedback", "en")).toBe(
      "Support Inbox Storage",
    )

    const entries = formatReadableDetailEntries(
      {
        storage_key: "scot_site_banner_v1",
        issuedCode: "SCOT-CLUB-9999-VIP",
      },
      "en",
    )
    expect(entries).toEqual([
      { label: "Storage", value: "Site Banner Settings" },
      { label: "Access code", value: "SCOT-••••-VIP" },
    ])
  })

  it("renders LOCAL FALLBACK banner, honest data source tags, and no misleading live claims", async () => {
    const admin = ADMIN_ACCOUNTS[0]
    render(
      <AdminPortalPage
        onExitAdmin={vi.fn()}
        currentTheme="Light"
        onThemeChange={vi.fn()}
        lang="en"
        adminAccount={admin}
      />,
    )

    await waitFor(() => {
      expect(screen.getByTestId("admin-fallback-banner")).toBeInTheDocument()
    })

    // Must not claim Live KPIs / REFRESH LIVE / Synced / 60 FPS READY in fallback
    expect(screen.queryByText(/REFRESH LIVE/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/Live KPIs/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/60 FPS READY/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/FPS READY/i)).not.toBeInTheDocument()
    expect(screen.getByTestId("admin-topbar-source")).toHaveTextContent(
      /LOCAL FALLBACK/i,
    )

    // Every KPI card shows a source label
    for (const id of [
      "kpi-athletes",
      "kpi-accreditation",
      "kpi-sports",
      "kpi-engine",
    ]) {
      expect(screen.getByTestId(id)).toHaveTextContent(/Source:/i)
    }

    // Semantic status legend is present
    expect(screen.getByTestId("admin-status-legend")).toBeInTheDocument()

    // Sidebar account footer is rendered
    expect(screen.getByTestId("admin-sidebar-account")).toHaveTextContent(
      admin.email,
    )
  })

  it("enforces strict black+gold theme toggle without Light/Midnight/Cyber buttons", async () => {
    const onThemeChange = vi.fn()
    render(
      <AdminPortalPage
        onExitAdmin={vi.fn()}
        currentTheme="Light"
        onThemeChange={onThemeChange}
        lang="en"
        adminAccount={ADMIN_ACCOUNTS[0]}
      />,
    )

    await waitFor(() => {
      expect(screen.getByTestId("admin-portal-root")).toBeInTheDocument()
    })

    // Root never uses theme-light
    expect(screen.getByTestId("admin-portal-root")).toHaveAttribute(
      "data-theme",
      "obsidian",
    )
    expect(screen.queryByRole("button", { name: "Light" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Midnight" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Cyber" })).not.toBeInTheDocument()

    // Single deduplicated Obsidian / OLED toggle
    const toggleBtn = screen.getByTestId("admin-theme-toggle")
    fireEvent.click(toggleBtn)
    expect(onThemeChange).toHaveBeenCalledWith("OLED")
  })

  it("reconciles sports and athlete counts from single source configs", async () => {
    render(
      <AdminPortalPage
        onExitAdmin={vi.fn()}
        currentTheme="Dark"
        onThemeChange={vi.fn()}
        lang="en"
        adminAccount={ADMIN_ACCOUNTS[0]}
      />,
    )

    await waitFor(() => {
      expect(screen.getByTestId("kpi-sports")).toBeInTheDocument()
    })

    expect(screen.getByTestId("kpi-sports")).toHaveTextContent(
      `1 / ${SPORTS.length}`,
    )
    expect(screen.getByTestId("kpi-athletes")).toHaveTextContent(
      String(VOLLEYBALL_ATHLETES.length),
    )
  })

  it("renders proper empty states with next actions for Support Inbox, Security & Audit, and Top Active Hubs", async () => {
    render(
      <AdminPortalPage
        onExitAdmin={vi.fn()}
        currentTheme="Dark"
        onThemeChange={vi.fn()}
        lang="en"
        adminAccount={ADMIN_ACCOUNTS[0]}
      />,
    )

    // Support Inbox empty state
    fireEvent.click(await screen.findByTestId("admin-nav-support"))
    const supportEmpty = screen.getByTestId("admin-support-empty")
    expect(supportEmpty).toBeInTheDocument()
    expect(
      within(supportEmpty).getByRole("button", { name: /Open Member Directory/i }),
    ).toBeInTheDocument()

    // Security & Audit empty state
    fireEvent.click(screen.getByTestId("admin-nav-audit"))
    const secEmpty = screen.getByTestId("admin-security-empty")
    expect(secEmpty).toBeInTheDocument()
    expect(
      within(secEmpty).getByRole("button", {
        name: /Review Accreditation Queue/i,
      }),
    ).toBeInTheDocument()

    // Top Active Hubs empty state when cities array is empty
    render(
      <AdminOverviewTab
        lang="en"
        stats={{
          total: 0,
          players: 0,
          clubs: 0,
          scouts: 0,
          admins: 0,
          verified: 0,
          verifiedPercent: 0,
          activeSportsCount: 1,
          totalSportsCount: SPORTS.length,
          topCities: [],
          totalAnalyses: 0,
        }}
        webGpuInfo={{
          supported: false,
          adapterName: "CPU Fallback",
          vendor: "Software",
          latencyMs: 0,
          fps: 0,
          pipelineStatus: "Idle",
        }}
        isBenchmarking={false}
        isLocalFallback={true}
        profilesSource="local_fallback"
        schemasSource="local_fallback"
        isWebGpuBenchmarked={false}
        onRefresh={vi.fn()}
        onRunBenchmark={vi.fn()}
        onNavigateTab={vi.fn()}
      />,
    )
    const hubsEmpty = screen.getByTestId("admin-top-hubs-empty")
    expect(hubsEmpty).toBeInTheDocument()
    expect(
      within(hubsEmpty).getByRole("button", { name: /Open Member Directory/i }),
    ).toBeInTheDocument()
  })

  it("masks access codes by default, copies raw code, and provides expiry selector in modal", async () => {
    const writeText = vi.fn()
    Object.assign(navigator, {
      clipboard: { writeText },
    })

    render(
      <AdminPortalPage
        onExitAdmin={vi.fn()}
        currentTheme="Dark"
        onThemeChange={vi.fn()}
        lang="en"
        adminAccount={ADMIN_ACCOUNTS[0]}
      />,
    )

    fireEvent.click(await screen.findByTestId("admin-nav-codes"))
    const codeSpan = screen.getByTestId("code-value-SCOT-CLUB-VIP")
    expect(codeSpan).toHaveTextContent("SCOT-••••-VIP")

    // Copy button copies unmasked raw code
    fireEvent.click(screen.getByTestId("copy-code-SCOT-CLUB-VIP"))
    expect(writeText).toHaveBeenCalledWith("SCOT-CLUB-VIP")

    // Reveal toggle shows unmasked code
    fireEvent.click(
      screen.getByRole("button", {
        name: /Reveal code for Alexandria Falcons Sports Club/i,
      }),
    )
    expect(codeSpan).toHaveTextContent("SCOT-CLUB-VIP")

    // Modal includes expiry selector
    fireEvent.click(screen.getByTestId("admin-open-code-modal-btn"))
    const expirySelect = screen.getByTestId("admin-code-expiry-select")
    expect(expirySelect).toBeInTheDocument()
    expect(within(expirySelect).getByText("30 days")).toBeInTheDocument()
    expect(within(expirySelect).getByText("90 days")).toBeInTheDocument()
    expect(within(expirySelect).getByText("1 year")).toBeInTheDocument()
    expect(within(expirySelect).getByText("No expiry")).toBeInTheDocument()
  })

  it("hides dev storage keys and raw JSON behind Technical details toggle in Audit tab", () => {
    render(
      <AdminAuditTab
        lang="en"
        auditLogs={[
          {
            id: "evt-1",
            admin_email: "admin@scot.ai",
            action: "UPDATE_METRIC_SCHEMA",
            target_type: "sport_schema",
            target_id: "volleyball",
            details: { storage_key: "scot_site_banner_v1", sport: "Volleyball" },
            created_at: new Date().toISOString(),
          },
        ]}
        onRefresh={vi.fn()}
        onOpenApprovals={vi.fn()}
      />,
    )

    expect(screen.getByText("Site Banner Settings")).toBeInTheDocument()
    expect(screen.queryByText(/scot_site_banner_v1/)).not.toBeInTheDocument()

    // Expand technical details reveals raw key and JSON
    fireEvent.click(screen.getByRole("button", { name: /Technical details/i }))
    expect(screen.getByText(/"storage_key": "scot_site_banner_v1"/)).toBeInTheDocument()
  })

  it("renders latency chart with Y-axis, target baseline, and legend, plus Arabic RTL support", async () => {
    render(
      <AdminPortalPage
        onExitAdmin={vi.fn()}
        currentTheme="Dark"
        onThemeChange={vi.fn()}
        lang="ar"
        adminAccount={ADMIN_ACCOUNTS[0]}
      />,
    )

    const root = await screen.findByTestId("admin-portal-root")
    expect(root).toHaveAttribute("dir", "rtl")

    fireEvent.click(screen.getByTestId("admin-nav-telemetry"))
    expect(screen.getByTestId("admin-latency-chart")).toBeInTheDocument()
    expect(screen.getByTestId("admin-chart-budget-line")).toHaveTextContent(
      "Target 16.6ms",
    )
    expect(screen.getByTestId("admin-chart-legend")).toBeInTheDocument()
  })

  it("renders mockup overview panels (growth chart, distribution donut, recent registrations, support overview, security status)", async () => {
    render(
      <AdminPortalPage
        onExitAdmin={vi.fn()}
        currentTheme="Dark"
        onThemeChange={vi.fn()}
        lang="en"
        adminAccount={ADMIN_ACCOUNTS[0]}
      />,
    )

    await waitFor(() => {
      expect(screen.getByTestId("admin-growth-chart")).toBeInTheDocument()
    })
    expect(screen.getByTestId("admin-distribution-card")).toBeInTheDocument()
    expect(screen.getByTestId("admin-recent-registrations")).toBeInTheDocument()
    expect(screen.getByTestId("admin-support-overview-card")).toBeInTheDocument()
    expect(screen.getByTestId("admin-security-status-card")).toBeInTheDocument()
  })

  it("wires Website Controls, Sport Schema activation, and Auth registration pause to live components", async () => {
    render(
      <AdminPortalPage
        onExitAdmin={vi.fn()}
        currentTheme="Dark"
        onThemeChange={vi.fn()}
        lang="en"
        adminAccount={ADMIN_ACCOUNTS[0]}
      />,
    )

    // Navigate to Website Controls and enable banner + pause registrations
    fireEvent.click(await screen.findByTestId("admin-nav-settings"))
    expect(screen.getByTestId("admin-settings-tab")).toBeInTheDocument()

    fireEvent.click(screen.getByTestId("admin-banner-enabled-toggle"))
    fireEvent.change(screen.getByTestId("admin-banner-text-en"), {
      target: { value: "Championship Tryouts Open Now" },
    })
    fireEvent.click(screen.getByTestId("admin-flag-registrationsOpen"))
    fireEvent.click(screen.getByTestId("admin-flag-maintenanceMode"))
    fireEvent.click(screen.getByTestId("admin-save-site-config-btn"))

    const savedCfg = getAdminSiteConfig()
    expect(savedCfg.banner.enabled).toBe(true)
    expect(savedCfg.banner.textEn).toBe("Championship Tryouts Open Now")
    expect(savedCfg.registrationsOpen).toBe(false)
    expect(savedCfg.maintenanceMode).toBe(true)

    // Quick sport activation affects isSportActive() site-wide
    expect(isSportActive("Basketball")).toBe(false)
    fireEvent.click(screen.getByTestId("admin-quick-sport-basketball"))
    expect(isSportActive("Basketball")).toBe(true)

    // AuthModal reflects paused registrations
    render(
      <AuthModal
        initialMode="Register"
        lang="en"
        sports={SPORTS}
        onClose={vi.fn()}
        onEmailAuth={vi.fn().mockResolvedValue(false)}
        onOAuth={vi.fn().mockResolvedValue(undefined)}
        onAuthenticated={vi.fn()}
      />,
    )
    expect(screen.getByTestId("auth-registrations-paused")).toBeInTheDocument()
  })

  it("persists SupportModal submissions into Admin Support Inbox and supports admin reply", async () => {
    render(
      <SupportModal
        isOpen={true}
        onClose={vi.fn()}
        lang="en"
        userEmail="player@scot.io"
        userRole="Player"
      />,
    )

    fireEvent.change(
      screen.getByPlaceholderText(/Describe what you need help with/i),
      { target: { value: "Need help verifying my club match upload." } },
    )
    fireEvent.click(screen.getByTestId("support-submit-btn"))

    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.SUPPORT_FEEDBACK) || "[]",
    )
    expect(stored.length).toBe(1)
    expect(stored[0].message).toBe("Need help verifying my club match upload.")

    render(
      <AdminPortalPage
        onExitAdmin={vi.fn()}
        currentTheme="Dark"
        onThemeChange={vi.fn()}
        lang="en"
        adminAccount={ADMIN_ACCOUNTS[0]}
      />,
    )

    fireEvent.click(await screen.findByTestId("admin-nav-support"))
    expect(
      screen.getByText("Need help verifying my club match upload."),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /^Reply$/i }))
    fireEvent.change(screen.getByLabelText("Admin reply"), {
      target: { value: "We verified your clip upload queue." },
    })
    fireEvent.click(screen.getByRole("button", { name: /Save reply/i }))
    expect(
      screen.getByText("We verified your clip upload queue."),
    ).toBeInTheDocument()
  })

  it("applies admin plan pricing overrides to PlansPage and rejects expired special codes", () => {
    const cfg = getAdminSiteConfig()
    saveAdminSiteConfig({
      ...cfg,
      planOverrides: {
        ...DEFAULT_PLAN_OVERRIDES,
        STARTER: {
          ...DEFAULT_PLAN_OVERRIDES.STARTER,
          egpMonthly: 777,
        },
      },
    })

    render(<PlansPage onBack={vi.fn()} lang="en" />)
    expect(screen.getByText("777")).toBeInTheDocument()

    addSpecialCode({
      code: "SCOT-CLUB-EXPIRED-99",
      role: "Club",
      issuedTo: "Expired Club",
      issuedAt: "1 year ago",
      status: "active",
      expiresAt: "2020-01-01",
    })
    expect(isValidClubCode("SCOT-CLUB-EXPIRED-99")).toBe(false)
  })

  it("supports Add Member modal with local persistence and audit log recording", async () => {
    render(
      <AdminPortalPage
        onExitAdmin={vi.fn()}
        currentTheme="Dark"
        onThemeChange={vi.fn()}
        lang="en"
        adminAccount={ADMIN_ACCOUNTS[0]}
      />,
    )

    fireEvent.click(await screen.findByTestId("admin-topbar-add-member-btn"))
    fireEvent.change(screen.getByTestId("admin-add-member-name"), {
      target: { value: "Tarek El-Sayed" },
    })
    fireEvent.change(screen.getByTestId("admin-add-member-email"), {
      target: { value: "tarek.elsayed@scot.io" },
    })
    fireEvent.click(screen.getByTestId("admin-confirm-add-member-btn"))

    fireEvent.click(screen.getByTestId("admin-nav-members"))
    expect(
      within(screen.getByTestId("admin-members-tab")).getByText("Tarek El-Sayed"),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByTestId("admin-nav-audit"))
    expect(screen.getByText("Added member")).toBeInTheDocument()
  })
})

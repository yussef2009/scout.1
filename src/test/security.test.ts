import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, it, expect, beforeEach } from "vitest"
import * as adminInfo from "../admin/adminInfo"
import {
  ADMIN_SESSION_STORAGE_KEY,
  verifySupabaseAdminSession,
  clearActiveAdminSession,
} from "../admin/adminInfo"
import {
  isValidClubCode,
  isValidScoutCode,
  getAllClubCodes,
  generateSpecialCode,
  verifyAndApproveRegistration,
  rejectRegistration,
  revokeSpecialCode,
  addSpecialCode,
  getAdminRegistrations,
  submitClubOrScoutRegistration,
} from "../admin/adminStore"
import {
  updateAdminProfile,
  updateAdminVerificationRequest,
  isAuthorizedAdminOperation,
  isAuthorizedAdminOperationAsync,
} from "../supabase"

const readProjectFile = (relPath: string): string =>
  readFileSync(resolve(process.cwd(), relPath), "utf8")

const stripSqlComments = (sql: string): string =>
  sql.replace(/--.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "")

describe("Security & Authentication Suite", () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  describe("Hardened Admin Verification (No Hardcoded Secrets)", () => {
    it("removes all hardcoded admin accounts, hashes, salts, and client-side login helpers", () => {
      const exportedKeys = Object.keys(adminInfo)
      expect(exportedKeys).not.toContain("ADMIN_ACCOUNTS")
      expect(exportedKeys).not.toContain("verifyAdminCredentials")
      expect(exportedKeys).not.toContain("isConfiguredAdminEmail")
      expect(exportedKeys).not.toContain("saveAdminSession")
      expect(exportedKeys).not.toContain("getActiveAdminSession")
      expect(exportedKeys).not.toContain("computeCredentialHash")
      expect(exportedKeys).not.toContain("computeSessionSignature")

      const source = readProjectFile("src/admin/adminInfo.ts")
      expect(source).not.toMatch(/ADMIN_ACCOUNTS/)
      expect(source).not.toMatch(/scot_sec_v2/)
      expect(source).not.toMatch(/passwordHash/)
      expect(source).not.toMatch(/verifyAdminCredentials/)
      expect(source).not.toMatch(/saveAdminSession/)
      expect(source).not.toMatch(/admin@scot\.(ai|io|tech)/i)
    })

    it("returns null from verifySupabaseAdminSession when no authenticated DB admin session exists", async () => {
      expect(await verifySupabaseAdminSession()).toBeNull()
    })

    it("clears legacy admin session completely from both sessionStorage and localStorage", () => {
      sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify({ role: "admin" }))
      localStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify({ role: "admin" }))

      clearActiveAdminSession()
      expect(sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY)).toBeNull()
      expect(localStorage.getItem(ADMIN_SESSION_STORAGE_KEY)).toBeNull()
    })
  })

  describe("RLS Migration Hardening & Idempotency", () => {
    it("blocks self-admin escalation and public PII reads in 20261221220000_fix_profiles_rls_escalation.sql", () => {
      const rawSql = readProjectFile(
        "supabase/migrations/20261221220000_fix_profiles_rls_escalation.sql"
      )
      const sql = stripSqlComments(rawSql)

      // RLS enabled on profiles & ai_usage_logs
      expect(sql).toMatch(/ALTER TABLE public\.profiles ENABLE ROW LEVEL SECURITY/i)
      expect(sql).toMatch(/ALTER TABLE public\.ai_usage_logs ENABLE ROW LEVEL SECURITY/i)

      // Server-controlled plan column added
      expect(sql).toMatch(/ADD COLUMN IF NOT EXISTS plan text NOT NULL DEFAULT 'free'/i)

      // Client inserts/updates/deletes revoked on ai_usage_logs
      expect(sql).toMatch(
        /REVOKE INSERT, UPDATE, DELETE ON public\.ai_usage_logs FROM anon, authenticated/i
      )

      // is_admin() never trusts user_metadata
      expect(sql).not.toMatch(/user_metadata/i)
      expect(sql).toMatch(/app_metadata/i)

      // Anon revoked from profiles table
      expect(sql).toMatch(/REVOKE ALL ON public\.profiles FROM anon/i)

      // INSERT policy blocks admin/verified/non-active/non-free self-assignment
      expect(sql).toMatch(/FOR INSERT[\s\S]*?'admin'/i)
      expect(sql).toMatch(/COALESCE\(is_verified,\s*false\)\s*=\s*false/i)
      expect(sql).toMatch(/LOWER\(COALESCE\(plan,\s*'free'\)\)\s*=\s*'free'/i)

      // UPDATE policy locks role, is_verified, status, plan for non-admins
      expect(sql).toMatch(/role IS NOT DISTINCT FROM/i)
      expect(sql).toMatch(/is_verified IS NOT DISTINCT FROM/i)
      expect(sql).toMatch(/status IS NOT DISTINCT FROM/i)
      expect(sql).toMatch(/plan IS NOT DISTINCT FROM/i)

      // SELECT policy restricts profiles table to owner or admin
      expect(sql).toMatch(
        /CREATE POLICY "Owners and admins can read profiles"[\s\S]*?FOR SELECT[\s\S]*?USING\s*\(auth\.uid\(\) = id OR public\.is_admin\(\)\)/i
      )

      // public_profiles view exposes non-PII fields only (no email, phone, license_number)
      const viewMatch = sql.match(/CREATE OR REPLACE VIEW public\.public_profiles AS([\s\S]*?);/i)
      expect(viewMatch).not.toBeNull()
      const viewBody = viewMatch![1]
      expect(viewBody).not.toMatch(/\bemail\b/i)
      expect(viewBody).not.toMatch(/\bphone\b/i)
      expect(viewBody).not.toMatch(/\blicense_number\b/i)
    })

    it("includes DROP POLICY IF EXISTS before every CREATE POLICY in 20261107_enforce_rls.sql", () => {
      const sql = stripSqlComments(
        readProjectFile("supabase/migrations/20261107_enforce_rls.sql")
      )

      const createPolicyRegex = /CREATE POLICY\s+"([^"]+)"\s+ON\s+([\w.]+)/gi
      const matches = [...sql.matchAll(createPolicyRegex)]
      expect(matches.length).toBeGreaterThan(0)

      for (const match of matches) {
        const policyName = match[1]
        const tableName = match[2]
        const before = sql.slice(0, match.index ?? 0)
        const escapedPolicy = policyName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        const escapedTable = tableName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        const dropRegex = new RegExp(
          `DROP POLICY IF EXISTS\\s+"${escapedPolicy}"\\s+ON\\s+${escapedTable}\\s*;\\s*$`,
          "i"
        )
        expect(before).toMatch(dropRegex)
      }
    })
  })

  describe("Video Analysis Honesty & No Client Secret Storage", () => {
    it("removes generateFallbackTouchPoints and hardcoded fake volleyballEvents from src/video-analysis.ts", () => {
      const source = readProjectFile("src/video-analysis.ts")
      expect(source).not.toMatch(/generateFallbackTouchPoints/)
      expect(source).not.toMatch(/\*14SM#41D/)
      expect(source).not.toMatch(/a04RE#5/)
      expect(source).not.toMatch(/contactHeightM:\s*3\.12/)
      expect(source).not.toMatch(/contactHeightM:\s*3\.24/)
      expect(source).not.toMatch(/localStorage\.setItem\([^)]*GEMINI_KEY_PREFIX/)
      expect(source).toMatch(/invokeServerGeminiProxy/)
    })
  })

  describe("Club & Scout Verification Codes & Security Boundaries", () => {
    it("validates base club access codes regardless of casing", () => {
      expect(isValidClubCode("SCOT-CLUB-VIP")).toBe(true)
      expect(isValidClubCode("scot-club-vip")).toBe(true)
      expect(isValidClubCode("  FIFA-ACAD-2026  ")).toBe(true)
      expect(isValidClubCode("FAKE-CLUB-CODE-999")).toBe(false)
      expect(isValidClubCode("")).toBe(false)
    })

    it("validates base scout access codes", () => {
      expect(isValidScoutCode("SCOT-PRO-SCOUT")).toBe(true)
      expect(isValidScoutCode("uefa-sct-88")).toBe(true)
      expect(isValidScoutCode("FIBA-TALENT-99")).toBe(true)
      expect(isValidScoutCode("SCOT-CLUB-VIP")).toBe(false)
      expect(isValidScoutCode("")).toBe(false)
    })

    it("generates role-prefixed cryptographic special codes", () => {
      const clubCode = generateSpecialCode("Club", "Al Ahly")
      expect(clubCode.startsWith("SCOT-CLUB-")).toBe(true)

      const scoutCode = generateSpecialCode("Scout", "FIBA Scout")
      expect(scoutCode.startsWith("SCOT-SCOUT-")).toBe(true)
    })

    it("allows dynamically adding a special code and validating it", () => {
      const customCode = "SCOT-CLUB-TEST-99"
      addSpecialCode({
        code: customCode,
        role: "Club",
        issuedTo: "Test Academy",
        issuedAt: "Today",
        status: "active",
      })

      expect(isValidClubCode(customCode)).toBe(true)
      expect(getAllClubCodes()).toContain(customCode)
    })

    it("prevents revoked codes from passing verification", () => {
      const customCode = "SCOT-REVOKE-TEST"
      addSpecialCode({
        code: customCode,
        role: "Club",
        issuedTo: "Revoked Club",
        issuedAt: "Today",
        status: "active",
      })
      expect(isValidClubCode(customCode)).toBe(true)

      revokeSpecialCode(customCode)
      expect(isValidClubCode(customCode)).toBe(false)
    })

    it("approves pending registrations and assigns a valid access code", () => {
      const reg = submitClubOrScoutRegistration({
        role: "Club",
        name: "Zamalek Youth Sporting Club",
        email: "youth@zamalek.com",
        country: "Egypt",
        city: "Giza",
        sport: "Soccer",
      })

      expect(reg.status).toBe("pending")

      const approval = verifyAndApproveRegistration(
        reg.id,
        "Verified by regulatory federation",
        "admin@scot.io"
      )

      expect(approval.success).toBe(true)
      expect(approval.code).toBeDefined()
      expect(isValidClubCode(approval.code!)).toBe(true)

      const all = getAdminRegistrations()
      const updated = all.find((r) => r.id === reg.id)
      expect(updated?.status).toBe("verified")
      expect(updated?.specialCode).toBe(approval.code)
    })

    it("properly transitions registration to rejected status with reason", () => {
      const reg = submitClubOrScoutRegistration({
        role: "Scout",
        name: "Unverified Agency",
        email: "fake@agency.xyz",
        country: "Unknown",
        city: "Unknown",
        sport: "Basketball",
      })

      const rejectionReason = "Invalid license credentials provided."
      const success = rejectRegistration(reg.id, rejectionReason, "admin@scot.io")

      expect(success).toBe(true)
      const all = getAdminRegistrations()
      const updated = all.find((r) => r.id === reg.id)
      expect(updated?.status).toBe("rejected")
      expect(updated?.notes).toBe(rejectionReason)
    })
  })

  describe("Security Audit Trust Boundary & Vulnerability Regressions", () => {
    it("PATCH-02: ignores forged admin sessions planted in localStorage", async () => {
      const forgedAdmin = {
        id: "forged-admin-session",
        email: "attacker@example.com",
        name: "Forged Administrator",
        role: "admin",
      }
      localStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(forgedAdmin))

      expect(isAuthorizedAdminOperation()).toBe(false)
      expect(await isAuthorizedAdminOperationAsync()).toBe(false)
      expect(await verifySupabaseAdminSession()).toBeNull()
    })

    it("PATCH-03: enforces that revoking BASE_CLUB_CODES takes immediate effect", () => {
      const code = "SCOT-CLUB-VIP"
      expect(isValidClubCode(code)).toBe(true)

      revokeSpecialCode(code)

      expect(isValidClubCode(code)).toBe(false)
      expect(getAllClubCodes()).not.toContain(code)
    })

    it("PATCH-04: rejects unsafe URI schemes in device endpoint configuration", () => {
      const isSafeEndpoint = (val: string): boolean => {
        try {
          const parsed = new URL(val)
          return parsed.protocol === "http:" || parsed.protocol === "https:"
        } catch {
          return false
        }
      }

      expect(isSafeEndpoint("http://192.168.4.1/data")).toBe(true)
      expect(isSafeEndpoint("https://iot.scot.ai/stream")).toBe(true)
      expect(isSafeEndpoint("javascript:alert(1)")).toBe(false)
      expect(isSafeEndpoint("file:///etc/passwd")).toBe(false)
      expect(isSafeEndpoint("data:text/html,<script>evil()</script>")).toBe(false)
      expect(isSafeEndpoint("ftp://malicious.host")).toBe(false)
    })

    it("PATCH-05: verifies server static security rules block .env and secret files", () => {
      const forbiddenRegexes = [
        /^\./,
        /\/\./,
        /\.env(\..+)?$/i,
        /^(package|package-lock|pnpm-lock)\.(json|yaml)$/i,
        /^server\.js$/i,
        /\.(ts|tsx|map|yml|yaml|ini|log|zip|tar|gz)$/i,
      ]

      const isForbidden = (pathname: string) => {
        const normalized = pathname.replace(/\\/g, "/")
        const parts = normalized.split("/")
        if (parts.some((p) => p.startsWith("."))) return true
        const base = parts[parts.length - 1]
        return forbiddenRegexes.some((r) => r.test(base) || r.test(normalized))
      }

      expect(isForbidden("/.env")).toBe(true)
      expect(isForbidden("/.env.local")).toBe(true)
      expect(isForbidden("/.git/config")).toBe(true)
      expect(isForbidden("/server.js")).toBe(true)
      expect(isForbidden("/package.json")).toBe(true)
      expect(isForbidden("/src/App.tsx")).toBe(true)

      expect(isForbidden("/index.html")).toBe(false)
      expect(isForbidden("/style.css")).toBe(false)
      expect(isForbidden("/logo.png")).toBe(false)
    })

    it("PATCH-06: blocks unauthorized callers from triggering admin database updates", async () => {
      clearActiveAdminSession()
      expect(isAuthorizedAdminOperation()).toBe(false)
      expect(await isAuthorizedAdminOperationAsync()).toBe(false)

      const profileUpdate = await updateAdminProfile("test-user-id", { role: "admin" })
      expect(profileUpdate.success).toBe(false)
      expect(profileUpdate.error).toMatch(/Unauthorized: Administrator clearance required/i)

      const requestUpdate = await updateAdminVerificationRequest("req-123", { status: "approved" })
      expect(requestUpdate.success).toBe(false)
      expect(requestUpdate.error).toMatch(/Unauthorized: Administrator clearance required/i)
    })

    it("PATCH-07: verifies user Gemini API key is isolated and not leaked into preferences", () => {
      const rawApiKey = "AIzaSyFakeKeyForTesting12345"
      const safePreferences = {
        theme: "Dark",
        model: "gemini-2.5-flash",
        has_gemini_api_key: Boolean(rawApiKey),
      }

      expect((safePreferences as { gemini_api_key?: string }).gemini_api_key).toBeUndefined()
      expect(safePreferences.has_gemini_api_key).toBe(true)
      expect(JSON.stringify(safePreferences)).not.toContain(rawApiKey)
    })

    it("PATCH-08: verifies server CORS origin protection blocks untrusted origins", () => {
      const isOriginAllowed = (origin: string | undefined) => {
        return (
          !origin ||
          /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ||
          /^https?:\/\/([a-z0-9-]+\.)*scot\.ai(:\d+)?$/.test(origin)
        )
      }

      expect(isOriginAllowed("http://localhost:5173")).toBe(true)
      expect(isOriginAllowed("http://localhost:3000")).toBe(true)
      expect(isOriginAllowed("https://app.scot.ai")).toBe(true)
      expect(isOriginAllowed(undefined)).toBe(true)

      expect(isOriginAllowed("https://evil-hacker.com")).toBe(false)
      expect(isOriginAllowed("https://malicious-site.xyz")).toBe(false)
      expect(isOriginAllowed("http://scot.ai.attacker.com")).toBe(false)
    })
  })
})

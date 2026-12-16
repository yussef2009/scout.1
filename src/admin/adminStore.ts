import { supabase, type VerificationRequestRow, recordAdminAuditLog, isAuthorizedAdminOperation } from "../supabase"
import { STORAGE_KEYS } from "../services/storageKeys"

export interface AdminRegistration {
  id: string
  role: "Club" | "Scout"
  name: string
  email: string
  country: string
  city: string
  sport: string
  organizationType?: string
  licenseNumber?: string
  phone?: string
  benchmark?: string
  submittedAt: string
  status: "pending" | "verified" | "rejected"
  specialCode?: string
  verifiedAt?: string
  notes?: string
  profileId?: string
  documentType?: string
  documentUrl?: string
  proofFileName?: string
  updatedAt?: string
}

export interface SpecialCodeEntry {
  code: string
  role: "Club" | "Scout"
  issuedTo: string
  issuedAt: string
  status: "active" | "revoked"
  registrationId?: string
}

const STORAGE_KEY_REGISTRATIONS = STORAGE_KEYS.ADMIN_REGISTRATIONS
const STORAGE_KEY_CODES = STORAGE_KEYS.ADMIN_CODES

// Initial preloaded data so the admin portal is immediately functional and demonstrative
export const INITIAL_REGISTRATIONS: AdminRegistration[] = [
  {
    id: "REG-2026-CLUB-881",
    role: "Club",
    name: "Al Ahly SC Youth Academy",
    email: "academy@alahlyegypt.com",
    country: "Egypt",
    city: "Cairo",
    sport: "Soccer",
    organizationType: "Premier Youth Academy",
    licenseNumber: "EFA-YTH-2026-89",
    phone: "+20 100 555 8891",
    benchmark: "Sub-3.2s counter-press transition, 95% passing accuracy in final third",
    submittedAt: "Today, 14:20",
    status: "pending",
    documentType: "National Federation Club License",
    proofFileName: "al_ahly_academy_accreditation.pdf",
  },
  {
    id: "REG-2026-SCOUT-412",
    role: "Scout",
    name: "EMEA Pro Talent Network",
    email: "recruitment@emeascouts.eu",
    country: "Spain",
    city: "Madrid",
    sport: "Basketball",
    organizationType: "FIBA Licensed Agency",
    licenseNumber: "FIBA-EU-94812",
    phone: "+34 912 400 112",
    benchmark: "Evaluating wingers with 75+ cm vertical jump and high reactive agility",
    submittedAt: "Yesterday, 18:45",
    status: "pending",
    documentType: "FIBA Licensed Evaluator Badge",
    proofFileName: "fiba_talent_evaluator_94812.png",
  },
  {
    id: "REG-2026-CLUB-104",
    role: "Club",
    name: "Alexandria Falcons Sports Club",
    email: "contact@alexfalcons.org",
    country: "Egypt",
    city: "Alexandria",
    sport: "Basketball",
    organizationType: "Regional League Club",
    licenseNumber: "EBBF-ALX-441",
    phone: "+20 122 770 3341",
    benchmark: "High-cadence transition offense and shot release under 0.40s",
    submittedAt: "2 days ago",
    status: "verified",
    specialCode: "SCOT-CLUB-VIP",
    verifiedAt: "2 days ago",
    notes: "Official verification passed via Egyptian Basketball Federation credentials.",
    documentType: "National Club Registration License",
    proofFileName: "alex_falcons_cert.pdf",
  },
]

export const BASE_CLUB_CODES = [
  "SCOT-CLUB-VIP",
  "FIFA-ACAD-2026",
  "ELITE-CLUB-77",
]

export const BASE_SCOUT_CODES = [
  "SCOT-PRO-SCOUT",
  "UEFA-SCT-88",
  "FIBA-TALENT-99",
]

export function getAdminRegistrations(): AdminRegistration[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_REGISTRATIONS)
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_REGISTRATIONS, JSON.stringify(INITIAL_REGISTRATIONS))
      return INITIAL_REGISTRATIONS
    }
    return JSON.parse(raw) as AdminRegistration[]
  } catch {
    return INITIAL_REGISTRATIONS
  }
}

export function saveAdminRegistrations(regs: AdminRegistration[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_REGISTRATIONS, JSON.stringify(regs))
  } catch {}
}

export async function syncRegistrationsFromSupabase(): Promise<AdminRegistration[]> {
  try {
    const { data, error } = await supabase
      .from("verification_requests")
      .select("*, profiles(*)")
      .order("created_at", { ascending: false })

    if (error || !data || data.length === 0) {
      return getAdminRegistrations()
    }

    const localList = getAdminRegistrations()
    const converted: AdminRegistration[] = data.map((row: any) => {
      const p = row.profiles || {}
      const timeStr = row.created_at ? new Date(row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Recently"
      return {
        id: row.id,
        role: (row.role === "Club" || row.role === "Scout") ? row.role : (row.role?.toLowerCase() === "club" ? "Club" : "Scout"),
        name: row.organization_name || p.full_name || "Applicant Organization",
        email: p.email || "No email",
        country: p.country || "Egypt",
        city: p.city || "Alexandria",
        sport: p.sport || "Basketball",
        licenseNumber: row.license_number || p.license_number || undefined,
        phone: row.phone || p.phone || undefined,
        benchmark: row.notes || undefined,
        submittedAt: timeStr,
        status: row.status === "approved" ? "verified" : row.status === "rejected" ? "rejected" : "pending",
        notes: row.admin_feedback || undefined,
        profileId: row.profile_id,
        documentType: row.document_type || "Accreditation Badge & License",
        documentUrl: row.document_url || undefined,
        proofFileName: row.proof_file_name || undefined,
        updatedAt: row.updated_at || row.created_at || undefined,
      }
    })

    // Multi-tab Offline Sync Conflict Resolution:
    // Prevent stale remote "pending" records from silently overwriting local decisions ("verified" or "rejected")
    const merged: AdminRegistration[] = []
    const processedLocalIds = new Set<string>()
    const processedLocalEmails = new Set<string>()

    for (const remote of converted) {
      const localMatch = localList.find(
        (local) => local.id === remote.id || (Boolean(local.email) && local.email === remote.email)
      )

      if (!localMatch) {
        merged.push(remote)
      } else {
        processedLocalIds.add(localMatch.id)
        if (localMatch.email) processedLocalEmails.add(localMatch.email)

        const isLocalDecided = localMatch.status === "verified" || localMatch.status === "rejected"
        const isRemotePending = remote.status === "pending"

        if (isLocalDecided && isRemotePending) {
          // Local decision takes precedence over stale pending remote row
          merged.push({
            ...remote,
            status: localMatch.status,
            specialCode: localMatch.specialCode || remote.specialCode,
            verifiedAt: localMatch.verifiedAt || remote.verifiedAt,
            notes: localMatch.notes || remote.notes,
            updatedAt: localMatch.updatedAt || new Date().toISOString(),
          })
        } else {
          // Compare timestamps if available
          const remoteTime = remote.updatedAt ? new Date(remote.updatedAt).getTime() : 0
          const localTime = localMatch.updatedAt ? new Date(localMatch.updatedAt).getTime() : 0

          if (localTime > remoteTime && isLocalDecided) {
            merged.push({
              ...remote,
              status: localMatch.status,
              specialCode: localMatch.specialCode || remote.specialCode,
              verifiedAt: localMatch.verifiedAt || remote.verifiedAt,
              notes: localMatch.notes || remote.notes,
              updatedAt: localMatch.updatedAt,
            })
          } else {
            merged.push({
              ...remote,
              specialCode: remote.specialCode || localMatch.specialCode,
              notes: remote.notes || localMatch.notes,
            })
          }
        }
      }
    }

    // Append any local registrations that don't exist remotely at all
    for (const local of localList) {
      if (!processedLocalIds.has(local.id) && (!local.email || !processedLocalEmails.has(local.email))) {
        merged.push(local)
      }
    }

    saveAdminRegistrations(merged)
    return merged
  } catch (err) {
    console.warn("syncRegistrationsFromSupabase fallback to local:", err)
    return getAdminRegistrations()
  }
}

export async function submitClubOrScoutRegistrationAsync(
  app: Omit<AdminRegistration, "id" | "submittedAt" | "status">
): Promise<{ success: boolean; data: AdminRegistration; error?: string }> {
  const all = getAdminRegistrations()
  const randomNum = Math.floor(100 + Math.random() * 900)
  const id = `REG-2026-${app.role.toUpperCase()}-${randomNum}`
  const nowIso = new Date().toISOString()
  const newReg: AdminRegistration = {
    ...app,
    id,
    submittedAt: "Just now",
    status: "pending",
    updatedAt: nowIso,
  }
  const updated = [newReg, ...all]
  saveAdminRegistrations(updated)

  let remoteError: string | undefined

  try {
    let profileId = app.profileId
    if (!profileId && app.email) {
      const { data } = await supabase.from("profiles").select("id").eq("email", app.email).maybeSingle()
      if (data?.id) profileId = data.id
    }

    if (profileId) {
      const { error } = await supabase.from("verification_requests").insert({
        profile_id: profileId,
        role: app.role,
        organization_name: app.name,
        license_number: app.licenseNumber,
        phone: app.phone,
        document_type: app.documentType || "Accreditation Badge & License",
        proof_file_name: app.proofFileName || "credential_proof.pdf",
        notes: app.benchmark,
        status: "pending",
      })
      if (error) {
        remoteError = error.message
      }
    }
  } catch (err: any) {
    remoteError = err?.message || "Failed to push verification request to database"
  }

  return {
    success: true,
    data: newReg,
    ...(remoteError ? { error: remoteError } : {}),
  }
}

export function submitClubOrScoutRegistration(
  app: Omit<AdminRegistration, "id" | "submittedAt" | "status">
): AdminRegistration {
  const all = getAdminRegistrations()
  const randomNum = Math.floor(100 + Math.random() * 900)
  const id = `REG-2026-${app.role.toUpperCase()}-${randomNum}`
  const nowIso = new Date().toISOString()
  const newReg: AdminRegistration = {
    ...app,
    id,
    submittedAt: "Just now",
    status: "pending",
    updatedAt: nowIso,
  }
  const updated = [newReg, ...all]
  saveAdminRegistrations(updated)

  // Asynchronously push to Supabase with proper rejection handling
  submitClubOrScoutRegistrationAsync(app).catch((e) => {
    console.warn("Async Supabase request dispatch ignored:", e)
  })

  return newReg
}

export function generateSpecialCode(role: "Club" | "Scout", entityName?: string): string {
  const prefix = role === "Club" ? "SCOT-CLUB" : "SCOT-SCOUT"
  const randNum = Math.floor(1000 + Math.random() * 9000)
  const letters = ["VIP", "PRO", "ELITE", "ACAD", "NET"][Math.floor(Math.random() * 5)]
  return `${prefix}-${randNum}-${letters}`
}

export async function verifyAndApproveRegistrationAsync(
  id: string,
  notes?: string,
  adminEmail?: string
): Promise<{ success: boolean; code?: string; reg?: AdminRegistration; error?: string }> {
  const all = getAdminRegistrations()
  const target = all.find((r) => r.id === id)
  if (!target) {
    return { success: false, error: "Registration not found." }
  }

  const issuedCode = target.specialCode || generateSpecialCode(target.role, target.name)
  const nowIso = new Date().toISOString()
  const updated: AdminRegistration[] = all.map((r) => {
    if (r.id !== id) return r
    return {
      ...r,
      status: "verified",
      specialCode: issuedCode,
      verifiedAt: "Just now",
      updatedAt: nowIso,
      notes: notes || "Verified and issued cryptographic access credentials by Scot Administration.",
    }
  })
  saveAdminRegistrations(updated)

  // Store in special code registry
  addSpecialCode({
    code: issuedCode,
    role: target.role,
    issuedTo: target.name,
    issuedAt: "Just now",
    status: "active",
    registrationId: id,
  })

  let remoteError: string | undefined

  try {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    if (isUuid) {
      const { error: vError } = await supabase
        .from("verification_requests")
        .update({
          status: "approved",
          admin_feedback: notes || "Approved by Scot Admin",
          reviewed_at: nowIso,
        })
        .eq("id", id)
      if (vError) remoteError = vError.message
    }

    let targetProfileId = target.profileId
    if (!targetProfileId && target.email) {
      const { data } = await supabase.from("profiles").select("id").eq("email", target.email).maybeSingle()
      if (data?.id) targetProfileId = data.id
    }

    if (targetProfileId) {
      const { error: pError } = await supabase
        .from("profiles")
        .update({
          is_verified: true,
          status: "active",
          role: target.role === "Club" ? "Club" : "Scout",
        })
        .eq("id", targetProfileId)
      if (pError) remoteError = remoteError ? `${remoteError}; ${pError.message}` : pError.message
    }

    await recordAdminAuditLog({
      action: "APPROVE_ACCREDITATION",
      target_type: "verification_request",
      target_id: id,
      admin_email: adminEmail || "admin@scot.io",
      details: {
        organization: target.name,
        role: target.role,
        issuedCode,
        notes,
      },
    })
  } catch (e: any) {
    remoteError = e?.message || "Failed to synchronize approval to database"
  }

  const updatedTarget = updated.find((r) => r.id === id)
  return {
    success: true,
    code: issuedCode,
    reg: updatedTarget,
    ...(remoteError ? { error: remoteError } : {}),
  }
}

export function verifyAndApproveRegistration(
  id: string,
  notes?: string,
  adminEmail?: string
): { success: boolean; code?: string; reg?: AdminRegistration; error?: string } {
  const all = getAdminRegistrations()
  const target = all.find((r) => r.id === id)
  if (!target) return { success: false, error: "Registration not found." }

  const issuedCode = target.specialCode || generateSpecialCode(target.role, target.name)
  const nowIso = new Date().toISOString()
  const updated: AdminRegistration[] = all.map((r) => {
    if (r.id !== id) return r
    return {
      ...r,
      status: "verified",
      specialCode: issuedCode,
      verifiedAt: "Just now",
      updatedAt: nowIso,
      notes: notes || "Verified and issued cryptographic access credentials by Scot Administration.",
    }
  })
  saveAdminRegistrations(updated)

  // Store in special code registry
  addSpecialCode({
    code: issuedCode,
    role: target.role,
    issuedTo: target.name,
    issuedAt: "Just now",
    status: "active",
    registrationId: id,
  })

  // Synchronize in background with explicit rejection guard
  verifyAndApproveRegistrationAsync(id, notes, adminEmail).catch((e) => {
    console.warn("Async Supabase approval sync exception:", e)
  })

  return { success: true, code: issuedCode, reg: updated.find((r) => r.id === id) }
}

export async function rejectRegistrationAsync(
  id: string,
  reason?: string,
  adminEmail?: string
): Promise<{ success: boolean; data?: AdminRegistration; error?: string }> {
  const all = getAdminRegistrations()
  const target = all.find((r) => r.id === id)
  if (!target) {
    return { success: false, error: "Registration not found." }
  }

  const nowIso = new Date().toISOString()
  const updated = all.map((r) => {
    if (r.id !== id) return r
    return {
      ...r,
      status: "rejected" as const,
      updatedAt: nowIso,
      notes: reason || "Credentials could not be verified with sporting regulatory body.",
    }
  })
  saveAdminRegistrations(updated)

  let remoteError: string | undefined

  try {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    if (isUuid) {
      const { error } = await supabase
        .from("verification_requests")
        .update({
          status: "rejected",
          admin_feedback: reason || "Credentials could not be verified",
          reviewed_at: nowIso,
        })
        .eq("id", id)
      if (error) remoteError = error.message
    }

    await recordAdminAuditLog({
      action: "REJECT_ACCREDITATION",
      target_type: "verification_request",
      target_id: id,
      admin_email: adminEmail || "admin@scot.io",
      details: {
        organization: target?.name,
        role: target?.role,
        reason,
      },
    })
  } catch (e: any) {
    remoteError = e?.message || "Failed to synchronize rejection to database"
  }

  const updatedTarget = updated.find((r) => r.id === id)
  return {
    success: true,
    data: updatedTarget,
    ...(remoteError ? { error: remoteError } : {}),
  }
}

export function rejectRegistration(id: string, reason?: string, adminEmail?: string): boolean {
  const all = getAdminRegistrations()
  const target = all.find((r) => r.id === id)
  if (!target) return false

  const nowIso = new Date().toISOString()
  const updated = all.map((r) => {
    if (r.id !== id) return r
    return {
      ...r,
      status: "rejected" as const,
      updatedAt: nowIso,
      notes: reason || "Credentials could not be verified with sporting regulatory body.",
    }
  })
  saveAdminRegistrations(updated)

  // Synchronize in background with explicit rejection guard
  rejectRegistrationAsync(id, reason, adminEmail).catch((e) => {
    console.warn("Async Supabase rejection sync exception:", e)
  })

  return true
}

export function getSpecialCodes(): SpecialCodeEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CODES)
    if (!raw) {
      const initial: SpecialCodeEntry[] = [
        { code: "SCOT-CLUB-VIP", role: "Club", issuedTo: "Alexandria Falcons Sports Club", issuedAt: "2 days ago", status: "active" },
        { code: "FIFA-ACAD-2026", role: "Club", issuedTo: "FIFA Regional Talent Academy", issuedAt: "5 days ago", status: "active" },
        { code: "ELITE-CLUB-77", role: "Club", issuedTo: "Elite Development Center", issuedAt: "1 week ago", status: "active" },
        { code: "SCOT-PRO-SCOUT", role: "Scout", issuedTo: "European Scouting Bureau", issuedAt: "3 days ago", status: "active" },
        { code: "UEFA-SCT-88", role: "Scout", issuedTo: "UEFA Talent Evaluation Group", issuedAt: "1 week ago", status: "active" },
        { code: "FIBA-TALENT-99", role: "Scout", issuedTo: "FIBA Certified Evaluators", issuedAt: "2 weeks ago", status: "active" },
      ]
      localStorage.setItem(STORAGE_KEY_CODES, JSON.stringify(initial))
      return initial
    }
    return JSON.parse(raw) as SpecialCodeEntry[]
  } catch {
    return []
  }
}

export function addSpecialCode(entry: SpecialCodeEntry): void {
  try {
    const all = getSpecialCodes()
    const filtered = all.filter((c) => c.code.toUpperCase() !== entry.code.toUpperCase())
    localStorage.setItem(STORAGE_KEY_CODES, JSON.stringify([entry, ...filtered]))
  } catch {}
}

export function revokeSpecialCode(code: string): void {
  try {
    const clean = code.trim().toUpperCase()
    const all = getSpecialCodes()
    const existing = all.find((c) => c.code.toUpperCase() === clean)
    let updated: SpecialCodeEntry[]
    if (existing) {
      updated = all.map((c) => (c.code.toUpperCase() === clean ? { ...c, status: "revoked" as const } : c))
    } else {
      // Record revocation for default base codes or new entries
      const isBaseClub = BASE_CLUB_CODES.includes(clean)
      updated = [
        ...all,
        {
          code: clean,
          role: isBaseClub ? "Club" : "Scout",
          issuedTo: "Revoked System Credential",
          issuedAt: "Just now",
          status: "revoked" as const,
        },
      ]
    }
    localStorage.setItem(STORAGE_KEY_CODES, JSON.stringify(updated))
  } catch {}
}

export function isValidClubCode(code: string): boolean {
  const clean = code.trim().toUpperCase()
  if (!clean) return false
  const specialCodes = getSpecialCodes()
  const matching = specialCodes.find((c) => c.code.toUpperCase() === clean)
  if (matching) {
    return matching.role === "Club" && matching.status === "active"
  }
  return BASE_CLUB_CODES.includes(clean)
}

export function isValidScoutCode(code: string): boolean {
  const clean = code.trim().toUpperCase()
  if (!clean) return false
  const specialCodes = getSpecialCodes()
  const matching = specialCodes.find((c) => c.code.toUpperCase() === clean)
  if (matching) {
    return matching.role === "Scout" && matching.status === "active"
  }
  return BASE_SCOUT_CODES.includes(clean)
}

export function getAllClubCodes(): string[] {
  const specialCodes = getSpecialCodes()
  const revoked = new Set(specialCodes.filter((c) => c.status === "revoked").map((c) => c.code.toUpperCase()))
  const activeCustom = specialCodes
    .filter((c) => c.role === "Club" && c.status === "active")
    .map((c) => c.code.toUpperCase())
  const validBase = BASE_CLUB_CODES.filter((c) => !revoked.has(c))
  return Array.from(new Set([...validBase, ...activeCustom]))
}

export function getAllScoutCodes(): string[] {
  const specialCodes = getSpecialCodes()
  const revoked = new Set(specialCodes.filter((c) => c.status === "revoked").map((c) => c.code.toUpperCase()))
  const activeCustom = specialCodes
    .filter((c) => c.role === "Scout" && c.status === "active")
    .map((c) => c.code.toUpperCase())
  const validBase = BASE_SCOUT_CODES.filter((c) => !revoked.has(c))
  return Array.from(new Set([...validBase, ...activeCustom]))
}

import { STORAGE_KEYS } from "./storageKeys"

export interface CachedAuthUser {
  id: string
  email: string
  name: string
  username?: string
  role: string
  sport: string
  plan?: string
  savedAt: number
}

const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000 // 30 days

function isValidCachedUser(value: unknown): value is CachedAuthUser {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  const obj = value as Record<string, unknown>
  if (
    typeof obj.id !== "string" ||
    !obj.id ||
    typeof obj.email !== "string" ||
    typeof obj.name !== "string" ||
    typeof obj.role !== "string" ||
    typeof obj.sport !== "string" ||
    typeof obj.savedAt !== "number" ||
    !Number.isFinite(obj.savedAt)
  ) {
    return false
  }
  if (obj.username !== undefined && typeof obj.username !== "string") return false
  if (obj.plan !== undefined && typeof obj.plan !== "string") return false
  return true
}

export function isRememberMe(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.REMEMBER_ME) !== "false"
  } catch {
    return true
  }
}

export function setRememberMe(remember: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEYS.REMEMBER_ME, remember ? "true" : "false")
  } catch {}
  try {
    sessionStorage.setItem(STORAGE_KEYS.SESSION_MARKER, "1")
  } catch {}
  if (!remember) {
    clearAuthCache()
  }
}

export function markSessionActive(): void {
  try {
    sessionStorage.setItem(STORAGE_KEYS.SESSION_MARKER, "1")
  } catch {}
}

export function shouldForgetSessionOnBoot(): boolean {
  try {
    const rememberVal = localStorage.getItem(STORAGE_KEYS.REMEMBER_ME)
    const marker = sessionStorage.getItem(STORAGE_KEYS.SESSION_MARKER)
    return rememberVal === "false" && !marker
  } catch {
    return false
  }
}

export function readAuthCache(): CachedAuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUTH_CACHE)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!isValidCachedUser(parsed)) {
      localStorage.removeItem(STORAGE_KEYS.AUTH_CACHE)
      return null
    }
    if (Date.now() - parsed.savedAt > CACHE_TTL_MS || parsed.savedAt > Date.now() + 60_000) {
      localStorage.removeItem(STORAGE_KEYS.AUTH_CACHE)
      return null
    }
    return parsed
  } catch {
    try {
      localStorage.removeItem(STORAGE_KEYS.AUTH_CACHE)
    } catch {}
    return null
  }
}

export function writeAuthCache(user: CachedAuthUser): void {
  if (!isRememberMe()) return
  try {
    const safeSnapshot: CachedAuthUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      username: user.username,
      role: user.role,
      sport: user.sport,
      plan: user.plan,
      savedAt: typeof user.savedAt === "number" ? user.savedAt : Date.now(),
    }
    localStorage.setItem(STORAGE_KEYS.AUTH_CACHE, JSON.stringify(safeSnapshot))
  } catch {}
}

export function clearAuthCache(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.AUTH_CACHE)
  } catch {}
}

export function getLastEmail(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.LAST_EMAIL) || ""
  } catch {
    return ""
  }
}

export function setLastEmail(email: string): void {
  try {
    const trimmed = email.trim()
    if (trimmed) {
      localStorage.setItem(STORAGE_KEYS.LAST_EMAIL, trimmed)
    }
  } catch {}
}

export type AuthMode = "Register" | "Sign in"
export type AuthProvider = "google" | "facebook"

export type AuthPayload = {
  mode: AuthMode
  role: string
  sport: string
  name: string
  username?: string
  position?: string
  email: string
  password: string
  country: string
  city: string
  specialCode?: string
  isAccredited?: boolean
  remember?: boolean
}

export type AuthProfileDraft = Omit<AuthPayload, "password" | "email">

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
}

export function authProfileDraft(value: unknown): Partial<AuthProfileDraft> {
  if (!isRecord(value)) return {}
  return {
    mode:
      value.mode === "Register" || value.mode === "Sign in"
        ? value.mode
        : undefined,
    role: typeof value.role === "string" ? value.role : undefined,
    sport: typeof value.sport === "string" ? value.sport : undefined,
    name: typeof value.name === "string" ? value.name : undefined,
    username: typeof value.username === "string" ? value.username : undefined,
    position: typeof value.position === "string" ? value.position : undefined,
    country: typeof value.country === "string" ? value.country : undefined,
    city: typeof value.city === "string" ? value.city : undefined,
    specialCode:
      typeof value.specialCode === "string" ? value.specialCode : undefined,
    isAccredited:
      typeof value.isAccredited === "boolean" ? value.isAccredited : undefined,
    remember: typeof value.remember === "boolean" ? value.remember : undefined,
  }
}

/**
 * SCOT Platform - Administrator Session Verification
 *
 * Admin access is backed exclusively by authenticated Supabase Auth sessions
 * and active admin records stored in public.profiles (enforced by database RLS).
 * No credentials, emails, hashes, or session signatures are embedded client-side.
 */

import { STORAGE_KEYS } from "../services/storageKeys";
import { supabase } from "../supabase";

export interface AdminAccount {
  id: string;
  email: string;
  name: string;
  role: string;
  sport?: string;
  country?: string;
  city?: string;
}

export const ADMIN_SESSION_STORAGE_KEY = STORAGE_KEYS.ADMIN_SESSION;

/**
 * Verifies that the current Supabase Auth session belongs to an active
 * administrator in public.profiles. Returns null for guests, non-admins,
 * suspended/banned accounts, or query failures.
 */
export async function verifySupabaseAdminSession(): Promise<AdminAccount | null> {
  try {
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    const user = !sessionError ? sessionData?.session?.user : null;
    if (!user) return null;

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, email, full_name, role, status, sport, country, city")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || !profile) return null;

    const roleLower = typeof profile.role === "string" ? profile.role.trim().toLowerCase() : "";
    const statusLower = typeof profile.status === "string" ? profile.status.trim().toLowerCase() : "";
    if (roleLower !== "admin" || statusLower !== "active") {
      return null;
    }

    return {
      id: profile.id,
      email: profile.email || user.email || "",
      name: profile.full_name || user.email || "Administrator",
      role: profile.role,
      sport: profile.sport || undefined,
      country: profile.country || undefined,
      city: profile.city || undefined,
    };
  } catch {
    return null;
  }
}

/**
 * Clears any legacy admin session entry from browser storage.
 */
export function clearActiveAdminSession(): void {
  try {
    sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
  } catch (err) {
    console.warn("Unable to clear admin session:", err);
  }
}

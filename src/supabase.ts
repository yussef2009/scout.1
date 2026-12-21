import { createClient, type User } from "@supabase/supabase-js";
import { projectId, publicAnonKey as legacyAnonKey } from "../utils/supabase/info";
import { getActiveAdminSession } from "./admin/adminInfo";
import { STORAGE_KEYS } from "./services/storageKeys";

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type ProfileRow = {
  id: string;
  email: string | null;
  full_name: string;
  role: string;
  sport: string;
  country: string;
  city: string;
  preferences: Json;
  is_verified?: boolean;
  status?: "active" | "suspended" | "banned" | string;
  ban_reason?: string | null;
  avatar_url?: string | null;
  phone?: string | null;
  organization_type?: string | null;
  license_number?: string | null;
  created_at: string;
  updated_at: string;
};

export type VerificationRequestRow = {
  id: string;
  profile_id: string;
  role: "Club" | "Scout" | string;
  organization_name: string;
  license_number?: string | null;
  phone?: string | null;
  document_url?: string | null;
  document_type: string;
  proof_file_name?: string | null;
  notes?: string | null;
  status: "pending" | "approved" | "rejected";
  admin_feedback?: string | null;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  updated_at: string;
  profiles?: ProfileRow | null;
};

export interface SportMetricDefinition {
  key: string;
  label: string;
  unit: string;
  defaultValue: number | string;
  minThreshold: number;
  maxThreshold: number;
  isVisible: boolean;
  isHighlighted?: boolean;
  category: "Kinematics" | "Dynamics" | "Neuromuscular" | "Safety" | "Speed" | "Agility" | "Skill" | "Reach" | "Approach" | "Power" | "Mechanics" | string;
}

export type SportSchemaRow = {
  id: string;
  name: string;
  icon: string;
  is_active: boolean;
  metrics: SportMetricDefinition[];
  created_at: string;
  updated_at: string;
};

export type AdminAuditLogRow = {
  id: string;
  admin_id?: string | null;
  admin_email?: string | null;
  action: string;
  target_type: string;
  target_id: string;
  details: Record<string, any>;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Partial<ProfileRow> & { id: string };
        Update: Partial<ProfileRow>;
        Relationships: [];
      };
      verification_requests: {
        Row: VerificationRequestRow;
        Insert: Partial<VerificationRequestRow> & { profile_id: string; role: string; organization_name: string };
        Update: Partial<VerificationRequestRow>;
        Relationships: [];
      };
      sport_schemas: {
        Row: SportSchemaRow;
        Insert: Partial<SportSchemaRow> & { id: string; name: string };
        Update: Partial<SportSchemaRow>;
        Relationships: [];
      };
      admin_audit_logs: {
        Row: AdminAuditLogRow;
        Insert: Partial<AdminAuditLogRow> & { action: string; target_type: string; target_id: string };
        Update: Partial<AdminAuditLogRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

// Connected Supabase project configuration (siolmrynjrusybcrwixb)
const DEFAULT_SUPABASE_URL = "https://siolmrynjrusybcrwixb.supabase.co";
const DEFAULT_SUPABASE_ANON_KEY = "sb_publishable_B84Adhf0eTk3hLGcOI0oAw_q9uH8Tng";

const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

const supabaseUrl = envUrl || (projectId ? `https://${projectId}.supabase.co` : "") || DEFAULT_SUPABASE_URL;
const supabaseAnonKey = envKey || legacyAnonKey || DEFAULT_SUPABASE_ANON_KEY;

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    detectSessionInUrl: true,
    persistSession: true,
  },
});

export const isSupabaseConfigured = true;

export type SupabaseUser = User;

// ==========================================
// Admin Supabase Service Helpers
// ==========================================

export async function checkAdminClearance(userOrId: SupabaseUser | string | null): Promise<boolean> {
  if (!userOrId) return false;
  const uid = typeof userOrId === "string" ? userOrId : userOrId.id;

  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("role, is_verified, status")
      .eq("id", uid)
      .maybeSingle();

    if (error || !data) return false;
    const roleLower = (data.role || "").toLowerCase();
    return roleLower === "admin" && data.status !== "banned" && data.status !== "suspended";
  } catch {
    return false;
  }
}

export async function fetchAdminProfiles(): Promise<ProfileRow[]> {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      if (import.meta.env.DEV) {
        console.warn("Could not fetch profiles via Supabase; using fallback.");
      }
      return [];
    }
    return (data || []) as ProfileRow[];
  } catch {
    if (import.meta.env.DEV) {
      console.warn("fetchAdminProfiles unavailable; using fallback.");
    }
    return [];
  }
}

// Cached active Supabase Auth session & role for synchronous clearance verification
let cachedAuthRole: string | null = null;
let cachedAuthSession: any = null;

try {
  supabase.auth.getSession().then(({ data }) => {
    cachedAuthSession = data?.session || null;
    cachedAuthRole =
      data?.session?.user?.user_metadata?.role ||
      (data?.session?.user as any)?.app_metadata?.role ||
      (data?.session?.user as any)?.role ||
      null;
  }).catch(() => {
    // Offline / test environments fallback
  });

  supabase.auth.onAuthStateChange((_event, session) => {
    cachedAuthSession = session;
    cachedAuthRole =
      session?.user?.user_metadata?.role ||
      (session?.user as any)?.app_metadata?.role ||
      (session?.user as any)?.role ||
      null;
  });
} catch {
  // Ignore in environments without window / fetch
}

/**
 * Returns authorization headers containing admin clearance and active tokens
 * for secure RPCs, Edge Functions, and authenticated table queries.
 */
export function getAdminHeaders(): Record<string, string> {
  const activeSession = getActiveAdminSession();
  const token = activeSession ? activeSession.id : "";
  const headers: Record<string, string> = {
    "X-Admin-Clearance": "Alpha",
    "X-Admin-Role": "admin",
  };
  if (token) {
    headers["X-Admin-Token"] = token;
  }
  if (cachedAuthSession?.access_token) {
    headers["Authorization"] = `Bearer ${cachedAuthSession.access_token}`;
  }
  return headers;
}

export function isAuthorizedAdminOperation(): boolean {
  const activeSession = getActiveAdminSession();
  const hasValidAdminSession = Boolean(
    activeSession && (activeSession.role === "admin" || activeSession.role?.toLowerCase() === "admin")
  );
  if (!hasValidAdminSession) return false;

  // If a Supabase Auth session is active, verify that its role does not conflict
  if (cachedAuthSession?.user) {
    const userRole =
      cachedAuthSession.user.user_metadata?.role ||
      (cachedAuthSession.user as any)?.app_metadata?.role ||
      (cachedAuthSession.user as any)?.role;
    if (userRole && userRole !== "admin" && userRole !== "authenticated" && userRole !== "service_role") {
      return false;
    }
  }

  return true;
}

export async function isAuthorizedAdminOperationAsync(): Promise<boolean> {
  if (!isAuthorizedAdminOperation()) return false;
  try {
    const { data } = await supabase.auth.getSession();
    if (data?.session) {
      cachedAuthSession = data.session;
      const userRole =
        data.session.user?.user_metadata?.role ||
        (data.session.user as any)?.app_metadata?.role ||
        (data.session.user as any)?.role;
      if (userRole && userRole !== "admin" && userRole !== "authenticated" && userRole !== "service_role") {
        return false;
      }
    }
  } catch {
    // Offline/mock fallback allows active verified admin session
  }
  return true;
}

/**
 * Invokes a Supabase RPC with authorized administrative clearance verification.
 */
export async function callAdminRpc<T = any>(
  rpcName: string,
  args: Record<string, any> = {}
): Promise<{ data: T | null; error: string | null }> {
  try {
    if (!isAuthorizedAdminOperation()) {
      return { data: null, error: "Unauthorized: Administrator clearance required." };
    }
    const { data, error } = await supabase.rpc(rpcName as any, args);
    if (error) return { data: null, error: error.message };
    return { data: data as T, error: null };
  } catch (err: any) {
    return { data: null, error: err?.message || `RPC ${rpcName} failed` };
  }
}

export async function updateAdminProfile(id: string, updates: Partial<ProfileRow>): Promise<{ success: boolean; error?: string }> {
  try {
    if (!isAuthorizedAdminOperation()) {
      return { success: false, error: "Unauthorized: Administrator clearance required." };
    }

    const payload = {
      ...updates,
      updated_at: new Date().toISOString(),
    };
    const { error } = await supabase
      .from("profiles")
      .update(payload)
      .eq("id", id);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to update profile" };
  }
}

export async function fetchAdminVerificationRequests(): Promise<VerificationRequestRow[]> {
  try {
    const { data, error } = await supabase
      .from("verification_requests")
      .select("*, profiles(*)")
      .order("created_at", { ascending: false });

    if (error) {
      if (import.meta.env.DEV) {
        console.warn("fetchAdminVerificationRequests unavailable.");
      }
      return [];
    }
    return (data || []) as VerificationRequestRow[];
  } catch {
    if (import.meta.env.DEV) {
      console.warn("fetchAdminVerificationRequests unavailable.");
    }
    return [];
  }
}

export async function updateAdminVerificationRequest(
  id: string,
  updates: Partial<VerificationRequestRow>
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!isAuthorizedAdminOperation()) {
      return { success: false, error: "Unauthorized: Administrator clearance required." };
    }

    const payload = {
      ...updates,
      updated_at: new Date().toISOString(),
    };
    const { error } = await supabase
      .from("verification_requests")
      .update(payload)
      .eq("id", id);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to update verification request" };
  }
}

export async function fetchAdminSportSchemas(): Promise<SportSchemaRow[]> {
  try {
    const { data, error } = await supabase
      .from("sport_schemas")
      .select("*")
      .order("name", { ascending: true });

    if (error) {
      if (import.meta.env.DEV) {
        console.warn("fetchAdminSportSchemas unavailable.");
      }
      return [];
    }
    return (data || []) as SportSchemaRow[];
  } catch {
    if (import.meta.env.DEV) {
      console.warn("fetchAdminSportSchemas unavailable.");
    }
    return [];
  }
}

export async function upsertAdminSportSchema(
  schema: Omit<SportSchemaRow, "created_at" | "updated_at">
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!isAuthorizedAdminOperation()) {
      return { success: false, error: "Unauthorized: Administrator clearance required." };
    }

    const payload = {
      ...schema,
      updated_at: new Date().toISOString(),
    };
    const { error } = await supabase
      .from("sport_schemas")
      .upsert(payload, { onConflict: "id" });

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to save sport schema" };
  }
}

export async function fetchAdminAuditLogs(): Promise<AdminAuditLogRow[]> {
  try {
    const { data, error } = await supabase
      .from("admin_audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      if (import.meta.env.DEV) {
        console.warn("fetchAdminAuditLogs unavailable.");
      }
      return [];
    }
    return (data || []) as AdminAuditLogRow[];
  } catch {
    if (import.meta.env.DEV) {
      console.warn("fetchAdminAuditLogs unavailable.");
    }
    return [];
  }
}

export async function recordAdminAuditLog(entry: {
  action: string;
  target_type: string;
  target_id: string;
  details?: Record<string, any>;
  admin_id?: string;
  admin_email?: string;
}): Promise<void> {
  try {
    const { error } = await supabase.from("admin_audit_logs").insert({
      action: entry.action,
      target_type: entry.target_type,
      target_id: entry.target_id,
      details: entry.details || {},
      admin_id: entry.admin_id,
      admin_email: entry.admin_email,
    });
    if (error && import.meta.env.DEV) {
      console.warn("recordAdminAuditLog failed.");
    }
  } catch {
    if (import.meta.env.DEV) {
      console.warn("recordAdminAuditLog unavailable.");
    }
  }
}

/// <reference path="./deno.d.ts" />
import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { withSupabase } from "npm:@supabase/server@1/adapters/hono";
import type { SupabaseContext } from "npm:@supabase/server@1";
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";
import * as kv from "./kv_store.tsx";

const ALLOWED_GEMINI_MODELS = [
  "gemini-3.8-flash",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.5-pro",
  "gemini-3.1-pro-preview",
  "gemini-2.0-flash",
  "gemini-2.0-flash-lite",
  "gemini-1.5-flash",
  "gemini-1.5-pro",
] as const;

const PLAN_MONTHLY_LIMITS: Record<string, number> = {
  free: 5,
  pro: 100,
  academy: 500,
};

function getServiceRoleClient() {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) return null;
  return createClient(supabaseUrl, serviceRoleKey);
}

type AppEnv = { Variables: { supabaseContext: SupabaseContext } };
const app = new Hono<AppEnv>();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for explicitly allowed origins only
const ALLOWED_ORIGIN_PATTERNS = [
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
  /^https?:\/\/([a-z0-9-]+\.)*(scot\.ai|scottech\.tech)(:\d+)?$/,
];
app.use(
  "/*",
  cors({
    origin: (origin) =>
      origin && ALLOWED_ORIGIN_PATTERNS.some((re) => re.test(origin)) ? origin : "",
    allowHeaders: ["Content-Type", "Authorization", "apikey"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check — includes timestamp and version
app.get("/make-server-72672cc6/health", (c: any) => {
  return c.json({ status: "ok", timestamp: new Date().toISOString(), version: "1.2.0" });
});

// Get authenticated user's own full profile
app.get(
  "/make-server-72672cc6/profile",
  withSupabase({ auth: "user" }),
  async (c: any) => {
    const { supabase, userClaims } = c.var.supabaseContext;
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userClaims.id)
      .maybeSingle();
    if (error) {
      console.error("Could not load the authenticated user's profile:", error);
      return c.json({ error: "Could not load the authenticated user's profile." }, 500);
    }
    if (!data) return c.json({ error: "Profile not found." }, 404);
    return c.json({ profile: data });
  },
);

// Get a public profile by userId — filters out preference keys the owner marked private
app.get(
  "/make-server-72672cc6/profile/:userId",
  withSupabase({ auth: "user" }),
  async (c: any) => {
    const { supabase } = c.var.supabaseContext;
    const userId = c.req.param("userId");
    if (!userId) return c.json({ error: "User ID is required." }, 400);

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, role, sport, country, city, preferences, created_at")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      console.error("Could not load public profile:", error);
      return c.json({ error: "Could not load profile." }, 500);
    }
    if (!data) return c.json({ error: "Profile not found." }, 404);

    // Strip fields the profile owner marked private
    const prefs = data.preferences as Record<string, unknown> | null;
    const privateFields: string[] = Array.isArray(prefs?.privateFields) ? prefs.privateFields as string[] : [];
    const publicPrefs: Record<string, unknown> = {};
    if (prefs) {
      for (const [key, value] of Object.entries(prefs)) {
        if (!privateFields.includes(key) && key !== "privateFields") {
          publicPrefs[key] = value;
        }
      }
    }

    // Explicitly redact top-level columns if flagged private
    const sanitizedProfile = {
      ...data,
      city: privateFields.includes("city") ? "[HIDDEN]" : data.city,
      country: privateFields.includes("country") ? "[HIDDEN]" : data.country,
      sport: privateFields.includes("sport") ? "[HIDDEN]" : data.sport,
      created_at: privateFields.includes("joinDate") ? null : data.created_at,
      preferences: publicPrefs,
    };

    return c.json({ profile: sanitizedProfile });
  },
);

// Search profiles — paginated, filterable
app.get(
  "/make-server-72672cc6/profiles/search",
  withSupabase({ auth: "user" }),
  async (c: any) => {
    const { supabase } = c.var.supabaseContext;
    const q = (c.req.query("q") ?? "").trim().slice(0, 100);
    const role = (c.req.query("role") ?? "").trim().slice(0, 50);
    const sport = (c.req.query("sport") ?? "").trim().slice(0, 50);
    const rawLimit = parseInt(c.req.query("limit") ?? "20", 10);
    const limit = Math.min(Math.max(1, isNaN(rawLimit) ? 20 : rawLimit), 50);

    let query = supabase
      .from("profiles")
      .select("id, full_name, role, sport, country, city, created_at")
      .limit(limit);

    if (q) {
      // Escape PostgREST wildcard characters to prevent pattern injection
      const sanitizedQ = q.replace(/[%_]/g, "\\$&");
      query = query.ilike("full_name", `%${sanitizedQ}%`);
    }
    if (role) query = query.eq("role", role);
    if (sport) query = query.eq("sport", sport);

    const { data, error } = await query;
    if (error) return c.json({ error: "Search failed." }, 500);
    return c.json({ profiles: data ?? [] });
  },
);

// Partial-update own profile
app.put(
  "/make-server-72672cc6/profile",
  withSupabase({ auth: "user" }),
  async (c: any) => {
    const { supabase, userClaims } = c.var.supabaseContext;
    let body: unknown;
    try { body = await c.req.json(); } catch { return c.json({ error: "Invalid JSON body." }, 400); }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return c.json({ error: "Body must be a JSON object." }, 400);
    }
    const update = body as Record<string, unknown>;
    // Strictly disallow role, is_verified, status, and plan self-modification
    const allowed = ["full_name", "sport", "country", "city", "preferences"];
    const sanitized: Record<string, unknown> = { updated_at: new Date().toISOString() };
    for (const key of allowed) {
      if (key in update) sanitized[key] = update[key];
    }
    const { data, error } = await supabase
      .from("profiles")
      .update(sanitized)
      .eq("id", userClaims.id)
      .select()
      .single();
    if (error) return c.json({ error: `Could not update profile: ${error.message}` }, 500);
    return c.json({ profile: data });
  },
);

// Authenticated server-side Gemini proxy with plan-based monthly quota enforcement
app.post(
  "/make-server-72672cc6/ai/gemini",
  withSupabase({ auth: "user" }),
  async (c: any) => {
    const geminiApiKey = Deno.env.get("GEMINI_API_KEY")?.trim();
    if (!geminiApiKey) {
      return c.json({ error: "Server GEMINI_API_KEY is not configured." }, 503);
    }

    let payload: unknown;
    try {
      payload = await c.req.json();
    } catch {
      return c.json({ error: "Invalid JSON body." }, 400);
    }

    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return c.json({ error: "Body must be a JSON object." }, 400);
    }

    const { model: rawModel, body: geminiBody } = payload as {
      model?: unknown;
      body?: unknown;
    };

    const requestedModel =
      typeof rawModel === "string" && rawModel.trim()
        ? rawModel.trim().toLowerCase().replace(/^models\//, "")
        : "gemini-2.5-flash";

    if (!ALLOWED_GEMINI_MODELS.includes(requestedModel as (typeof ALLOWED_GEMINI_MODELS)[number])) {
      return c.json(
        {
          error: `Model "${requestedModel}" is not permitted.`,
          allowedModels: ALLOWED_GEMINI_MODELS,
        },
        400,
      );
    }

    if (!geminiBody || typeof geminiBody !== "object" || Array.isArray(geminiBody)) {
      return c.json({ error: "body must be a valid Gemini request JSON object." }, 400);
    }

    const { supabase, userClaims } = c.var.supabaseContext;
    const serviceClient = getServiceRoleClient();
    const dbClient = serviceClient ?? supabase;

    // Look up caller's subscription plan server-side
    const { data: profileRow, error: profileError } = await dbClient
      .from("profiles")
      .select("plan")
      .eq("id", userClaims.id)
      .maybeSingle();

    if (profileError) {
      console.error("Failed to look up user plan:", profileError);
      return c.json({ error: "Could not verify user subscription plan." }, 500);
    }

    const rawPlan = typeof profileRow?.plan === "string" ? profileRow.plan.trim().toLowerCase() : "free";
    const plan = rawPlan in PLAN_MONTHLY_LIMITS ? rawPlan : "free";
    const limit = PLAN_MONTHLY_LIMITS[plan];

    // Count usage since start of current UTC month
    const now = new Date();
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();

    const { count, error: countError } = await dbClient
      .from("ai_usage_logs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userClaims.id)
      .gte("created_at", monthStart);

    if (countError) {
      console.error("Failed to check AI usage quota:", countError);
      return c.json({ error: "Could not verify monthly AI usage quota." }, 500);
    }

    const used = count ?? 0;
    if (used >= limit) {
      return c.json(
        {
          error: "Monthly analysis quota reached",
          limit,
          used,
          plan,
        },
        429,
      );
    }

    // Forward request to Gemini API using server-side secret header
    let geminiResponse: Response;
    try {
      geminiResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(requestedModel)}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": geminiApiKey,
          },
          body: JSON.stringify(geminiBody),
        },
      );
    } catch (err) {
      console.error("Upstream Gemini request failed:", err);
      return c.json({ error: "Failed to reach upstream Gemini API." }, 502);
    }

    const geminiJson = await geminiResponse.json().catch(() => null);

    if (geminiResponse.ok && serviceClient) {
      const { error: logError } = await serviceClient
        .from("ai_usage_logs")
        .insert({
          user_id: userClaims.id,
          action: "gemini_generate_content",
          model: requestedModel,
        });
      if (logError) {
        console.error("Failed to record AI usage log:", logError);
      }
    }

    return c.json(
      geminiJson ?? { error: `Gemini returned HTTP ${geminiResponse.status}.` },
      geminiResponse.status,
    );
  },
);

Deno.serve(app.fetch);
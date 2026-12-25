-- ==============================================================================
-- SCOT Platform - Security Hardening Migration (S1)
-- Closes profiles INSERT/UPDATE self-escalation, adds plan & ai_usage_logs,
-- and scopes PII (email, phone, license_number) SELECT via public_profiles view
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 1. Add server-controlled subscription plan column to public.profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS plan text NOT NULL DEFAULT 'free';

-- 2. Create AI usage logs table (server-side quota enforcement)
CREATE TABLE IF NOT EXISTS public.ai_usage_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action text NOT NULL,
  model text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_ai_usage_logs_user_created_at
  ON public.ai_usage_logs (user_id, created_at DESC);

ALTER TABLE public.ai_usage_logs ENABLE ROW LEVEL SECURITY;

REVOKE INSERT, UPDATE, DELETE ON public.ai_usage_logs FROM anon, authenticated;
GRANT SELECT ON public.ai_usage_logs TO authenticated;

DROP POLICY IF EXISTS "Users can view own AI usage logs" ON public.ai_usage_logs;
CREATE POLICY "Users can view own AI usage logs"
  ON public.ai_usage_logs
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 3. Harden public.is_admin() to rely solely on app_metadata or active admin row
--    (never user_metadata!)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT (
    COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
        AND LOWER(role) = 'admin'
        AND status = 'active'
    )
  );
$$;

-- 4. Drop ALL legacy permissive public.profiles policies
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can read their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Owners and admins can read profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can create their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins have full access to profiles" ON public.profiles;

REVOKE ALL ON public.profiles FROM anon;

-- 5. Recreate hardened public.profiles policies
CREATE POLICY "Users can create their own profile"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = id
    AND LOWER(COALESCE(role, 'player')) NOT IN ('admin', 'service_role', 'superadmin')
    AND COALESCE(is_verified, false) = false
    AND COALESCE(status, 'active') = 'active'
    AND LOWER(COALESCE(plan, 'free')) = 'free'
  );

CREATE POLICY "Users can update their own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND (
      public.is_admin()
      OR (
        role IS NOT DISTINCT FROM (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
        AND is_verified IS NOT DISTINCT FROM (SELECT p.is_verified FROM public.profiles p WHERE p.id = auth.uid())
        AND status IS NOT DISTINCT FROM (SELECT p.status FROM public.profiles p WHERE p.id = auth.uid())
        AND plan IS NOT DISTINCT FROM (SELECT p.plan FROM public.profiles p WHERE p.id = auth.uid())
      )
    )
  );

CREATE POLICY "Owners and admins can read profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Admins have full access to profiles"
  ON public.profiles
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 6. Expose non-PII public directory view without email, phone, or license_number
CREATE OR REPLACE VIEW public.public_profiles AS
  SELECT
    id,
    full_name,
    role,
    sport,
    country,
    city,
    is_verified,
    avatar_url,
    created_at
  FROM public.profiles
  WHERE COALESCE(status, 'active') = 'active';

GRANT SELECT ON public.public_profiles TO anon, authenticated;

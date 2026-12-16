-- ==============================================================================
-- SCOT Platform - Hardened Row Level Security (RLS) & Idempotent Policy Migration
-- Migration: 20261206150000_harden_rls_and_policies.sql
-- ==============================================================================

-- Ensure RLS is enabled on all governance tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sport_schemas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Security definer helper to check active admin role without RLS recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT (
    COALESCE(auth.jwt() ->> 'role', '') = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
        AND LOWER(role) = 'admin'
        AND status = 'active'
    )
  );
$$;

-- ==============================================================================
-- 1. PROFILES TABLE POLICIES (Idempotent)
-- ==============================================================================
DROP POLICY IF EXISTS "Users can read their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can create their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins have full access to profiles" ON public.profiles;

CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles
  FOR SELECT
  USING (true);

CREATE POLICY "Users can create their own profile"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Prevent users from escalating their own role or modifying is_verified / status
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
      )
    )
  );

CREATE POLICY "Admins have full access to profiles"
  ON public.profiles
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ==============================================================================
-- 2. VERIFICATION_REQUESTS TABLE POLICIES (Idempotent)
-- ==============================================================================
DROP POLICY IF EXISTS "Admins can select verification requests" ON public.verification_requests;
DROP POLICY IF EXISTS "Users view own verification requests" ON public.verification_requests;
DROP POLICY IF EXISTS "Users can create verification requests" ON public.verification_requests;
DROP POLICY IF EXISTS "Users submit own verification requests" ON public.verification_requests;
DROP POLICY IF EXISTS "Admins can update verification requests" ON public.verification_requests;
DROP POLICY IF EXISTS "Admins manage verification requests" ON public.verification_requests;

-- Allow users to view their own requests and active admins (JWT or profiles table) to view all
CREATE POLICY "Users view own verification requests"
  ON public.verification_requests
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = profile_id
    OR auth.jwt() ->> 'role' = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND LOWER(role) = 'admin' AND status = 'active'
    )
  );

CREATE POLICY "Users submit own verification requests"
  ON public.verification_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = profile_id
    AND status = 'pending'
  );

CREATE POLICY "Admins manage verification requests"
  ON public.verification_requests
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ==============================================================================
-- 3. SPORT_SCHEMAS TABLE POLICIES (Idempotent)
-- ==============================================================================
DROP POLICY IF EXISTS "Sport schemas are viewable by all" ON public.sport_schemas;
DROP POLICY IF EXISTS "Admins can modify sport schemas" ON public.sport_schemas;
DROP POLICY IF EXISTS "Admins manage sport schemas" ON public.sport_schemas;

CREATE POLICY "Sport schemas are viewable by all"
  ON public.sport_schemas
  FOR SELECT
  USING (true);

CREATE POLICY "Admins manage sport schemas"
  ON public.sport_schemas
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ==============================================================================
-- 4. ADMIN_AUDIT_LOGS TABLE POLICIES (Idempotent)
-- ==============================================================================
DROP POLICY IF EXISTS "Admins can view audit logs" ON public.admin_audit_logs;
DROP POLICY IF EXISTS "Admins can insert audit logs" ON public.admin_audit_logs;
DROP POLICY IF EXISTS "Admins access audit logs" ON public.admin_audit_logs;

CREATE POLICY "Admins access audit logs"
  ON public.admin_audit_logs
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

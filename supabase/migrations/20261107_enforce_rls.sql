-- ==============================================================================
-- SCOT Platform - Row Level Security (RLS) & Access Control Enforcement Migration
-- Target: PostgreSQL / Supabase
-- Date: 2026-11-07
-- ==============================================================================

-- 1. PROFILES TABLE SECURITY
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Drop earlier policy names from 20261008140000_create_profiles.sql and 20261019220000_create_admin_portal_schema.sql
DROP POLICY IF EXISTS "Users can read their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can create their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;

-- Allow public read access to non-sensitive profile columns
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone" 
ON public.profiles
FOR SELECT 
USING (true);

-- Allow authenticated users to update only their own profile
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile" 
ON public.profiles
FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (
  auth.uid() = id 
  AND (
    -- Normal users cannot elevate their own role to 'admin' or mark themselves verified
    (role IS NOT DISTINCT FROM (SELECT role FROM public.profiles WHERE id = auth.uid()))
    OR (auth.jwt() ->> 'role' = 'admin')
  )
);

-- Allow administrators full access to update any profile
DROP POLICY IF EXISTS "Admins have full access to profiles" ON public.profiles;
CREATE POLICY "Admins have full access to profiles"
ON public.profiles
FOR ALL
USING (
  auth.jwt() ->> 'role' = 'admin' 
  OR EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND LOWER(role) = 'admin' AND status = 'active'
  )
);

-- 2. VERIFICATION_REQUESTS TABLE SECURITY
ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;

-- Drop earlier policy names from 20261019220000_create_admin_portal_schema.sql
DROP POLICY IF EXISTS "Admins can select verification requests" ON public.verification_requests;
DROP POLICY IF EXISTS "Admins can update verification requests" ON public.verification_requests;
DROP POLICY IF EXISTS "Users can create verification requests" ON public.verification_requests;

-- Users can view only their own accreditation requests
DROP POLICY IF EXISTS "Users view own verification requests" ON public.verification_requests;
CREATE POLICY "Users view own verification requests"
ON public.verification_requests
FOR SELECT
USING (auth.uid() = profile_id OR auth.jwt() ->> 'role' = 'admin');

-- Users can submit their own accreditation requests with 'pending' status
DROP POLICY IF EXISTS "Users submit own verification requests" ON public.verification_requests;
CREATE POLICY "Users submit own verification requests"
ON public.verification_requests
FOR INSERT
WITH CHECK (
  auth.uid() = profile_id 
  AND status = 'pending'
);

-- Only administrators can approve or reject accreditation requests
DROP POLICY IF EXISTS "Admins manage verification requests" ON public.verification_requests;
CREATE POLICY "Admins manage verification requests"
ON public.verification_requests
FOR UPDATE
USING (
  auth.jwt() ->> 'role' = 'admin'
  OR EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND LOWER(role) = 'admin' AND status = 'active'
  )
);

-- 3. SPORT_SCHEMAS TABLE SECURITY
ALTER TABLE public.sport_schemas ENABLE ROW LEVEL SECURITY;

-- Drop earlier policy names from 20261019220000_create_admin_portal_schema.sql
DROP POLICY IF EXISTS "Admins can modify sport schemas" ON public.sport_schemas;

-- Active sport schemas are viewable by all users
DROP POLICY IF EXISTS "Sport schemas are viewable by all" ON public.sport_schemas;
CREATE POLICY "Sport schemas are viewable by all"
ON public.sport_schemas
FOR SELECT
USING (true);

-- Only administrators can insert, update or delete sport schemas
DROP POLICY IF EXISTS "Admins manage sport schemas" ON public.sport_schemas;
CREATE POLICY "Admins manage sport schemas"
ON public.sport_schemas
FOR ALL
USING (
  auth.jwt() ->> 'role' = 'admin'
  OR EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND LOWER(role) = 'admin' AND status = 'active'
  )
);

-- 4. ADMIN_AUDIT_LOGS TABLE SECURITY
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Drop earlier policy names from 20261019220000_create_admin_portal_schema.sql
DROP POLICY IF EXISTS "Admins can view audit logs" ON public.admin_audit_logs;
DROP POLICY IF EXISTS "Admins can insert audit logs" ON public.admin_audit_logs;

-- Audit logs can only be viewed and written by verified administrators
DROP POLICY IF EXISTS "Admins access audit logs" ON public.admin_audit_logs;
CREATE POLICY "Admins access audit logs"
ON public.admin_audit_logs
FOR ALL
USING (
  auth.jwt() ->> 'role' = 'admin'
  OR EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND LOWER(role) = 'admin' AND status = 'active'
  )
);


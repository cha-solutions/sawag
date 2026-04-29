-- Migration: Fix Role Management & Permissions
-- Add is_active column to roles if it doesn't exist
ALTER TABLE public.roles ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

-- Drop existing restrictive policies for role management
DROP POLICY IF EXISTS "Admins can manage permissions" ON public.permissions;
DROP POLICY IF EXISTS "Admins can manage roles" ON public.roles;
DROP POLICY IF EXISTS "Admins can manage role_permissions" ON public.role_permissions;

-- 1. Permissions Table: Allow admins ALL access
CREATE POLICY "Admins can manage permissions" ON public.permissions
FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- 2. Roles Table: Allow admins ALL access
CREATE POLICY "Admins can manage roles" ON public.roles
FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- 3. Role Permissions Table: Allow admins ALL access
CREATE POLICY "Admins can manage role_permissions" ON public.role_permissions
FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Ensure super admin role always has all permissions even if UI is locked
-- This is handled by the UI logic mostly, but good to have as a baseline.

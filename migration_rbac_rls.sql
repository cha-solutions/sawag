-- RBAC HARDENING MIGRATION
-- This script consolidates and secures RLS policies based on the established roles:
-- admin: All power
-- manager: Can manage data (products, orders, tasks)
-- member: Can view most, but only move/edit what is assigned to them (or restricted)

-- 1. Helper Function to check if current user is admin/manager
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'manager')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. HARDEN PROFILES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON public.profiles;
CREATE POLICY "Profiles are viewable by authenticated users" 
ON public.profiles FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can update own profile." ON public.profiles;
CREATE POLICY "Users can update own profile" 
ON public.profiles FOR UPDATE TO authenticated 
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can update anyone's role" ON public.profiles;
CREATE POLICY "Admins can update anyone's role" 
ON public.profiles FOR UPDATE TO authenticated 
WITH CHECK (is_admin());

-- 3. HARDEN TASKS
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view tasks" ON public.tasks;
CREATE POLICY "Staff can do anything with tasks" 
ON public.tasks FOR ALL TO authenticated 
USING (is_staff());

CREATE POLICY "Members can view tasks"
ON public.tasks FOR SELECT TO authenticated
USING (true);

-- 4. HARDEN ORDERS
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow staff to manage orders" ON public.orders;
CREATE POLICY "Staff can manage all orders" 
ON public.orders FOR ALL TO authenticated 
USING (is_staff());

CREATE POLICY "Users can see their own orders"
ON public.orders FOR SELECT TO authenticated
USING (auth.uid() = user_id);

-- 5. HARDEN PRODUCTS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Staff can manage products" ON public.products;
CREATE POLICY "Staff can manage products" 
ON public.products FOR ALL TO authenticated 
USING (is_staff());

CREATE POLICY "Anyone can view active products"
ON public.products FOR SELECT USING (true);

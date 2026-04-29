-- DYNAMIC ROLES & PERMISSIONS MIGRATION
-- This script moves from a hardcoded ENUM-based role system to a dynamic table-based system.

-- 1. Create permissions table
CREATE TABLE IF NOT EXISTS public.permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Create roles table
CREATE TABLE IF NOT EXISTS public.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Create role_permissions junction table
CREATE TABLE IF NOT EXISTS public.role_permissions (
    role_id UUID REFERENCES public.roles(id) ON DELETE CASCADE,
    permission_id UUID REFERENCES public.permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- 4. Seed initial permissions
INSERT INTO public.permissions (code, description) VALUES
('users:view', 'View the list of team members'),
('users:manage', 'Change user roles and invite new members'),
('orders:view', 'View all customer orders'),
('orders:manage', 'Update order status and details'),
('products:view', 'View product catalog'),
('products:manage', 'Create/Edit products and variants'),
('tasks:view', 'View the task board and list'),
('tasks:edit', 'Move tasks and edit metadata'),
('tasks:manage', 'Create tasks and delete tasks'),
('tasks:assign', 'Assign tasks to users')
ON CONFLICT (code) DO NOTHING;

-- 5. Seed initial roles
INSERT INTO public.roles (name, code) VALUES
('Super Admin', 'admin'),
('Manager', 'manager'),
('Team Member', 'member')
ON CONFLICT (code) DO NOTHING;

-- 6. Link permissions to roles
-- admin gets ALL
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id 
FROM public.roles r, public.permissions p
WHERE r.code = 'admin'
ON CONFLICT DO NOTHING;

-- manager gets everything except users:manage
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id 
FROM public.roles r, public.permissions p
WHERE r.code = 'manager' AND p.code != 'users:manage'
ON CONFLICT DO NOTHING;

-- member gets view-only + basic task edit
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id 
FROM public.roles r, public.permissions p
WHERE r.code = 'member' AND p.code IN ('tasks:view', 'orders:view', 'products:view')
ON CONFLICT DO NOTHING;

-- 7. RLS for these new tables
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anyone to view roles and permissions" 
ON public.permissions FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow anyone to view role definitions" 
ON public.roles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow anyone to view role mapping" 
ON public.role_permissions FOR SELECT TO authenticated USING (true);

-- 8. Add index on profiles for faster lookups
CREATE INDEX IF NOT EXISTS idx_roles_code ON public.roles(code);

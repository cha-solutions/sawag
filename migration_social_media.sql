-- Create Social Media table
CREATE TABLE IF NOT EXISTS social_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    link TEXT NOT NULL,
    logo_name TEXT NOT NULL,
    color_gradient TEXT,
    is_active BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Seed initial data
INSERT INTO social_media (name, link, logo_name, color_gradient, sort_order)
VALUES 
    ('Facebook', 'https://www.facebook.com/profile.php?id=61579680335130', '/socials/facebook.svg', 'from-blue-600 to-blue-400', 1),
    ('Instagram', 'https://www.instagram.com/njunior4049?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==', '/socials/instagram.svg', 'from-purple-500 to-pink-500', 2),
    ('Website', 'https://www.n-junior.com', '/socials/globe.svg', 'from-primary to-accent', 3)
ON CONFLICT DO NOTHING;

-- Enable RLS
ALTER TABLE social_media ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Public read social_media" ON social_media FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage social_media" ON social_media FOR ALL TO authenticated USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE profiles.id = auth.uid() 
        AND profiles.role IN ('admin', 'manager')
    )
);

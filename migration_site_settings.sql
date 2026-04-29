-- Create Site Settings / Social Links table
CREATE TABLE IF NOT EXISTS site_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key TEXT UNIQUE NOT NULL, -- e.g. 'social_links', 'hero_content'
    value JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Seed initial data
INSERT INTO site_settings (key, value)
VALUES (
    'social_links',
    '{
        "facebook": "https://facebook.com/njunior",
        "instagram": "https://instagram.com/njunior",
        "tiktok": "https://tiktok.com/@njunior",
        "youtube": "https://youtube.com/@njunior",
        "whatsapp": "+213123456789",
        "about": "N''Junior is dedicated to sparking creativity through eco-friendly clay brick kits. Our toys follow traditional Algerian craftsmanship with a modern educational twist."
    }'
) ON CONFLICT (key) DO NOTHING;

-- Enable RLS
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Public read site_settings" ON site_settings FOR SELECT USING (true);
CREATE POLICY "Admins can update site_settings" ON site_settings FOR UPDATE TO authenticated USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE profiles.id = auth.uid() 
        AND profiles.role IN ('admin', 'manager')
    )
);

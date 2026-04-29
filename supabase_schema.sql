-- N'Junior Database Schema

-- 1. Create Products Table
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku TEXT UNIQUE,
    name_en TEXT NOT NULL,
    name_fr TEXT NOT NULL,
    name_ar TEXT NOT NULL,
    description_en TEXT NOT NULL,
    description_fr TEXT NOT NULL,
    description_ar TEXT NOT NULL,
    features_en JSONB DEFAULT '[]'::jsonb,
    features_fr JSONB DEFAULT '[]'::jsonb,
    features_ar JSONB DEFAULT '[]'::jsonb,
    how_to_use_en JSONB DEFAULT '[]'::jsonb,
    how_to_use_fr JSONB DEFAULT '[]'::jsonb,
    how_to_use_ar JSONB DEFAULT '[]'::jsonb,
    price_numeric NUMERIC NOT NULL,
    price_display TEXT NOT NULL, -- e.g. "2999 DZD"
    image_url TEXT NOT NULL,
    stock_count INTEGER DEFAULT 100,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'draft', 'archived')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    total NUMERIC NOT NULL,
    currency TEXT DEFAULT 'DZD',
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
    payment_method TEXT DEFAULT 'cod',
    tracking_number TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id),
    quantity INTEGER NOT NULL,
    unit_price NUMERIC NOT NULL,
    subtotal NUMERIC NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- 5. Create Policies

-- Products: Everyone can view active products
CREATE POLICY "Allow public read-only access to active products" ON products
    FOR SELECT USING (status = 'active');

-- Orders: Allow public to create orders (anonymous checkout)
CREATE POLICY "Allow public to create orders" ON orders
    FOR INSERT WITH CHECK (true);

-- Order Items: Allow public to insert order items
CREATE POLICY "Allow public to insert order items" ON order_items
    FOR INSERT WITH CHECK (true);

-- Admin Policies (Example - restricted to authenticated users with admin role later)
-- For now, allowing all standard operations for setup. In Phase 5 we will lock this down.

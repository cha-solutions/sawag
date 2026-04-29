-- Migration script for Advanced E-commerce Features

-- 1. Update Products Table for Variants support
ALTER TABLE products ADD COLUMN IF NOT EXISTS has_variants BOOLEAN DEFAULT FALSE;

-- 2. Create Product Variants Table
CREATE TABLE IF NOT EXISTS product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    sku TEXT UNIQUE,
    name_en TEXT NOT NULL,
    name_fr TEXT NOT NULL,
    name_ar TEXT NOT NULL,
    price_modifier NUMERIC DEFAULT 0, -- Added to the base product price
    stock_count INTEGER DEFAULT 10,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create Dynamic Offers Table
CREATE TABLE IF NOT EXISTS offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description_en TEXT,
    description_fr TEXT,
    description_ar TEXT,
    type TEXT NOT NULL CHECK (type IN ('bogo', 'percentage', 'fixed_discount', 'tiered')), -- e.g. Buy X Get Y, % off, etc.
    params JSONB NOT NULL, -- e.g. { "buy_qty": 2, "get_qty": 1, "target_product_id": "uuid" }
    is_active BOOLEAN DEFAULT TRUE,
    start_date TIMESTAMP WITH TIME ZONE,
    end_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Enable RLS
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;

-- 5. Policies
CREATE POLICY "Allow public read-only access to variants" ON product_variants FOR SELECT USING (true);
CREATE POLICY "Allow public read-only access to active offers" ON offers FOR SELECT USING (is_active = true);

-- 6. Update orders table to include wilaya specifically
ALTER TABLE orders ADD COLUMN IF NOT EXISTS wilaya TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS offer_id UUID REFERENCES offers(id);
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS variant_id UUID REFERENCES product_variants(id);

-- 7. Improved Function to safely decrement stock (Handles both Products and Variants)
CREATE OR REPLACE FUNCTION decrement_stock_advanced(
    p_id UUID, 
    v_id UUID, 
    decrement_by INTEGER
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_catalog
AS $$
DECLARE
    cur_stock INTEGER;
BEGIN
    IF v_id IS NOT NULL THEN
        -- Handle Variant Stock
        SELECT stock_count INTO cur_stock FROM public.product_variants WHERE id = v_id;
        IF cur_stock IS NULL THEN RAISE EXCEPTION 'Variant % not found', v_id; END IF;
        IF cur_stock < decrement_by THEN RAISE EXCEPTION 'Insufficient variant stock: have %, need %', cur_stock, decrement_by; END IF;
        
        UPDATE public.product_variants SET stock_count = stock_count - decrement_by WHERE id = v_id;
    ELSE
        -- Handle Base Product Stock
        SELECT stock_count INTO cur_stock FROM public.products WHERE id = p_id;
        IF cur_stock IS NULL THEN RAISE EXCEPTION 'Product % not found', p_id; END IF;
        IF cur_stock < decrement_by THEN RAISE EXCEPTION 'Insufficient product stock: have %, need %', cur_stock, decrement_by; END IF;
        
        UPDATE public.products SET stock_count = stock_count - decrement_by WHERE id = p_id;
    END IF;
END;
$$;

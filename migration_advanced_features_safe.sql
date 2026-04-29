-- ========================================
-- SAFE MIGRATION: Product Variants & Offers
-- (Idempotent - can be run multiple times)
-- ========================================

-- Step 1: Add has_variants column to products (if not exists)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'has_variants'
  ) THEN
    ALTER TABLE products ADD COLUMN has_variants BOOLEAN DEFAULT FALSE;
  END IF;
END $$;

-- Step 2: Add wilaya column to orders (if not exists)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'wilaya'
  ) THEN
    ALTER TABLE orders ADD COLUMN wilaya TEXT;
  END IF;
END $$;

-- Step 3: Create product_variants table (if not exists)
CREATE TABLE IF NOT EXISTS product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_fr TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  price_modifier NUMERIC DEFAULT 0,
  stock_count INTEGER DEFAULT 0 CHECK (stock_count >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Step 4: Create offers table (if not exists)
CREATE TABLE IF NOT EXISTS offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('bogo', 'percentage', 'fixed_discount', 'tiered')),
  params JSONB NOT NULL DEFAULT '{}',
  is_active BOOLEAN DEFAULT TRUE,
  valid_from TIMESTAMPTZ DEFAULT NOW(),
  valid_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Step 5: Add variant_id to order_items (if not exists)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'order_items' AND column_name = 'variant_id'
  ) THEN
    ALTER TABLE order_items ADD COLUMN variant_id UUID REFERENCES product_variants(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Step 6: Add offer_id to orders (if not exists)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'offer_id'
  ) THEN
    ALTER TABLE orders ADD COLUMN offer_id UUID REFERENCES offers(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Step 7: Create RLS policies (drop if exists, then recreate)
DROP POLICY IF EXISTS "Allow public read-only access to variants" ON product_variants;
CREATE POLICY "Allow public read-only access to variants"
  ON product_variants FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Allow public read-only access to offers" ON offers;
CREATE POLICY "Allow public read-only access to offers"
  ON offers FOR SELECT
  USING (is_active = true);

-- Step 8: Enable RLS
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;

-- Step 9: Create advanced stock decrement function (replace if exists)
CREATE OR REPLACE FUNCTION decrement_stock_advanced(
  p_id UUID,
  v_id UUID,
  decrement_by INTEGER
) RETURNS VOID AS $$
BEGIN
  IF v_id IS NOT NULL THEN
    -- Decrement variant stock
    UPDATE product_variants
    SET stock_count = GREATEST(0, stock_count - decrement_by)
    WHERE id = v_id;
  ELSE
    -- Decrement base product stock
    UPDATE products
    SET stock_count = GREATEST(0, stock_count - decrement_by)
    WHERE id = p_id;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Step 10: Create indexes for performance (only if tables exist)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'product_variants') THEN
    CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON product_variants(product_id);
  END IF;
  
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'offers' AND column_name = 'valid_until'
  ) THEN
    CREATE INDEX IF NOT EXISTS idx_offers_active ON offers(is_active, valid_until);
  ELSIF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'offers') THEN
    -- Create index without valid_until if column doesn't exist
    CREATE INDEX IF NOT EXISTS idx_offers_active ON offers(is_active);
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'order_items' AND column_name = 'variant_id') THEN
    CREATE INDEX IF NOT EXISTS idx_order_items_variant_id ON order_items(variant_id);
  END IF;
END $$;

COMMIT;
